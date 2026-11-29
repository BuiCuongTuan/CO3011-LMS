# Kế hoạch đóng và bàn giao dự án LMS

Cập nhật ngày 29/11/2026. PM chủ trì, QA kiểm bộ nộp, Sponsor quyết định nghiệm thu. Hạn hoàn tất và nộp 29/11 theo V3.0. Ngày và kết quả từng bước cập nhật từ bằng chứng bàn giao.

| Hạng mục bàn giao | Người chuẩn bị / nhận | Tiêu chí và bằng chứng | Trạng thái thật |
|---|---|---|---|
| Source/release | Owner module → PM/QA | Commit/tag chính xác, repo người chấm truy cập được, không thiếu file untracked | Chờ chốt release |
| Database/files | BE1/BE2 → người chạy demo | Schema/migration, dữ liệu demo, kho file private; xác minh sau restart | Có script/test; cần áp dụng DB demo |
| Runbook/demo | PM/QA → người chấm | Cài máy sạch, OTP, FILE, QUIZ, chấm, report, notification; có phương án local dự phòng | Đã gửi demo và hướng dẫn ngày 23/11. [CIL-13](../01-initiation/client-interaction-log.md) ghi nhận thầy đã trải nghiệm website. Kiểm tra lại bản phát hành trước bàn giao cuối. |
| Quality/acceptance | QA → PM/Sponsor | Test log/version, UAT thật, defect/retest, số đo OBJ và quyết định | Test kỹ thuật có; UAT/sign-off thật chưa có |
| Hồ sơ quản lý | PM → Sponsor | PDF cuối, V1/revision, CIL, weekly actuals, risk/change, traceability | Bản tổng hợp chuẩn bị; actual/approval còn chờ |
| Việc tồn đọng | PM → người tiếp nhận | Owner/hạn/ảnh hưởng từng issue; tách deferred scope khỏi lỗi chặn | Xem [nhật ký rủi ro và vấn đề](../03-monitoring/risk-issue-updates.md), gồm điểm mở về lưu giữ bài nộp và điểm. |
| Tài nguyên | Cả nhóm → PM | Sau khi nhận bàn giao: thu hồi token demo/OTP test không cần, xác nhận backup và người giữ tài khoản | Chưa thực hiện, không tự xóa tài nguyên |
| Review sau dự án | Cả nhóm / Sponsor | Review dự kiến sau demo; ghi bài học, contribution và quyết định thật | Planned |

Điều kiện CP-10/12 gồm kết quả UAT, quyết định nghiệm thu, phiên bản chạy được, migration đã áp dụng, các vấn đề còn mở được ghi nhận và bộ hồ sơ có thể truy cập.
