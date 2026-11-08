# ĐỊNH HƯỚNG KIẾN TRÚC TỔNG QUAN, LỰA CHỌN CÔNG NGHỆ & THIẾT LẬP MÔI TRƯỜNG HỆ THỐNG (LMS)

| Thông tin tài liệu         | Chi tiết                                                                                                       |
| :------------------------- | :------------------------------------------------------------------------------------------------------------- |
| **Môn học**                | CO3011 – Quản lý Dự án Phần mềm (Software Project Management)                                                  |
| **Đề tài**                 | Hệ thống Quản lý Học tập (Learning Management System – LMS)                                                    |
| **Nhóm thực hiện**         | Nhóm 1 (PM: Bùi Tuấn Cường; Thành viên: Gia Khánh, Duy Khoa, Minh Quân, Văn Sĩ)                                |
| **Giảng viên hướng dẫn**   | ThS. Nguyễn Minh Tâm (Sponsor / Client)                                                                        |
| **Phiên bản & Trạng thái** | v2.0 – Đã chốt kiến trúc nền tảng (**React + NestJS + PostgreSQL 16**)                                         |
| **Truy vết Milestone 1**   | Mục 1 (`CIL-01..10`), Mục 2.5 (`CON-01..05`), Mục 4 (`OBJ-01..03`, `SCOPE-01..15`), Mục 7 & Mục 8 (`R-01..05`) |

> **Mục đích tài liệu:** Tài liệu này thiết lập chuẩn kiến trúc hệ thống, giải trình phương pháp lựa chọn công nghệ bằng ma trận định lượng và ghi nhận các Quyết định Kiến trúc cốt lõi (_Architecture Decision Records – ADR_). Đây là cơ sở kỹ thuật nền tảng để nhóm phân rã Cấu trúc sản phẩm (PBS), Sơ đồ luồng sản phẩm (PFD) và triển khai các nhóm chức năng theo thiết kế gốc 41 REST API/13 bảng lõi; phiên bản hiện hành có 46 operations/15 bảng SQL và cần đối chiếu theo source alignment mà không xảy ra xung đột mã nguồn.

---

## 1. Tiêu chí Hoàn thành Thiết lập Nền tảng & Kiến trúc (Definition of Done)

- [x] **Tài liệu hóa quyết định kiến trúc (ADR):** Xác lập rõ bối cảnh, các phương án thay thế, lý do lựa chọn **React + NestJS + PostgreSQL + Prisma**, các đánh đổi (_trade-offs_) và biện pháp kiểm soát rủi ro kỹ thuật (`R-01` đến `R-05`).
- [x] **Khởi tạo cấu trúc kho mã nguồn (Monorepo):** Chuẩn hóa cây thư mục gồm `backend/`, `frontend/`, `database/`, `docs/`, `tests/`, `.github/workflows/` kèm mẫu Issue và Pull Request có trường ghi nhận _Actual Effort_.
- [x] **Tự động hóa môi trường Cơ sở dữ liệu:** Thiết lập `docker-compose.yml` khởi chạy PostgreSQL 16 cục bộ bằng một lệnh duy nhất; hoàn thiện lược đồ 13 bảng lõi chuẩn 3NF và 2 bảng lớp bổ sung, 2 Views thống kê (`schema.sql` / `schema.prisma`) và kịch bản nạp dữ liệu mẫu (`seed.sql`).
- [x] **Khung thực thi Backend (NestJS):** Cấu hình tiền tố `/api/v1`, kiểm tra biến môi trường (`.env`), xác thực JWT (`Guard`), kiểm tra dữ liệu đầu vào (`ValidationPipe`), bắt lỗi tập trung (`Exception Filter`) và endpoint kiểm tra sức khỏe hệ thống (`GET /api/v1/health`).
- [x] **Khung thực thi Frontend (React + Vite + TypeScript):** Thiết lập cấu hình gọi API tập trung (`apiClient` kèm `withCredentials: true`), bộ định tuyến phân quyền theo 3 vai trò (`ProtectedRoute`) và khung giao diện responsive.
- [x] **Kiểm soát chất lượng tự động (CI Pipeline):** Cấu hình ESLint, Prettier, bộ kiểm thử tự động (10 kịch bản kiểm thử ràng buộc CSDL & Integration Test) tích hợp trên GitHub Actions cho nhánh `dev` và `main`.

---

## 2. Phân tích Ràng buộc Đầu vào & Ánh xạ tới Kiến trúc Hệ thống

Mọi quyết định kiến trúc dưới đây được suy dẫn trực tiếp từ các Ràng buộc (`CON`), Xác nhận của Client (`CIL`), Phạm vi (`SCOPE`) và Rủi ro cấp cao (`R`) trong Báo cáo Milestone 1:

