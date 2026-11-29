# CO3011 LMS

Deploy miễn phí với Render + Supabase + Brevo: [hướng dẫn triển khai](docs/deploy-free.md).
Có sẵn `render.yaml`, build/start scripts ở thư mục gốc và cấu hình mẫu
`backend/.env.production.example`. Chế độ local tiếp tục dùng Gmail SMTP và file trên đĩa.

Chuyển đủ ba vai trò với một lần đăng nhập OTP cho tài khoản demo của Cường và
thầy Tâm: [hướng dẫn bật chuyển vai trò](docs/demo-roles.md).

Backend dùng NestJS (TypeScript) với Express adapter, PostgreSQL và các module `AuthModule`, `HealthModule`, `DatabaseModule`.

## A5: Đăng nhập email trường + OTP

Hướng dẫn chi tiết luồng đăng nhập và ví dụ gọi API: [docs/A5-huong-dan-dang-nhap.md](docs/A5-huong-dan-dang-nhap.md).

Module A5 gồm `POST /api/v1/auth/request-otp`, `POST /api/v1/auth/verify-otp`,
`GET /api/v1/auth/me` và `POST /api/v1/auth/logout`. Chỉ tài khoản đã được tạo
trong bảng `users` và có email thuộc `ALLOWED_EMAIL_DOMAINS` mới nhận OTP.

### Chạy cục bộ

