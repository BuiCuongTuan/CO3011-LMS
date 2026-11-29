# Cơ sở lập kế hoạch Task 2 theo Milestone 1

Cập nhật **09/11/2026**. Task 2 tiếp tục kế hoạch LMS đã định nghĩa ở Milestone 1; các bảng giờ, lịch và chi phí phải được dẫn xuất từ phạm vi/sản phẩm, không thay phạm vi theo số file đã có trong repo.

## Nguồn và quy tắc sử dụng

| Thứ tự | Nguồn | Nội dung làm căn cứ |
|---|---|---|
| 1 | [LMS Milestone 1 v5](../LMS_Milestone1_v5.docx), mục 1, 2.4–2.5, 3.3, 4, 5, 7, 8 | CIL-00..10; ASM-01..05; CON-01..05; SCOPE-01..15; EX-01..05; OBJ-01..03; authority; standards; rủi ro và lifecycle |
| 2 | [Định hướng kiến trúc LMS v2](../Dinh_huong_kien_truc_LMS_v2.docx), mục 1–6 | React SPA + NestJS Modular Monolith + PostgreSQL 16; ADR-01..06; tích hợp theo module; cô lập email/file storage; môi trường Docker/free-tier |
| 3 | [Kiến trúc backend](../BTL_Kien_truc_backend.docx), mục 3.1–3.4 | Pipeline Guard → Validation → Controller → Service → Repository/ORM; REST `/api/v1`; quy tắc quyền, deadline, chấm điểm, thông báo và thống kê |
| 4 | [Giải thích thiết kế CSDL](../Tai_lieu_giai_thich_BTL_CSDL.docx), mục 1–7 | 13 bảng lõi, 2 views, FK ghép, TIMESTAMPTZ, lưu mọi attempt, điểm/feedback trong submissions, file vật lý ngoài DB |
| 5 | [Architecture hiện hành](../architecture.md), [OpenAPI](../openapi.yaml), [schema](../../database/schema.sql), migrations và code | Đối chiếu phiên bản kỹ thuật và trạng thái thực hiện; không tự coi source tồn tại là đã nghiệm thu |

Xác nhận mới của PM được áp dụng cho dữ liệu hiện hành: **Khoa phụ trách FE**, **15h/người/tuần**. Công suất được dùng đều theo tuần; loại bỏ giảm công suất cố định khỏi lịch. Phân công dự kiến trong M1 được giữ như hồ sơ lịch sử; việc đổi người không thay sản phẩm, trách nhiệm chức năng hoặc quyền quyết định của Sponsor.

## Căn cứ từ giảng viên

[CIL-11 và CIL-12](../01-initiation/client-interaction-log.md) ghi góp ý 19/10 và lần nộp lại 25/10. Xác định sản phẩm bằng PBS/PFD trước khi ước lượng, gắn ID để nối mục tiêu với phạm vi và bằng chứng, đánh giá xác suất và tác động khi lập sổ rủi ro. Phản hồi CSDL ngày 30/10 được theo dõi tại [ISSUE-COURSE-RETENTION](../03-monitoring/risk-issue-updates.md).

## Chuyển định hướng thành sản phẩm và công việc

| Căn cứ M1 | Quyết định giữ nguyên | PBS / activity | Tiêu chí kỹ thuật từ nguồn |
|---|---|---|---|
| CIL-01/04/06, ASM-01/02/04, SCOPE-01/02/10 | 3 vai trò; dữ liệu tạo sẵn/import; email trường + OTP | P3.1/P3.2; A10/A11, AR01/02 | users/otp_codes; OTP băm, TTL, JWT/cookie, khóa tài khoản; Guard và quyền Service |
| CIL-05, SCOPE-03/04/11, OBJ-01 | GV xem môn/lớp được giao và quản lý tài liệu trong phạm vi phụ trách. Admin cập nhật tên, học kỳ và mô tả môn. | P3.3/P2.4; A09/A12 | Kiểm membership trước khi xem/tải. Kiểm vai trò Admin khi cập nhật thông tin môn. Metadata tệp tách khỏi nội dung vật lý. |
| CIL-02/10, SCOPE-05/06/12/13 | FILE trước, QUIZ sau; allowLate từng bài; không tự phạt điểm trễ | P3.4/P3.5.1/P3.5.2/P3.7; A13/A14/A18/A19 | assignments/attachments/questions/options/submissions/answers; timestamp máy chủ; transaction; một đáp án đúng |
| SCOPE-08/14, OBJ-03 | Giữ mọi lần nộp, điểm/feedback truy vết được | P3.6; A15 | attempt_no duy nhất; is_late lưu lúc nộp; score/feedback trong submissions; không tạo bảng điểm dư thừa |
| CIL-03, SCOPE-07/09, OBJ-02/03 | Bảng trạng thái/bảng điểm trên hệ thống là bắt buộc | P3.9; A21.1/A21.2 | v_latest_submissions + v_assignment_student_status; API query/aggregation; UI đối chiếu dữ liệu gốc |
| CIL-09, SCOPE-15, OBJ-03 | Thông báo in-app cho công bố bài/có điểm | P3.8; A20 | notifications; ASSIGNMENT_PUBLISHED/SUBMISSION_GRADED; list/unread/read; không thêm email sự kiện |
| CON-01, M1 mục 8.3 | Incremental Delivery, MVP 09/11; full 07/12 | P4.1.1/P4.1.2; A16/A17 và A22/A23 | MVP không đợi quiz/report; I2 phải giữ hồi quy MVP trước UAT |
| CON-03, M1 mục 3.3 | Học thuật, ưu tiên local/open-source/free-tier | P1.3.3/P4.3; A03.3/A27/AR11 | Cost baseline chính bằng giờ-người; mua dịch vụ dự kiến 0 VND theo phương án local, không tự đặt lương hay ngân sách thương mại |
| M1 mục 7.2/7.4 | PR có review; weekly log/risk/change control | P1.4/P1.5; A04/A05/G02/A29 | 1 reviewer độc lập; họp 30–45 phút/tuần; theo dõi giờ thực, không bịa actual/chữ ký |
| EX-01..05 | Không mở rộng ngoài cam kết | Tất cả nhóm PBS | Không đăng ký môn/học phí, mobile app riêng, chat realtime, SSO, email sự kiện, xuất Excel/PDF; không xây thư viện chung |