| Mã tham chiếu                                  | Ràng buộc / Yêu cầu từ Milestone 1                                                                                                                                               | Hệ quả & Quyết định thiết kế Kiến trúc                                                                                                                                                                                                                                    |
| :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **CON-01, CON-02, R-03**                       | Nhóm gồm 5 sinh viên làm việc song song với các môn học khác; phải có bản chạy thử (MVP) trước mốc Progress Check (`09/11/2026`) và hoàn thiện trước Final Demo (`07/12/2026`).  | Ưu tiên kiến trúc **Modular Monolith** trên nền **TypeScript toàn trình (React + NestJS)**. Việc dùng chung một ngôn ngữ có kiểu tĩnh giúp giảm lỗi runtime, đồng bộ DTO giữa FE/BE và cho phép các thành viên hỗ trợ chéo dễ dàng khi có người bận lịch thi.             |
| **CON-03**                                     | Dự án học thuật, chi phí tài chính cho hạ tầng $\approx 0$.                                                                                                                      | Sử dụng hoàn toàn công nghệ mã nguồn mở, đóng gói bằng Docker để chạy cục bộ và tương thích với các nền tảng lưu trữ miễn phí (Neon/Supabase cho PostgreSQL, Render/Railway cho Web Service).                                                                             |
| **CON-05, CIL-07, EX-02**                      | Chỉ phát triển ứng dụng Web responsive, không xây dựng ứng dụng di động riêng.                                                                                                   | Phát triển **Single Page Application (SPA)** bằng React kết hợp hệ thống CSS/UI Component chuẩn responsive, hoạt động mượt trên cả trình duyệt máy tính và điện thoại.                                                                                                    |
| **CIL-01, CIL-06, SCOPE-01..02**               | Hệ thống có 3 vai trò độc lập (`ADMIN`, `LECTURER`, `STUDENT`), mỗi tài khoản 1 vai trò; không có luồng tự đăng ký môn học (`EX-01`), dữ liệu được tạo sẵn hoặc import.          | Áp dụng cơ chế phân quyền 2 lớp: (1) Phân quyền mức vai trò qua `Guard` (`@Roles()`) và (2) Kiểm tra quyền sở hữu/tham gia lớp học (`course_members`) tại tầng `Service`. Cung cấp API nhập dữ liệu hàng loạt (`POST /users/import`, `POST /courses/{courseId}/members`). |
| **CIL-04, SCOPE-10, R-01**                     | Đăng nhập bằng email trường kết hợp mã OTP gửi qua email, không tích hợp SSO (`EX-04`).                                                                                          | Thiết kế lớp trừu tượng `MailService` (Adapter Pattern) hỗ trợ chuyển đổi cấu hình giữa SMTP, HTTP Email API và chế độ `console` (Mock OTP) để không bị chặn luồng đăng nhập khi dịch vụ mạng gặp sự cố (`R-01`).                                                         |
| **CIL-05, SCOPE-04, 11, 12, R-05**             | Quản lý tài liệu riêng theo từng môn học và nộp bài tập bằng tệp đính kèm.                                                                                                       | Tách biệt siêu dữ liệu tệp (lưu trong bảng `files` của PostgreSQL) và nội dung tệp vật lý (lưu qua `StorageService`). Mọi lượt tải tệp (`GET /files/{fileId}/download`) đều đi qua Backend để kiểm tra quyền truy cập.                                                    |
| **CIL-02, CIL-10, SCOPE-05..08, 12..13, R-02** | Hỗ trợ bài tập nộp file (`FILE`) và trắc nghiệm chấm tự động (`QUIZ`); cấu hình cho phép/không cho phép nộp trễ (`allow_late`) ở mức từng bài tập; tự động gắn nhãn `'Nộp trễ'`. | Sử dụng CSDL quan hệ **PostgreSQL 16** để đảm bảo giao dịch nguyên tử (**ACID Transaction**) khi nộp bài – chấm điểm tự động – lưu lịch sử lần nộp (`attempt_no`), đối chiếu hạn nộp theo giờ máy chủ (`TIMESTAMPTZ`) nhằm đạt mục tiêu truy vết `OBJ-02` và `OBJ-03`.    |
| **CIL-09, SCOPE-15, EX-04**                    | Bắt buộc thông báo trong ứng dụng (in-app notifications) khi đăng bài tập mới hoặc khi có điểm; không bắt buộc gửi email sự kiện.                                                | Lưu trữ thông báo trong bảng `notifications` gắn với sự kiện `ASSIGNMENT_PUBLISHED` và `SUBMISSION_GRADED`; giao diện React truy vấn số thông báo chưa đọc qua REST API (`/notifications/unread-count`), không cần duy trì kết nối WebSocket phức tạp.                    |

---

## 3. Phương pháp Định lượng Lựa chọn Công nghệ (Weighted Decision Matrix)

Để tránh việc chọn công nghệ theo cảm tính cá nhân và tuân thủ ràng buộc `CON-04` (phù hợp năng lực nhóm và triển khai kịp trong học kỳ), nhóm sử dụng **Ma trận quyết định có trọng số** đối với tầng Backend – thành phần giữ toàn bộ logic nghiệp vụ và khó thay đổi nhất khi dự án đã chạy.

