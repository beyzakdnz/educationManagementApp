using CourseService.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("CourseDb")));

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // claimleri bizim verdiğimiz isimlerde kullanması için eklendi
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"],
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Secret"]!)),
            //rolü bu claim'den okur
            RoleClaimType = "role"
        };
    });

builder.Services.AddAuthorization();

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddHealthChecks();

builder.Services.AddHttpClient("order", client => client.BaseAddress = new Uri(builder.Configuration["Services:OrderUrl"]!));

var app = builder.Build();

// container ilk açıldığında tablolar oluşsun diye migration'lar uygulanacak
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
}

// ayrı bir log sınıfı yerine middleware ile log servisine istek atılacak.
var logServiceUrl = builder.Configuration["Services:LogUrl"];
var logClient = new HttpClient();

app.Use(async (context, next) =>
{
    await next(); // önce istekleri işleyip en son log servisine istek atılacak

    if (string.IsNullOrEmpty(logServiceUrl)) return;

    string statusCodeTitle = "";
    if (context.Response.StatusCode >= 500)
        statusCodeTitle = "Error"; //sunucu hataları 500 ve sonrasıymış
    else if (context.Response.StatusCode >= 400)
        statusCodeTitle = "Warning"; // client hataları 400 ve sonrası
    else
        statusCodeTitle = "Information";  // başarılı

    var log = new
    {
        service = "identity-service",
        title = statusCodeTitle,
        message = $"{context.Request.Method} {context.Request.Path} {context.Response.StatusCode}"
    };

    var response = await logClient.PostAsJsonAsync($"{logServiceUrl}/logs", log);
    Console.WriteLine($"Log servisi cevabı: {(int)response.StatusCode}");
});

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapHealthChecks("/health");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
