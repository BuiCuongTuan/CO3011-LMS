# Kế hoạch nộp và tổng kết dự án LMS

Cập nhật ngày 29/11/2026. Đây là dự án môn học CO3011. PM điều phối, QA rà soát bộ hồ sơ và nhóm nộp qua website của trường để giảng viên tiếp nhận và chấm. Hạn nộp theo V3.0 là 29/11/2026.

| Hạng mục | Người chuẩn bị / nhận | Tiêu chí và bằng chứng | Trạng thái thật |
|---|---|---|---|
| Source/release | Owner module → PM/QA | Commit hoặc tag của bản nộp trên nhánh `main`, repo người chấm truy cập được, không thiếu file untracked | Chờ chốt release |
| Database/files | BE1/BE2 → người chạy demo | Schema/migration, dữ liệu demo, kho file private; xác minh sau restart | Có script/test; cần áp dụng DB demo |
| Runbook/demo | PM/QA → người chấm | Cài máy sạch, OTP, FILE, QUIZ, chấm, report, notification; có phương án local dự phòng | Đã gửi demo và hướng dẫn ngày 23/11. [CIL-13](../01-initiation/client-interaction-log.md) ghi nhận thầy đã trải nghiệm website. Kiểm tra lại bản phát hành trước khi nộp. |
| Kiểm thử và mục tiêu | QA → PM | Phiên bản kiểm thử, kết quả UAT, lỗi và kiểm tra lại, số đo OBJ | Nhóm báo cáo [30/30 ca UAT đạt](../03-monitoring/uat/README.md#kết-quả-chạy-thử-do-nhóm-báo-cáo). Đã ghi [số đo hiện có](../03-monitoring/uat/objective-measurements.csv). Thời gian tổng hợp trạng thái nộp bài giảm khoảng 90%. |
| Hồ sơ quản lý | PM → giảng viên | PDF cuối, V1/revision, CIL, weekly actuals, risk/change, traceability | Báo cáo [Planned vs Actual](../03-monitoring/planned-vs-actual.md) đã ghi 308 giờ-người theo thành viên. Chờ chốt PDF cuối. |
| Việc tồn đọng | PM → người tiếp nhận | Owner/hạn/ảnh hưởng từng issue; tách deferred scope khỏi lỗi chặn | Xem [nhật ký rủi ro và vấn đề](../03-monitoring/risk-issue-updates.md), gồm điểm mở về lưu giữ bài nộp và điểm. |
| Tài nguyên | Cả nhóm → PM | Sau khi hoàn thành việc chấm và demo: thu hồi token demo/OTP test không cần, xác nhận backup và người giữ tài khoản | Chưa thực hiện, không tự xóa tài nguyên |
| Tổng kết dự án | Cả nhóm | Tổng hợp sau demo, ghi bài học và đóng góp | Planned |

CP-10 là bước QA và PM đối chiếu kết quả UAT và số đo OBJ. CP-12 là bước nhóm rà soát bản chạy, migration, vấn đề còn mở và quyền truy cập hồ sơ trước khi nộp. Nhóm ghi ngày nộp thực tế theo trạng thái trên website của trường sau khi nộp thành công.

Các phiên bản Baseline lưu tiêu chí đã lập ở từng thời điểm. Khi thực hiện CP-10 đến CP-12, nhóm áp dụng quy trình rà soát và nộp bài nêu trên.