### 3.1. Xác định các tiêu chí đánh giá và trọng số

- **C1 – Tính đồng nhất ngôn ngữ & Năng lực sẵn có của nhóm (25%):** Mức độ thành thạo của các thành viên Backend (`Minh Quân`, `Gia Khánh`), Frontend (`Duy Khoa`) và khả năng dùng chung hệ sinh thái ngôn ngữ/kiểu dữ liệu.
- **C2 – Tính kiến trúc, Tổ chức phân hệ (Modularity) & Hỗ trợ phân quyền (20%):** Khả năng phân tách ranh giới 8 module nghiệp vụ rõ ràng, hỗ trợ sẵn cơ chế `Guard`, `Validation Pipe`, `Interceptor` và `Exception Filter` để 2 Backend làm việc song song không đụng code.
- **C3 – Đảm bảo toàn vẹn dữ liệu quan hệ & Xử lý giao dịch (15%):** Mức độ tương thích với PostgreSQL và Prisma ORM để xử lý 13 bảng dữ liệu lõi (SQL hiện hành thêm 2 bảng lớp) có ràng buộc khóa ngoại ghép và chấm điểm tự động.
- **C4 – Khả năng kiểm thử (Testability) & Chuẩn hóa tài liệu API (15%):** Hỗ trợ viết Unit/Integration Test dễ dàng cho QA (`Văn Sĩ`) và đồng bộ hóa với đặc tả OpenAPI 3.0 (`openapi.yaml`).
- **C5 – Bảo mật mặc định & Hệ sinh thái thư viện (15%):** Có sẵn các gói thư viện ổn định cho xác thực JWT, Cookie HttpOnly, Rate-limiting chống spam OTP, tải tệp (`Multer`) và gửi email.
- **C6 – Chi phí triển khai & Khả năng bảo trì khi bảo vệ (Viva) (10%):** Đóng gói nhẹ, chạy tốt trên gói miễn phí và mã nguồn tường minh để cả 5 thành viên đều giải thích được khi vấn đáp.

### 3.2. Bảng đánh giá định lượng các phương án Backend (Thang điểm 1 – 5)

| Phương án Công nghệ Backend          | C1 (25%) | C2 (20%) | C3 (15%) | C4 (15%) | C5 (15%) | C6 (10%) | **Điểm Tổng hợp** |
| :----------------------------------- | :------: | :------: | :------: | :------: | :------: | :------: | :---------------: |
| **NestJS (TypeScript) + Prisma/pg**  |  **5**   |  **5**   |  **5**   |  **5**   |  **5**   |  **4**   |     **4,90**      |
| Node.js + Express thuần (JavaScript) |    5     |    3     |    4     |    4     |    3     |    5     |       4,00        |
| Spring Boot (Java)                   |    3     |    5     |    5     |    5     |    5     |    3     |       4,30        |
| Django + DRF (Python)                |    3     |    4     |    5     |    4     |    5     |    4     |       4,05        |
| Laravel (PHP)                        |    3     |    4     |    4     |    4     |    4     |    4     |       3,75        |

**Phân tích kết quả và Quyết định của Nhóm:**

- Phương án **NestJS (TypeScript)** đạt điểm cao nhất (**4,90 / 5,00**), vượt trội so với Express thuần ở tiêu chí **C2 (Kiến trúc phân tầng chuẩn hóa)** và **C5 (Cơ chế bảo mật/phân quyền tích hợp sẵn)**.
- Trong khi Express thuần không áp đặt cấu trúc thư mục nên rất dễ dẫn đến tình trạng mỗi thành viên viết code và bắt lỗi theo một kiểu khác nhau, **NestJS** cung cấp sẵn vòng đời xử lý request nghiêm ngặt (`Guard -> Validation Pipe -> Controller -> Service -> Repository/ORM -> Interceptor / Exception Filter`), giúp chuẩn hóa hợp đồng API (46 operations trong OpenAPI hiện hành; tài liệu backend gốc mô tả 41) và tạo điều kiện cho nhóm chia việc độc lập theo từng module.

---

## 4. Các Quyết định Kiến trúc Cốt lõi (Architecture Decision Records – ADR)

### ADR-01: Mô hình Kiến trúc Tổng thể — Modular Monolith (Khối đơn nguyên phân tách theo Module)

