# Eğitim Yönetim Platformu

Öğretmenlerin PDF formatında kurs yükleyip yönettiği, öğrencilerin bu kursları satın alıp indirebildiği, mikroservis mimarisiyle geliştirilmiş bir web platformu.

**Gereksinim:** Docker Desktop

```bash
1. cp .env.example .env
2. docker compose up -d --build
```

Tüm container'lar ayağa kalktıktan sonra:

	http://localhost -> Uygulama 
	http://localhost/swagger -> Tüm servislerin API dokümantasyonu 

Veritabanı tabloları servisler ilk açıldığında otomatik oluşturulur (EF Core migration'ları açılışta uygulanır).

## Servisler

**Identity:** .NET 10, EF Core, PostgreSQL | 
**Course:** .NET 10, EF Core, PostgreSQL | 
**Order:** Node.js, Express, TypeScript, MongoDB | 
**Log:** Node.js, Express | 
**Frontend:** React, TypeScript, React-Bootstrap | 
**Gateway:** nginx 

## Kullanılan teknolojiler

**Backend:** .NET 10 (ASP.NET Core Web API, EF Core, Npgsql), Node.js 24 (Express 5, TypeScript, Mongoose) | 
**Veritabanı:** PostgreSQL 17, MongoDB 8 | 
**Frontend:** React 19, TypeScript, React-Router, React-Bootstrap | 
**Altyapı:** Docker, Docker Compose, nginx | 
**Kimlik doğrulama:** JWT (HS256), BCrypt ile şifre hash'leme | 
**Dokümantasyon:** Swagger UI 


## Loglama

Ayrı bir Log servisi (Node.js) var. Identity, Course ve Order servisleri, işledikleri her istek için Log servisine HTTP ile bir kayıt gönderir. 
Log servisi bu kayıtları kendi dosya sistemine, servis ve gün bazında ayrı dosyalara yazar.
Logları görmek için:
	Docker Desktop → Containers → log-service → Files → /app/logs.

## Test

services/IdentityService.Tests klasöründe Identity servisi için xUnit ile yazılmış unit test var. 
Test diğer servislerin bağımlı olduğu JWT üretimini (TokenService) kontrol ediyor.
