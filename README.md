```
Eğitim Yönetim Platformu

Öğretmenlerin PDF formatında kurs yükleyip yönettiği, öğrencilerin bu kursları satın alıp indirebildiği, mikroservis mimarisiyle geliştirilmiş bir web platformu.

1. GİRİŞ
   Kayıt     → rol seç: öğretmen / öğrenci
			 → unique key: userid ve username
             → Identity → şifre hashler → PostgreSQL
   Login     → Identity → JWT üretimi 
   Açılışta  → token yok veya süresi dolmuş ise → /login ekranına yönlendirecek
             → token geçerli ise → ana sayfa
		                 öğretmen → kendi kursları
		                 öğrenci  → satın aldıkları

3. HER İSTEKTE;
   Frontend 		→ Bearer token → Gateway (:80) üzerinden erişim sağlanır.
   Gateway(nginx)   → /api/auth    → Identity
		            → /api/courses → Course
		            → /api/orders  → Order (3 farklı servis, nginx üzerinden)
   Servis  			→ identity'nin oluşturduğu token'ı kendisi doğrular 

4. ÖĞRETMEN 
   Ekle     → başlık, açıklama, fiyat, dosya
            → kontrol: dosya tipi ve boyut kontrolü eklendi
            → dosya: {kursId}.pdf ismiyle uploads klasörüne ve db (PostgreSQL) ye kaydedilir
   Düzenle / Sil → sadece kursun sahibi bu aksiyonları alabilir. doğrulama yapılmıştır
   Sil      → isDeletedFlag:true yapılır, dbden silinmez

5. ÖĞRENCİ 
   Kurslar           → henüz alınmamış kurslar görüntülenir
   Satın al          → Order → Course servisi ile haberleşir
	                 → sipariş ve kurs bilgisi db'ye kaydedilir (MongoDB)
	                 → unique index → aynı kurs 2 kez alınamaz
   Satın Aldıklarım  → Order'dan gelir (kurs silinse de görünür)

7. İNDİRME
   Course → yetki kontrolü
            öğretmen → kursun sahibi mi?
            öğrenci  → Order'a sor: "satın almış mı?"
          → PDF → indir (PC / telefon)

8. PROFİL
   Şifre değiştir → eski şifre doğru mu? → yeni şifre hash → kaydet

9. LOG  (her istekte, arka planda)
   Middleware → Log servisi 
   Seviye     → Error - Warning - Information
   Dosya      → logs/{servis}-{tarih}.log  (Docker volume)

10. UNIT TEST  (xUnit · IdentityService.Tests)
   Hedef    → TokenService (JWT üretimi)
   Testler
     ✓ token içeriği  → userId, fullName, role var mı?
     ✓ issuer / audience → Course ve Order'ın beklediğiyle aynı mı?
     ✓ süre      → 60 dk sonra geçersiz mi?
   Çalıştır → dotnet test  /  VS Test Explorer → Run All

ÖZET
   Gateway  → tek giriş kapısı
   Identity → kimlik
   Course   → kurs + dosya
   Order    → satın alma
   Log      → kayıt
   Her servisin kendi DB'si - servisler arası iletişim REST

```
```
**Gereksinim:** Docker Desktop

bash
1. cp .env.example .env
2. docker compose up -d --build

Tüm container'lar ayağa kalktıktan sonra:

	http://localhost -> Uygulama 
	http://localhost/swagger -> Tüm servislerin API dokümantasyonu 

Veritabanı tabloları servisler ilk açıldığında otomatik oluşturulur (EF Core migration'ları açılışta uygulanır).

## Servisler

**Identity:** .NET 10, EF Core, PostgreSQL 
**Course:** .NET 10, EF Core, PostgreSQL 
**Order:** Node.js, Express, TypeScript, MongoDB 
**Log:** Node.js, Express 
**Frontend:** React, TypeScript, React-Bootstrap 
**Gateway:** nginx 

## Kullanılan teknolojiler

**Backend:** .NET 10 (ASP.NET Core Web API, EF Core, Npgsql), Node.js 24 (Express 5, TypeScript, Mongoose) 
**Veritabanı:** PostgreSQL 17, MongoDB 8 
**Frontend:** React 19, TypeScript, React-Router, React-Bootstrap  
**Altyapı:** Docker, Docker Compose, nginx 
**Kimlik doğrulama:** JWT (HS256), BCrypt ile şifre hash'leme  
**Dokümantasyon:** Swagger UI 


## Loglama

Ayrı bir Log servisi (Node.js) var. Identity, Course ve Order servisleri, işledikleri her istek için Log servisine HTTP ile bir kayıt gönderir. 
Log servisi bu kayıtları kendi dosya sistemine, servis ve gün bazında ayrı dosyalara yazar.
Logları görmek için:
	Docker Desktop → Containers → log-service → Files → /app/logs.

## Test

services/IdentityService.Tests klasöründe Identity servisi için xUnit ile yazılmış unit test var. 
Test diğer servislerin bağımlı olduğu JWT üretimini (TokenService) kontrol ediyor. ```
