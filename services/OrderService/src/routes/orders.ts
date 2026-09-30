import { Response, Router } from "express";
import { Request as JwtRequest } from "express-jwt";
import { authenticate, controlStudent } from "../auth";
import { getCourse } from "../courseRequest";
import { Order } from "../models/order";

export const ordersRouter = Router();

// bu routerdaki tüm endpointler doğrulama gerektiriyor
ordersRouter.use(authenticate);

// kurs satın alma endpointi. burayı sadece öğrenciler kullanabileceği için controlStudent kullanıldı
ordersRouter.post(
  "/",
  controlStudent,
  async (req: JwtRequest, res: Response) => {
    const courseId = req.body?.courseId;
    //ilgili kursa ait bilgiler dbden getirilir
    const course = await getCourse(courseId);
    
    if (!course || !courseId) {
      res.json({ message: "Kurs bulunamadı." });
      return;
    }

    //db ye burada kayıt atılır
    try {
      const order = new Order({
        studentId: req.auth!.userId,
        courseId: course.userId,
        courseTitle: course.title,
        courseDescription: course.description,
        teacherName: course.teacherName,
        fileName: course.fileName,
        price: course.price,
      });

      await order.save();
      res.json(order);
    } catch (err: any) {
      throw err;
    }
  },
);

// Öğrencinin satın aldığı kurslar
ordersRouter.get(
  "/mycourses",
  controlStudent,
  async (req: JwtRequest, res: Response) => {
    const orders = await Order.find({ studentId: req.auth!.userId }).sort({
      purchasedAt: "desc",
    });
    res.json(orders);
  },
);

// kursu indirmek için kursu satın almış olması gerekiyor. satın alma kontrolü burada yapıldı. course servisinde kullanılacak
ordersRouter.get("/check/:courseId", async (req: JwtRequest, res: Response) => {
  const order = await Order.exists({
    studentId: req.auth!.userId,
    courseId: req.params.courseId,
  });

  res.json({ purchased: order !== null });
});
