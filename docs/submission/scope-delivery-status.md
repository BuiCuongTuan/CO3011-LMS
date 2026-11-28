# Phân loại phạm vi bàn giao tại lần review

Ngày 24/11/2026. Phân biệt phần đã triển khai ở mức kỹ thuật với quyết định nghiệm thu thật theo Task 4.1. Không dùng dữ liệu UAT giả định để đánh dấu COMPLETE.

| SCOPE | Chức năng | Evidence kỹ thuật | Trạng thái bàn giao thật |
|---|---|---|---|
| SCOPE-01 | Tài khoản/3 role | Modules/UI auth tests | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-02 | Import môn/lớp/danh sách | Course import HTTP/PostgreSQL/UI | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-03 | GV xem môn/lớp và danh sách được giao, thao tác nghiệp vụ trong môn. Admin cập nhật thông tin môn. | Course/Roster và kiểm quyền tại controller. UAT-03 kiểm cả giới hạn quyền sửa metadata của GV. | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-04 | Tài liệu môn | Upload/download tests và API | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-05 | FILE/QUIZ | FILE integration và quiz unit/HTTP | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-06 | Deadline/allowLate | FILE boundary/service/UI và quiz HTTP | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-07 | Trạng thái nộp roster | Report HTTP/PostgreSQL/UI | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-08 | Chấm điểm/feedback | Grading integration/UI | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-09 | Gradebook | Report latest/0/null/normalize tests | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-10 | OTP email trường | Auth/mail unit/HTTP; email demo thật còn chờ | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-11 | Tải tài liệu theo quyền | Download/auth integration; phép đo OBJ thật còn chờ | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-12 | Nộp FILE/QUIZ | FILE concurrent/retry và quiz HTTP | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-13 | Chặn/đánh dấu trễ | FILE validation/boundary và quiz HTTP | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-14 | Lịch sử/điểm/feedback | History/download/UI và quyền | PARTIAL — có implementation, chờ UAT/acceptance thật |
| SCOPE-15 | In-app notification | API/event/UI tests | PARTIAL — có implementation, chờ UAT/acceptance thật |

- Completed/accepted: chưa có SCOPE nào được tự xác nhận đã accepted trong hồ sơ này; test pass là evidence kỹ thuật, không thay quyết định client.
- Partially completed ở mức delivery: 15 SCOPE có implementation trong working tree, nhưng còn verification/acceptance/release thực tế như bảng trên. Mức độ bao phủ test khác nhau, xem traceability.
- Deferred trong 15 SCOPE: chưa có quyết định hoãn được cung cấp. Không tự bỏ report, QUIZ hoặc notification.
- Removed trong 15 SCOPE: chưa có quyết định gỡ scope được cung cấp. Các EX-01..05 là loại trừ ban đầu, không phải scope bị gỡ sau khi lập baseline.

Khi có nghiệm thu/release thật, cập nhật từng dòng bằng decision/date/evidence; giữ bản review này hoặc history để đối chiếu. [Ma trận hiện hành](../traceability-matrix.md) và [test log](../../tests/test-evidence.md) là nguồn evidence kỹ thuật.
