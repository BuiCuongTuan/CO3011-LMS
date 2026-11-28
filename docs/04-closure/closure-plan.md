# Kế hoạch đóng và bàn giao dự án LMS

Ngày lập 24/11/2026; **kế hoạch, chưa phải chứng nhận dự án đã đóng**. PM chủ trì, QA kiểm bộ nộp, Sponsor quyết định nghiệm thu. Demo dự kiến 07/12, hồ sơ 09/12 theo kế hoạch nhóm; kiểm lại thông báo LMS.

| Hạng mục bàn giao | Người chuẩn bị / nhận | Tiêu chí và bằng chứng | Trạng thái thật |
|---|---|---|---|
| Source/release | Owner module → PM/QA | Commit/tag chính xác, repo người chấm truy cập được, không thiếu file untracked | Chờ chốt release |
| Database/files | BE1/BE2 → người chạy demo | Schema/migration, dữ liệu demo, kho file private; xác minh sau restart | Có script/test; cần áp dụng DB demo |
| Runbook/demo | PM/QA → người chấm | Cài máy sạch, OTP, FILE, QUIZ, chấm, report, notification; có phương án local dự phòng | Có runbook, rehearsal thật chờ |
| Quality/acceptance | QA → PM/Sponsor | Test log/version, UAT thật, defect/retest, số đo OBJ và quyết định | Test kỹ thuật có; UAT/sign-off thật chưa có |
| Hồ sơ quản lý | PM → Sponsor | PDF cuối, V1/revision, CIL, weekly actuals, risk/change, traceability | Bản tổng hợp chuẩn bị; actual/approval còn chờ |
| Việc tồn đọng | PM → người tiếp nhận | Owner/hạn/ảnh hưởng từng issue; tách deferred scope khỏi lỗi chặn | Theo risk-issue-updates |
| Tài nguyên | Cả nhóm → PM | Sau khi nhận bàn giao: thu hồi token demo/OTP test không cần, xác nhận backup và người giữ tài khoản | Chưa thực hiện, không tự xóa tài nguyên |
| Review sau dự án | Cả nhóm / Sponsor | Review dự kiến sau demo; ghi bài học, contribution và quyết định thật | Planned |

Không đóng CP-10/12 chỉ từ bộ mô phỏng. Điều kiện release: không lỗi Critical/High còn mở, migration đã áp dụng, repo chạy được và các vấn đề còn lại được người có thẩm quyền chấp nhận. Không công bố chữ ký hoặc ngày chấp thuận khi chưa có.
