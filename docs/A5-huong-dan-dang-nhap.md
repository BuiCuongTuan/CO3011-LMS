# A5 — Hướng dẫn đăng nhập email trường + OTP

Backend được viết bằng **TypeScript**, chạy trên **NestJS** với Express adapter. `AuthModule` dùng controller, service, guard và DTO/ValidationPipe; `DatabaseModule` cung cấp kết nối PostgreSQL qua dependency injection. JWT dùng `@nestjs/jwt`, email SMTP dùng `nodemailer`. API có tiền tố `http://localhost:3000/api/v1` khi chạy cục bộ.

## 1. Chuẩn bị backend

1. Tạo PostgreSQL database và cấu hình `DATABASE_URL`. Với database mới, chạy `database/schema.sql` rồi `database/seed.sql`. Với database đã có từ trước, chạy các migration còn thiếu theo [bảng migration](../backend/README.md#51-migration-cho-database-đã-có); riêng A5 cần `database/migrations/002_auth_otp_index.sql`.
2. Sao chép `backend/.env.example` thành `backend/.env`. Đặt `OTP_SECRET` và `JWT_SECRET` thành **hai chuỗi ngẫu nhiên khác nhau**, mỗi chuỗi ít nhất 32 ký tự. `ALLOWED_EMAIL_DOMAINS` mặc định là `hcmut.edu.vn`.
3. Trong `backend/`, chạy `npm.cmd ci` rồi `npm.cmd run dev`. API mở tại `http://localhost:3000`.

Trên Render dùng cấu hình [Brevo](deploy-free.md). Trong lúc phát triển, có thể đặt `MAIL_DRIVER=console`: mã OTP sẽ hiện ở terminal backend. Tài khoản phải tồn tại trong bảng `users` và không có trạng thái `DISABLED`. Có thể dùng email seed `sv.test@hcmut.edu.vn`.

## 2. Luồng đăng nhập

### Cấu hình Gmail SMTP

Backend hỗ trợ Gmail gửi OTP tới email trường hoặc Gmail cá nhân đã được tạo/import
trong bảng `users`. Email gửi SMTP và email đăng nhập là hai cấu hình độc lập;
không tự tạo tài khoản hoặc nâng quyền từ địa chỉ gửi email.

Trong `backend/.env` (hoặc Environment Variables của backend trên hosting):

```dotenv
MAIL_DRIVER=smtp
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-project@gmail.com
SMTP_PASSWORD=your-google-app-password
MAIL_FROM="HCMUT LMS <your-project@gmail.com>"
ALLOWED_EMAIL_DOMAINS=hcmut.edu.vn,gmail.com
```

Bật xác minh 2 bước và tạo App Password của Google, không dùng mật khẩu đăng nhập
Gmail. Backend tự loại khoảng trắng phân nhóm trong App Password của Gmail.
Cổng 465 dùng TLS trực tiếp; cổng 587 bắt buộc STARTTLS khi dùng Gmail.
Giữ `.env` ngoài Git. Sau khi đổi cấu hình, restart backend/redeploy.

Từ thư mục `backend`, kiểm tra kết nối/xác thực **không gửi email**:

```powershell
npm.cmd run mail:check
```

Kết quả `SMTP OK` chỉ xác nhận kết nối và thông tin đăng nhập SMTP, không chứng minh
email đến hộp thư. Để kiểm tra đầy đủ, đăng nhập trên UI bằng email có thật đã có
tài khoản, kiểm tra Inbox/Spam, nhập OTP trong 5 phút, tải lại trang để kiểm tra phiên.
Email ngoài miền cho phép, chưa có tài khoản, bị khóa hoặc vượt giới hạn giờ đều
không được gửi OTP dù API trả 202. Không dùng địa chỉ seed giả để kiểm tra gửi thật.
Không cần bật đăng nhập Gmail cá nhân nếu phạm vi triển khai chỉ cho email trường.

Nếu kiểm tra thất bại: `EAUTH`/535 thường liên quan App Password; `ETIMEDOUT` hoặc
`ECONNECTION` cần kiểm tra kết nối SMTP từ hosting. Xem log `OTP delivery failed`
khi gửi thất bại. OTP gửi lỗi bị vô hiệu hóa và không thể dùng đăng nhập.

Tham khảo: [Google App Passwords](https://support.google.com/mail/answer/185833?hl=en),
[Nodemailer SMTP](https://nodemailer.com/smtp).

### Bước 1 — Yêu cầu OTP

`POST /api/v1/auth/request-otp`

```json
{"email":"sv.test@hcmut.edu.vn"}
```

Nếu dữ liệu đúng định dạng, API trả `202 Accepted`:

```json
{"message":"Nếu email hợp lệ, mã đã được gửi."}
```

Phản hồi này **giống nhau** cho email có tài khoản, không có tài khoản, ngoài tên miền cho phép và email của tài khoản bị khóa. Vì vậy, `202` không khẳng định đã gửi email. Với `MAIL_DRIVER=console`, tìm dòng `[DEV OTP] sv.test@hcmut.edu.vn: 123456` trong terminal backend.

### Bước 2 — Xác thực OTP

`POST /api/v1/auth/verify-otp`

```json
{"email":"sv.test@hcmut.edu.vn","code":"123456"}
```

Thành công trả `200 OK`, body chứa `user` (ví dụ: `id`, `email`, `fullName`, `studentCode`, `role`, `status`) và header `Set-Cookie` cho `lms_token`. Cookie có `HttpOnly`, `SameSite=Lax`, thời hạn 8 giờ; ở production có thêm `Secure`. Tài khoản `INVITED` chuyển thành `ACTIVE` sau lần xác thực thành công đầu tiên.

### Bước 3 — Xem phiên hiện tại

`GET /api/v1/auth/me` yêu cầu cookie `lms_token` hoặc header `Authorization: Bearer <JWT>`. Thành công trả `200 OK` với body `{ "user": ... }`. Backend kiểm tra lại trạng thái tài khoản trong database ở **mỗi request**; tài khoản chuyển sang `DISABLED` sẽ nhận `401`.

### Bước 4 — Đăng xuất

`POST /api/v1/auth/logout` yêu cầu phiên hợp lệ, trả `204 No Content` và xóa cookie `lms_token` trên trình duyệt. JWT gửi bằng Bearer vẫn có hiệu lực tới khi hết hạn vì hiện chưa có danh sách thu hồi token.

## 3. Thử nhanh bằng PowerShell

Mở terminal khác sau khi backend đã chạy:

```powershell
$api = 'http://localhost:3000/api/v1/auth'
$email = 'sv.test@hcmut.edu.vn'
$requestBody = @{ email = $email } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "$api/request-otp" -ContentType 'application/json' -Body $requestBody

$code = Read-Host 'Nhập OTP từ terminal backend'
$verifyBody = @{ email = $email; code = $code } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "$api/verify-otp" -ContentType 'application/json' -Body $verifyBody -SessionVariable lmsSession

Invoke-RestMethod -Method Get -Uri "$api/me" -WebSession $lmsSession
Invoke-RestMethod -Method Post -Uri "$api/logout" -WebSession $lmsSession
```

`$lmsSession` giữ cookie giữa các lệnh. Sau đăng xuất, gọi lại `/me` với phiên đã được cập nhật sẽ nhận `401`.

## 4. Thông tin cho người làm frontend

- Gọi API tại `/api/v1/auth/...`. Nếu frontend chạy khác origin, đặt `FRONTEND_URL` trong `backend/.env` bằng đúng origin của frontend; CORS đã bật `credentials`.
- Khi gọi bằng `fetch`, dùng `credentials: 'include'` ở cả yêu cầu `verify-otp`, `/me` và `/logout` để trình duyệt nhận rồi gửi cookie.
- Cookie `HttpOnly` không đọc được bằng JavaScript. Dùng `/auth/me` để lấy thông tin người dùng sau khi tải lại trang; không cần lưu JWT vào `localStorage`.
- API có thể nhận Bearer token cho client ngoài trình duyệt, nhưng `verify-otp` **không trả token trong JSON**. Luồng frontend chuẩn là dùng cookie.

## 5. Giới hạn và mã lỗi

| Tình huống | Phản hồi |
|---|---|
| Email hoặc OTP sai định dạng | `400 VALIDATION_ERROR` |
| OTP sai, hết hạn, đã dùng hoặc tài khoản không hợp lệ | `401 UNAUTHORIZED` |
| Thiếu, sai hoặc hết hạn phiên; tài khoản bị vô hiệu hóa | `401 UNAUTHORIZED` |
| Quá giới hạn theo IP | `429 TOO_MANY_REQUESTS` |

OTP có 6 chữ số, hết hạn sau **5 phút**, chỉ dùng **một lần**, mặc định tối đa **5 lần nhập sai** qua `OTP_MAX_ATTEMPTS`. Mã mới hủy mã cũ. Mỗi email tối đa **5 yêu cầu OTP/giờ** theo mặc định; giới hạn này có thể đổi bằng `OTP_MAX_REQUESTS_PER_HOUR`. Giới hạn theo IP hiện được lưu trong bộ nhớ của từng tiến trình backend.

[OpenAPI](openapi.yaml) mô tả 5 route Auth, gồm [chuyển hồ sơ demo](demo-roles.md) cho email được cấu hình. Test A5 dùng PostgreSQL giả lập; suite backend còn có các bài tích hợp cần `TEST_DATABASE_URL`. Xem [bằng chứng kiểm thử](../tests/test-evidence.md) theo phiên bản.