## Đối chiếu phiên bản kỹ thuật

- **CSDL:** tài liệu Word mô tả 13 bảng lõi. `database/schema.sql` hiện có **15 bảng** vì thêm `course_classes`, `class_members` cho khởi tạo lớp/danh sách thuộc SCOPE-02, cùng 2 views hiện có. Ghi rõ phần mở rộng này khi review A07; không tuyên bố SQL hiện tại chỉ có 13 bảng hoặc tự coi phần mở rộng đã được Sponsor duyệt.
- **API:** tài liệu backend gốc ghi 41 operations. OpenAPI ở bản rà 09/11 có 46; phiên bản hiện hành có 52 cặp phương thức–đường dẫn khớp với controller. Số thao tác không thay phạm vi SCOPE-01..15.
- **Data access:** tài liệu Word định hướng Prisma. Source hiện dùng `pg` qua `DatabaseService`, SQL tham số hóa, giao dịch và `QuizRepository` cho quiz.
- **Report/notification:** hai module đã đăng ký trong `AppModule`, có API và UI dùng dữ liệu thật. Kết quả UAT cần ghi riêng.
- **Nguồn kỹ thuật không chứng minh PASS:** câu “đã kiểm thử” trong tài liệu CSDL là thông tin của tài liệu nguồn; muốn dùng làm evidence nghiệm thu cần đính kèm log, version và môi trường tương ứng.

## Tổ chức song song theo kiến trúc

S4 đề xuất tách nhánh UI soạn quiz và nhánh engine/submission theo hợp đồng API: A18.3 đợi A18.1; A19.1 đợi A18.2; A19.2 đợi cả A19.1 và A18.3. UI soạn câu hỏi không cần đợi engine tính điểm, và API nộp bài không cần đợi UI của giảng viên. Các nhánh vẫn gặp nhau ở giao diện làm bài và full integration. Đây là điều chỉnh dependency để review theo ranh giới module, không giảm effort hoặc bỏ tiêu chí nghiệm thu. Đồng thời chuẩn bị regression/UAT sớm nhưng chỉ thực thi sau khi integration/readiness đạt.

Mốc 07/12/2026 là mốc lịch sử của Milestone 1. Hạn hoàn tất và nộp hiện áp dụng **29/11/2026** theo [V3.0](baseline-versions/Project-Baseline-V3.0.md). Ngày tính từ các phương án nguồn dùng để đối chiếu sai lệch.

### Chi tiết chênh lệch API giữa tài liệu backend và OpenAPI

Tại lần đối chiếu 09/11/2026, so với 41 endpoint liệt kê trong tài liệu backend, OpenAPI thêm `GET /grading/assignments`, `GET /grading/assignments/{assignmentId}/submissions`, `GET /grades/me`, `GET /submissions/{submissionId}/file`, `POST /courses/import`, `GET /courses/{courseId}/classes`; chưa có `POST /courses/{courseId}/members` được liệt kê trong bản Word. Chênh lệch ròng là +5 operations, tổng 46. CP-03 phải kiểm cách import dữ liệu hiện hành có bao phủ SCOPE-02 hay còn thiếu thao tác; không tự coi hai phiên bản tương đương chỉ vì tổng số API gần nhau.

**Cập nhật hạn nộp:** Chốt dự án và hồ sơ vào **29/11/2026**, theo [CR-29-11](../03-monitoring/change-requests/CR-29-11-deadline.md). A26 vẫn theo sau kết quả UAT. Xem [đối chiếu đường Gantt](activity-network-gantt/gantt-alignment.md).


### Đối chiếu hiện trạng 24/11/2026

Nhận xét về các module chưa hoàn chỉnh thuộc mốc lịch sử 09/11. Hiện có module/API/UI thông báo và báo cáo, gồm roster, lịch sử nộp và bảng điểm. Xem [ma trận hiện hành](../traceability-matrix.md) và [lịch chi tiết](baseline-versions/Project-Baseline-V3.0.md).

### Đối chiếu source ngày 29/11/2026

- `ReportsModule` có năm route: ba route dưới `/reports/courses/{courseId}` nhận bộ lọc `classId`, cùng hai route tổng hợp theo môn/bài. Gradebook xuất Excel từ dữ liệu đã tải ở frontend; đây là phần có trong code ngoài yêu cầu bàn giao gốc EX-05.
- Danh sách chấm có lọc lớp; trang chi tiết lần nộp QUIZ dùng `GET /submissions/{submissionId}/quiz-answers` cho Admin/Giảng viên đúng phạm vi.
- OpenAPI đã mô tả chuyển hồ sơ demo và tải file đề. Nộp FILE hỗ trợ thử lại cùng `requestId`; migration 006 dành cho DB cũ.