1. Tạo PostgreSQL database và tài khoản đúng với `DATABASE_URL`. Chạy
   `database/schema.sql`, sau đó chạy `database/seed.sql` để có tài khoản demo và (tùy chọn) `database/seed-demo.sql` để có thêm đủ các trường hợp bài nộp/quiz/lớp học phần để thử giao diện.
   Khi chạy PostgreSQL bằng Docker (`backend/docker-compose.yml`), cả ba file được nạp tự động và `seed-demo.sql` **luôn** được nạp.
   Với database đã có từ trước, chạy các migration còn thiếu theo
   [bảng migration](backend/README.md#51-migration-cho-database-đã-có) (002 → 006).
2. Sao chép `backend/.env.example` thành `backend/.env`. Thay `OTP_SECRET` và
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

`npm test` tự build và chạy các test/subtest nhanh của A5 và quiz: DTO, chấm điểm,
transaction và HTTP với CSDL giả lập. Không cần Docker hoặc PostgreSQL đang chạy.

`npm run test:integration` tự build, dựng PostgreSQL 16 trong Docker, chạy 38
test/subtest CSDL, migration và E2E, rồi dọn container/network kể cả khi test lỗi.
Các npm scripts dùng Node, không yêu cầu PowerShell; cần Docker Engine/Compose
đang hoạt động cho integration.

```powershell
npm.cmd run test:integration
```

`database/schema.sql` đã dùng kiểu `user_role` cho `course_members.member_role`,
và DB cũ được chuyển bằng `003_member_role_type.sql`. Riêng fixture test
`backend/src/quiz/testing/legacy-full-schema.sql` vẫn dùng enum `member_role` cũ,
nên chạy mặc định sẽ lỗi 42804 ở bước nạp fixture (BUG-02, lỗi của fixture, không
ảnh hưởng sản phẩm). Cho tới khi fixture được sửa, chạy với tùy chọn:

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
A8b/A9b dùng chung API nộp bài với A8a/A9a.

## A8a/A9a — Quản lý bài tập FILE và nộp bài

### Phạm vi triển khai

**A8a — Giảng viên**
- Tạo, cập nhật, xóa bài tập.
- Công bố bài tập cho sinh viên.
- Quản lý file đề bài và tài liệu hướng dẫn.
- Tải xuống và gỡ file đính kèm.
- Kiểm tra quyền thao tác của giảng viên.

**A9a — Sinh viên**
- Xem bài tập FILE đã công bố.
- Nộp file qua API thật.
- Nộp lại bài và lưu lịch sử các lần nộp.
- Kiểm tra hạn nộp theo thời gian Backend.
- Đánh dấu bài nộp trễ khi được phép.
- Xem trạng thái nộp bài sau khi tải lại trang.

### Các file thêm hoặc chỉnh sửa

So sánh nhánh `feat/a8a-a9a-file` với `origin/feat/setup`, có 20 file thuộc phạm vi A8a/A9a.

**Backend — 10 file**

| File | Thay đổi |
|---|---|
| `backend/src/app.module.ts` | Đăng ký AssignmentsModule và SubmissionsModule |
| `backend/src/assignments/assignments.controller.ts` | Các endpoint quản lý bài tập, công bố, file đính kèm |
| `backend/src/assignments/assignments.module.ts` | Khai báo module A8a |
| `backend/src/assignments/assignments.service.ts` | Nghiệp vụ bài tập, kiểm tra quyền, lưu metadata file |
| `backend/src/assignments/dto/create-assignment.dto.ts` | Validation tạo bài tập |
| `backend/src/assignments/dto/update-assignment.dto.ts` | Validation cập nhật bài tập |
| `backend/src/common/file-upload.interceptor.ts` | Upload file, giới hạn và kiểm tra định dạng, chuẩn hóa tên UTF-8 |
| `backend/src/submissions/submissions.controller.ts` | API nộp FILE và xem lịch sử |
| `backend/src/submissions/submissions.module.ts` | Khai báo module A9a |
| `backend/src/submissions/submissions.service.ts` | Lưu bài nộp, đánh số lần nộp, xử lý hạn và lịch sử |

**Frontend — 10 file**

| File | Thay đổi |
|---|---|
| `frontend/src/components/cards.tsx` | Bổ sung thao tác quản lý file trên thẻ bài tập |
| `frontend/src/context/AppContext.tsx` | Đồng bộ bài tập, lịch sử và trạng thái từ Backend |
| `frontend/src/data/apiMappers.ts` | Chuyển dữ liệu API sang kiểu dữ liệu giao diện |
| `frontend/src/pages/lecturer/AssignmentAttachmentsModal.tsx` | Giao diện quản lý file đính kèm |
| `frontend/src/pages/lecturer/LecturerCourse.tsx` | Tích hợp quản lý file vào trang môn học |
| `frontend/src/pages/lecturer/modals.tsx` | Tạo và công bố bài tập bằng API |
| `frontend/src/pages/student/FileSubmissionPanel.tsx` | Upload FILE, nộp lại và xem lịch sử |
| `frontend/src/pages/student/StudentDetail.tsx` | Tích hợp panel nộp FILE |
| `frontend/src/services/assignment.service.ts` | Kết nối API A8a |
| `frontend/src/services/submission.service.ts` | Kết nối API A9a, xử lý danh sách bài nộp |

### API chính

Tiền tố: `/api/v1`

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | `/courses/:courseId/assignments` | Tạo bài tập |
| GET | `/courses/:courseId/assignments` | Danh sách bài tập |
| GET | `/assignments/:assignmentId` | Chi tiết bài tập |
| PATCH | `/assignments/:assignmentId` | Cập nhật bài tập |
| DELETE | `/assignments/:assignmentId` | Xóa bài tập |
| POST | `/assignments/:assignmentId/publish` | Công bố bài tập |
| POST | `/assignments/:assignmentId/attachments` | Upload file đề bài |
| DELETE | `/assignments/:assignmentId/attachments/:fileId` | Gỡ file đính kèm |
| POST | `/assignments/:assignmentId/submissions` | Sinh viên nộp FILE |
| GET | `/assignments/:assignmentId/submissions/me` | Xem lịch sử nộp bài của mình |

Các thao tác file dùng `multipart/form-data`. File upload được giới hạn 10 MB, kiểm tra phần mở rộng được hỗ trợ và chuẩn hóa tên file tiếng Việt.

### Chạy dự án cục bộ

Yêu cầu: Node.js, npm, PostgreSQL và cấu hình Backend theo `backend/README.md`.

**Backend:**

```powershell
cd backend
npm install
npm run dev
```

**Frontend (terminal khác):**

```powershell
cd frontend
npm install
npm run dev
```

Truy cập `http://localhost:5173`.

Sử dụng luồng OTP của module Authentication để đăng nhập đúng tài khoản và vai trò. Ở chế độ phát triển với `MAIL_DRIVER=console`, OTP được in trong Terminal Backend.

### Kiểm thử đã thực hiện

- Tạo và công bố bài tập từ Frontend.
- Upload, tải và gỡ file đính kèm.
- Xử lý tên file tiếng Việt UTF-8.
- Nộp FILE và nộp lại, bảo toàn lịch sử sau khi tải lại trang.
- Kiểm tra `isLate=true` với bài nộp trễ.
- Kiểm tra giới hạn nộp sau deadline.
- Kiểm tra phân quyền sinh viên và giảng viên.
- Build Backend bằng `npm run build`.
- Build Frontend bằng `npm run build`.

### Tích hợp với A8b/A9b

A8a/A9a và A8b/A9b cùng sử dụng hai endpoint submissions:

- `POST /assignments/:assignmentId/submissions`
- `GET /assignments/:assignmentId/submissions/me`

Controller phân luồng theo định dạng yêu cầu khi nộp bài và loại bài tập khi xem lịch sử.

## A6 và A10: Quản lý tài khoản, chấm điểm và phản hồi

Đã triển khai `UsersModule`, `GradingModule` và kết nối frontend bằng API,
đăng nhập OTP thật, cookie HttpOnly và kiểm tra quyền phía backend.
Xem [hướng dẫn cấu hình, migration và chạy thử A6/A10](docs/A6-A10-huong-dan.md).

A7 (môn/tài liệu), A11 (thông báo) và A12 (report/gradebook) đã có API tích hợp;
giao diện báo cáo và dashboard giảng viên dùng dữ liệu thật. Xem trạng thái nghiệm thu trong docs/submission/README.md. A8a/A9a đã kết nối API bài tập FILE và nộp bài như mô tả ở trên.
A10 có fixture bài nộp để thử độc lập với A9.


### Hoàn thiện assignment/submission FILE

- Sinh viên xem mô tả và tải file đề bài từ API chi tiết; nộp kèm ghi chú tối đa
  2.000 ký tự, tải từng file đã nộp, xem điểm và feedback theo lịch sử.
- Giao diện kiểm tra PDF/DOCX/PPTX/ZIP, tối đa 10 MB; chặn nộp khi hết hạn và
  không cho nộp trễ. Countdown dùng thời gian thực và timestamp gốc từ API;
  backend vẫn quyết định hạn nộp bằng đồng hồ PostgreSQL.
- Giảng viên chọn **Lưu bản nháp** hoặc **Tạo và công bố**. Trong danh sách bài
  tập FILE, chọn **Quản lý** để sửa, gia hạn, cho nộp trễ, công bố nháp hoặc xóa
  bài chưa có bài nộp; chọn **Đính kèm** để thêm đề trước khi công bố.
- FILE multipart hỗ trợ `requestId` UUID tùy chọn. Một thao tác mới dùng một mã
  mới; gửi lại cùng mã trong cùng assignment/sinh viên trả attempt đã lưu,
  kể cả sau deadline. Giao diện giữ mã khi mất mạng và đối soát qua lịch sử.
  Nếu kết quả COMMIT không xác định do mất kết nối, backend giữ file gốc để
  tránh mất file của bài có thể đã được lưu.

**Database đang tồn tại:** chạy
`database/migrations/006_file_submission_request_id.sql` (cùng các migration trước
đó nếu còn thiếu, xem [bảng migration](backend/README.md#51-migration-cho-database-đã-có)) trước khi chạy backend
mới. Migration chỉ thêm cột UUID nullable và unique index, không xóa lịch sử;
chạy lại được. Database tạo mới dùng `database/schema.sql` đã bao gồm thay đổi.

**Kiểm thử:** `npm.cmd --prefix frontend test` và `npm.cmd --prefix backend test`.
Test FILE đơn vị nằm tại `backend/src/submissions/submissions.test.ts`; test
HTTP/PostgreSQL/file thật nằm tại `submissions.integration.test.ts`, chỉ chạy
khi `TEST_DATABASE_URL` trỏ tới database kiểm thử localhost. Có thể chạy riêng
bằng `npm.cmd --prefix backend run test:integration:submissions`. Test dùng schema
và thư mục upload tạm, rồi tự dọn; không dùng URL database production.


## Báo cáo lớp và bộ hồ sơ nộp CO3011

`ReportsModule` cung cấp `GET /assignments/:assignmentId/submission-status` cho
Admin/GV phụ trách và `GET /courses/:courseId/gradebook` (SV chỉ nhận dòng của mình).
Báo cáo dùng roster và attempt mới nhất, chỉ tổng hợp bài đã công bố; giữ riêng
chưa nộp/chờ chấm/điểm 0. Trung bình tham khảo chuẩn hóa điểm đã chấm về /10,
không thay điểm học phần có trọng số. Dashboard dùng 6 tuần nộp thật theo giờ VN.

Xem [hồ sơ nộp](docs/submission/README.md) để tra cứu hướng dẫn chạy, baseline, nhật ký khách hàng và tiến độ, truy vết, UAT, kiểm thử và bàn giao.
