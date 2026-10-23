import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";
import { AppError } from "./error.middleware";
import { AuthUser } from "./role.middleware";
import { db } from "../models/db";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    let token = req.cookies?.lms_token;

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(
        new AppError(
          401,
          "UNAUTHORIZED",
          "Phiên đăng nhập đã hết hạn hoặc không tồn tại.",
        ),
      );
    }

    const secret =
      process.env.JWT_SECRET || "lms_super_secret_key_at_least_32_chars_2026";
    const decoded = jwt.verify(token, secret) as { userId: number };

    const { rows } = await db.query(
      'SELECT id, email, full_name AS "fullName", student_code AS "studentCode", role, status FROM users WHERE id = $1',
      [decoded.userId],
    );

    if (rows.length === 0 || rows[0].status !== "ACTIVE") {
      return next(
        new AppError(
          401,
          "UNAUTHORIZED",
          "Tài khoản không tồn tại hoặc đã bị vô hiệu hóa.",
        ),
      );
    }

    req.user = rows[0] as AuthUser;
    next();
  } catch (error) {
    return next(new AppError(401, "UNAUTHORIZED", "Mã xác thực không hợp lệ."));
  }
};
