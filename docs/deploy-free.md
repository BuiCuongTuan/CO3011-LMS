# Deploy LMS miễn phí: Render + Supabase + Brevo

Một Render Web Service phục vụ cả React build và NestJS ở cùng origin:

```text
https://<service>.onrender.com/        -> frontend/dist
https://<service>.onrender.com/api/v1/ -> NestJS
                                        | PostgreSQL (Supabase Session pooler)
                                        | Supabase Storage bucket PRIVATE
                                        | Brevo HTTPS API (OTP)
```

Local vẫn chạy như cũ: Gmail SMTP và lưu file trên đĩa. Không cần đổi `.env` local
đang dùng để triển khai cloud. Không chạy migration/seed khi service tự khởi động.

## 1. Tài khoản và giới hạn Free

- Render: chọn **Free** cho Web Service. `render.yaml` không tạo DB Render hoặc disk trả phí.
  Free ngủ sau 15 phút không có truy cập, có cold start, không giữ file đĩa qua restart
  và chặn SMTP 465/587. Vì vậy triển khai này dùng Brevo HTTP và Supabase Storage.
- Supabase: chọn **Free**. Lưu DB và file trong hạn mức tài khoản; Storage Free hiện
  có 1 GB. Theo dõi dung lượng và lưu backup trước buổi bàn giao. Project có thể
  tạm dừng khi không hoạt động lâu ngày.
- Brevo: chọn **Free**, có 300 email/ngày. Cần xác minh sender và được kích hoạt
  transactional sending. Việc API nhận email không bảo đảm thư vào Inbox; kiểm tra
  log giao thư, bounce, Spam trên địa chỉ nhận thật.
- Không bật upgrade, add-on hoặc dịch vụ trả phí. Hạn mức/điều khoản có thể thay đổi;
  kiểm tra dashboard của từng tài khoản trước khi xác nhận tạo tài nguyên.

## 2. Supabase: khởi tạo project mới

1. Tạo project **Free**, lưu mật khẩu database trong trình quản lý mật khẩu.
2. SQL Editor: chạy `database/schema.sql` **một lần trên database chưa có bảng LMS**.
   Đây là schema hiện hành, đã có các ràng buộc quiz và lớp học; không chạy tiếp các
   migration dành cho DB cũ chỉ vì tên file có số lớn hơn.
3. Chạy `database/deploy/supabase.sql`. Script bật RLS/thu hồi quyền truy cập trực tiếp
   của `anon`/`authenticated` trên các bảng/view LMS và tạo bucket `lms-files` private,
   tối đa 50 MB/file. Backend dùng DB role `postgres` và Storage service-role key;
   tài khoản LMS không phải tài khoản Supabase Auth.
4. Mở `database/deploy/bootstrap-admin.sql`, thay hai placeholder email/họ tên bằng
   thông tin thật. Email phải thuộc `ALLOWED_EMAIL_DOMAINS`. Chạy một lần để tạo
   admin `INVITED`; đăng nhập OTP lần đầu sẽ chuyển thành `ACTIVE`.
5. **Không chạy `database/seed.sql` trên dữ liệu cần giữ:** file này có TRUNCATE.
   Bộ seed local có email/file giả, không phải dữ liệu bàn giao cloud.

Sau khi đăng nhập admin cloud, tạo/import tài khoản GV/SV, môn/lớp bằng UI; dùng
email thật, upload lại tài liệu và bài tập từ giao diện. DB cloud không tự sao chép
DB local. File local có đường dẫn `uploads/...` cũng không tự chuyển lên Storage.
Nếu cần di chuyển dữ liệu local đang có, lập bản backup và thực hiện migration dữ liệu
riêng trước khi cho người khác sử dụng, không reset DB bằng seed.

Lấy các cấu hình:

