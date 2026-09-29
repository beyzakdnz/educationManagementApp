using System.ComponentModel.DataAnnotations;

namespace IdentityService.Dtos.Requests
{
    public class LoginRequest
    {
        public required string UserName { get; set; }
        public required string Password { get; set; }
        public string? NewPassword { get; set; } 
    }
}
