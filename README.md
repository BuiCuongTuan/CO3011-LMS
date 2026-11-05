# CO3011 LMS

Backend dùng NestJS (TypeScript) với Express adapter, PostgreSQL và các module `AuthModule`, `HealthModule`, `DatabaseModule`.

## A5: Đăng nhập email trường + OTP

Hướng dẫn chi tiết luồng đăng nhập và ví dụ gọi API: [docs/A5-huong-dan-dang-nhap.md](docs/A5-huong-dan-dang-nhap.md).

Module A5 gồm `POST /api/v1/auth/request-otp`, `POST /api/v1/auth/verify-otp`,
`GET /api/v1/auth/me` và `POST /api/v1/auth/logout`. Chỉ tài khoản đã được tạo
trong bảng `users` và có email thuộc `ALLOWED_EMAIL_DOMAINS` mới nhận OTP.

### Chạy cục bộ

1. Tạo PostgreSQL database và tài khoản đúng với `DATABASE_URL`. Chạy
   `database/schema.sql`, sau đó chạy `database/seed.sql` để có tài khoản demo.
   Với database đã có từ trước, chạy thêm
   `database/migrations/002_auth_otp_index.sql`.
2. Sao chép `.env.example` thành `backend/.env`. Thay `OTP_SECRET` và
   `JWT_SECRET` bằng **hai chuỗi ngẫu nhiên khác nhau**, mỗi chuỗi ít nhất 32 ký tự.
   Trong PowerShell có thể tạo bằng:

   ```powershell
   [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
   ```

3. Khởi chạy backend:

   ```powershell
   cd backend
   npm.cmd install
   npm.cmd run dev
   ```

4. Thử API từ một terminal khác. Với `MAIL_DRIVER=console`, OTP được in trong
   terminal backend. Dùng một email trong `database/seed.sql`, chẳng hạn
   `sv.test@hcmut.edu.vn`:

   ```powershell
   $api = 'http://localhost:3000/api/v1/auth'
   Invoke-RestMethod -Method Post -Uri "$api/request-otp" -ContentType 'application/json' -Body '{"email":"sv.test@hcmut.edu.vn"}'
   $code = Read-Host 'Nhap ma OTP in trong terminal backend'
   $body = @{ email = 'sv.test@hcmut.edu.vn'; code = $code } | ConvertTo-Json
   Invoke-RestMethod -Method Post -Uri "$api/verify-otp" -ContentType 'application/json' -Body $body -SessionVariable lmsSession
   Invoke-RestMethod -Uri "$api/me" -WebSession $lmsSession
   Invoke-RestMethod -Method Post -Uri "$api/logout" -WebSession $lmsSession
   ```

### Quy tắc xác thực

- OTP ngẫu nhiên 6 chữ số; database chỉ lưu HMAC-SHA256, không lưu mã rõ.
- Mã có hiệu lực 5 phút, tối đa 5 lần nhập sai và chỉ dùng một lần. Yêu cầu
  mã mới hủy mã cũ; mỗi email tối đa 5 yêu cầu/giờ theo mặc định.
- Có giới hạn theo IP cho hai endpoint OTP. `request-otp` trả cùng nội dung
  `202` cho email chưa có tài khoản hoặc ngoài tên miền được phép.
- Đăng nhập tạo JWT 8 giờ trong cookie `HttpOnly`, `SameSite=Lax`, `Secure`
  khi chạy production. API cũng nhận Bearer token. Mỗi request xác thực đọc
  lại trạng thái tài khoản; `DISABLED` bị từ chối ngay.
- `logout` xóa cookie trình duyệt. Bearer token đã phát hành vẫn có hiệu lực
  tới khi hết hạn; nếu cần thu hồi ngay, phải thêm cơ chế lưu phiên/denylist.
- `MAIL_DRIVER=smtp` dùng `SMTP_HOST`, `SMTP_PORT`, tùy chọn `SMTP_USER`,
  `SMTP_PASSWORD`, và `MAIL_FROM`. `MAIL_DRIVER=http` POST JSON
  `{from,to,subject,text}` tới `MAIL_API_URL` với `MAIL_API_KEY`. Adapter HTTP
  cần khớp hợp đồng của nhà cung cấp email trước khi triển khai.

### Kiểm thử

```powershell
cd backend
npm.cmd test
npm.cmd run build
```

Kiểm thử HTTP của A5 dùng PostgreSQL giả lập trong bộ test để kiểm tra luồng
và các quy tắc bảo mật. Chưa có kiểm thử tích hợp với PostgreSQL thật trong môi
trường này; cần chạy lại với database thật trước khi đưa lên production.

## A6 và A10: Quản lý tài khoản, chấm điểm và phản hồi

Đã triển khai `UsersModule`, `GradingModule` và kết nối frontend bằng API,
đăng nhập OTP thật, cookie HttpOnly và kiểm tra quyền phía backend.
Xem [hướng dẫn cấu hình, migration và chạy thử A6/A10](docs/A6-A10-huong-dan.md).

Các module A7/A8/A9/A11/A12 chưa được triển khai đầy đủ; màn hình tương ứng
vẫn còn dữ liệu minh họa. A10 có fixture bài nộp để thử độc lập với A9.
