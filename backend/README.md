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
