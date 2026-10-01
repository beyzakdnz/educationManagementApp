using System.IdentityModel.Tokens.Jwt;
using IdentityService.Entities;
using IdentityService.Services;
using Microsoft.Extensions.Configuration;

namespace IdentityService.Tests;

// üretilen tokenın içeriğini test eder.
// servisler kullanıcıyı bu token'daki bilgilerle tanıdığı için buradaki bir hata bütün servisleri etkiler.
public class TokenServiceTests
{
    // appsettings.json yerine test için memoryde bi configuration oluşturur
    private static TokenService CreateTokenService()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Secret"] = "test-icin-en-az-32-karakterlik-bir-anahtar",
                ["Jwt:Issuer"] = "identity-service",
                ["Jwt:Audience"] = "educationManagementApp",
                ["Jwt:ExpiresMinutes"] = "60"
            }).Build();

        return new TokenService(configuration);
    }

    // token'da userId, fullName ve role claim'leri doğru isimlerle olmalı yoksa yetki kontrolleri çalışmaz
    [Fact]
    public void KullaniciBilgileriDogru()
    {
        var user = new User("ali", "Ali Demir", "hash", UserRole.Teacher);

        var token = CreateTokenService().CreateToken(user);

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);
        Assert.Equal(user.Id.ToString(), jwt.Claims.First(c => c.Type == "userId").Value);
        Assert.Equal("Ali Demir", jwt.Claims.First(c => c.Type == "fullName").Value);
        Assert.Equal("Teacher", jwt.Claims.First(c => c.Type == "role").Value);
    }

    // issuer ve audience diğer servislerin beklediği değerlerle aynı olmalı
    [Fact]
    public void IssuerVeAudienceDogru()
    {
        //issuer ve audience için önce rastgele bir userla token oluşturulur
        var user = new User("ali", "Ali Demir", "hash", UserRole.Student);

        var token = CreateTokenService().CreateToken(user);

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);
        Assert.Equal("identity-service", jwt.Issuer);
        Assert.Equal("educationManagementApp", jwt.Audiences.First());
    }

    //token süresini kontrol eder
    [Fact]
    public void ExpiresMinutesDogru()
    {
        var user = new User("ali", "Ali Demir", "hash", UserRole.Student);

        var token = CreateTokenService().CreateToken(user);

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);
        // testin çalışması da birkaç ms sürdüğü için artı eksi 1 dakikalık aralık verildi
        Assert.InRange(jwt.ValidTo, DateTime.UtcNow.AddMinutes(59), DateTime.UtcNow.AddMinutes(61));
    }
}