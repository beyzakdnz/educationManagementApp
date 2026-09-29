using IdentityService.Entities;
using System.ComponentModel.DataAnnotations;

namespace IdentityService.Dtos.Requests
{
    // client'tan gelen istekte kayıt için kullanılacak olan dto'dur 
    public class RegisterRequest
    {
        [Required, MinLength(5), MaxLength(20)]
        public string UserName { get; set; } = String.Empty;

        [Required, MaxLength(100)]
        public string FullName { get; set; } = String.Empty;

        [Required, MinLength(6), MaxLength(20)]
        public string Password { get; set; } = String.Empty;

        [Required]
        public UserRole UserRole { get; set; }
    }
}
