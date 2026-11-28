# Chỉ mục bằng chứng kiểm thử

Kiểm kê tài liệu/source ngày 09/11/2026; **không phải báo cáo chạy test hệ thống**. Phiên hoàn thiện hồ sơ Task 2 chưa chạy bộ test ứng dụng nên không ghi PASS/FAIL tổng thể.

Các test source thực: `backend/src/auth.test.ts`, `backend/src/modules.integration.test.ts`, `backend/src/courses/course-import.test.ts`, `backend/src/quiz/*.test.ts`, `frontend/src/modules.test.tsx`, `frontend/src/pages/admin/AdminCourseImport.test.tsx`, `frontend/src/pages/lecturer/Roster.test.tsx`. Xem [ma trận](../docs/traceability-matrix.md) để biết mapping và khoảng trống.

Các file cũ `tests/unit/*.ts` và `tests/integration/*.ts` đang rỗng tại lần kiểm kê này, không dùng làm evidence. Một số tests cần PostgreSQL/TEST_DATABASE_URL; trường hợp skip phải ghi riêng, không tính PASS. Backend report/notification chưa đủ implementation để tự tuyên bố SCOPE-07/09/15 đã test đạt.

| Run ID | Ngày/người chạy | Commit | Command / môi trường | Pass | Fail | Skip | Log / issue |
|---|---|---|---|---|---|---|---|
| Chưa có run được ghi trong phiên tài liệu | — | — | — | — | — | — | QA bổ sung evidence thật |

Chạy test ứng dụng theo README/package scripts phù hợp; lưu log, môi trường, DB fixture và lỗi tồn tại. Kiểm tra tính toán hồ sơ Task 2 dùng riêng `python scripts/validate_task2_plan.py`, không thay cho kiểm thử chức năng hoặc UAT.


## Kiểm thử hoàn thiện assignment/submission — 24/11/2026

Thực hiện trên working tree từ `1da2328` (chưa commit các thay đổi chức năng).

| Phần | Cách chạy / môi trường | Đạt | Lỗi | Bỏ qua |
|---|---|---:|---:|---:|
| Backend | Build TypeScript; toàn bộ danh sách test của `backend/package.json`, `TEST_DATABASE_URL` trỏ PostgreSQL 18.3 tạm, schema riêng từng suite | 72 | 0 | 0 |
| Frontend | `npm.cmd --prefix frontend test`, Vitest/jsdom | 44 | 0 | 0 |
| Build | `npm.cmd --prefix backend run build` và `npm.cmd --prefix frontend run build` | 2 | 0 | 0 |

Test FILE bổ sung kiểm tra ranh giới deadline, nộp trễ, phân quyền, bản nháp,
loại bài, ghi chú, upload không hợp lệ/quá 10 MB, lịch sử và feedback, tải file,
nộp đồng thời, gửi lại cùng requestId, rollback/dọn upload, COMMIT chưa xác định,
xóa bài và dọn file đề, migration DB cũ chạy lại hai lần. Test giao diện kiểm
tra tải đề bài thật, retry lỗi tải, tải bài nộp, ghi chú/feedback, chặn hết hạn,
giữ requestId khi mất mạng, tạo nháp và retry công bố bằng cùng ID.

PostgreSQL kiểm thử là cluster tạm trên localhost, đã dừng sau khi chạy.
Log backend nằm tại `tmp/assignment-backend-test-results.log` trong workspace.
Các kiểm tra này không phải xác nhận đã triển khai hoặc migration database cloud.
Lần áp dụng migration vào database local cấu hình trong `backend/.env` chưa thực
hiện được vì kết nối bị từ chối (`ECONNREFUSED`). Khi database hoạt động, chạy
`database/migrations/006_file_submission_request_id.sql` trước backend mới.


## Kiểm thử report và bộ nộp ngày 24/11/2026

Lượt mới nhất thay số đếm 72/44 của phiên FILE phía trên; giữ các dòng cũ như lịch sử.

| Phần | Lệnh / môi trường thực tế | Pass | Fail | Skip |
|---|---|---:|---:|---:|
| Backend và report | `node scripts/run-local-postgres-tests.cjs`, build TypeScript và PostgreSQL 18.3 tạm trên loopback | 73 | 0 | 0 |
| Frontend và Gradebook | `npm.cmd --prefix frontend test`, Vitest/jsdom | 47 | 0 | 0 |
| Kế hoạch | `python scripts/validate_task2_plan.py`, 62 ID/5 lịch/CPM/công suất/link | PASS | 0 | — |

Log gốc: [backend](../docs/submission/evidence/backend.log), [frontend](../docs/submission/evidence/frontend.log), [metadata](../docs/submission/evidence/verification.json). Working tree từ HEAD 1da2328; chưa phải release đã commit. Full suite có ca cố tình làm INSERT notification thất bại để kiểm rollback; dòng ERROR trong log của ca đó là expected, tổng Fail vẫn 0.

Test report xác minh roster đầy đủ, điểm lần mới nhất, bỏ điểm lần cũ khi nộp lại chưa chấm, điểm 0/null, chuẩn hóa thang 20 về 10, 6 tuần thật, lớp/môn rỗng, quyền student chỉ nhận chính mình, admin/lecturer đúng môn và không rò dữ liệu người ngoài. UI test kiểm tìm kiếm, chuyển môn không giữ roster cũ và retry lỗi API.

[UAT/giờ/đo OBJ mô phỏng](../docs/03-monitoring/simulation/README.md) không thuộc bảng PASS thực tế. UAT/nghiệm thu của con người và chạy email thật trên môi trường demo vẫn chờ thực hiện.
