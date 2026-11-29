# Tiêu đề PR

feat(auth): triển khai đăng nhập email trường bằng OTP trên NestJS

# Mô tả PR

## Mục tiêu

Triển khai module xác thực A5 phía backend theo kiến trúc NestJS để người dùng đã có tài khoản đăng nhập bằng email trường và mã OTP.

## Thay đổi chính

- Thêm 4 API: `POST /auth/request-otp`, `POST /auth/verify-otp`, `GET /auth/me` và `POST /auth/logout` dưới tiền tố `/api/v1`.
- Chuyển backend Express Router cũ sang NestJS với `AppModule`, `AuthModule`, `HealthModule`, `DatabaseModule`, controller, service, guard, DTO/ValidationPipe và exception filter. Giữ nguyên URL và dạng phản hồi API.
- OTP gồm 6 chữ số, chỉ lưu bản băm HMAC-SHA256, hết hạn sau 5 phút, dùng một lần; yêu cầu mã mới sẽ hủy mã cũ.
- Giới hạn tối đa 5 lần nhập sai cho mỗi mã, 5 yêu cầu OTP mỗi giờ theo email và giới hạn theo IP. API yêu cầu OTP trả phản hồi chung để tránh dò tài khoản.
- Sau khi xác thực thành công, cấp JWT 8 giờ qua cookie `HttpOnly`, `SameSite=Lax` (`Secure` ở production). Middleware cũng nhận Bearer token và kiểm tra lại trạng thái tài khoản trong database trên mỗi request.
- Hỗ trợ gửi OTP qua `console` khi phát triển, SMTP hoặc HTTP khi triển khai; bổ sung biến môi trường mẫu và chỉ mục cho bảng `otp_codes`.
- Bổ sung tài liệu chạy và thử luồng đăng nhập tại `docs/A5-huong-dan-dang-nhap.md`.

PR chỉ thay đổi backend, database và tài liệu; không thay đổi frontend.

## Kiểm thử

- `cd backend && npm.cmd test`: 2/2 bài kiểm thử đạt trên ứng dụng NestJS, gồm luồng HTTP đăng nhập, mã dùng lại, khóa sau 5 lần sai, mã hết hạn, tài khoản bị vô hiệu hóa và giới hạn yêu cầu.
- `cd backend && npm.cmd run build`: thành công.
- Kiểm thử HTTP hiện dùng database giả lập. Cần chạy kiểm thử tích hợp với PostgreSQL thật khi có môi trường chạy.

## Cấu hình cần thiết

Sao chép `backend/.env.example` thành `backend/.env`, cấu hình `DATABASE_URL`, `OTP_SECRET`, `JWT_SECRET` và `MAIL_DRIVER`. Với database đã tồn tại, chạy `database/migrations/002_auth_otp_index.sql`.
