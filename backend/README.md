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

Lần đầu khởi tạo, Postgres tự chạy `database/schema.sql` rồi `database/seed.sql`. Seed tạo sẵn 9 tài khoản demo (1 admin, 2 giảng viên, 6 sinh viên) như `sv.test@hcmut.edu.vn`, `gv.tam@hcmut.edu.vn`, `admin@hcmut.edu.vn`.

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
- Đã có DB tạo từ schema cũ và chưa có index OTP, chạy thêm migration:
  ```bash
  docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' < ../database/migrations/002_auth_otp_index.sql
  ```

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
- `GET /api/v1/courses/:courseId/classes` xem lớp và tất cả giảng viên phụ trách. `GET /api/v1/courses/:courseId/members?classId=...` xem thành viên một lớp; bỏ `classId` để xem toàn môn. Phân quyền nội dung, bài tập và bảng điểm vẫn theo môn học như hiện tại, chưa tách quyền giữa các lớp của cùng môn.
- Admin mở **Import danh sách lớp** trong menu hoặc truy cập `/admin/import` để tải JSON mẫu, chọn tệp, xem trước các môn/lớp/thành viên và thực hiện import. Kết quả hiển thị số bản ghi mới, liên kết đã có và sĩ số hiện có của từng lớp. Import tài khoản riêng vẫn nằm ở trang Quản lý tài khoản.

Database mới đã có bảng lớp trong `schema.sql`. Database đang tồn tại cần chạy migration **một lần** (không cần xóa volume):

```powershell
Get-Content -Raw -Encoding UTF8 ../database/migrations/004_course_classes.sql | docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1'
```

Kiểm thử HTTP với PostgreSQL sử dụng schema riêng, tự dọn sau khi chạy:

```powershell
# TEST_DATABASE_URL trỏ tới PostgreSQL dành cho kiểm thử.
npm run test:integration:courses
```
