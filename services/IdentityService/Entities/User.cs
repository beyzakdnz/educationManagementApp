using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using System.Data;

namespace IdentityService.Entities
{
    public class User
    {
        // kullanıcı oluşturulacağında yeni bir instance oluşturmamak için parametreleri constructora ekledim
        public User(string userName, string fullName, string passwordHash, UserRole role)
        {
            Id = Guid.NewGuid();
            UserName = userName;
            FullName = fullName;
            PasswordHash = passwordHash;
            Role = role;
            CreatedDate = DateTime.UtcNow;
        }

        public Guid Id { get; private set; }
        public string UserName { get; set; }
        public string FullName { get; set; }
        public string PasswordHash { get; set; }
        public UserRole Role { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }

    }
}