- **Các phương án cân nhắc:** (a) Modular Monolith; (b) Microservices; (c) Serverless / Backend-as-a-Service (BaaS).
- **Quyết định:** Chọn **(a) Modular Monolith** phát triển trên nền tảng NestJS.
- **Lý do khoa học:**
  1. Ở quy mô dự án học thuật một học kỳ với 5 thành viên và 13 bảng dữ liệu lõi có quan hệ khóa ngoại chặt chẽ, _Microservices_ làm phát sinh chi phí truyền thông mạng nội bộ, gây khó khăn khi thực hiện giao dịch nguyên tử (ví dụ: nộp bài trắc nghiệm, tính điểm và tạo thông báo trong cùng một transaction) và phức tạp hóa khâu triển khai (`CON-02`, `CON-03`).
  2. _Serverless/BaaS_ đẩy nhiều logic kiểm tra quyền lên tầng giao diện hoặc phụ thuộc chặt vào nhà cung cấp đám mây, gây khó khăn khi chứng minh năng lực thiết kế kiến trúc và kiểm thử độc lập của nhóm.
  3. _Modular Monolith_ kết hợp được ưu điểm của cả hai: triển khai gọn nhẹ như một dịch vụ thống nhất nhưng bên trong mã nguồn được phân tách thành các **Business Modules** độc lập (`AuthModule`, `UserModule`, `CourseModule`, `MaterialModule`, `AssignmentModule`, `SubmissionModule`, `GradingModule`, `NotificationModule`, `CommonModule`).
- **Đánh đổi (Trade-offs):** Toàn bộ các module chia sẻ chung tài nguyên CPU/RAM của một tiến trình Node.js và một CSDL PostgreSQL. Nhóm chấp nhận đánh đổi này vì tải lượng thực tế trong phạm vi trường/đơn vị đào tạo (`ASM-05`) hoàn toàn nằm trong khả năng đáp ứng của một tiến trình.

### ADR-02: Kiến trúc Giao diện Người dùng — React SPA (TypeScript)

- **Các phương án cân nhắc:** (a) React Single Page Application (Vite + TypeScript); (b) Next.js (Server-Side Rendering – SSR); (c) Multi-Page Application render từ máy chủ (EJS/Handlebars).
- **Quyết định:** Chọn **(a) React SPA (Vite + TypeScript)** kết hợp `React Router`, `Axios` và thư viện UI Component chuẩn responsive.
- **Lý do khoa học:** Toàn bộ các màn hình nghiệp vụ của LMS (`SCOPE-01` đến `SCOPE-15`) đều nằm sau bước xác thực đăng nhập nên không có nhu cầu tối ưu hóa công cụ tìm kiếm công khai (SEO) — do đó SSR không mang lại giá trị gia tăng mà còn làm phức tạp luồng quản lý trạng thái phiên làm việc. Mô hình SPA giao tiếp với Backend thuần túy qua REST API JSON (`/api/v1`) giúp tách bạch hoàn toàn công việc của Frontend (`Duy Khoa`) và 2 Backend (`Minh Quân`, `Gia Khánh`).

### ADR-03: Vòng đời Xử lý Yêu cầu ở Backend — NestJS Pipeline

- **Quyết định:** Mọi HTTP Request từ React gửi tới NestJS bắt buộc đi qua chuỗi xử lý phân tầng cố định:
  $$\text{Request} \rightarrow \text{Guard} \rightarrow \text{Validation Pipe} \rightarrow \text{Controller} \rightarrow \text{Service} \rightarrow \text{Repository / ORM} \rightarrow \text{PostgreSQL}$$
  Chiều trả về đi qua `Interceptor` (chuẩn hóa dữ liệu JSON) hoặc `Exception Filter` (nếu phát sinh lỗi ở bất kỳ tầng nào).
- **Trách nhiệm phân tầng nghiêm ngặt:**
  - **Guard (`Authentication / Authorization`):** Xác thực chữ ký JWT từ cookie `lms_token` hoặc header `Bearer`, nạp trạng thái tài khoản từ CSDL (đảm bảo tài khoản bị chuyển sang `DISABLED` sẽ bị chặn ngay lập tức) và kiểm tra vai trò mức độ endpoint (`ADMIN`, `LECTURER`, `STUDENT`).
  - **Validation Pipe:** Kiểm tra định dạng, kiểu dữ liệu và ràng buộc miền giá trị của dữ liệu đầu vào (body, query, path params); tự động từ chối yêu cầu sai định dạng với mã `400 VALIDATION_ERROR`.
  - **Controller:** Chỉ làm nhiệm vụ tiếp nhận request đã làm sạch và điều hướng sang `Service` tương ứng; tuyệt đối không chứa câu lệnh truy vấn SQL hay logic tính toán nghiệp vụ.
  - **Service:** Thực thi toàn bộ quy tắc nghiệp vụ cốt lõi, kiểm tra quyền truy cập ở mức đối tượng dữ liệu (ví dụ: sinh viên có thuộc lớp học phần `course_members` của bài tập đó hay không, bài tập có bật `allow_late` hay không), điều phối giao dịch (`Transaction`) và gọi dịch vụ gửi email/lưu tệp.
  - **Repository / Prisma ORM:** Thực thi các câu lệnh truy vấn tham số hóa an toàn xuống PostgreSQL (chống triệt để lỗi SQL Injection) và ánh xạ tên trường dữ liệu `snake_case` (CSDL) $\leftrightarrow$ `camelCase` (JSON API).
  - **Exception Filter:** Bắt mọi ngoại lệ nghiệp vụ và lỗi CSDL (như vi phạm khóa duy nhất `23505` $\rightarrow$ `409 CONFLICT`), trả về duy nhất một cấu trúc JSON đồng nhất: `{ "error": { "code", "message", "details?" } }`.

