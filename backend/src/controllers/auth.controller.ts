import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";
import { AppError } from "../middleware/error.middleware";
import { requestOtp as issueOtp, verifyOtp as consumeOtp } from "../models/auth.model";
import { authSecret, isAllowedEmail, normalizeEmail, SESSION_LIFETIME_MS } from "../models/otp";

const accepted = { message: "Nếu email hợp lệ, mã đã được gửi." };
const invalidOtp = () => new AppError(401, "UNAUTHORIZED", "Email hoặc mã xác thực không hợp lệ.");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatedEmail(value: unknown): string {
  if (typeof value !== "string" || value.length > 255 || !emailPattern.test(value.trim())) {
    throw new AppError(400, "VALIDATION_ERROR", "Email không hợp lệ.", [
      { field: "email", message: "Cần cung cấp địa chỉ email hợp lệ." },
    ]);
  }
  return normalizeEmail(value);
}

export async function requestOtp(req: Request, res: Response, next: NextFunction) {
  try {
    const email = validatedEmail(req.body?.email);
    if (isAllowedEmail(email)) await issueOtp(email);
    return res.status(202).json(accepted);
  } catch (error) {
    return next(error);
  }
}

export async function verifyOtp(req: Request, res: Response, next: NextFunction) {
  try {
    const email = validatedEmail(req.body?.email);
    const code = req.body?.code;
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
      throw new AppError(400, "VALIDATION_ERROR", "Mã xác thực phải gồm 6 chữ số.", [
        { field: "code", message: "Mã xác thực phải gồm 6 chữ số." },
      ]);
    }
    if (!isAllowedEmail(email)) throw invalidOtp();
    const secret = authSecret("JWT_SECRET");
    const user = await consumeOtp(email, code);
    if (!user) throw invalidOtp();
    const token = jwt.sign({ userId: user.id }, secret, { expiresIn: "8h" });
    res.cookie("lms_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: SESSION_LIFETIME_MS,
      path: "/",
    });
    return res.status(200).json({ user });
  } catch (error) {
    return next(error);
  }
}

export function logout(_req: Request, res: Response) {
  res.clearCookie("lms_token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return res.status(204).send();
}

export function getCurrentUser(req: Request, res: Response) {
  return res.status(200).json({ user: req.user });
}
