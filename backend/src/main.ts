import { app } from "./app";
import { authSecret } from "./models/otp";

const PORT = process.env.PORT || 3000;

authSecret("OTP_SECRET");
authSecret("JWT_SECRET");
if (process.env.NODE_ENV === "production" && (!process.env.MAIL_DRIVER || process.env.MAIL_DRIVER === "console")) {
  throw new Error("Configure MAIL_DRIVER=smtp or http in production");
}

app.listen(PORT, () => {
  console.log(`[LMS Server] Đang chạy tại: http://localhost:${PORT}`);
  console.log(
    `[LMS Healthcheck] Kiểm tra tại: http://localhost:${PORT}/api/v1/health`,
  );
});
