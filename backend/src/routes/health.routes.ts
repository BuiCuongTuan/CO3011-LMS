import { Router } from "express";
import { getHealth } from "../controllers/health.controller";

export const healthRoutes = Router();

// GET /api/v1/health
healthRoutes.get("/health", getHealth);
