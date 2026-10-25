import { Request, Response, NextFunction } from "express";
import { AppError } from "./error.middleware";

export type Role = "ADMIN" | "LECTURER" | "STUDENT";

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  studentCode: string | null;
  role: Role;
  status: "INVITED" | "ACTIVE" | "DISABLED";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const requireRole = (...allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(
        new AppError(401, "UNAUTHORIZED", "Vui lòng đăng nhập để tiếp tục."),
      );
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          "FORBIDDEN",
          "Bạn không có quyền thực hiện thao tác này.",
        ),
      );
    }
    next();
  };
};
