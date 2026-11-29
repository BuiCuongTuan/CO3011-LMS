# Ma trận truy vết LMS - Task 2

Cập nhật kết quả đến **29/11/2026**. Căn cứ phạm vi từ Milestone 1 và kế hoạch ngày 09/11. Assignment trang 5 yêu cầu objective → product → activity → resource → risk → verification/test → checkpoint. SCOPE/OBJ lấy từ Milestone 1 v5; P/A/RA/CP từ Task 2.1–2.9. Người phụ trách từ V2.0 theo [kế hoạch nguồn lực](02-planning/resource-plan.md) gồm BE1 Văn Sĩ, BE2 Gia Khánh, FE Duy Khoa, QA Minh Quân và PM Tuấn Cường. QA điều phối xác minh toàn bảng.

**Trạng thái** Ma trận nối đầu ra đã triển khai với mã kiểm thử và cổng kiểm soát. Trạng thái chạy test lấy từ log theo phiên bản. Nhóm báo cáo **30/30 ca UAT đạt** trên 15 SCOPE, ghi nhận ngày 29/11/2026. Xem [phiếu kết quả UAT](03-monitoring/uat/uat-cases.csv).

| Scope / OBJ | Product | Activity | Resource | Risk | OpenAPI operationId | Test / bằng chứng / phần thiếu | Checkpoint |
|---|---|---|---|---|---|---|---|
| SCOPE-01 / OBJ-01: tài khoản và 3 vai trò | P3.2 | A11 | BE2/FE | RA-02/03 | `listUsers`, `createUser`, `updateUser`, `importUsers` | [HTTP/RBAC/import](../backend/src/modules.integration.test.ts), [UI](../frontend/src/modules.test.tsx); kiểm khóa tài khoản, dữ liệu sai, phân quyền; UAT-01: 2/2 đạt theo báo cáo của nhóm. | CP-04/05 |
| SCOPE-02 / OBJ-01: khởi tạo lớp và danh sách | P3.2/P3.3 | A11, A12.1, A12.3 | BE1/BE2/FE | RA-03 | `importCourses`, `listCourseClasses`, `listCourseMembers` | [API import](../backend/src/courses/course-import.test.ts), [UI import](../frontend/src/pages/admin/AdminCourseImport.test.tsx); kiểm môn/lớp/GV/SV và dữ liệu lỗi; UAT-02: 2/2 đạt theo báo cáo của nhóm. | CP-05 |
| SCOPE-03 / OBJ-01: xem môn/lớp được giao và quản lý nghiệp vụ trong phạm vi được giao | P3.3 | A12.1, A12.3 | BE1/FE | RA-02/03 | `listCourses`, `getCourseById`, `listCourseClasses`, `listCourseMembers` | [Roster UI](../frontend/src/pages/lecturer/Roster.test.tsx), [quyền tại controller](../backend/src/courses/courses.controller.ts); UAT-03 kiểm GV xem đúng phạm vi và bị từ chối cập nhật tên, học kỳ, mô tả của môn kể cả môn được giao. Admin cập nhật metadata môn.; UAT-03: 2/2 đạt theo báo cáo của nhóm. | CP-05 |
| SCOPE-04 / OBJ-01: tài liệu môn học | P3.3 | A12.2, A12.3 | BE1/FE | RA-03/06 | `listCourseMaterials`, `createCourseMaterial`, `updateMaterial`, `deleteMaterial` | [Service hiện có](../backend/src/materials/materials.service.ts); cần test tích hợp upload/sửa/xóa và quyền sở hữu; UAT-04: 2/2 đạt theo báo cáo của nhóm. | CP-05 |
| SCOPE-05 / OBJ-02: bài tập FILE và QUIZ | P3.4/P3.7 | A13.1, A13.2, A18.1–A18.3 | BE1/BE2/FE | RA-03/07 | `createAssignment`, `updateAssignment`, `replaceAssignmentQuestions`, `downloadAssignmentAttachment` | [Quiz HTTP](../backend/src/quiz/quiz-http.test.ts), [chấm điểm](../backend/src/quiz/quiz-grading.test.ts); kiểm hai loại bài, một đáp án đúng, ẩn đáp án với SV; UAT-05: 2/2 đạt theo báo cáo của nhóm. | CP-05/07 |
| SCOPE-06 / OBJ-02: deadline/allowLate | P3.4 | A13.1, A13.2 | BE1/FE | RA-05 | `createAssignment`, `updateAssignment` | [Quiz HTTP](../backend/src/quiz/quiz-http.test.ts), [PostgreSQL](../backend/src/quiz/quiz-postgres.test.ts); kiểm cả FILE/QUIZ, đúng giây hạn và tắt/bật allowLate; UAT-06: 2/2 đạt theo báo cáo của nhóm. | CP-05/07 |
| SCOPE-07 / OBJ-02: trạng thái nộp theo lớp | P3.9 | A21.1 | BE1/FE | RA-08 | `getCourseReportOverview`, `getAssignmentSubmissionStatus` | [API thống kê](../backend/src/reports/reports.service.ts), [kiểm thử service](../backend/src/reports/reports.service.test.ts), [UI](../frontend/src/pages/lecturer/Gradebook.tsx); cần đối chiếu thêm với PostgreSQL thật tại CP-07; UAT-07: 2/2 đạt theo báo cáo của nhóm. | CP-07 |
| SCOPE-08 / OBJ-03: điểm và phản hồi | P3.6 | A15 | BE2/FE | RA-02/05 | `listGradingAssignments`, `listGradingSubmissions`, `gradeSubmission` | [HTTP grading/rollback](../backend/src/modules.integration.test.ts), [UI grading](../frontend/src/modules.test.tsx); kiểm quyền GV và điểm hợp lệ; UAT-08: 2/2 đạt theo báo cáo của nhóm. | CP-05 |
| SCOPE-09 / OBJ-03: bảng điểm tổng hợp | P3.9 | A21.1, A21.2 | BE1/FE | RA-08 | `getCourseGradebook`, `getCourseGradebookSummary` | [API bảng điểm](../backend/src/reports/reports.service.ts), [kiểm thử service](../backend/src/reports/reports.service.test.ts), [UI](../frontend/src/pages/lecturer/Gradebook.tsx); giữ API tổng hợp `/courses/{courseId}/gradebook` cho trang chủ, điểm trung bình /10 và thống kê tuần; lọc lớp và xuất Excel client-side trên trang Gradebook; [HTTP/PostgreSQL](../backend/src/submissions/submissions.integration.test.ts) kiểm API này; cần lưu log kiểm chứng trên bản bàn giao tại CP-07; UAT-09: 2/2 đạt theo báo cáo của nhóm. | CP-07 |
| SCOPE-10 / OBJ-01: email trường + OTP | P3.1 | A10.1–A10.3 | BE2/FE | RA-01/02 | `requestOtp`, `verifyOtp`, `getCurrentUser`, `logout` | [Auth tests](../backend/src/auth.test.ts), [UI](../frontend/src/modules.test.tsx); TTL, reuse, sai mã, cookie, cooldown; email thật kiểm riêng AR01; UAT-10: 2/2 đạt theo báo cáo của nhóm. | CP-04 |
| SCOPE-11 / OBJ-01: truy cập môn/tải tài liệu | P3.3 | A12.1–A12.3 | BE1/FE | RA-02/06 | `listCourses`, `listCourseMaterials`, `downloadFile` | [Material service](../backend/src/materials/materials.service.ts), [UI](../frontend/src/pages/student/StudentCourse.tsx); cần test tải trái quyền và UAT thời gian tìm/tải; UAT-11: 2/2 đạt theo báo cáo của nhóm. | CP-05 |
| SCOPE-12 / OBJ-02: xem và nộp FILE/QUIZ | P3.4/P3.5.1/P3.5.2 | A13.1, A14.1–A14.2, A19.1–A19.2 | BE1/BE2/FE | RA-05/06/07 | `getAssignmentById`, `createSubmission`, `getAssignmentQuestions` | [FILE unit](../backend/src/submissions/submissions.test.ts), [HTTP/PostgreSQL](../backend/src/submissions/submissions.integration.test.ts), [FILE UI](../frontend/src/pages/student/FileSubmissionPanel.test.tsx); giữ [Quiz HTTP](../backend/src/quiz/quiz-http.test.ts). Có test nộp đồng thời, retry requestId và recovery mất mạng; UAT-12: 2/2 đạt theo báo cáo của nhóm. | CP-05/07 |
| SCOPE-13 / OBJ-02: cho phép/chặn và nhãn nộp trễ | P3.4/P3.5.1/P3.5.2 | A13.1, A14.1, A19.1 | BE1/BE2/FE | RA-05 | `updateAssignment`, `createSubmission`, `listMySubmissions` | [FILE deadline/rollback](../backend/src/submissions/submissions.test.ts), [HTTP](../backend/src/submissions/submissions.integration.test.ts), [deadline UI](../frontend/src/data/deadline.test.tsx), [Quiz HTTP](../backend/src/quiz/quiz-http.test.ts); UAT-13: 2/2 đạt theo báo cáo của nhóm. | CP-05/07 |
| SCOPE-14 / OBJ-03: lịch sử/điểm/feedback | P3.5.1/P3.5.2/P3.6 | A14.1–A14.2, A15, A19.1–A19.2 | BE2/FE | RA-05/08 | `listMySubmissions`, `getSubmissionById`, `getMyGrades` | [FILE history/feedback/download UI](../frontend/src/pages/student/FileSubmissionPanel.test.tsx), [HTTP](../backend/src/submissions/submissions.integration.test.ts), [Grading](../backend/src/modules.integration.test.ts); UAT-14: 2/2 đạt theo báo cáo của nhóm. | CP-05/07 |
| SCOPE-15 / OBJ-03: thông báo in-app | P3.8 | A20 | BE2/FE | RA-02/09 | `listNotifications`, `getUnreadNotificationCount`, `markNotificationRead`, `markAllNotificationsRead`, `publishAssignment` | [NotificationsModule](../backend/src/notifications/notifications.module.ts) đã đăng ký; [API/event tests](../backend/src/notifications/notifications.test.ts), [UI](../frontend/src/notifications.test.tsx): list/unread/read, isolation, publish/grade; UAT-15: 2/2 đạt theo báo cáo của nhóm. | CP-07 |

