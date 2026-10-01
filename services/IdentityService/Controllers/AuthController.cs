using IdentityService.Data;
using IdentityService.Dtos.Requests;
using IdentityService.Entities;
using IdentityService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IdentityService.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly TokenService _tokenService;
        public AuthController(AppDbContext context, TokenService tokenService)
        {
            _context = context;
            _tokenService = tokenService;
        }

        [HttpPost("register")]
        public async Task<ActionResult> Register(RegisterRequest request)
        {
            // aynı isimde kullanıcı var mı kontrol edildi
            var exists = _context.Users.Any(u => u.UserName == request.UserName);
            if (exists)
            {
                return BadRequest(new { message = "Bu kullanıcı adına ait kayıt bulunmaktadır." });
            }

            // şifrenin hashlenmesi için BCrypt kütüphanesi kullanıldı
            string hashedPassword = BCrypt.Net.BCrypt.HashPassword(request.Password);

            // yeni kullanıcı oluşturmak için entity doldurulur
            var userEntity = new User(request.UserName, request.FullName, hashedPassword, request.UserRole);

            // veritabanına kullanıcı kaydedilir
            _context.Users.Add(userEntity);
            await _context.SaveChangesAsync();

            return StatusCode(StatusCodes.Status201Created, new { message = "Kayıt gerçekleştirildi." });
        }

        [HttpPost("login")]
        public async Task<ActionResult> Login(LoginRequest request)
        {
            // kullanıcı kontrolü
            var user = _context.Users.FirstOrDefault(u => u.UserName == request.UserName);
            if (user == null)
            {
                return Unauthorized(new { message = "Girilen kullanıcı adı veya şifre hatalı." });
            }

            // şifre doğrulaması BCrypt ile yapılır
            bool isPasswordValid = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);
            if (!isPasswordValid)
            {
                return Unauthorized(new { message = "Girilen kullanıcı adı veya şifre hatalı." });
            }

            // kullanıcı adı ve şifre doğruysa token oluşturulur
            string token = _tokenService.CreateToken(user);
            return Ok(new { token });
        }

        [Authorize]
        [HttpPut("changepassword")]
        public async Task<ActionResult> ChangePassword(ChangePasswordRequest request)
        {
            // kullanıcı id bilgisi token claiminden okunuyor
            var userId = Guid.Parse(User.FindFirst("userId")!.Value);

            var user = await _context.Users.FindAsync(userId);
            if(user == null)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı." });
            }

            // kullanıcının girdiği mevcut şifrenin doğruluğu kontrol ediliyor
            if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
            {
                return BadRequest(new { message = "Mevcut şifre hatalı." });
            }

            // yeni şifre tekrar hashlenir ve veritabanına kaydedilir
            string hashedNewPassword = BCrypt.Net.BCrypt.HashPassword(request.NewPassword!);
            user.PasswordHash = hashedNewPassword;
            user.UpdatedDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Şifre güncellendi." });
        }
    }
}
