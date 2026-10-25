import { Router } from "express";
import { healthRoutes } from "./health.routes";
import { authRoutes } from "./auth.routes";

export const router = Router();

router.use("/", healthRoutes);
router.use("/auth", authRoutes);