## Đo mục tiêu trong UAT

| Mục tiêu | Ngưỡng và phép đo | Activity / checkpoint | Kế hoạch lấy mẫu | Kết quả thực tế do nhóm báo cáo |
|---|---|---|---|---|
| OBJ-01 | ≥90% sinh viên tìm/tải đúng tài liệu trong dưới 60 giây. 100% tài liệu đúng quyền trong mẫu. | A24, AR09, A25.2; CP-09/10 | Dự kiến 10 sinh viên | **5/5 sinh viên** tìm/tải đúng trong dưới 60 giây. **10/10 trường hợp** hiển thị đúng quyền. |
| OBJ-02 | Giảm ≥50% thời gian tổng hợp trạng thái nộp bài với cùng dữ liệu và đầu ra. 100% lượt QUIZ đúng điểm. | A21.1, A24, A25.2; CP-07/10 | Dự kiến 2 giảng viên cho phép đo thời gian | Excel khoảng 5 phút, LMS 30 giây, giảm khoảng **90%**. Điểm QUIZ đúng **4/4** lượt. |
| OBJ-03 | 100% mẫu ghi đúng dấu thời gian và nhãn hạn nộp, điểm, phản hồi và thông báo sau chấm. | A14/A15/A19/A20, A25.2; CP-05/07/10 | Mẫu bài nộp và lượt chấm | Dấu thời gian và nhãn hạn nộp đúng **6/6** bài. Điểm, phản hồi và thông báo đúng **6/6** lượt chấm. |

