import express from "express";
import mongoose from "mongoose";
import { NextFunction, Request, Response } from "express";
import { ordersRouter } from "./routes/orders";
import swaggerDocument from "./swagger-output.json";

const app = express();
const port = Number(process.env.PORT);
const mongoDbUrl = process.env.MONGO_URL!;
const logServiceUrl = process.env.LOG_SERVICE_URL;

app.use(express.json());

// swagger dokümanı
app.get("/swagger.json", (req, res) => {
  res.json(swaggerDocument);
});

app.use((req, res, next) => {
  // finish .NET'teki await next() gibi istek bittiğinde çalışır
  res.on("finish", () => {
    if (!logServiceUrl) return;

    let title = "Information";
    if (res.statusCode >= 500) {
      title = "Error";
    } else if (res.statusCode >= 400) {
      title = "Warning";
    }

    fetch(`${logServiceUrl}/logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service: "order-service",
        title: title,
        message: `${req.method} ${req.originalUrl} ${res.statusCode}`,
      }),
    }).catch(() => {
    });
  });

  next();
});

app.get("/health", (req, res) => {
  res.send("Healthy");
});

app.use("/api/orders", ordersRouter);  

// Express middleware'in exception handle olduğunu parametre sayısından anlıyor. ilk parametre:err
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err.name === "UnauthorizedError") {
    res.status(401).json({ message: "Geçersiz veya yanlış token." });
    return;
  }
  next(err);
});

async function start() {
  await mongoose.connect(mongoDbUrl);
  console.log("MongoDB bağlantısı kuruldu");
  app.listen(port, () => {
    console.log(`Order service ${port} portunda çalışıyor`);
  });
}

start().catch((err) => {
  console.error("Servis başlatılamadı", err);
  process.exit(1);
});

