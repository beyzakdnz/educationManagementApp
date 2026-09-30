using CourseService.Entities;
using Microsoft.EntityFrameworkCore;

namespace CourseService.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Course> Courses => Set<Course>();

        //identity servisinde olduğu gibi burada da override ediliyor
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Course>(entity =>
            {
                entity.HasKey(c => c.Id);

                entity.Property(c => c.Title).HasMaxLength(200).IsRequired();
                entity.Property(c => c.Description).HasMaxLength(2000).IsRequired();
                entity.Property(c => c.TeacherName).HasMaxLength(100).IsRequired();

                // fiyat bilgisi 10 basamaklı ve 2 ondalık basamaklı olacak şekildde ayarlanır
                entity.Property(c => c.Price).HasPrecision(10, 2);

                // öğretmen sayfasında kendi kurslarını listeleyebilmesi için TeacherId alanına index eklenir
                entity.HasIndex(c => c.TeacherId);

                // silinmiş kursların listelenmemesi için global query filter uygulanır
                entity.HasQueryFilter(c => !c.IsDeleted);

                entity.Property(c => c.FileName).HasMaxLength(255).IsRequired();
            });
        }
    }
}