import { app } from "./app";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[LMS Server] Đang chạy tại: http://localhost:${PORT}`);
  console.log(
    `[LMS Healthcheck] Kiểm tra tại: http://localhost:${PORT}/api/v1/health`,
  );
});
