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
```

`npm test` tự build và chạy 23 test/subtest nhanh của A5 và quiz: DTO, chấm điểm,
transaction và HTTP với CSDL giả lập. Không cần Docker hoặc PostgreSQL đang chạy.

`npm run test:integration` tự build, dựng PostgreSQL 16 trong Docker, chạy 38
test/subtest CSDL, migration và E2E, rồi dọn container/network kể cả khi test lỗi.
Các npm scripts dùng Node, không yêu cầu PowerShell; cần Docker Engine/Compose
đang hoạt động cho integration.

```powershell
npm.cmd run test:integration
```

Schema chung hiện có lỗi enum membership ngoài quiz. Mặc định integration giữ
nguyên schema và báo lỗi; để tạm kiểm tra phần quiz với điều chỉnh chỉ trong
schema test, dùng tùy chọn rõ ràng:

```powershell
npm.cmd run test:integration -- --allow-schema-compatibility
```

Nếu Docker Hub lỗi DNS, có thể chọn image cache đã dùng khi kiểm thử:

```powershell
npm.cmd run test:integration -- --image mirror.gcr.io/library/postgres:16-alpine --allow-schema-compatibility
```

Frontend A8b/A9b có menu **Trắc nghiệm** cho sinh viên và giảng viên;
giảng viên có luồng tạo quiz nháp → soạn/lưu câu hỏi → công bố.
Module dùng API quiz thật; login chung và trang tổng quan giữ nguyên. Có thể test
riêng bằng Docker demo + `npm run demo:quiz` trong backend và `npm run dev:quiz`
trong frontend: giữ giao diện/login mẫu ban đầu, mở menu Trắc nghiệm;
A5/A7/A8a giả lập, quiz/guard/role/membership/CSDL chạy thật.
Không cần chờ các module khác. Hướng dẫn và ranh giới fixture nằm ở mục 14.

Chi tiết phạm vi, migration và demo API/frontend: [docs/A8b-A9b-backend.md](docs/A8b-A9b-backend.md).
A8b/A9b được triển khai trong `backend/src/quiz`; các module nghiệp vụ khác ngoài
A5 và quiz hiện vẫn là khung file.
