# Phân loại phạm vi bàn giao tại lần review

Rà soát ban đầu ngày 24/11/2026. Cập nhật ngày 29/11: nhóm báo cáo [30/30 ca UAT đạt](../03-monitoring/uat/README.md#kết-quả-chạy-thử-do-nhóm-báo-cáo). Cột trạng thái ghi mức bàn giao theo Task 4.1. Trạng thái phản ánh phần triển khai và kết quả kiểm thử do nhóm ghi nhận. Hồ sơ được nộp qua website của trường để giảng viên chấm.

| SCOPE | Chức năng | Evidence kỹ thuật | Trạng thái bàn giao thật |
|---|---|---|---|
| SCOPE-01 | Tài khoản/3 role | Modules/UI auth tests | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-02 | Import môn/lớp/danh sách | Course import HTTP/PostgreSQL/UI | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-03 | GV xem môn/lớp và danh sách được giao, thao tác nghiệp vụ trong môn. Admin cập nhật thông tin môn. | Course/Roster và kiểm quyền tại controller. UAT-03 kiểm cả giới hạn quyền sửa metadata của GV. | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-04 | Tài liệu môn | Upload/download tests và API | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-05 | FILE/QUIZ | FILE integration và quiz unit/HTTP | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-06 | Deadline/allowLate | FILE boundary/service/UI và quiz HTTP | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-07 | Trạng thái nộp roster | Report HTTP/PostgreSQL/UI | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-08 | Chấm điểm/feedback | Grading integration/UI | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-09 | Gradebook | Report latest/0/null/normalize tests | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-10 | OTP email trường | Auth/mail unit/HTTP và [kết quả UAT-10-P](../03-monitoring/uat/uat-cases.csv) | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-11 | Tải tài liệu theo quyền | Download/auth integration và [số đo OBJ-01](../03-monitoring/uat/README.md#kết-quả-đo-mục-tiêu) | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-12 | Nộp FILE/QUIZ | FILE concurrent/retry và quiz HTTP | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-13 | Chặn/đánh dấu trễ | FILE validation/boundary và quiz HTTP | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-14 | Lịch sử/điểm/feedback | History/download/UI và quyền | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |
| SCOPE-15 | In-app notification | API/event/UI tests | COMPLETED — Đã triển khai, UAT đạt theo báo cáo |

- Completed: 15 SCOPE đã triển khai và có kết quả UAT đạt theo báo cáo của nhóm.
- Partial: xem các giới hạn và lỗi kỹ thuật còn mở trong [nhật ký rủi ro và vấn đề](../03-monitoring/risk-issue-updates.md).
- Deferred trong 15 SCOPE: chưa có quyết định hoãn được cung cấp. Không tự bỏ report, QUIZ hoặc notification.
- Removed trong 15 SCOPE: chưa có quyết định gỡ scope được cung cấp. Các EX-01..05 là loại trừ ban đầu, không phải scope bị gỡ sau khi lập baseline.

Khi chốt phiên bản nộp, ghi commit hoặc tag tương ứng trong hồ sơ nộp. [Ma trận hiện hành](../traceability-matrix.md) và [test log](../../tests/test-evidence.md) là nguồn evidence kỹ thuật.
