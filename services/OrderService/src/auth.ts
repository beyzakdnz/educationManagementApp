import { NextFunction, Response } from "express";
import { expressjwt, Request as JwtRequest } from "express-jwt";

//express jwt kütüphanesi verilen token bilgilerini expressin request tipine otomatik olarak yazar (request.auth) 
export const authenticate = expressjwt({
  secret: process.env.JWT_SECRET!,
  algorithms: ["HS256"],
  issuer: process.env.JWT_ISSUER,
  audience: process.env.JWT_AUDIENCE,
});

//claimde okunan role yetkisi burada kontrol edilir
export function controlRole(role: "Teacher" | "Student") {
  return (req: JwtRequest, res: Response, next: NextFunction) => {
    if (req.auth?.role !== role) {
      res.status(403).json({ message: "Bu işlem için yetkiniz yok." });
      return;
    }

    next();
  };
}