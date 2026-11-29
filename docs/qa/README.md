# CO3011-LMS — QA test submission

## Phạm vi PR

Bốn file QA bổ sung: `backend/src/qa-functional.integration.test.ts`, `backend/src/qa-workflow.integration.test.ts`, `backend/src/qa-final.integration.test.ts` và `frontend/src/qa-ui.test.tsx`. `backend/package.json` đã tích hợp ba test backend vào lệnh `npm test`. Assertion trong `backend/src/quiz/quiz-upgrade-e2e.test.ts` được cập nhật theo cột `request_id` nullable của migration. Không thay đổi logic nghiệp vụ hoặc schema gốc.

## Chạy trên Windows PowerShell từ thư mục gốc repo

Yêu cầu Node.js tương thích dự án, npm, Docker Engine/Compose. Cài dependencies và build frontend trước deployment test.

```powershell
npm.cmd --prefix backend ci
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
```

Chỉ dùng DB test riêng, không dùng DB thật. Nếu chưa có container `lms-qa-postgres`, tạo bằng lệnh sau. Nếu đã tồn tại, kiểm tra hoặc start lại thay vì tạo trùng.

```powershell
docker run -d --name lms-qa-postgres -e POSTGRES_USER=qa -e POSTGRES_PASSWORD=qa_test -e POSTGRES_DB=lms_test -p 127.0.0.1:55433:5432 postgres:16-alpine
docker exec lms-qa-postgres pg_isready -U qa -d lms_test
$env:TEST_DATABASE_URL="postgresql://qa:qa_test@127.0.0.1:55433/lms_test"
npm.cmd --prefix backend test
```

Lệnh backend trên đã bao gồm ba script QA bổ sung; không cần chạy riêng để tính tổng.

Frontend baseline và QA UI: chạy toàn bộ bằng `npm.cmd --prefix frontend test` (sẽ bao gồm QA UI mới; dự kiến FAIL nếu BUG-01 chưa được sửa). Chạy riêng QA UI để tái hiện:

```powershell
npm.cmd --prefix frontend test -- src/qa-ui.test.tsx
```

Quiz Integration (chạy tuần tự, không chạy đồng thời build backend):

```powershell
node backend/src/quiz/testing/run-postgres-tests.mjs --allow-schema-compatibility
```

## Kết quả regression trên nhánh `test/qa-functional-coverage`

Log trên máy người thực hiện, ngày 28/11/2026 (giờ Việt Nam).

| Suite | PASS | FAIL | SKIP |
|---|---:|---:|---:|
| Backend (bao gồm QA bổ sung) | 113 | 0 | 0 |
| Frontend (bao gồm QA UI) | 57 | 1 | 0 |
| Quiz Integration (compatibility) | 38 | 0 | 0 |
| Tổng lượt ghi nhận | 208 | 1 | 0 |

Chạy lại độc lập trên `main` ngày 29/11/2026: kết quả trùng khớp, xem [RERUN-2026-11-29.md](RERUN-2026-11-29.md).

Tổng lượt theo runner có chứa test cha và có thể trùng coverage giữa các suite; không phải 209 yêu cầu độc lập. Mapping xem `TRACEABILITY.md`. Không tuyên bố đã chạy UAT toàn trình duyệt thật cho tất cả 50 TC. Frontend test trả về lỗi khi BUG-01 chưa được sửa, vì vậy PR có thể không qua CI nếu CI chạy suite này. Cần review và xử lý lỗi trước khi merge; không bỏ qua assertion để làm xanh CI.

## Known issues

**BUG-01 — TC-39 (Major đề xuất, Fixed 29/11/2026, chờ review).** Đã sửa bằng dung sai lệch đồng hồ 5 phút; xem [RERUN-2026-11-29.md](RERUN-2026-11-29.md). `frontend/src/qa-ui.test.tsx` tái hiện lỗi bằng cách mô phỏng đồng hồ client trước/sau hạn, trong khi server fixture vẫn còn hạn. Mong đợi input file không bị khóa (`disabled=false`); thực tế `disabled=true`. `FileSubmissionPanel.tsx` dùng `Date.now()`; backend test theo thời gian CSDL vẫn PASS. Không đảo assertion để làm PASS. Cần nhóm frontend sửa và chạy lại regression.

**BUG-02 — schema legacy (Open; đề xuất phân loại lại thành vấn đề fixture test, xem [RERUN-2026-11-29.md](RERUN-2026-11-29.md)).** Quiz Integration không dùng compatibility gặp PostgreSQL 42804: khóa ngoại `member_role`/`role` dùng enum không tương thích (`member_role` và `user_role`). Runner compatibility chỉ xử lý schema disposable cho kiểm thử. Chưa sửa schema gốc.

**Test maintenance:** assertion legacy FILE trước/sau migration cần kỳ vọng `request_id: null`; đã cập nhật assertion trong PR. Sau khi cập nhật, log Quiz Integration trên nhánh PR cho thấy 38/38 PASS với compatibility.

**Dependency audit:** `npm ci` báo 1 high ở backend và 8 cảnh báo ở frontend (5 moderate, 1 high, 2 critical). Chưa phân tích advisory cụ thể; không thay đổi dependencies trong PR này.
