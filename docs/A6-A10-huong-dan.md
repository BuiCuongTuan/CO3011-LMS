# A6 và A10 — Backend + frontend

## Phạm vi đã triển khai

- A6: danh sách tài khoản có tìm kiếm/phân trang/lọc, tạo tài khoản, sửa họ tên/MSSV/vai trò/trạng thái, khóa/mở khóa và import JSON (1–500 tài khoản).
- Mỗi tài khoản có một vai trò cố định `ADMIN`, `LECTURER` hoặc `STUDENT`. Trang phân quyền hiển thị ma trận thực tế; gán vai trò tại trang tài khoản. Không có tính năng sửa tùy ý quyền của từng vai trò.
- Tài khoản mới có trạng thái `INVITED`; sau lần đăng nhập OTP đầu tiên chuyển `ACTIVE`. Sinh viên phải có MSSV; các vai trò khác không có MSSV.
- Email không đổi sau khi tạo. Email và MSSV không được trùng. Import bỏ qua các hàng trùng, trả `createdCount`, `skippedCount`, `items`; toàn bộ request bị từ chối nếu dữ liệu đầu vào sai.
- Không tự khóa/hạ quyền admin đang thao tác; không loại bỏ admin hoạt động cuối cùng. Nếu user còn là thành viên môn học, đổi vai trò trả `409` để giữ ràng buộc dữ liệu.
- A10: giảng viên xem bài nộp mới nhất trong môn phụ trách, tải tệp thật, lưu/sửa điểm và phản hồi của bài FILE. Admin có thể chấm mọi môn. Điểm có tối đa hai số thập phân, trong khoảng 0 đến `maxScore` và không quá 100 (giới hạn schema).
- Điểm, người chấm, thời điểm chấm và thông báo `SUBMISSION_GRADED` được lưu trong cùng transaction. Lỗi ghi thông báo sẽ rollback điểm. `is_late` và lịch sử bài nộp được giữ nguyên.
- Sinh viên xem điểm/phản hồi của bài nộp mới nhất tại `/student/grades`. Trang đọc lại API mỗi 15 giây, khi trở lại cửa sổ và khi bấm tải lại. Phản hồi được hiển thị dạng text.
- Frontend dùng đăng nhập A5 thật: cookie HttpOnly, `/auth/me` khi tải trang, vai trò từ server, logout gọi backend. Không còn OTP cố định `123456` hay chọn vai trò trên màn hình đăng nhập.

## Chuẩn bị database

Backend sử dụng PostgreSQL. Lệnh bên dưới giả định chạy tại thư mục gốc repo và đã có database/tài khoản theo `DATABASE_URL`.

Với database **mới, rỗng**:

```powershell
psql "$env:DATABASE_URL" -v ON_ERROR_STOP=1 -f database/schema.sql
psql "$env:DATABASE_URL" -v ON_ERROR_STOP=1 -f database/seed.sql
```

`seed.sql` xóa dữ liệu các bảng trước khi tạo dữ liệu mẫu: chỉ dùng cho database phát triển mới. Không chạy lại trên database có dữ liệu cần giữ.

Với database **đã có**:

```powershell
psql "$env:DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/002_auth_otp_index.sql
psql "$env:DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/003_member_role_type.sql
```

Migration 003 đồng bộ kiểu enum của `course_members.member_role` với `users.role` để khóa ngoại ghép hoạt động; tạo lại view `v_assignment_student_status` trong transaction. Nếu database có view tùy chỉnh phụ thuộc view này, cần xử lý các phụ thuộc trước khi áp dụng migration.

Có thể nộp bài FILE bằng tài khoản sinh viên hoặc nạp fixture A10 trên DB demo đã seed:

```powershell
psql "$env:DATABASE_URL" -v ON_ERROR_STOP=1 -f database/fixtures/a10-demo.sql
```

Fixture dùng user, môn và bài tập được tạo bởi `seed.sql`; tệp mẫu nằm ở `backend/uploads/demo-submission.txt`. Chạy lặp fixture không tạo lại bài nộp đã có. Tệp demo cục bộ đọc theo `UPLOAD_ROOT`, mặc định theo `UPLOAD_DIR` rồi `uploads`. Triển khai Supabase dùng kho private.

## Chạy ứng dụng

1. Sao chép `.env.example` thành `backend/.env` nếu chưa có. Cấu hình `DATABASE_URL`, hai secret ngẫu nhiên khác nhau `OTP_SECRET`, `JWT_SECRET`, và `MAIL_DRIVER=console` khi phát triển. Không commit `.env`.
2. Chạy backend trong terminal thứ nhất:

   ```powershell
   cd backend
   npm.cmd ci
   npm.cmd run dev
   ```

3. Chạy frontend trong terminal thứ hai:

   ```powershell
   cd frontend
   npm.cmd ci
   npm.cmd run dev
   ```

