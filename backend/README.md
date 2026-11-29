# Backend LMS

NestJS + PostgreSQL 16 (chạy bằng Docker). Hướng dẫn này làm mọi việc trong thư mục `backend/`.

## 1. Yêu cầu

- Docker và Docker Compose v2 (`docker compose version`)
- Node.js 22+ và npm

## 2. Cấu hình

```bash
cd backend
cp .env.example .env
```

File cần sao chép là `backend/.env.example`, kết quả là `backend/.env`. Backend đọc `.env` trong thư mục chạy lệnh (`dotenv/config`), và `npm start` ở thư mục gốc cũng chạy trong `backend/`, nên repo chỉ có một file cấu hình mẫu local là `backend/.env.example`. Cấu hình deploy cloud dùng `backend/.env.production.example`.

Mở `.env` và thay `OTP_SECRET`, `JWT_SECRET` bằng hai chuỗi ngẫu nhiên khác nhau (ít nhất 32 ký tự):

```bash
openssl rand -hex 32
```

Các biến `POSTGRES_*` trong `.env` là thông tin đăng nhập DB. `docker-compose.yml` đọc chúng từ đây, nên không cần sửa file compose. `DATABASE_URL` phải khớp với các biến này.

## 3. Chạy database

Lệnh dưới đây chạy trong `backend/`:

```bash
docker compose up -d
docker compose ps        # chờ tới khi db ở trạng thái "healthy"
```

Lần đầu khởi tạo (volume còn trống), Postgres tự chạy theo thứ tự `database/schema.sql` → `database/seed.sql` → `database/seed-demo.sql` (xem `docker-compose.yml`). Kết quả:

| Nguồn | Dữ liệu |
| --- | --- |
| `seed.sql` | 9 tài khoản: 1 admin, 2 giảng viên (`gv.tam` dạy CO3011, `gv.anh` dạy CO2003), 6 sinh viên như `cuong.bui`, `sv.test` |
| `seed-demo.sql` | Thêm 2 sinh viên (`sv.khoa` bị khóa, `sv.moi` mới được mời), nên **tổng cộng 11 tài khoản**. `gv.anh` thành giảng viên thứ hai của CO3011. CO3011 chia lớp L01 (Cường, Khánh, Khoa; GV Tâm), L02 (Quân, Sĩ; GV Lan Anh), L03 (`sv.test`; cả hai GV). Thêm bài tập, bài nộp, quiz và thông báo mẫu |

Khi chạy `psql` tay mà không nạp `seed-demo.sql` thì chỉ có dữ liệu của `seed.sql`. Integration test của backend chỉ nạp `seed.sql`.

Kiểm tra seed đã chạy:

```bash
docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT email, role FROM users ORDER BY id;"'
```

> Các lệnh `psql` bên dưới chạy **bên trong** container nên đọc `POSTGRES_USER` và `POSTGRES_DB` từ `.env`, không cần gõ lại tên user hay tên DB. Dấu nháy đơn quanh `sh -c '...'` giữ nguyên `$POSTGRES_USER` để shell trong container tự thay giá trị, cách này chạy được cả trên bash và fish.

Nếu thấy `ERROR` trong log:

```bash
docker compose logs db | grep ERROR
```

## 4. Chạy backend

```bash
npm install
npm run dev              # http://localhost:3000
```

Với `MAIL_DRIVER=console`, mã OTP được in ra terminal chạy backend.

## 5. Các lệnh thường dùng

| Mục đích | Lệnh |
| --- | --- |
| Tắt DB, giữ nguyên dữ liệu | `docker compose stop` |
| Tắt DB và xóa container (vẫn giữ dữ liệu) | `docker compose down` |
| **Xóa DB, tạo lại schema + seed từ đầu** (dùng khi `schema.sql` đổi) | `docker compose down -v && docker compose up -d` |
| Chỉ nạp lại seed, không đổi schema (xóa dữ liệu hiện có) | `docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' < ../database/seed.sql` |
| Mở shell SQL | `docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'` |
| Xem log DB | `docker compose logs -f db` |

