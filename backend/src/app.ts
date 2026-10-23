import * as express from "express";
import * as cookieParser from "cookie-parser";
import * as cors from "cors";
import { router } from "./routes/index.routes";
import { errorHandler } from "./middleware/error.middleware";

export const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Định tuyến API với tiền tố /api/v1
app.use("/api/v1", router);

// Bắt lỗi 404 cho đường dẫn không tồn tại
app.use((_req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Không tìm thấy tài nguyên yêu cầu.",
    },
  });
});

// Middleware xử lý lỗi tập trung
app.use(errorHandler);
