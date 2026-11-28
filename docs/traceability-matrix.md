# Ma trận truy vết LMS - Task 2

Cập nhật hiện trạng **24/11/2026**; giữ nguồn quyết định M1 và kế hoạch 09/11. Assignment trang 5 yêu cầu objective → product → activity → resource → risk → verification/test → checkpoint. SCOPE/OBJ lấy từ Milestone 1 v5; P/A/RA/CP từ Task 2.1–2.9. Người hiện hành theo [resource plan](02-planning/resource-plan.md): BE1 Minh Quân, BE2 Gia Khánh, FE Duy Khoa, QA Văn Sĩ, PM Tuấn Cường. QA điều phối xác minh toàn bảng.

**Trạng thái: đã cập nhật implementation và test source; UAT/sign-off thật còn chờ. Dữ liệu mô phỏng không tính PASS thực tế.** Test source không chứng minh đã chạy hoặc bao phủ hết yêu cầu. Các file rỗng trong `tests/unit/`, `tests/integration/` không được dùng làm evidence.

| Scope / OBJ | Product | Activity | Resource | Risk | OpenAPI operationId | Test / bằng chứng / phần thiếu | Checkpoint |
|---|---|---|---|---|---|---|---|
| SCOPE-01 / OBJ-01: tài khoản và 3 vai trò | P3.2 | A11 | BE2/FE | RA-02/03 | `listUsers`, `createUser`, `updateUser`, `importUsers` | [HTTP/RBAC/import](../backend/src/modules.integration.test.ts), [UI](../frontend/src/modules.test.tsx); kiểm khóa tài khoản, dữ liệu sai, phân quyền | CP-04/05 |
| SCOPE-02 / OBJ-01: khởi tạo lớp và danh sách | P3.2/P3.3 | A11, A12.1, A12.3 | BE1/BE2/FE | RA-03 | `importCourses`, `listCourseClasses`, `listCourseMembers` | [API import](../backend/src/courses/course-import.test.ts), [UI import](../frontend/src/pages/admin/AdminCourseImport.test.tsx); kiểm môn/lớp/GV/SV và dữ liệu lỗi | CP-05 |
| SCOPE-03 / OBJ-01: xem môn/lớp được giao và quản lý nghiệp vụ trong phạm vi được giao | P3.3 | A12.1, A12.3 | BE1/FE | RA-02/03 | `listCourses`, `getCourseById`, `listCourseClasses`, `listCourseMembers` | [Roster UI](../frontend/src/pages/lecturer/Roster.test.tsx), [quyền tại controller](../backend/src/courses/courses.controller.ts); UAT-03 kiểm GV xem đúng phạm vi và bị từ chối cập nhật tên, học kỳ, mô tả của môn kể cả môn được giao. Admin cập nhật metadata môn. | CP-05 |
| SCOPE-04 / OBJ-01: tài liệu môn học | P3.3 | A12.2, A12.3 | BE1/FE | RA-03/06 | `listCourseMaterials`, `createCourseMaterial`, `updateMaterial`, `deleteMaterial` | [Service hiện có](../backend/src/materials/materials.service.ts); cần test tích hợp upload/sửa/xóa và quyền sở hữu | CP-05 |
| SCOPE-05 / OBJ-02: bài tập FILE và QUIZ | P3.4/P3.7 | A13.1, A13.2, A18.1–A18.3 | BE1/BE2/FE | RA-03/07 | `createAssignment`, `updateAssignment`, `replaceAssignmentQuestions`, `downloadAssignmentAttachment` | [Quiz HTTP](../backend/src/quiz/quiz-http.test.ts), [chấm điểm](../backend/src/quiz/quiz-grading.test.ts); kiểm hai loại bài, một đáp án đúng, ẩn đáp án với SV | CP-05/07 |
| SCOPE-06 / OBJ-02: deadline/allowLate | P3.4 | A13.1, A13.2 | BE1/FE | RA-05 | `createAssignment`, `updateAssignment` | [Quiz HTTP](../backend/src/quiz/quiz-http.test.ts), [PostgreSQL](../backend/src/quiz/quiz-postgres.test.ts); kiểm cả FILE/QUIZ, đúng giây hạn và tắt/bật allowLate | CP-05/07 |
| SCOPE-07 / OBJ-02: trạng thái nộp theo lớp | P3.9 | A21.1 | BE1/FE | RA-08 | `getCourseReportOverview`, `getAssignmentSubmissionStatus` | [API thống kê](../backend/src/reports/reports.service.ts), [kiểm thử service](../backend/src/reports/reports.service.test.ts), [UI](../frontend/src/pages/lecturer/Gradebook.tsx); cần đối chiếu thêm với PostgreSQL thật tại CP-07 | CP-07 |
| SCOPE-08 / OBJ-03: điểm và phản hồi | P3.6 | A15 | BE2/FE | RA-02/05 | `listGradingAssignments`, `listGradingSubmissions`, `gradeSubmission` | [HTTP grading/rollback](../backend/src/modules.integration.test.ts), [UI grading](../frontend/src/modules.test.tsx); kiểm quyền GV và điểm hợp lệ | CP-05 |
| SCOPE-09 / OBJ-03: bảng điểm tổng hợp | P3.9 | A21.1, A21.2 | BE1/FE | RA-08 | `getCourseGradebook`, `getCourseGradebookSummary` | [API bảng điểm](../backend/src/reports/reports.service.ts), [kiểm thử service](../backend/src/reports/reports.service.test.ts), [UI](../frontend/src/pages/lecturer/Gradebook.tsx); giữ API tổng hợp `/courses/{courseId}/gradebook` cho trang chủ, điểm trung bình /10 và thống kê tuần; lọc lớp và xuất Excel client-side trên trang Gradebook; [HTTP/PostgreSQL](../backend/src/submissions/submissions.integration.test.ts) kiểm API này; cần lưu log kiểm chứng trên bản bàn giao tại CP-07 | CP-07 |
| SCOPE-10 / OBJ-01: email trường + OTP | P3.1 | A10.1–A10.3 | BE2/FE | RA-01/02 | `requestOtp`, `verifyOtp`, `getCurrentUser`, `logout` | [Auth tests](../backend/src/auth.test.ts), [UI](../frontend/src/modules.test.tsx); TTL, reuse, sai mã, cookie, cooldown; email thật kiểm riêng AR01 | CP-04 |
| SCOPE-11 / OBJ-01: truy cập môn/tải tài liệu | P3.3 | A12.1–A12.3 | BE1/FE | RA-02/06 | `listCourses`, `listCourseMaterials`, `downloadFile` | [Material service](../backend/src/materials/materials.service.ts), [UI](../frontend/src/pages/student/StudentCourse.tsx); cần test tải trái quyền và UAT thời gian tìm/tải | CP-05 |
| SCOPE-12 / OBJ-02: xem và nộp FILE/QUIZ | P3.4/P3.5.1/P3.5.2 | A13.1, A14.1–A14.2, A19.1–A19.2 | BE1/BE2/FE | RA-05/06/07 | `getAssignmentById`, `createSubmission`, `getAssignmentQuestions` | [FILE unit](../backend/src/submissions/submissions.test.ts), [HTTP/PostgreSQL](../backend/src/submissions/submissions.integration.test.ts), [FILE UI](../frontend/src/pages/student/FileSubmissionPanel.test.tsx); giữ [Quiz HTTP](../backend/src/quiz/quiz-http.test.ts). Có test nộp đồng thời, retry requestId và recovery mất mạng; UAT thật chờ | CP-05/07 |
| SCOPE-13 / OBJ-02: cho phép/chặn và nhãn nộp trễ | P3.4/P3.5.1/P3.5.2 | A13.1, A14.1, A19.1 | BE1/BE2/FE | RA-05 | `updateAssignment`, `createSubmission`, `listMySubmissions` | [FILE deadline/rollback](../backend/src/submissions/submissions.test.ts), [HTTP](../backend/src/submissions/submissions.integration.test.ts), [deadline UI](../frontend/src/data/deadline.test.tsx), [Quiz HTTP](../backend/src/quiz/quiz-http.test.ts); UAT thật chờ | CP-05/07 |
| SCOPE-14 / OBJ-03: lịch sử/điểm/feedback | P3.5.1/P3.5.2/P3.6 | A14.1–A14.2, A15, A19.1–A19.2 | BE2/FE | RA-05/08 | `listMySubmissions`, `getSubmissionById`, `getMyGrades` | [FILE history/feedback/download UI](../frontend/src/pages/student/FileSubmissionPanel.test.tsx), [HTTP](../backend/src/submissions/submissions.integration.test.ts), [Grading](../backend/src/modules.integration.test.ts); UAT thật chờ | CP-05/07 |
| SCOPE-15 / OBJ-03: thông báo in-app | P3.8 | A20 | BE2/FE | RA-02/09 | `listNotifications`, `getUnreadNotificationCount`, `markNotificationRead`, `markAllNotificationsRead`, `publishAssignment` | [NotificationsModule](../backend/src/notifications/notifications.module.ts) đã đăng ký; [API/event tests](../backend/src/notifications/notifications.test.ts), [UI](../frontend/src/notifications.test.tsx): list/unread/read, isolation, publish/grade; UAT thật chờ | CP-07 |