Lưu ý:
- `seed.sql` bắt đầu bằng `TRUNCATE`, nên chạy lại sẽ xóa toàn bộ dữ liệu trong các bảng đó.
- `down -v` xóa toàn bộ dữ liệu. Chỉ dùng khi bạn chắc chắn.
- Postgres chỉ đọc `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` lúc tạo volume lần đầu. Nếu đổi các biến này, phải chạy `docker compose down -v` rồi `up -d`.
- Đã có DB tạo từ schema cũ: chạy migration theo [mục 5.1](#51-migration-cho-database-đã-có).

### 5.1. Migration cho database đã có

Database **tạo mới** từ `database/schema.sql` đã có đủ mọi thay đổi bên dưới, **không** cần chạy migration. Chỉ chạy khi database được tạo từ schema cũ và cần giữ dữ liệu. Chạy theo đúng thứ tự trong bảng, bỏ qua các file mà database đã áp dụng.

| # | File trong `database/migrations/` | Thay đổi | Chạy lại được? |
| --- | --- | --- | --- |
| 1 | `001_init_schema.sql` | File rỗng, giữ chỗ. Schema gốc nằm ở `database/schema.sql` | Bỏ qua |
| 2 | `002_auth_otp_index.sql` | Index `otp_codes (email, created_at)` cho đăng nhập OTP (A5) | Có (`IF NOT EXISTS`) |
| 3 | `003_member_role_type.sql` | Đổi `course_members.member_role` sang enum `user_role`, sửa khóa ngoại ghép với `users(id, role)`, tạo lại view `v_assignment_student_status` | Có |
| 4 | `003_quiz_integrity.sql` | Ràng buộc dữ liệu quiz (A8b/A9b): điểm, vị trí, một đáp án đúng, khóa ngoại ghép bài làm. **Chạy sau `003_member_role_type.sql`** | Không. Lần chạy thứ hai báo lỗi constraint đã tồn tại và rollback, dữ liệu không đổi. Dừng nếu dữ liệu quiz cũ sai, không tự xóa dữ liệu |
| 5 | `004_course_classes.sql` | Bảng `course_classes`, `class_members` (lớp học phần) | Có (`IF NOT EXISTS`) |
| 6 | `005_notifications_index.sql` | Index thông báo theo người dùng/trạng thái đọc (A11) | Có (`IF NOT EXISTS`) |
| 7 | `006_file_submission_request_id.sql` | Cột `submissions.request_id` (UUID, cho phép NULL) và unique index, để nộp FILE lại không bị trùng | Có (`IF NOT EXISTS`) |

Có hai file cùng số `003` vì được thêm ở hai nhánh khác nhau. Thứ tự đúng là `003_member_role_type` trước, `003_quiz_integrity` sau.

Với DB chạy bằng Docker, chạy trong `backend/` (bash). Vòng lặp dừng ở file đầu tiên bị lỗi; nếu database đã có ràng buộc quiz thì bỏ `003_quiz_integrity` khỏi danh sách:

```bash
for f in 002_auth_otp_index 003_member_role_type 003_quiz_integrity 004_course_classes 005_notifications_index 006_file_submission_request_id; do
  docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' < ../database/migrations/$f.sql || break
done
```

PowerShell, chạy từng file:

```powershell
Get-Content -Raw -Encoding UTF8 ../database/migrations/004_course_classes.sql | docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1'
```

Với PostgreSQL ngoài Docker, chạy tại thư mục gốc repo: `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/<file>.sql`.

## 6. Kiểm thử

```bash
npm test
npm run build
```

## 7. Import môn học, lớp, giảng viên và sinh viên

Admin gọi `POST /api/v1/courses/import` với JSON theo [file mẫu](../docs/examples/course-import.json).
API cũ `POST /api/v1/courses/:courseId/members` đã được gỡ.

```json
{
  "courses": [{
    "code": "CO3011",
    "name": "Quản lý dự án phần mềm",
    "semester": "261",
    "classes": [{
      "code": "L01",
      "lecturers": [{ "email": "gv@hcmut.edu.vn", "fullName": "Nguyễn Văn B" }],
      "students": [{ "email": "sv@hcmut.edu.vn", "fullName": "Nguyễn Văn A", "studentCode": "2211234" }]
    }]
  }]
}
```

- Môn được nhận diện bằng `code + semester`, lớp bằng `course + code`. Một môn có nhiều lớp; một lớp có nhiều giảng viên; một giảng viên có thể dạy nhiều môn/lớp. Cần ít nhất một giảng viên cho mỗi lớp; `students: []` cho phép import phân công giảng dạy trước.
- Tài khoản chưa có sẽ được tạo với trạng thái `INVITED`, kích hoạt qua OTP như luồng hiện tại. Tài khoản có sẵn phải khớp email, họ tên, vai trò và MSSV; tài khoản bị khóa bị từ chối. Email được chuẩn hóa chữ thường và kiểm tra tên miền cho phép. Không tự sửa tên hoặc đổi vai trò tài khoản cũ.
- Import bổ sung dữ liệu, không xóa sinh viên hoặc giảng viên đã có. Gửi lại dữ liệu sẽ bỏ qua liên kết trùng. Bất kỳ xung đột nào sẽ hoàn tác toàn bộ lần import. Không dùng import để thay thế giảng viên cũ.
- Tối đa 20 môn/lần, 50 lớp/môn, 20 giảng viên và 500 sinh viên/lớp, tổng tối đa 5000 lượt thành viên. Giới hạn kích thước JSON của máy chủ cũng áp dụng; chia nhỏ request nếu nhận HTTP 413.
- Kết quả trả số môn/lớp/tài khoản mới, số liên kết được thêm/bỏ qua và `items` chứa `courseId`, `classId`, mã lớp, số giảng viên/sinh viên hiện có trong từng lớp.
- `GET /api/v1/courses/:courseId/classes` xem lớp và tất cả giảng viên phụ trách. `GET /api/v1/courses/:courseId/members?classId=...` xem thành viên một lớp; bỏ `classId` để xem toàn môn.
- Phân quyền theo lớp:
  - **Theo môn**: nội dung, tài liệu, bài tập, bảng điểm, và các thao tác trên từng bài nộp: `GET /submissions/:id`, `GET /submissions/:id/file`, `GET /submissions/:id/quiz-answers`, `PUT /submissions/:id/grade`. Mọi giảng viên của môn đều có quyền.
  - **Theo lớp** (`grading.service.ts`, hàm `submissions`): chỉ áp dụng cho danh sách bài nộp `GET /grading/assignments/:id/submissions`.
    - Nếu môn đã chia lớp, giảng viên chỉ thấy sinh viên thuộc các lớp mình được gán trong `class_members`.
    - Gửi `classId` của lớp không phụ trách sẽ nhận 403 "Bạn không phụ trách lớp này".
    - Giảng viên chưa được gán lớp nào sẽ nhận danh sách trống.
    - Môn chưa chia lớp thì giảng viên thấy cả môn. Admin luôn thấy tất cả.
  - **Giới hạn đã biết**: giảng viên của môn vẫn mở và chấm được bài nộp của lớp khác qua API nếu biết `submissionId`. Giao diện không hiển thị các bài nộp này.
- Admin mở **Import danh sách lớp** trong menu hoặc truy cập `/admin/import` để tải JSON mẫu, chọn tệp, xem trước các môn/lớp/thành viên và thực hiện import. Kết quả hiển thị số bản ghi mới, liên kết đã có và sĩ số hiện có của từng lớp. Import tài khoản riêng vẫn nằm ở trang Quản lý tài khoản.

Database mới đã có bảng lớp trong `schema.sql`. Database đang tồn tại cần chạy `004_course_classes.sql` (không cần xóa volume), theo [mục 5.1](#51-migration-cho-database-đã-có).

Kiểm thử HTTP với PostgreSQL sử dụng schema riêng, tự dọn sau khi chạy:

```powershell
# TEST_DATABASE_URL trỏ tới PostgreSQL dành cho kiểm thử.
npm run test:integration:courses
```