4. Mở `http://localhost:5173`. Vite proxy `/api` sang backend `http://localhost:3000`. Khi chạy khác origin, cấu hình `VITE_API_BASE_URL` cho frontend và `FRONTEND_URL` cho backend. Với cookie `SameSite=Lax`, dùng cùng hostname/site cho hai phía; không trộn `localhost` và `127.0.0.1`.

## Luồng thử đầy đủ

1. Đăng nhập `admin@hcmut.edu.vn`, lấy OTP từ terminal backend. Tại **Quản lý tài khoản**, tạo/sửa/tìm/lọc, import JSON và thử khóa tài khoản. Tải lại trang để kiểm tra dữ liệu đã lưu.
2. Đăng xuất, đăng nhập `gv.tam@hcmut.edu.vn`. Vào **Chấm bài**, chọn bài FILE của CO3011, chọn Bùi Tuấn Cường, tải tệp, nhập `8,5` và nhận xét rồi lưu. API nhận giá trị số `8.5`.
3. Đăng xuất, đăng nhập `cuong.bui@hcmut.edu.vn`. Vào **Điểm & phản hồi**, xác nhận điểm và nhận xét vừa lưu. Tải lại trang vẫn giữ kết quả.
4. Đăng nhập `gv.anh@hcmut.edu.vn`: không được thấy/chấm bài CO3011 do không phụ trách môn. Sinh viên khác không xem được bài nộp của Cường.

Ví dụ import JSON:

```json
{"users":[{"email":"sv.new@hcmut.edu.vn","fullName":"Nguyễn Văn Mới","role":"STUDENT","studentCode":"2299999"},{"email":"gv.new@hcmut.edu.vn","fullName":"Giảng viên Mới","role":"LECTURER"}]}
```

## API

Mọi endpoint có tiền tố `/api/v1` và yêu cầu phiên A5.

| Endpoint | Quyền | Kết quả |
|---|---|---|
| `GET /users?page=1&pageSize=20&role=STUDENT&status=ACTIVE&search=...` | Admin | `{items,total,page,pageSize}` |
| `POST /users` | Admin | Tài khoản được tạo (`201`) |
| `POST /users/import` | Admin | Import `{users:[...]}` (`200`) |
| `GET /users/:id`, `PATCH /users/:id` | Admin | Chi tiết/cập nhật user |
| `GET /grading/assignments` | Giảng viên/Admin | `{items}` bài tập theo phạm vi |
| `GET /grading/assignments/:id/submissions?classId=...` | Giảng viên môn/Admin | `{items}` bài nộp mới nhất, tùy chọn lọc lớp |
| `GET /submissions/:id` | Chủ bài nộp/Giảng viên môn/Admin | Chi tiết bài nộp |
| `GET /submissions/:id/quiz-answers` | Giảng viên môn/Admin | Chi tiết câu trả lời của một lần nộp QUIZ |
| `GET /submissions/:id/file` | Chủ bài nộp/Giảng viên môn/Admin | Tệp tải xuống |
| `PUT /submissions/:id/grade` | Giảng viên môn/Admin | `{score,feedback}` → bài nộp đã chấm |
| `GET /grades/me` | Sinh viên | `{items}` bài nộp mới nhất kèm điểm/phản hồi |

API danh sách trả ID dạng number, điểm dạng number/null, thời gian ISO 8601. Các trường mở rộng của bài nộp: `assignmentTitle`, `type`, `maxScore`, `courseId`, `courseCode`, `courseName`, `studentName`, `studentCode`, `fileId`, `fileName`.

## Kiểm thử

```powershell
cd frontend
npm.cmd test
npm.cmd run build
cd ../backend
npm.cmd test
```

Test PostgreSQL thật cần URL đến một database **dành cho test**, tài khoản có quyền tạo schema. Test tạo schema riêng, áp dụng schema/seed/migration/fixture, gọi HTTP NestJS thật và xóa schema đó sau khi chạy; không dùng bảng trong schema public.

```powershell
cd backend
$env:TEST_DATABASE_URL = 'postgresql://test_user:password@localhost:5432/lms_test'
npm.cmd run test:integration:modules
```

Nếu không cấu hình `TEST_DATABASE_URL`, `npm test` vẫn chạy test A5 và thông báo bỏ qua test tích hợp. Test frontend dùng React Testing Library/jsdom và mock service; test backend tích hợp dùng PostgreSQL thật và mock phần gửi mail.

## Tích hợp hiện hành

Các luồng môn học, nộp bài, bảng điểm và thông báo trong phạm vi hiện có đã nối API. Điểm QUIZ do hệ thống chấm; giảng viên xem chi tiết đáp án qua màn hình chấm hoặc bảng trạng thái nộp. Xem [ma trận truy vết](traceability-matrix.md) để tra các kiểm thử và phần chờ xác minh.
