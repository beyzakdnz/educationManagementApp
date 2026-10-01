using IdentityService.Data;
using IdentityService.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using System.Text;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("IdentityDb")));

builder.Services.AddScoped<TokenService>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // claim isimlerini .net formatına çevirmemek için kullanılır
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
        };
    });

builder.Services.AddAuthorization();

// swagger'da authorize butonu çıksın diye dokümana JWT Bearer tanımı ekleniyor
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        // token'ın nasıl gönderileceğini tanımlar Authorization: Bearer <token>
        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes = new Dictionary<string, IOpenApiSecurityScheme>
        {
            ["Bearer"] = new OpenApiSecurityScheme
            {
                Type = SecuritySchemeType.Http,
                Scheme = "bearer",
                BearerFormat = "JWT"
            }
        };

        // bu tanımı bütün endpoint'lere uygula
        document.Security =
        [
            new OpenApiSecurityRequirement
            {
                [new OpenApiSecuritySchemeReference("Bearer", document)] = []
            }
        ];

        return Task.CompletedTask;
    });
});

builder.Services.AddHealthChecks();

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
});

app.MapOpenApi();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health");

app.Run();