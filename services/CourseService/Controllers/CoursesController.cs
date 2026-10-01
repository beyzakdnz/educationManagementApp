using System.Net.Http.Headers;
using CourseService.Data;
using CourseService.Dtos;
using CourseService.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CourseService.Controllers
{
    [ApiController]
    [Route("api/courses")]
    public class CoursesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly string path;
        private const long MaxFileSize = 50 * 1024 * 1024; //maksimum dosya boyutu 50mb olarak ayarlanır

        public CoursesController(AppDbContext context, IConfiguration configuration, IWebHostEnvironment env, IHttpClientFactory httpClient)
        {
            _context = context;
            _httpClientFactory = httpClient;

            // dosyaların kaydedileceği path appsettings.json'den okunur ve klasör oluşturulur
            path = Path.Combine(env.ContentRootPath, configuration["Storage:Path"]!);
            Directory.CreateDirectory(path);
        }

        [HttpGet]
        public async Task<ActionResult<List<CourseResponse>>> GetCourses()
        {
            //tüm kursları oluşturulma tarihine göre azalan sırada getirilir
            var courses = await _context.Courses.OrderByDescending(course => course.CreatedDate).ToListAsync();

            return Ok(courses);
        }

        [HttpGet("{id:guid}")]
        public async Task<ActionResult<CourseResponse>> GetById(Guid id)
        {
            //id ye göre tek bir kurs getirilir
            var course = await _context.Courses.FindAsync(id);
            if (course == null)
            {
                return NotFound(new { message = "Kurs bulunamadı." });
            }

            return Ok(course);
        }

        [HttpGet("mycourses")]
        // burada bu metodun sadece öğretmen rolü tarafından çağırılabileceği belirleniyor
        [Authorize(Roles = "Teacher")]
        public async Task<ActionResult<List<CourseRequest>>> GetMyCourses()
        {
            var teacherId = GetUserId();

            // sadece ilgili öğretmenin oluşturduğu kurslar getirili
            var courses = await _context.Courses.Where(c => c.TeacherId == teacherId)
                                                .OrderByDescending(c => c.CreatedDate)
                                                .ToListAsync();

            return Ok(courses);
        }

        [HttpPost]
        [Authorize(Roles = "Teacher")]
        [RequestSizeLimit(MaxFileSize)]
        [Consumes("multipart/form-data")]
        //FromForm attribute ile form-data olarak gelen request nesnesi alınır. .NEt Core dosyayı hangi nesneden okuyacağını bilmiş olur
        public async Task<ActionResult<CourseRequest>> CreateCourse([FromForm] CourseRequest request)
        {
            if (request.File is null)
            {
                return BadRequest(new { message = "Kurs oluşturmak için dosya eklenmesi zorunludur" });
            }

            //isterlerde kurs dosyasnın türü belirtilmediği için pdf olarak yüklenecek şekilde geliştirildi.
            var fileError = await ValidatePdf(request.File);
            if (fileError != String.Empty)
            {
                return BadRequest(new { message = fileError });
            }

            var course = new Course(GetUserId(), GetUserFullName(), request.Title, request.Description,
                                    request.Price, Path.GetFileName(request.File.FileName));

            // dosya önce dizine sonra veritabanına kaydedilir
            await SaveFile(course.Id, request.File);
            _context.Courses.Add(course);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = course.Id }, course);
        }

        [HttpPut("{id:guid}")]
        [Authorize(Roles = "Teacher")]
        [RequestSizeLimit(MaxFileSize)]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult> UpdateCourse(Guid id, [FromForm] CourseRequest request)
        {
            var course = await _context.Courses.FindAsync(id);
            if (course == null)
            {
                return NotFound(new { message = "Kurs bulunamadı." });
            }

            // isteğin giriş yapan kullanıcı tarafından atılmadığı duurmlarda yetki kontrolü
            if (course.TeacherId != GetUserId())
            {
                return Forbid();
            }

            course.Title = request.Title;
            course.Description = request.Description;
            course.Price = request.Price;
            course.UpdatedDate = DateTime.UtcNow;

            // dosya da güncellendiyse aynı {Id}.pdf adı
            if (request.File != null)
            {
                var errorMessage = await ValidatePdf(request.File);
                if (errorMessage != String.Empty)
                {
                    return BadRequest(new { message = errorMessage });
                }

                await SaveFile(course.Id, request.File);
                course.FileName = Path.GetFileName(request.File.FileName);
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Kurs güncellendi." });
        }

        [HttpDelete("{id:guid}")]
        [Authorize(Roles = "Teacher")]
        public async Task<ActionResult> DeleteCourse(Guid id)
        {
            var course = await _context.Courses.FindAsync(id);
            if (course == null)
            {
                return NotFound(new { message = "Kurs bulunamadı." });
            }

            if (course.TeacherId != GetUserId())
            {
                return Forbid();
            }

            //dosya için sadece isDeleted flag ture yapılır. (satın almış olanlar indirebilsin diye)
            course.UpdatedDate = DateTime.UtcNow;
            course.IsDeleted = true;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Kurs silindi." });
        }

        [HttpGet("{id:guid}/download")]
        [Authorize]
        public async Task<ActionResult> DownloadCourse(Guid id)
        {
            // daha önce silinen kursların getirilmemesi için dbcontextte query filter eklemiştik burada onu ignore ettik
            // böylece silinmiş kurslar da öğrenci tarafında indirilebilecek
            var course = await _context.Courses.IgnoreQueryFilters().FirstOrDefaultAsync(c => c.Id == id);

            if (course == null)
            {
                return NotFound(new { message = "Kurs bulunamadı." });
            }

            //sadece kursu satın alan öğrenciler ve kursu oluşturan öğretmenler kursları indirebilir
            if (User.IsInRole("Student"))
            {
                var isPurchased = await IsPurchased(course.Id);
                if (!isPurchased)
                {
                    return Forbid();
                }
            }
            else
            {
                // kullanıcı öğretmen ise isteğin giriş yapan kullanıcı tarafından atılmadığı duurmlarda yetki kontrolü
                if (course.TeacherId != GetUserId())
                {
                    return Forbid();
                }
            }

            // dosyayı indirir
            var filePath = Path.Combine(path, $"{course.Id}.pdf");
            return PhysicalFile(filePath, "application/pdf", course.FileName);
        }


        #region Yardımcı metotlar

        private async Task<bool> IsPurchased(Guid courseId)
        {
            //order servisine erişebilmek için 
            var client = _httpClientFactory.CreateClient("order");

            //kullanıcı tokenı order servisine iletilir. order servisindeki metotla satın alınma kontrolü yapılır
            var request = new HttpRequestMessage(HttpMethod.Get, $"/api/orders/check/{courseId}");
            request.Headers.Authorization = AuthenticationHeaderValue.Parse(Request.Headers.Authorization!);

            var response = await client.SendAsync(request);
            if (!response.IsSuccessStatusCode)
            {
                return false;
            }

            return true;
        }

        private static async Task<string> ValidatePdf(IFormFile file)
        {
            if (file.Length == 0)
            {
                return "Boş dosya eklenemez";
            }

            if (file.Length > MaxFileSize)
            {
                return "Dosya boyutu en fazla 100 MB olabilir";
            }

            if (!Path.GetExtension(file.FileName).Equals(".pdf", StringComparison.OrdinalIgnoreCase))
            {
                return "Sadece PDF dosyası yüklenebilir";
            }

            //pdf dosyasının gerçek bir pdf olup olmadığının kontrolü yapılıyor
            var header = new byte[4];
            await using var stream = file.OpenReadStream();
            var read = await stream.ReadAsync(header);
            if (read < 4 || header[0] != '%' || header[1] != 'P' || header[2] != 'D' || header[3] != 'F')
            {
                return "Dosya geçerli bir PDF dosyası değil";
            }

            return String.Empty;
        }

        //dosyayı dizine kaydeder
        private async Task SaveFile(Guid courseId, IFormFile file)
        {
            string filePath = Path.Combine(path, $"{courseId}.pdf");
            await using var stream = System.IO.File.Create(filePath);
            await file.CopyToAsync(stream);
        }

        //kullanıcı id ve fullname birden çok yerde ihtiyaç olduğu için ayrı metot yazıldı.
        //GetUserId ve  GetUserFullName içinde claimden okunuyorlar
        private Guid GetUserId()
        {
            return Guid.Parse(User.FindFirst("userId")!.Value);
        }

        private string GetUserFullName()
        {
            return User.FindFirst("fullName")!.Value;
        }

        #endregion
    }
}