using IdentityService.Entities;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace IdentityService.Services
{
    public class TokenService
    {
        private readonly IConfiguration _configuration;

        public TokenService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string CreateToken(User user)
        {
            //appsettings.json dosyasında yer alan Jwt ayarları buradan okunur
            var issuer = _configuration["Jwt:Issuer"];
            var audience = _configuration["Jwt:Audience"];
            var expiresMin = Convert.ToInt32(_configuration["Jwt:ExpiresMinutes"]);

            //secret key bulunamazsa hata fırlatılır
            string? secret = _configuration["Jwt:Secret"];
            if (String.IsNullOrEmpty(secret))
            {
                throw new InvalidOperationException("Jwt:Secret ayarı bulunamadı.");
            }

            //tokenın içerisinde yer alacak olan claim olarak adlandırılan bilgiler burada dolduruluyor.
            var claim = new List<Claim>
            {
                new Claim("userId", user.Id.ToString()),
                new Claim("userName", user.UserName),
                new Claim("fullName", user.FullName),
                new Claim("role", user.Role.ToString())
            };

            //burada token secret key ile imzalanıyor. bu key bilinmediğinde token değiştirilemiyor veya doğrulanamıyor
            var key = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(secret));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claim,
                expires: DateTime.Now.AddMinutes(expiresMin),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
      
    }
}
