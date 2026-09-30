import { Schema, model } from "mongoose";

// sipariş nesnesinin alanlarını tanımlıyoruz. class gibi düşünülebilir. shema kullanılmasının sebebi mongoose standartı
const orderSchema = new Schema(
  {
    studentId: { type: String, required: true },
    courseId: { type: String, required: true },
    courseTitle: { type: String, required: true },
    courseDescription: { type: String, required: true },
    teacherName: { type: String, required: true },
    fileName: { type: String, required: true },
    price: { type: Number, required: true },
  },
  {
    timestamps: { createdAt: "purchasedDate", updatedAt: false },
    versionKey: false,
  }
);

export const Order = model("Order", orderSchema);