### ADR-04: Hệ quản trị Cơ sở dữ liệu — PostgreSQL 16 (Chuẩn 3NF, Khóa ngoại ghép & Views)

- **Các phương án cân nhắc:** (a) PostgreSQL 16; (b) MySQL 8; (c) MongoDB (NoSQL); (d) SQLite.
- **Quyết định:** Chọn **(a) PostgreSQL 16**, quản lý lược đồ qua cả tệp định nghĩa `database/schema.sql` và `schema.prisma`.
- **Lý do khoa học:**
  1. Dữ liệu LMS mang bản chất quan hệ chặt chẽ (13 bảng lõi liên kết từ _Người dùng $\rightarrow$ Thành viên lớp học $\rightarrow$ Tài liệu / Bài tập $\rightarrow$ Câu hỏi & Lựa chọn trắc nghiệm $\rightarrow$ Lần nộp bài $\rightarrow$ Điểm số & Thông báo_). MongoDB không phù hợp để ép các ràng buộc toàn vẹn phức tạp này.
  2. Thiết kế CSDL của nhóm tận dụng sâu các tính năng mạnh của PostgreSQL 16 để bảo vệ tính đúng đắn dữ liệu ngay tại tầng lưu trữ: kiểu dữ liệu `ENUM`, dấu thời gian chuẩn múi giờ `TIMESTAMPTZ`, ràng buộc `CHECK`, **Khóa ngoại ghép (Composite Foreign Key)** trên bảng `course_members(user_id, member_role)` và `quiz_questions(assignment_id, assignment_type)` nhằm ngăn chặn triệt để việc gán sai vai trò hoặc gắn nhầm câu hỏi trắc nghiệm vào bài tập nộp file.
  3. Sử dụng 2 khung nhìn (**Views**: `v_latest_submissions` và `v_assignment_student_status`) để tính toán tức thời danh sách trạng thái nộp bài (`SCOPE-07`) và bảng điểm tổng hợp (`SCOPE-09`) từ dữ liệu gốc mà không gây dư thừa dữ liệu.

### ADR-05: Cơ chế Xác thực & Quản lý Phiên — Email trường + OTP băm + JWT (`httpOnly Cookie`)

- **Bối cảnh:** Đáp ứng yêu cầu `CIL-04` và `SCOPE-10` (đăng nhập bằng email trường kết hợp mã OTP, không dùng SSO).
- **Quyết định:**
  1. Tài khoản được Admin khởi tạo hoặc import trước (`status = 'INVITED'` hoặc `'ACTIVE'`). Hệ thống không mở luồng tự đăng ký công khai để ngăn người ngoài đơn vị đào tạo tự tạo tài khoản.
  2. Khi người dùng yêu cầu mã (`POST /auth/request-otp`), hệ thống sinh mã OTP 6 chữ số, lưu bản băm (`code_hash`) vào bảng `otp_codes` kèm thời gian hết hạn `expires_at` (5 phút) và bộ đếm số lần thử sai (`attempts`). Phản hồi luôn trả về mã `202 Accepted` với thông điệp trung lập để chống tấn công dò quét email (_User Enumeration_).
  3. Khi xác thực OTP thành công (`POST /auth/verify-otp`), nếu tài khoản đang ở trạng thái `INVITED` sẽ tự động chuyển sang `ACTIVE`, cập nhật `last_login_at` và cấp phát **JWT (thời hạn 8 giờ)** lưu trong **Cookie `lms_token` (`httpOnly`, `SameSite=Lax`)** để chống đánh cắp token qua lỗi XSS, đồng thời hỗ trợ song song header `Authorization: Bearer <token>` để phục vụ kiểm thử tự động trên Postman/Supertest.

### ADR-06: Cô lập Dịch vụ Gửi Email OTP & Lưu trữ Tệp Vật lý (Kiểm soát rủi ro `R-01` & `R-05`)

- **Bối cảnh:** Trong ma trận rủi ro (Mục 8.2 Báo cáo Milestone 1), rủi ro `R-01` (nghẽn/chặn dịch vụ gửi email OTP trên các gói hosting miễn phí) và `R-05` (lỗi tải tệp dung lượng lớn sát giờ deadline) có độ phơi nhiễm cao nhất.
- **Quyết định:**
  - **Đối với `Email Service` (`R-01`):** Bọc logic gửi thư sau một giao diện trừu tượng (`MailService`) với 3 chế độ cấu hình qua biến môi trường `MAIL_DRIVER`: `console` (in mã OTP trực tiếp ra log máy chủ khi phát triển cục bộ hoặc làm phương án dự phòng khẩn cấp khi chạy Demo), `smtp` (gửi qua máy chủ SMTP chuẩn) và `http` (gửi qua cổng HTTPS 443 của dịch vụ email API để không bị chặn cổng 25/465/587 trên cloud free-tier).
  - **Đối với `Storage Service` (`R-05`):** Không lưu nội dung nhị phân của tệp (BLOB) vào PostgreSQL. Bảng `files` chỉ lưu siêu dữ liệu (`original_name`, `file_path`, `mime_type`, `size_bytes`, `uploaded_by`), còn tệp thực tế được lưu trên phân vùng ổ đĩa/Object Storage có kiểm soát kích thước tối đa (`413 Payload Too Large`) và chống tấn công leo thang thư mục (_Path Traversal_).

