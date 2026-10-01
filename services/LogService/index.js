const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.json());

const port = 4000;
const logFolder = "logs";

// log klasörü yoksa oluşturur
fs.mkdirSync(logFolder, { recursive: true });

// diğer servisler log kayıtlarını buraya gönderecek
app.post("/logs", (req, res) => {
  const service = req.body.service; // servis adı
  const title = req.body.title; //başlık
  const message = req.body.message; //mesaj

  const now = new Date().toISOString();   
  const today = now.substring(0, 10);     

  // her servisin her gün için ayrı bir dosyası olacak
  const fileName = path.join(logFolder, `${service}-${today}.log`);

  const satir = `${now} - ${level} - ${message}\n`;

  // dosya yoksa oluştur varsa sonuna ekle
  fs.appendFile(fileName, satir, (err) => {
    if (err) console.error("Log yazılamadı:", err);
  });

  res.end();
});

app.listen(port, () => {
  console.log(`Log service ${port} portunda çalışıyor`);
});