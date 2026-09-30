import express from "express";
import mongoose from "mongoose";

const app = express();
const port = Number(process.env.PORT);
const mongoDbUrl = process.env.MONGO_URL!;
app.use(express.json());

app.get("/health", (req, res) => {
    res.send("Healthy");
});