Nguồn số liệu [Sổ đo OBJ](03-monitoring/uat/objective-measurements.csv).

## Sản phẩm quản lý và thiết kế

| Product | Activity / resource | Risk | Verification | Checkpoint |
|---|---|---|---|---|
| P1.1/P1.2 | G01 (A01+A02), PM/QA | RA-11 | CIL → SCOPE/OBJ, review hồ sơ M1 | CP-01 |
| P1.3.1–P1.3.3 | A03.1–A03.3/AR03, PM/QA/cả nhóm | RA-04/11 | [Baseline](02-planning/baseline-versions/Project-Baseline-V1.0.md), lịch/CPM/cost và [thỏa thuận V1.0 qua Zalo](02-planning/baseline-v1.0/agreement.md) | CP-02 |
| P1.4/P1.5 | A04/A05/G02/A29, PM và risk owners | RA-01–12 | Risk review, log và actual có nguồn | CP-02/12 |
| P2.1 | A06, PM và technical reviewers | RA-03 | [Kiến trúc/ADR](architecture.md) | CP-03 |
| P2.2.1–P2.2.3 | A07.1–A07.3, BE1/BE2 | RA-03/09 | [Schema](../database/schema.sql), [seed](../database/seed.sql), DB tests | CP-03 |
| P2.3/P2.4 | A08.1–A08.3/A09, BE1/FE | RA-03 | [OpenAPI](openapi.yaml), UI flows và hợp đồng tích hợp | CP-03 |
| P4.1.1/P4.1.2 | A16/A17/A22/A23/AR08, BE1/QA | RA-03/09 | Build, integration/regression logs thật | CP-06/08 |
| P4.2 | A24/A25/A26/AR09, QA/PM | RA-10 | Phiếu UAT, số đo OBJ và rà soát nội bộ các lỗi còn mở | CP-09/10 |
| P4.3/P1.6 | A27/A28/A30/AR11, PM/QA/cả nhóm | RA-12 | Máy sạch, release/demo, closure | CP-11/12 |

OpenAPI và test còn dùng mã kỹ thuật cũ (`x-activity: A5`, `A6`, `A10`...), **không đồng nhất** với mã mạng Task 2. Crosswalk: cũ A1 → A06/infrastructure; A5 → A10; A6 → A11; A7 → A12; A8a → A13; A8b → A18; A9a → A14; A9b → A19; A10/A10b → A15; A11 → A20; A12 → A21. OperationId là khóa truy vết API; không đổi tên test cũ chỉ để khớp số mới.

UAT-01–15 đối ứng SCOPE-01–15, mỗi nhóm gồm một ca chính và một ca âm hoặc biên. QA và PM đối chiếu kết quả UAT, số đo OBJ và lỗi còn mở tại CP-10 trước khi chốt bản nộp.

Căn cứ thiết kế cho các hàng trên: [source alignment](02-planning/source-alignment.md). CSDL có 13 bảng lõi theo tài liệu Word và 2 bảng lớp bổ sung trong SQL hiện hành; OpenAPI có 52 thao tác khớp controller hiện hành, so với 41 ở bản backend nguồn. Đây là khác biệt phiên bản kỹ thuật cần review, không thay phạm vi 15 SCOPE của M1.

## Bằng chứng thực hiện

Xem [chỉ mục kiểm thử](../tests/test-evidence.md), [bộ ca UAT](03-monitoring/uat/README.md) và [chỉ mục bộ nộp](submission/README.md).
