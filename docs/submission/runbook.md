# Hướng dẫn chạy và diễn tập bàn giao LMS

**Hạn nộp hồ sơ** 29/11/2026 theo [V3.0](../02-planning/baseline-versions/Project-Baseline-V3.0.md). Xem [lịch điều hành và checklist](../02-planning/activity-network-gantt/gantt-alignment.md) để đối chiếu hồ sơ và bằng chứng trước khi nộp.

## Chuẩn bị môi trường

Node 22–24, npm, PostgreSQL (thiết kế 16; log local hiện dùng 18.3), hai terminal và trình duyệt. Không dùng database production cho test. Clone repo, cài `npm.cmd --prefix backend ci` và `npm.cmd --prefix frontend ci`. Tạo DB trống riêng rồi chạy `database/schema.sql`; dùng seed hoặc JSON import demo trong docs/examples. `database/seed.sql` là seed reset cho DB thử nghiệm; `database/seed-demo.sql` bổ sung dữ liệu demo theo README. DB cũ chạy các migration còn thiếu theo thứ tự trong [bảng migration](../../backend/README.md#51-migration-cho-database-đã-có) (002 → 006), tối thiểu `database/migrations/006_file_submission_request_id.sql` trước backend mới; không chạy lại schema/seed để reset dữ liệu thật.

Tạo `backend/.env` bằng cách sao chép `backend/.env.example`, đặt DATABASE_URL, hai secret JWT/OTP khác nhau và email domains. Local có thể dùng MAIL_DRIVER=console để kiểm API; demo OTP email thật dùng SMTP/Brevo theo README. Kho local dùng STORAGE_DRIVER=local; cloud dùng bucket private và docs/deploy-free.md. Không đưa .env hoặc key vào bộ nộp.

## Build và khởi chạy

`npm.cmd --prefix backend run build`, `npm.cmd --prefix frontend run build`.
Terminal 1: `npm.cmd --prefix backend run dev`. Terminal 2: `npm.cmd --prefix frontend run dev`. Mở http://localhost:5173; login OTP bằng tài khoản đã seed/import, không tự đăng ký tài khoản ngoài roster.

## Kịch bản demo khoảng mười phút

1. Admin import một môn, giảng viên và hai sinh viên bằng JSON demo; kiểm dữ liệu trùng/lỗi.
2. Giảng viên upload tài liệu, tạo FILE nháp, thêm đề bài và công bố; sinh viên nhận notification.
3. Sinh viên tải đề, nộp FILE kèm note, nộp lại; kiểm lịch sử/tải file. Kiểm chặn và cho nộp trễ bằng bài tập kiểm thử với deadline do giảng viên cấu hình.
4. Giảng viên chấm/feedback; sinh viên thấy điểm và notification. Thử tài khoản không thuộc môn để chứng minh quyền.
5. Tạo/công bố QUIZ từ menu Trắc nghiệm, sinh viên làm và xem điểm tự động/lịch sử.
6. Mở Bảng điểm, chọn môn/lớp, kiểm cả sinh viên chưa nộp và phân biệt điểm 0 với chờ chấm. Mở chi tiết một lần nộp QUIZ từ tab trạng thái; thử xuất Excel khi có sinh viên trong bảng điểm. Xem biểu đồ số lượt nộp theo tuần ở trang tổng quan giảng viên.
7. Trình bày V1.0–V3.0, đường găng, thay đổi hạn và một sai lệch có nguồn. Đối chiếu [bằng chứng kiểm thử](../../tests/test-evidence.md), UAT và khai báo công cụ.

## Kiểm chứng có thể tái tạo

- Đối chiếu lịch và người phụ trách theo [Baseline V3.0](../02-planning/baseline-versions/Project-Baseline-V3.0.md).
- `npm.cmd --prefix frontend test`.
- `npm.cmd --prefix backend test`. Đặt TEST_DATABASE_URL trỏ tới PostgreSQL kiểm thử nếu chạy bộ integration theo README.

## Checklist release và dự phòng

Chốt commit/tag bản nộp trên nhánh `main` sau review; kiểm repo từ tài khoản người nhận, .env không tracked, migrations và seed/import phù hợp, file vẫn tải sau restart, OTP email thật nhận được, không có lỗi Critical/High. Nếu cloud ngủ hoặc mất mạng, dùng local DB đã chuẩn bị và log/screenshot thật dự phòng. Không giả kết quả live hoặc UAT. Hiện local DB từng trả ECONNREFUSED; cần khởi động/cấu hình lại trước rehearsal. Việc release/push/nộp LMS chưa được thực hiện tự động bởi các script này.


Repo: [BuiCuongTuan/CO3011-LMS](https://github.com/BuiCuongTuan/CO3011-LMS). Kết nối GitHub ngày 24/11 trả 404; chưa xác minh được người chấm có quyền truy cập. Kiểm bằng tài khoản người nhận trước nộp.
