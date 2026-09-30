using System.ComponentModel.DataAnnotations;

namespace CourseService.Dtos
{
    // client ın gönderdiği request
    public class CourseRequest
    {
        [Required, MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required, MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Range(0, 100000)]
        public decimal Price { get; set; }
        //kurs dosyası
        public IFormFile? File { get; set; }
    }
}