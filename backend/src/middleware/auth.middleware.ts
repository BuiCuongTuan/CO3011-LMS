import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";
import { AppError } from "./error.middleware";
import { AuthUser } from "./role.middleware";
import { db } from "../models/db";
import { authSecret } from "../models/otp";

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const bearer = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
  const token = bearer || req.cookies?.lms_token;
  if (!token) {
    return next(new AppError(401, "UNAUTHORIZED", "Vui lòng đăng nhập để tiếp tục."));
  }

  let userId: number;
  try {
    const decoded = jwt.verify(token, authSecret("JWT_SECRET"));
    if (typeof decoded === "string" || !Number.isSafeInteger(decoded.userId) || decoded.userId <= 0) {
      throw new Error("Invalid token payload");
    }
    userId = decoded.userId;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError ||
        (error instanceof Error && error.message === "Invalid token payload")) {
      return next(new AppError(401, "UNAUTHORIZED", "Mã xác thực không hợp lệ hoặc đã hết hạn."));
    }
    return next(error);
  }

  try {
    const { rows } = await db.query(
      'SELECT id, email, full_name AS "fullName", student_code AS "studentCode", role, status FROM users WHERE id = $1',
      [userId],
    );
    if (!rows.length || rows[0].status !== "ACTIVE") {
      return next(new AppError(401, "UNAUTHORIZED", "Tài khoản không còn hoạt động."));
    }
    req.user = { ...rows[0], id: Number(rows[0].id) } as AuthUser;
    return next();
  } catch (error) {
    return next(error);
  }
}