| Biến backend | Nguồn |
|---|---|
| `DATABASE_URL` | Connect -> Session pooler, cổng 5432, user `postgres.<project-ref>` |
| `SUPABASE_URL` | Project URL, ví dụ `https://<project-ref>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Legacy `service_role` API key, chỉ dùng backend; không dùng anon key |
| `SUPABASE_STORAGE_BUCKET` | `lms-files` |

Session pooler hỗ trợ IPv4 và các transaction đang có trong ứng dụng. URL-encode
các ký tự đặc biệt của mật khẩu trong connection string.

Đặt `DATABASE_SSL=true` để bật TLS có kiểm tra chứng chỉ. Nếu Supabase yêu cầu CA
riêng, tải root certificate trong dashboard và đặt PEM vào `DATABASE_SSL_CA`
(dùng `\n` cho các dòng). Khi dùng biến CA này, bỏ `sslmode`/`sslrootcert` khỏi URL
để tham số URL không ghi đè cấu hình TLS. Không sửa thành `rejectUnauthorized=false`.

Không tạo policy public read trên bucket hoặc cho anon đọc bảng LMS. Backend kiểm
tra quyền môn/bài nộp rồi mới stream file; service-role key không được gửi ra browser.

## 3. Brevo: kích hoạt gửi OTP

1. Đăng ký Free, hoàn thành các bước kích hoạt transactional email của tài khoản.
2. Tạo và xác minh một sender (địa chỉ email thật bạn quản lý).
3. Tạo **API key**, không dùng SMTP key hoặc Gmail App Password.
4. Cấu hình:

```dotenv
MAIL_DRIVER=brevo
BREVO_API_KEY=<API key>
MAIL_FROM=<email sender đã xác minh>
MAIL_FROM_NAME=HCMUT LMS
```

`MAIL_FROM` với Brevo là email thuần, ví dụ `team@gmail.com`, **không** phải
`HCMUT LMS <team@gmail.com>`. Adapter dùng đúng hợp đồng `sender`, `to`,
`textContent` và header `api-key` tại `https://api.brevo.com/v3/smtp/email`.
Không đổi `MAIL_DRIVER=http` rồi chỉ trỏ URL sang Brevo: adapter HTTP chung có hợp
đồng khác. Gửi thất bại sẽ vô hiệu hóa OTP; API vẫn phản hồi chung để tránh lộ
danh sách tài khoản. Xem log backend và Transactional logs của Brevo khi có lỗi.

Với sender Gmail chưa có tên miền riêng, Brevo có thể thay miền người gửi thành
`brevosend.com`. Kiểm tra giao thư thật trước khi bàn giao; không giả mạo miền trường
mà nhóm không có quyền xác thực DNS. Không cần bật Supabase Auth email/SMTP.

## 4. Build và kiểm tra trước khi push

Từ thư mục gốc repo, với Node 22 và npm:

```powershell
npm.cmd run build:deploy
npm.cmd test
```

`build:deploy` cài đúng lockfile của FE/BE và build cả hai. `npm test` chạy backend;
test dùng PostgreSQL được skip nếu không đặt `TEST_DATABASE_URL`. Để chạy đầy đủ,
đặt biến đó tới **database local/test** cho phép tạo schema tạm; tuyệt đối không
dùng URL production. Bộ cloud integration dùng PostgreSQL thật trong schema riêng,
giả lập API Supabase và kiểm tra tải file sau restart. Nó không gửi email thật.

Nếu thử phục vụ bản build local, đặt `SERVE_FRONTEND=true` cho tiến trình backend
rồi chạy `npm.cmd start` ở gốc. Mở cổng backend 3000. Khi quay lại Vite dev bình
thường có thể bỏ biến này. Không dùng Vite dev server trên Render.

Commit/push source và lockfile, `render.yaml`, các file cấu hình mẫu. Không commit
`.env`, API key, App Password hoặc thư mục uploads. Các file `.env.*` thật đã được
ignore, chỉ giữ lại `backend/.env.example`/`backend/.env.production.example`.

## 5. Render Blueprint

1. Render -> New -> Blueprint -> kết nối repository/nhánh muốn deploy.
2. Chọn `render.yaml` ở gốc. Xác nhận chỉ có một Web Service **Free**.
3. Nhập các trường `sync: false`: `DATABASE_URL`, `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY`, `BREVO_API_KEY`, `MAIL_FROM`.
4. Blueprint tạo riêng `OTP_SECRET`/`JWT_SECRET`; giữ các secret ổn định qua deploy.
   Thay secret làm OTP/phiên cũ không còn hợp lệ.
