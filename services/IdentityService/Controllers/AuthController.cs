using IdentityService.Data;
using IdentityService.Dtos.Requests;
using IdentityService.Entities;
using Microsoft.AspNetCore.Mvc;

namespace IdentityService.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuthController(AppDbContext context)
        {
            _context = context;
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
    }
}
