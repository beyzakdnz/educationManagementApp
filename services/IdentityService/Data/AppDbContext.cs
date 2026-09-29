using IdentityService.Entities;
using Microsoft.EntityFrameworkCore;

namespace IdentityService.Data
{
    /// Identity servisinin veritabanı bağlantısı
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        // db'deki Users tablosunun koddaki karşılığıdır. sorgular bunun üzerinden yapılır
        public DbSet<User> Users => Set<User>();

        // ef core, tablo yapısını oluştururken bu metodu çağırıyor.
        // metodu override ederek alanların kısıtlamalarını, ilişkilerini vs. burada tanımlıyoruz.
        // böylece user sınıfında attributelere gerek kalmadı
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>(entity =>
            {
                // Id primary key olarak ayarlanır
                entity.HasKey(u => u.Id);

                // kullanıcı adı zorunlu ve en fazla 256 karakter
                entity.Property(u => u.UserName)
                      .HasMaxLength(256)
                      .IsRequired();

                // index ekler ve kullanıcı adının benzersiz olmasını sağlar
                entity.HasIndex(u => u.UserName)
                      .IsUnique();

                // şifre hash'i zorunlu
                entity.Property(u => u.PasswordHash)
                      .IsRequired();

                entity.Property(u => u.FullName)
                      .HasMaxLength(100)
                      .IsRequired();

                // enum'ı veritabanına int yerine string (Teacher, Student) olarak kaydetmesi için conversion eklenir
                entity.Property(u => u.Role)
                      .HasConversion<string>()
                      .HasMaxLength(20);
            });
        }
    }
}