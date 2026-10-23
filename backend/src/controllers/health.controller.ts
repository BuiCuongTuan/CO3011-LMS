import { Request, Response, NextFunction } from "express";
import { db } from "../models/db";
import { AppError } from "../middleware/error.middleware";

// [INFRA] GET /api/v1/health — Kiểm tra tình trạng server và database
export const getHealth = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await db.query("SELECT 1");
    return res.status(200).json({
      status: "ok",
      db: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return next(
      new AppError(
        503,
        "SERVICE_UNAVAILABLE",
        "Cơ sở dữ liệu tạm thời không phản hồi.",
      ),
    );
  }
};