## Đo mục tiêu trong UAT

| Mục tiêu | Ngưỡng và phép đo | Activity / checkpoint | Evidence cần lưu |
|---|---|---|---|
| OBJ-01 | ≥90% sinh viên trong mẫu thống nhất tìm/tải đúng tài liệu dưới 60 giây | A24, AR09, A25.2; CP-09/10 | Dự kiến 10 SV, chờ Sponsor thống nhất; lưu từng lần đo và tỷ lệ đạt |
| OBJ-02 | Giảm ≥50% thời gian tổng hợp danh sách nộp so với thủ công với cùng dữ liệu/đầu ra | A21.1, A24, A25.2; CP-07/10 | Dự kiến 2 GV; T_thủ_công > 0, T_hệ_thống; tỷ lệ = (T_thủ_công − T_hệ_thống)/T_thủ_công |
| OBJ-03 | Truy vết 100% lịch sử nộp, điểm, feedback trong tập dữ liệu đối chiếu | A14/A15/A19/A20, A25.2; CP-05/07/10 | Dataset và danh sách timestamp/late/điểm/nhận xét; không suy 100% từ vài unit test |

## Sản phẩm quản lý và thiết kế

| Product | Activity / resource | Risk | Verification | Checkpoint |
|---|---|---|---|---|
| P1.1/P1.2 | G01 (A01+A02), PM/QA | RA-11 | CIL → SCOPE/OBJ, review hồ sơ M1 | CP-01 |
| P1.3.1–P1.3.3 | A03.1–A03.3/AR03, PM/QA/cả nhóm | RA-04/11 | [Baseline](02-planning/baseline-v1.0/README.md), lịch/CPM/cost và agreement thật | CP-02 |
| P1.4/P1.5 | A04/A05/G02/A29, PM và risk owners | RA-01–12 | Risk review, log và actual có nguồn | CP-02/12 |
| P2.1 | A06, PM và technical reviewers | RA-03 | [Kiến trúc/ADR](architecture.md) | CP-03 |
| P2.2.1–P2.2.3 | A07.1–A07.3, BE1/BE2 | RA-03/09 | [Schema](../database/schema.sql), [seed](../database/seed.sql), DB tests | CP-03 |
| P2.3/P2.4 | A08.1–A08.3/A09, BE1/FE | RA-03 | [OpenAPI](openapi.yaml), UI flows và hợp đồng tích hợp | CP-03 |
| P4.1.1/P4.1.2 | A16/A17/A22/A23/AR08, BE1/QA | RA-03/09 | Build, integration/regression logs thật | CP-06/08 |
| P4.2 | A24/A25/A26/AR09, QA/PM/Sponsor | RA-10 | UAT đủ SCOPE/OBJ, defect/retest/sign-off | CP-09/10 |
| P4.3/P1.6 | A27/A28/A30/AR11, PM/QA/cả nhóm | RA-12 | Máy sạch, release/demo, closure | CP-11/12 |