5. Kiểm tra Environment:

| Biến | Giá trị |
|---|---|
| `NODE_VERSION` | `22` |
| `NODE_ENV` | `production` |
| `SERVE_FRONTEND` | `true` |
| `VITE_API_BASE_URL` | `/api/v1` (biến lúc build, không phải secret) |
| `STORAGE_DRIVER` | `supabase` |
| `DATABASE_SSL` | `true` |
| `MAIL_DRIVER` | `brevo` |
| `ALLOWED_EMAIL_DOMAINS` | `hcmut.edu.vn`; thêm `,gmail.com` chỉ khi cần người dùng Gmail |
| `DEMO_ACCOUNT_EMAILS` | `cuong.bui789tuan@hcmut.edu.vn,tam.nguyen272@hcmut.edu.vn` để bật chuyển ba vai trò demo; để trống để tắt |

Render tự cấp `PORT`, `RENDER` và `RENDER_EXTERNAL_URL`. Backend tự dùng hostname
Render cho CORS nếu không đặt `FRONTEND_URL`. Với custom domain, đặt
`FRONTEND_URL=https://<domain>`. Frontend và API phải ở cùng site để giữ cookie
`SameSite=Lax`; cookie production có `Secure` và `HttpOnly`.

Nếu tạo Web Service thủ công: Root Directory để trống, Build Command
`npm run build:deploy`, Start Command `npm start`, Health Check Path
`/api/v1/health`, chọn Free, nhập các biến tương tự template
`backend/.env.production.example`. Không đặt Root Directory thành `backend`
vì build cần cả frontend.

Backend từ chối chạy cấu hình Render dùng disk local hoặc SMTP. Khi bật Storage
cloud, startup kiểm tra bucket truy cập được và private; thiếu key/bucket sẽ lỗi
trước khi nhận người dùng. Không cần mua tên miền, dùng subdomain Render cấp sẵn.

## 6. Kiểm tra bản online

- `/api/v1/health` trả `status: ok`, `db: connected`.
- `/` và refresh trực tiếp đường dẫn trang con trả UI; `/api/v1/missing` trả JSON 404,
  không trả HTML.
- Admin thật nhận OTP, đăng nhập; refresh vẫn giữ phiên; logout kết thúc phiên browser.
- Tạo/import GV/SV đúng vai trò; kiểm tra người dùng ngoài môn không tải được tài liệu
  hoặc bài nộp của người khác.
- Upload tài liệu, file đề, bài nộp; tải/preview PDF; chấm và xem điểm.
- Restart/manual deploy lại Render rồi kiểm tra các file đã upload vẫn tải được.
- Kiểm tra bằng điện thoại/4G hoặc trình duyệt ẩn danh, không chỉ browser đang đăng nhập.
- Gửi giảng viên URL, email tài khoản được tạo sẵn, hướng dẫn OTP và lưu ý cold start.
  Giảng viên dùng OTP trong hộp thư của mình, không dùng tài khoản seed giả.

## Nguồn chính thức

- [Render Free](https://render.com/docs/free)
- [Render Blueprint](https://render.com/docs/blueprint-spec)
- [Supabase connection modes](https://supabase.com/docs/guides/database/connecting-to-postgres)
- [Supabase Storage](https://supabase.com/docs/guides/storage)
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Brevo transactional email API](https://developers.brevo.com/reference/send-transac-email)


## Cập nhật assignment/submission trên database đã có dữ liệu

Trước khi triển khai phiên bản hỗ trợ gửi lại bài FILE an toàn khi mất mạng,
chạy `database/migrations/006_file_submission_request_id.sql` trong SQL Editor
của database đang dùng. Script thêm `submissions.request_id` (UUID nullable) và
unique index theo assignment/sinh viên/request; không thay đổi các lần nộp cũ.
Có thể chạy lại. Không chạy lại `schema.sql` hoặc seed trên database đang có dữ liệu.
Database mới tạo từ `schema.sql` hiện hành đã có cột và ràng buộc này.
