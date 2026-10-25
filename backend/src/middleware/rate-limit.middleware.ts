import { Request, Response, NextFunction } from "express";
import { AppError } from "./error.middleware";

const windows = new Map<string, { count: number; expires: number }>();

export function limitAuthRequests(max: number, durationMs: number) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = `${req.path}:${req.ip}`;
    if (windows.size > 10_000) {
      for (const [candidate, window] of windows) {
        if (window.expires <= now) windows.delete(candidate);
      }
      if (windows.size > 10_000 && !windows.has(key)) {
        return next(new AppError(429, "TOO_MANY_REQUESTS", "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau."));
      }
    }
    const window = windows.get(key);
    if (!window || window.expires <= now) {
      windows.set(key, { count: 1, expires: now + durationMs });
      return next();
    }
    if (window.count >= max) {
      return next(new AppError(429, "TOO_MANY_REQUESTS", "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau."));
    }
    window.count += 1;
    return next();
  };
}