---

## 5. Kiến trúc Tổng thể & Luồng Xử lý Yêu cầu

### 5.1. Sơ đồ Kiến trúc Tổng thể Hệ thống LMS

```mermaid
flowchart LR
    subgraph Users["Người dùng (3 Vai trò)"]
        U_Admin["Admin"]
        U_Lec["Giảng viên"]
        U_Stu["Sinh viên"]
    end

    subgraph FE["Frontend (Web Application)"]
        React["React SPA (TypeScript)<br/>Trình duyệt Desktop / Mobile"]
    end

    subgraph BE["Backend (NestJS - Modular Monolith)"]
        APILayer["API Layer (/api/v1)<br/>(Controller, Guard, Validation Pipe, Interceptor, Exception Filter)"]

        subgraph BizModules["Business Modules"]
            M1["Auth Module"]
            M2["User Module"]
            M3["Course Module"]
            M4["Material Module"]
            M5["Assignment Module"]
            M6["Submission Module"]
            M7["Grading / Report Module"]
            M8["Notification Module"]
            M9["Common Module (Mail & File Storage)"]
        end

        DAL["Data Access Layer<br/>(Prisma ORM / Parameterized SQL Repository)"]
        APILayer --> BizModules --> DAL
    end

    subgraph Ext["Cơ sở dữ liệu & Dịch vụ Hạ tầng"]
        MailSvc["Email Service<br/>(SMTP / HTTP API / Mock OTP)"]
        PG[("PostgreSQL 16<br/>(13 Bảng chuẩn 3NF + 2 Views)")]
        FileStore[("File Storage<br/>(Tài liệu & Bài nộp)")]
    end

    Users <--> React
    React <-->|"HTTP/HTTPS<br/>REST API (JSON)"| APILayer
    M1 & M9 <-->|"SMTP / API"| MailSvc
    M4 & M6 & M9 <-->|"Đọc/Ghi tệp"| FileStore
    DAL <-->|"Prisma / TCP"| PG
```

### 5.2. Quy ước Thiết kế REST API & Ánh xạ Nhóm Chức năng (41 Operations)

Hệ thống giao tiếp qua tiền tố chung `/api/v1`, sử dụng định dạng JSON (`camelCase`), thời gian chuẩn `ISO 8601 (UTC)` và phân chia thành 9 nhóm đặc tả đầy đủ trong tệp `docs/openapi.yaml`:

