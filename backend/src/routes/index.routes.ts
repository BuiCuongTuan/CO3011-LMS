import { Router } from "express";
import { healthRoutes } from "./health.routes";
import { authRoutes } from "./auth.routes";
import { userRoutes } from "./user.routes";
import { courseRoutes } from "./course.routes";
import { materialRoutes } from "./material.routes";
import { assignmentRoutes } from "./assignment.routes";
import { submissionRoutes } from "./submission.routes";
import { reportRoutes } from "./report.routes";
import { notificationRoutes } from "./notification.routes";

export const router = Router();

router.use("/", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/courses", courseRoutes);
router.use("/", materialRoutes); // Chứa /materials và /files
router.use("/", assignmentRoutes); // Chứa /assignments
router.use("/", submissionRoutes); // Chứa /submissions
router.use("/", reportRoutes); // Chứa /submission-status và /gradebook
router.use("/notifications", notificationRoutes);
