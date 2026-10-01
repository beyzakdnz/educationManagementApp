import express from "express";
import mongoose from "mongoose";
import { NextFunction, Request, Response } from "express";
import { ordersRouter } from "./routes/orders";  

const app = express();
const port = Number(process.env.PORT);
const mongoDbUrl = process.env.MONGO_URL!;

app.use(express.json());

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

