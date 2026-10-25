import { Router } from "express";
import { getCurrentUser, logout, requestOtp, verifyOtp } from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";
import { limitAuthRequests } from "../middleware/rate-limit.middleware";

export const authRoutes = Router();

authRoutes.post("/request-otp", limitAuthRequests(20, 60 * 60 * 1000), requestOtp);
authRoutes.post("/verify-otp", limitAuthRequests(30, 15 * 60 * 1000), verifyOtp);
authRoutes.post("/logout", authenticate, logout);
authRoutes.get("/me", authenticate, getCurrentUser);