OpenAPI và test còn dùng mã kỹ thuật cũ (`x-activity: A5`, `A6`, `A10`...), **không đồng nhất** với mã mạng Task 2. Crosswalk: cũ A1 → A06/infrastructure; A5 → A10; A6 → A11; A7 → A12; A8a → A13; A8b → A18; A9a → A14; A9b → A19; A10/A10b → A15; A11 → A20; A12 → A21. OperationId là khóa truy vết API; không đổi tên test cũ chỉ để khớp số mới.

QA chuẩn bị UAT-01..15 đối ứng SCOPE-01..15, bổ sung các ca âm/quyền/biên và phép đo OBJ. Trước CP-09 phải có ca kiểm thử chi tiết; trước CP-10 phải lưu kết quả, commit/version, log lỗi và retest. Thiếu code/test là issue cần xử lý, không tự ghi PASS.

Căn cứ thiết kế cho các hàng trên: [source alignment](02-planning/source-alignment.md). CSDL có 13 bảng lõi theo tài liệu Word và 2 bảng lớp bổ sung trong SQL hiện hành; OpenAPI có 52 thao tác khớp controller hiện hành, so với 41 ở bản backend nguồn. Đây là khác biệt phiên bản kỹ thuật cần review, không thay phạm vi 15 SCOPE của M1.

## Bằng chứng và dữ liệu minh họa ngày 24/11

[Test evidence](../tests/test-evidence.md) và log tại `docs/submission/evidence/` ghi các lần chạy thật. [Bộ mô phỏng](03-monitoring/simulation/README.md) chứa giờ, UAT và số đo giả định theo yêu cầu PM, luôn gắn nhãn riêng. Không lấy kết quả simulation hoặc code tồn tại thay UAT thật/CP-10 PASS. [Chỉ mục bộ nộp](submission/README.md) liệt kê việc chờ nhóm/Sponsor.