| Nhóm API (Tag)               | Số lượng API | Các Endpoint tiêu biểu                                                                                                                                        | Truy vết Phạm vi & Mục tiêu                                      |
| :--------------------------- | :----------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------- |
| **1. System**                |      01      | `GET /health`                                                                                                                                                 | Hạ tầng hệ thống (`INFRA`)                                       |
| **2. Auth**                  |      04      | `POST /auth/request-otp`, `POST /auth/verify-otp`, `POST /auth/logout`, `GET /auth/me`                                                                        | `SCOPE-10`, `SUB-01a`, `OBJ-01`, `R-01`                          |
| **3. Users**                 |      05      | `GET /users`, `POST /users`, `POST /users/import`, `GET /users/{userId}`, `PATCH /users/{userId}`                                                             | `SCOPE-01`, `SCOPE-02`, `SUB-01a`, `OBJ-01`                      |
| **4. Courses**               |      06      | `GET /courses`, `POST /courses`, `GET /courses/{courseId}`, `PATCH /courses/{courseId}`, `GET & POST /courses/{courseId}/members`                             | `SCOPE-02`, `SCOPE-03`, `SCOPE-11`, `OBJ-01`                     |
| **5. Materials & Files**     |      05      | `GET & POST /courses/{courseId}/materials`, `PATCH & DELETE /materials/{materialId}`, `GET /files/{fileId}/download`                                          | `SCOPE-04`, `SCOPE-11`, `SUB-01b`, `OBJ-01`, `R-05`              |
| **6. Assignments & Quiz**    |      10      | `GET & POST /courses/{courseId}/assignments`, `GET/PATCH/DELETE /assignments/{id}`, `POST /publish`, `POST & DELETE /attachments`, `GET & PUT /questions`     | `SCOPE-05`, `SCOPE-06`, `SCOPE-12`, `SCOPE-15`, `OBJ-02`, `R-02` |
| **7. Submissions & Grading** |      04      | `POST /assignments/{id}/submissions` (hỗ trợ cả `FILE` và chấm tự động `QUIZ`), `GET /submissions/me`, `GET /submissions/{id}`, `PUT /submissions/{id}/grade` | `SCOPE-06`, `SCOPE-08`, `SCOPE-12..15`, `OBJ-02`, `OBJ-03`       |
| **8. Reports**               |      02      | `GET /assignments/{id}/submission-status`, `GET /courses/{id}/gradebook`                                                                                      | `SCOPE-07`, `SCOPE-09`, `SCOPE-14`, `OBJ-02`, `OBJ-03`           |
| **9. Notifications**         |      04      | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/{id}/read`, `POST /notifications/read-all`                                     | `SCOPE-15`, `SUB-03b`, `OBJ-03`                                  |

---

## 6. Cấu trúc Tổ chức Kho mã nguồn & Cơ chế Chia việc Song song

Kho mã nguồn `CO3011-LMS` được thiết kế tách biệt rõ từng tệp theo đúng phân hệ nghiệp vụ để các thành viên phát triển song song trên các nhánh `feature/*` mà không xảy ra xung đột hợp nhất (_merge conflict_):

```text
CO3011-LMS/
├── backend/
│   └── src/
│       ├── main.ts, app.module.ts              # Bootstrap NestJS và đăng ký các module
│       ├── configure-app.ts                    # Tiền tố /api/v1, CORS, cookie và ValidationPipe
│       ├── auth/                             # AuthModule: controller, service, guard, DTO, OTP và mail
│       ├── database/                         # DatabaseModule: provider PostgreSQL
│       ├── health/                           # HealthModule: GET /api/v1/health
│       └── common/                           # Exception filter và dạng lỗi API thống nhất
├── database/
│   ├── schema.sql & schema.prisma              # Định nghĩa 13 bảng lõi + 2 bảng lớp, chuẩn 3NF, ENUM, FK ghép, Indexes, 2 Views
│   └── seed.sql                                # Bộ dữ liệu mẫu (1 Admin, 2 Giảng viên, 6 Sinh viên, Môn học, Bài tập)
├── docs/
│   ├── Milestone1_Report.md                    # Báo cáo Milestone 1 (v5.0)
│   ├── openapi.yaml                            # Đặc tả 41 REST API chuẩn OpenAPI 3.0.3 (gắn mã x-scope)
│   ├── architecture-backend.md                 # Tài liệu thiết kế kiến trúc Backend & API
│   └── database-design.md                      # Tài liệu giải thích thiết kế CSDL
├── frontend/
│   └── src/
│       ├── components/                         # AppLayout, Navbar, ProtectedRoute, NotificationBell, LateBadge
│       ├── pages/                              # 9 màn hình chính phục vụ Admin, Giảng viên, Sinh viên
│       └── services/                           # apiClient.ts & các dịch vụ gọi API theo từng nhóm tài nguyên
├── tests/
│   ├── unit/                                   # Kiểm thử đơn vị (OTP, xét nộp trễ, chấm điểm tự động Quiz)
│   ├── integration/                            # Kiểm thử tích hợp 10 ràng buộc CSDL & luồng API end-to-end
│   └── test-evidence.md                        # Hồ sơ bằng chứng kết quả kiểm thử
├── docker-compose.yml                          # Khởi tạo nhanh PostgreSQL 16 cục bộ
├── .env.example                                # Mẫu cấu hình biến môi trường chuẩn
└── README.md                                   # Hướng dẫn cài đặt và chạy dự án
```

---

## 7. Kết quả Kiểm chứng Kỹ thuật Sơ bộ & Quy trình Kiểm soát Chất lượng

Nhóm đã thực hiện kiểm chứng thực nghiệm các thành phần nền tảng trên môi trường **PostgreSQL 16** và **Node.js LTS** để làm cơ sở vững chắc trước khi bước vào lập trình chi tiết các phân hệ nghiệp vụ:

| Hạng mục Kiểm chứng                                          | Nội dung thực hiện                                                                                                                                                                                                                                        | Kết quả đạt được                                                                                              |
| :----------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| **1. Kiểm chứng Lược đồ & Ràng buộc CSDL (`database/`)**     | Thực thi tự động `schema.sql` và `seed.sql` cùng 10 kịch bản kiểm thử ràng buộc trên PostgreSQL 16 (kiểm tra khóa ngoại ghép `course_members`, chặn gắn câu hỏi vào bài tập `FILE`, kiểm tra thứ tự `attempt_no`, ràng buộc điểm số và 2 Views thống kê). | **Đạt (10/10 kịch bản vượt qua)** – Lược đồ đạt chuẩn 3NF và bảo vệ toàn vẹn dữ liệu đúng thiết kế.           |
| **2. Kiểm chứng Khung Backend & Chuẩn hóa Lỗi (`backend/`)** | Khởi chạy máy chủ với tiền tố `/api/v1`, kiểm tra endpoint `GET /api/v1/health` kết nối trực tiếp tới PostgreSQL và kiểm tra định dạng phản hồi của `Exception Filter` khi gọi đường dẫn không tồn tại.                                                   | **Đạt** – Trả về `200 OK` (`{ status: "ok", db: "connected" }`) và `404 NOT_FOUND` đúng chuẩn `openapi.yaml`. |
| **3. Kiểm chứng Đặc tả OpenAPI 3.0.3 (`docs/openapi.yaml`)** | Rà soát cú pháp và tính đầy đủ của 41 thao tác API, các schema dữ liệu đầu vào/đầu ra và nhãn truy vết `x-scope` (`SCOPE-01..15`), `x-objective` (`OBJ-01..03`).                                                                                          | **Đạt** – 100% yêu cầu chức năng trong phạm vi cam kết đã có đặc tả API tương ứng.                            |
| **4. Thiết lập Quy trình Quản lý Mã nguồn & CI**             | Áp dụng quy tắc bảo vệ nhánh `main` và `dev`: mọi thay đổi phải đi qua Pull Request (PR), khai báo số giờ làm việc thực tế (_Actual Effort_) trong mẫu PR và vượt qua bước kiểm tra tự động.                                                              | **Đã thiết lập quy chuẩn** (Mục 7.2 Báo cáo Milestone 1).                                                     |

---

## 8. Bảng Tổng hợp Các Thông số Cấu hình Chốt cho Dự án

|  STT  | Hạng mục Cấu hình                 | Giá trị / Quyết định Chốt chính thức                                                  | Biến môi trường / Tệp điều khiển              |
| :---: | :-------------------------------- | :------------------------------------------------------------------------------------ | :-------------------------------------------- |
| **1** | Công nghệ Frontend                | **React 18+ (Vite, TypeScript)**                                                      | `frontend/package.json`                       |
| **2** | Công nghệ Backend                 | **NestJS (TypeScript) – Modular Monolith**                                            | `backend/package.json`                        |
| **3** | Hệ quản trị Cơ sở dữ liệu         | **PostgreSQL 16** (13 bảng lõi + 2 bảng lớp, 2 Views)                                       | `database/schema.sql`, `schema.prisma`        |
| **4** | Tên miền Email trường hợp lệ      | Mặc định `@hcmut.edu.vn` (cấu hình động qua `.env`)                                   | `ALLOWED_EMAIL_DOMAINS`                       |
| **5** | Thời hạn & Cơ chế phiên đăng nhập | OTP hiệu lực **5 phút**; JWT hiệu lực **8 giờ** trong cookie `lms_token` (`httpOnly`) | `JWT_SECRET`, `JWT_EXPIRES_IN`                |
| **6** | Cơ chế gửi Email OTP              | Hỗ trợ `console` (Dev/Demo fallback), `smtp` và `http` (Production)                   | `MAIL_DRIVER` (Kiểm soát rủi ro `R-01`)       |
| **7** | Giới hạn tệp tải lên              | Tối đa **10 MB/tệp**, định dạng `.pdf`, `.docx`, `.pptx`, `.zip`                      | `MAX_FILE_SIZE_MB` (Kiểm soát rủi ro `R-05`)  |
| **8** | Quy chuẩn thời gian xét hạn nộp   | Đối chiếu theo **giờ máy chủ chuẩn UTC (`TIMESTAMPTZ`)** tại thời điểm nộp            | Cột `submitted_at` & `deadline_at` (`OBJ-03`) |


## Cập nhật phân công ngày 09/11/2026

Theo xác nhận của PM trong phiên rà soát Task 2: **Nguyễn Trần Đức Duy Khoa phụ trách FE**; kế hoạch hiện hành bố trí **Đặng Minh Quân làm BE-1**, **Nguyễn Gia Khánh làm BE-2**, Bùi Tuấn Cường làm PM và Lê Nguyễn Văn Sĩ làm QA. Phân công BE-1/BE-2 kế thừa hai nhánh kỹ năng của kế hoạch và cần từng người review; xác nhận trực tiếp của PM chỉ nêu Khoa làm FE. Phân công dự kiến trong Milestone 1 v5 được giữ làm hồ sơ giai đoạn trước. Xem [kế hoạch nguồn lực](02-planning/resource-plan.md) và [nhật ký thay đổi](change-request-log.md).


**Cơ sở nguồn ngày 09/11/2026:** [Milestone 1 v5 → định hướng kiến trúc → thiết kế backend/CSDL](02-planning/source-alignment.md). Giữ 15 SCOPE, 3 OBJ, 5 EX và các mốc nguồn; phân biệt thiết kế với evidence thực hiện.

Phiên bản triển khai hiện có DatabaseService dùng `pg` và QuizRepository; định hướng Prisma/Repository trong tài liệu nguồn cần được technical reviewer đối chiếu theo hợp đồng transaction/query và ghi quyết định tại CP-03. Không coi riêng việc có `schema.prisma` là bằng chứng mọi module đang dùng Prisma.
