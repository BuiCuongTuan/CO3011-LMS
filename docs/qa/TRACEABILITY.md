# Traceability — TC-01 đến TC-50

Mapping theo Excel GroupSubmit v2 và source ban đầu; kết quả các test liên quan được đối chiếu với log regression trên nhánh `test/qa-functional-coverage`. PASS/FAIL dưới đây là kết quả các test tự động tương ứng theo log người thực hiện; không phải xác nhận từng bước UAT thủ công. Các fixture có thể khác dữ liệu Excel. Không tuyên bố kiểm thử trình duyệt thật cho toàn bộ 50 TC.

| ID | Script | Assertion / phạm vi | Kết quả tự động liên quan |
|---|---|---|---|
| TC-01 | `backend/src/qa-functional.integration.test.ts` | OTP hợp lệ; danh tính và phiên qua API | PASS |
| TC-02 | `backend/src/qa-functional.integration.test.ts` | Email sai cú pháp; không tạo OTP | PASS |
| TC-03 | `backend/src/qa-functional.integration.test.ts` | OTP sai hoặc đã sử dụng không tạo phiên | PASS |
| TC-04 | `backend/src/qa-functional.integration.test.ts` | OTP sai hoặc đã sử dụng không tạo phiên | PASS |
| TC-05 | `backend/src/qa-functional.integration.test.ts`<br>`frontend/src/qa-ui.test.tsx` | Logout, cookie, API không có phiên, guard chuyển về Login | PASS |
| TC-06 | `backend/src/qa-functional.integration.test.ts`<br>`frontend/src/qa-ui.test.tsx` | API từ chối SV; UI guard SV/Admin | PASS |
| TC-07 | `backend/src/qa-final.integration.test.ts` | Tạo user và kiểm tra danh sách lưu trữ | PASS |
| TC-08 | `backend/src/qa-final.integration.test.ts` | Vô hiệu hóa tài khoản và phiên API | PASS |
| TC-09 | `backend/src/courses/course-import.test.ts` | imports new accounts, multiple courses and classes; links teachers and students | PASS |
| TC-10 | `backend/src/qa-final.integration.test.ts` | Trùng mã lớp/email GV; từ chối không ghi dữ liệu | PASS |
| TC-11 | `backend/src/qa-functional.integration.test.ts` | Danh sách môn, chi tiết và membership | PASS |
| TC-12 | `backend/src/qa-functional.integration.test.ts` | Upload, list, tải đúng bytes | PASS |
| TC-13 | `backend/src/qa-functional.integration.test.ts` | Từ chối đuôi tài liệu không hợp lệ | PASS |
| TC-14 | `backend/src/qa-functional.integration.test.ts` | Upload, list, tải đúng bytes | PASS |
| TC-15 | `backend/src/qa-functional.integration.test.ts` | SV ngoài môn không tải tài liệu | PASS |
| TC-16 | `backend/src/qa-functional.integration.test.ts` | Tạo bản nháp và công bố cho SV | PASS |
| TC-17 | `backend/src/qa-functional.integration.test.ts` | Tạo bản nháp và công bố cho SV | PASS |
| TC-18 | `backend/src/qa-functional.integration.test.ts` | Tiêu đề rỗng, không tạo row | PASS |
| TC-19 | `backend/src/qa-functional.integration.test.ts` | Đính kèm sai loại hoặc quá kích thước | PASS |
| TC-20 | `backend/src/submissions/submissions.integration.test.ts` | submits and resubmits files; history includes note, latest attempt and persisted feedback | PASS |
| TC-21 | `backend/src/submissions/submissions.integration.test.ts` | submits and resubmits files; history includes note, latest attempt and persisted feedback | PASS |
| TC-22 | `backend/src/submissions/submissions.integration.test.ts` | rejects forbidden, draft, wrong-type and late requests without leaking files or metadata; kiểm tra late khi cho phép | PASS |
| TC-23 | `backend/src/submissions/submissions.integration.test.ts` | rejects forbidden, draft, wrong-type and late requests without leaking files or metadata; kiểm tra late khi cho phép | PASS |
| TC-24 | `backend/src/quiz/quiz-postgres.test.ts` | persists ordered questions, hides keys and cascades old options on replacement | PASS |
| TC-25 | `backend/src/quiz/quiz-dto.test.ts` | A8b rejects malformed questions, ambiguous keys and invalid points | PASS |
| TC-26 | `backend/src/quiz/quiz-postgres.test.ts` | persists ordered questions, hides keys and cascades old options on replacement | PASS |
| TC-27 | `backend/src/quiz/quiz-postgres.test.ts` | A9b grades immediately, saves answers and preserves private attempt history | PASS |
| TC-28 | `backend/src/qa-final.integration.test.ts` | Chấm 8/10, từ chối 11/10, điểm/feedback cũ không đổi | PASS |
| TC-29 | `backend/src/qa-final.integration.test.ts` | Chấm 8/10, từ chối 11/10, điểm/feedback cũ không đổi | PASS |
| TC-30 | `backend/src/modules.integration.test.ts` | A10 saves grades, feedback, audit fields and notification; student reads persisted result | PASS |
| TC-31 | `backend/src/qa-workflow.integration.test.ts`<br>`frontend/src/pages/lecturer/Gradebook.test.tsx` | Roster, latest attempt, đúng/trễ/chưa nộp; điểm 0 và chưa chấm; hiển thị bảng | PASS |
| TC-32 | `backend/src/qa-workflow.integration.test.ts`<br>`frontend/src/pages/lecturer/Gradebook.test.tsx` | Roster, latest attempt, đúng/trễ/chưa nộp; điểm 0 và chưa chấm; hiển thị bảng | PASS |
| TC-33 | `backend/src/qa-workflow.integration.test.ts` | Công bố, thông báo đúng đối tượng, unread và trạng thái đọc qua API | PASS |
| TC-34 | `backend/src/qa-functional.integration.test.ts` | OTP hết hạn và mã mới hợp lệ | PASS |
| TC-35 | `backend/src/qa-functional.integration.test.ts` | Import 2 tài khoản, vai trò lưu trữ | PASS |
| TC-36 | `backend/src/qa-functional.integration.test.ts` | GV sửa bài trong môn; không sửa bài ngoài môn | PASS |
| TC-37 | `backend/src/qa-functional.integration.test.ts` | Sửa metadata và xóa tài liệu | PASS |
| TC-38 | `backend/src/qa-functional.integration.test.ts` | GV ngoài môn/SV không được thay đổi tài liệu | PASS |
| TC-39 | `backend/src/qa-workflow.integration.test.ts`<br>`frontend/src/qa-ui.test.tsx` | API PASS; UI FAIL trước fix: đồng hồ client nhanh làm vô hiệu hóa input file | PASS sau fix BUG-01 ngày 29/11/2026 (trước đó FAIL UI, PASS API) |
| TC-40 | `backend/src/qa-workflow.integration.test.ts` | FILE/QUIZ trước/sau hạn, fixture clock_timestamp | PASS |
| TC-41 | `backend/src/qa-final.integration.test.ts` | QUIZ quá hạn theo allowLate và lịch sử | PASS |
| TC-42 | `backend/src/qa-workflow.integration.test.ts` | QUIZ 5 rồi 10 điểm, lưu hai attempts | PASS |
| TC-43 | `backend/src/qa-workflow.integration.test.ts` | Sửa điểm, bảo mật lịch sử bài nộp | PASS |
| TC-44 | `backend/src/qa-workflow.integration.test.ts` | Sửa điểm, bảo mật lịch sử bài nộp | PASS |
| TC-45 | `backend/src/qa-workflow.integration.test.ts`<br>`frontend/src/pages/lecturer/Gradebook.test.tsx` | Lọc lớp qua API, roster đủ, UI lọc trạng thái | PASS |
| TC-46 | `frontend/src/pages/lecturer/Gradebook.test.tsx`<br>`frontend/src/pages/lecturer/gradebookExcel.test.tsx` | Xuất toàn bộ lớp dù tìm kiếm; đọc XLSX và kiểm tra điểm | PASS |
| TC-47 | `backend/src/qa-workflow.integration.test.ts` | Thông báo chấm điểm, read-all, phân quyền read | PASS |
| TC-48 | `backend/src/qa-workflow.integration.test.ts` | Thông báo chấm điểm, read-all, phân quyền read | PASS |
| TC-49 | `backend/src/qa-final.integration.test.ts` | Cùng request ID, giữ lần nộp và bytes file | PASS |
| TC-50 | `backend/src/qa-workflow.integration.test.ts` | FILE/QUIZ đúng deadline bằng fixture thời gian CSDL | PASS |
