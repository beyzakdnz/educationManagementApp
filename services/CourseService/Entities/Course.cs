namespace CourseService.Entities
{
    public class Course
    {
        public Course(Guid teacherId, string teacherName,string title, string description, decimal price, string fileName)
        {
            Id = Guid.NewGuid();
            TeacherId = teacherId;
            TeacherName = teacherName;
            Title = title;
            Description = description;
            Price = price;
            FileName = fileName;
            CreatedDate = DateTime.UtcNow;
        }

        public Guid Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }

        // kursu oluşturan öğretmenin user id ve name bilgileri 
        public Guid TeacherId { get; set; }
        public string TeacherName { get; set; }

        // satın alınmış kurslar silinmek istenirse isDeleted flag kullanılacak
        public bool IsDeleted { get; set; }

        public DateTime CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }

        //kurs için yüklenen içeriğin adı
        public string FileName { get; set; }
    }
}