# Chỉ mục bằng chứng kiểm thử

Kiểm kê tài liệu/source ngày 09/11/2026; **không phải báo cáo chạy test hệ thống**. Phiên hoàn thiện hồ sơ Task 2 chưa chạy bộ test ứng dụng nên không ghi PASS/FAIL tổng thể.

Các test source thực: `backend/src/auth.test.ts`, `backend/src/modules.integration.test.ts`, `backend/src/courses/course-import.test.ts`, `backend/src/quiz/*.test.ts`, `frontend/src/modules.test.tsx`, `frontend/src/pages/admin/AdminCourseImport.test.tsx`, `frontend/src/pages/lecturer/Roster.test.tsx`. Xem [ma trận](../docs/traceability-matrix.md) để biết mapping và khoảng trống.

Các file cũ `tests/unit/*.ts` và `tests/integration/*.ts` đang rỗng tại lần kiểm kê này, không dùng làm evidence. Một số tests cần PostgreSQL/TEST_DATABASE_URL; trường hợp skip phải ghi riêng, không tính PASS. Backend report/notification chưa đủ implementation để tự tuyên bố SCOPE-07/09/15 đã test đạt.

| Run ID | Ngày/người chạy | Commit | Command / môi trường | Pass | Fail | Skip | Log / issue |
|---|---|---|---|---|---|---|---|
| Chưa có run được ghi trong phiên tài liệu | — | — | — | — | — | — | QA bổ sung evidence thật |

Chạy test ứng dụng theo README/package scripts phù hợp; lưu log, môi trường, DB fixture và lỗi tồn tại. Kiểm tra tính toán hồ sơ Task 2 dùng riêng `python scripts/validate_task2_plan.py`, không thay cho kiểm thử chức năng hoặc UAT.
