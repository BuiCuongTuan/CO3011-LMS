# TASK 2: PRODUCT-BASED PLANNING & BASELINE (TASK 2.1 – 2.3)

> [!NOTE]
> **Môn học:** CO3011 – Quản lý Dự án Phần mềm (Software Project Management)<br>
> **Đề tài:** Hệ thống Quản lý Học tập (Learning Management System – LMS)<br>
> **Nhóm thực hiện:** Nhóm 1 (PM: Bùi Tuấn Cường; Giảng viên / Sponsor: Thầy Nguyễn Minh Tâm)<br>
> **Phương pháp luận:** Lập kế hoạch dựa trên Sản phẩm (Product-Based Planning – Step Wise / PRINCE2)<br>
> **Phiên bản:** v1.2 — Bản rà soát nguồn ngày 09/11/2026, chuẩn bị Hồ sơ Baseline V1.0 cho Milestone 2

**Cơ sở đối chiếu:** Phạm vi, mục tiêu và lộ trình Increment lấy từ `docs/LMS_Milestone1_v5.docx` (mục 4.1, 4.3 và 8.3); kiến trúc từ `docs/architecture.md`; tên đối tượng CSDL từ `database/schema.sql`; hợp đồng API từ `docs/openapi.yaml`. Số lượng API trong tài liệu này được đếm theo cặp phương thức HTTP và đường dẫn tại thời điểm rà soát. Các tiêu chí chất lượng dưới đây là điều kiện nghiệm thu dự kiến, không phải kết quả kiểm thử đã đạt.

**Bổ sung 09/11/2026:** Đã đối chiếu Assignment trang 4: yêu cầu ít nhất 5 PD, hồ sơ đáp ứng số lượng. [Ma trận truy vết](../traceability-matrix.md) đã được điền; [checklist Task 2](task-2-compliance.md) và [baseline hiện hành](baseline-v1.0/README.md) ghi rõ trạng thái còn mở. Các phụ thuộc `P1.3 → P2` mô tả thứ tự kế hoạch, không chứng minh baseline đã được phê duyệt từ trước.

---

## MỤC LỤC
1. [Task 2.1. Cấu trúc Phân rã Sản phẩm (Product Breakdown Structure – PBS)](#task-21-cấu-trúc-phân-rã-sản-phẩm-product-breakdown-structure--pbs)
   - [1.1. Nguyên tắc Phân loại Sản phẩm](#11-nguyên-tắc-phân-loại-sản-phẩm)
   - [1.2. Phân định Sản phẩm Bàn giao (Deliverables) và Sản phẩm Trung gian (Intermediate Products)](#12-phân-định-sản-phẩm-bàn-giao-deliverables-và-sản-phẩm-trung-gian-intermediate-products)
   - [1.3. Cây Phân cấp Cấu trúc Phân rã Sản phẩm (PBS Hierarchy)](#13-cây-phân-cấp-cấu-trúc-phân-rã-sản-phẩm-pbs-hierarchy)
2. [Task 2.2. Bảng Mô tả Sản phẩm (Product Descriptions – PDs)](#task-22-bảng-mô-tả-sản-phẩm-product-descriptions--pds)
   - [2.1. PD-01: Tài liệu Kiến trúc Tổng thể & Quyết định Công nghệ (P2.1)](#21-pd-01-tài-liệu-kiến-trúc-tổng-thể--quyết-định-công-nghệ-p21)
   - [2.2. PD-02: Thiết kế Cơ sở Dữ liệu & Lược đồ PostgreSQL 16 (P2.2)](#22-pd-02-thiết-kế-cơ-sở-dữ-liệu--lược-đồ-postgresql-16-p22)
   - [2.3. PD-03: Đặc tả Kỹ thuật Giao diện Lập trình Ứng dụng REST API (P2.3)](#23-pd-03-đặc-tả-kỹ-thuật-giao-diện-lập-trình-ứng-dụng-rest-api-p23)
   - [2.4. PD-04: Phân hệ Xác thực Email Trường & Quản lý Phiên OTP (P3.1)](#24-pd-04-phân-hệ-xác-thực-email-trường--quản-lý-phiên-otp-p31)
   - [2.5. PD-05: Kịch bản & Báo cáo Kiểm thử Chấp nhận Người dùng – UAT Report (P4.2)](#25-pd-05-kịch-bản--báo-cáo-kiểm-thử-chấp-nhận-người-dùng--uat-report-p42)
3. [Task 2.3. Sơ đồ Luồng Sản phẩm (Product Flow Diagram – PFD)](#task-23-sơ-đồ-luồng-sản-phẩm-product-flow-diagram--pfd)
   - [3.1. Sơ đồ Luồng Sản phẩm Tổng thể (PFD Flowchart)](#31-sơ-đồ-luồng-sản-phẩm-tổng-thể-pfd-flowchart)
   - [3.2. Thuyết minh Chi tiết Các Luồng Phụ thuộc Logic](#32-thuyết-minh-chi-tiết-các-luồng-phụ-thuộc-logic)

---

## TASK 2.1. CẤU TRÚC PHÂN RÃ SẢN PHẨM (PRODUCT BREAKDOWN STRUCTURE – PBS)

### 1.1. Nguyên tắc Phân loại Sản phẩm

Theo phương pháp lập kế hoạch dựa trên sản phẩm (*Product-Based Planning*) trong quy trình Step Wise (Step 4: *Identify products and activities*) và chuẩn quản lý PRINCE2:
* Dự án phần mềm trước tiên phải được phân rã thành các **kết quả đầu ra hữu hình (Products)** dưới dạng các **danh từ**, tuyệt đối không phân rã theo dạng hoạt động (Activities - động từ).
* Toàn bộ phạm vi của Hệ thống LMS được phân rã thành **4 nhóm sản phẩm chính**:
  1. **P1. Quản lý Dự án (Project Management Products)**: Các hồ sơ quản trị, baseline, nhật ký kiểm soát, đo lường tiến độ và tổng kết dự án.
  2. **P2. Thiết kế Kỹ thuật (Design Products)**: Các bản thiết kế kiến trúc, mô hình CSDL 3NF, đặc tả API chuẩn OpenAPI và nguyên mẫu giao diện UI/UX.
  3. **P3. Phần mềm Hệ thống (Software Products)**: Các module chức năng mã nguồn (Backend NestJS + Frontend React) thuộc phạm vi cam kết (`SCOPE-01..15`).
  4. **P4. Kiểm thử & Bàn giao (Testing & Handover Products)**: Hệ thống tích hợp, biên bản kiểm thử tự động, kịch bản UAT và bộ phát hành phần mềm demo.

### 1.2. Phân định Sản phẩm Bàn giao (Deliverables) và Sản phẩm Trung gian (Intermediate Products)

* **Sản phẩm Bàn giao (Deliverables / End-Products)**: Chuyển giao trực tiếp cho Khách hàng / Giảng viên nghiệm thu chất lượng môn học và bàn giao cho người dùng cuối.
* **Sản phẩm Trung gian (Intermediate Products)**: Sản phẩm kỹ thuật nội bộ của đội dự án, đóng vai trò là tiền đề bắt buộc để tạo ra các sản phẩm kế tiếp.

| Mã SP | Tên Sản phẩm | Phân loại | Mục đích & Người thụ hưởng chính |
|:---:|---|:---:|---|
| **P1.1** | Nhật ký Tương tác Khách hàng (CIL) | Intermediate | Ghi nhận phản hồi làm rõ yêu cầu từ Client (Thầy Nguyễn Minh Tâm). |
| **P1.2** | Báo cáo Khởi tạo Dự án (Milestone 1 Report) | **Deliverable** | Bàn giao nghiệm thu giai đoạn khởi tạo (Project Initiation). |
| **P1.3** | Đường Cơ sở Dự án (Project Baseline V1.0) | **Deliverable** | Cam kết phạm vi, lịch biểu, chi phí và tài nguyên tại Milestone 2. |
| **P1.4** | Sổ Đăng ký Rủi ro (Risk Register) | Intermediate | Công cụ nội bộ theo dõi, định lượng và xử lý các rủi ro `R-01..05`. |
| **P1.5** | Nhật ký Tuần & So sánh KH/TT (Weekly Logs) | Intermediate | Dữ liệu nội bộ đo lường nỗ lực và kiểm soát sai lệch tiến độ. |
| **P1.6** | Báo cáo Tổng kết & Bài học KN (Closure Report) | **Deliverable** | Bàn giao nghiệm thu tổng kết toàn bộ dự án tại Milestone 3. |
| **P2.1** | Tài liệu Kiến trúc Hệ thống & Quyết định ADRs | Intermediate | Chuẩn mực kỹ thuật cho đội lập trình Backend và Frontend. |
| **P2.2** | Thiết kế CSDL & Lược đồ PostgreSQL 16 (3NF) | Intermediate | Cấu trúc dữ liệu nền tảng cho toàn bộ các module phần mềm. |
| **P2.3** | Đặc tả REST API (OpenAPI 3.0.3 - 46 Operations) | Intermediate | Hợp đồng giao tiếp kỹ thuật giữa Backend (NestJS) và Frontend (React). |
| **P2.4** | Bản Thiết kế Giao diện Người dùng (UI/UX) | Intermediate | Nguyên mẫu màn hình và luồng tương tác của người dùng. |
| **P3.1** | Phân hệ Xác thực Email trường & Phiên OTP | Intermediate | Module bảo mật lõi cấp quyền truy cập toàn hệ thống (`SCOPE-10`). |
| **P3.2** | Phân hệ Quản lý Tài khoản & Phân quyền | Intermediate | Quản trị và import JSON tài khoản 3 vai trò (`SCOPE-01`); cung cấp dữ liệu người dùng cho việc khởi tạo môn học/thành viên của `P3.3` (`SCOPE-02`). |
| **P3.3** | Phân hệ Môn học, Thành viên & Tài liệu | Intermediate | Khởi tạo sẵn hoặc nhập dữ liệu môn học, giảng viên phụ trách và danh sách sinh viên (`SCOPE-02`); quản lý môn học và tài liệu (`SCOPE-03, 04, 11`). |
| **P3.4** | Phân hệ Quản lý Bài tập Nộp file & Deadline | Intermediate | Module giao đề và cấu hình nộp trễ (`SCOPE-05, 06`). |
| **P3.5** | Phân hệ Nộp bài Trực tuyến (File & Quiz) | Intermediate | Sản phẩm tổng hợp gồm `P3.5.1` và `P3.5.2`; xử lý nộp bài và nhãn nộp trễ theo cấu hình bài tập (`SCOPE-12, 13`). |
| **P3.5.1** | Chức năng Nộp bài File & Lịch sử lần nộp | Intermediate | Nộp tệp, ghi thời điểm/lịch sử lần nộp; kiểm tra deadline, cho phép/chặn nộp trễ và hiển thị nhãn khi được phép (`SCOPE-12, 13, 14`). |
| **P3.5.2** | Chức năng Nộp bài Quiz & Lịch sử lần nộp | Intermediate | Gửi đáp án, nhận kết quả tự chấm từ `P3.7`, ghi lịch sử và trạng thái nộp trễ theo cấu hình (`SCOPE-12, 13, 14`). |
| **P3.6** | Phân hệ Chấm điểm, Nhận xét & Phản hồi | Intermediate | Module hỗ trợ giảng viên chấm bài và phản hồi (`SCOPE-08, 14`). |
| **P3.7** | Phân hệ Trắc nghiệm Trực tuyến & Tự chấm điểm | Intermediate | Module soạn câu hỏi và engine chấm điểm trắc nghiệm (`SCOPE-05, 12`); quy tắc nộp trễ thuộc `P3.4` và `P3.5`, không phải yêu cầu riêng của quiz. |
| **P3.8** | Phân hệ Thông báo Trong Ứng dụng | Intermediate | Module phát thông báo sự kiện học tập in-app (`SCOPE-15`). |
| **P3.9** | Phân hệ Thống kê Tiến độ & Bảng điểm Tổng hợp | Intermediate | Module theo dõi nộp bài lớp học và bảng điểm môn (`SCOPE-07, 09`). |
| **P4.1** | Hệ thống Tích hợp & Báo cáo Test Tự động | Intermediate | Bản build tích hợp Monorepo kèm báo cáo unit & integration test. |
| **P4.1.1** | Bản Tích hợp MVP & Báo cáo Test Increment 1 | Intermediate | Bản chạy được cho Progress Check 09/11/2026: OTP, môn học/tài liệu và luồng bài tập nộp file cốt lõi, không phụ thuộc quiz. |
| **P4.1.2** | Bản Tích hợp Đầy đủ & Báo cáo Test Increment 2 | Intermediate | Bản hoàn thiện quiz, cấu hình nộp trễ, thông báo và bảng điểm cho Final Demo 07/12/2026, làm đầu vào UAT. |
| **P4.2** | Kịch bản & Báo cáo Nghiệm thu UAT (UAT Report) | **Deliverable** | Biên bản nghiệm thu chức năng thực tế theo các kịch bản người dùng. |
| **P4.3** | Bộ Sản phẩm Phát hành, Mã nguồn & Demo | **Deliverable** | Bàn giao trọn gói phần mềm, mã nguồn và thực hiện demo vận hành. |

---

### 1.3. Cây Phân cấp Cấu trúc Phân rã Sản phẩm (PBS Hierarchy)

```
P0. HỆ THỐNG QUẢN LÝ HỌC TẬP (LMS - CO3011)
├── P1. Sản phẩm Quản lý Dự án (Project Management)
│   ├── P1.1. Nhật ký Tương tác Khách hàng (CIL-00..10) [Intermediate]
│   ├── P1.2. Báo cáo Khởi tạo Dự án (Milestone 1 Report v5.0) [DELIVERABLE]
│   ├── P1.3. Đường Cơ sở Dự án (Project Baseline V1.0) [DELIVERABLE]
│   │   ├── P1.3.1. Kế hoạch Phân bổ Tài nguyên & Lịch biểu
│   │   ├── P1.3.2. Sơ đồ Mạng Công việc & Đường Găng (CPM)
│   │   └── P1.3.3. Đường Cơ sở Chi phí & Kế hoạch Chất lượng
│   ├── P1.4. Sổ Đăng ký & Định lượng Rủi ro (Risk Register) [Intermediate]
│   ├── P1.5. Nhật ký Tuần & Đo lường Kế hoạch/Thực tế (Weekly Logs) [Intermediate]
│   └── P1.6. Báo cáo Tổng kết & Bài học Kinh nghiệm (Closure Report) [DELIVERABLE]
│
├── P2. Sản phẩm Thiết kế Kỹ thuật (Design Products)
│   ├── P2.1. Tài liệu Kiến trúc Hệ thống & Quyết định Công nghệ (ADR-01..06) [Intermediate]
│   ├── P2.2. Thiết kế Cơ sở Dữ liệu & Lược đồ PostgreSQL 16 [Intermediate]
│   │   ├── P2.2.1. Lược đồ CSDL chuẩn 3NF (13 bảng lõi + 2 bảng lớp & 2 Views)
│   │   ├── P2.2.2. Kịch bản Dữ liệu mẫu & Fixture (seed.sql, fixtures/)
│   │   └── P2.2.3. Tài liệu Giải thích Thiết kế & Ma trận Truy vết CSDL
│   ├── P2.3. Đặc tả Kỹ thuật REST API (OpenAPI 3.0.3 - 46 Operations) [Intermediate]
│   └── P2.4. Bản Thiết kế Giao diện Người dùng & Luồng Tương tác (UI/UX) [Intermediate]
│
├── P3. Sản phẩm Phần mềm (Software Products - Modular Monolith)
│   ├── P3.1. Phân hệ Xác thực Email Trường & Quản lý Phiên OTP (Auth) [Intermediate]
│   ├── P3.2. Phân hệ Quản lý Tài khoản & Phân quyền Người dùng (Users) [Intermediate]
│   ├── P3.3. Phân hệ Quản lý Môn học, Thành viên & Tài liệu (Courses) [Intermediate]
│   ├── P3.4. Phân hệ Quản lý Bài tập Nộp file & Deadline (Assignments) [Intermediate]
│   ├── P3.5. Phân hệ Nộp bài Trực tuyến File & Quiz (Submissions) [Intermediate]
│   │   ├── P3.5.1. Chức năng Nộp bài File & Lịch sử lần nộp [Intermediate]
│   │   └── P3.5.2. Chức năng Nộp bài Quiz & Lịch sử lần nộp [Intermediate]
│   ├── P3.6. Phân hệ Chấm điểm, Nhận xét & Phản hồi (Grading) [Intermediate]
│   ├── P3.7. Phân hệ Trắc nghiệm & Chấm điểm Tự động (Quiz Engine) [Intermediate]
│   ├── P3.8. Phân hệ Thông báo Trong Ứng dụng (Notifications) [Intermediate]
│   └── P3.9. Phân hệ Thống kê Tiến độ & Bảng điểm Tổng hợp (Reports) [Intermediate]
│
└── P4. Sản phẩm Kiểm thử & Bàn giao (Testing & Handover)
    ├── P4.1. Hệ thống Phần mềm Tích hợp & Báo cáo Test (Automated Tests) [Intermediate]
    │   ├── P4.1.1. Bản Tích hợp MVP & Báo cáo Test Increment 1 [Intermediate]
    │   └── P4.1.2. Bản Tích hợp Đầy đủ & Báo cáo Test Increment 2 [Intermediate]
    ├── P4.2. Kịch bản & Báo cáo Kiểm thử Chấp nhận Người dùng (UAT Report) [DELIVERABLE]
    └── P4.3. Bộ Sản phẩm Phát hành, Mã nguồn & Buổi Trình diễn (Release & Demo) [DELIVERABLE]
```

---

## TASK 2.2. BẢNG MÔ TẢ SẢN PHẨM (PRODUCT DESCRIPTIONS – PDs)

Trong tài liệu này, bảng mô tả sản phẩm (PD) được xây dựng cho **5 sản phẩm quan trọng** đại diện cho các nhóm Thiết kế, Phần mềm và Bàn giao, theo 7 trường mô tả bên dưới. Các sản phẩm quản lý dự án được nhận diện trong PBS và sẽ được cụ thể hóa trong hồ sơ baseline.

---

### 2.1. PD-01: Tài liệu Kiến trúc Tổng thể & Quyết định Công nghệ (P2.1)

| Tiêu chuẩn PRINCE2 | Nội dung Chi tiết Sản phẩm |
|---|---|
| **1. Identifier (Mã định danh)** | `P2.1` – System Architecture Document & Architectural Decision Records (ADR). |
| **2. Description / Purpose (Mô tả & Mục đích)** | Tài liệu hóa toàn diện kiến trúc tổng thể của hệ thống LMS; phân tích định lượng (Weighted Decision Matrix) để bảo vệ quyết định lựa chọn công nghệ; ghi nhận 6 Quyết định Kiến trúc Cốt lõi (ADR-01 đến ADR-06); xác lập quy trình xử lý yêu cầu (NestJS Request Pipeline) và các giải pháp kỹ thuật kiểm soát trực tiếp các rủi ro cấp cao (`R-01..05`). |
| **3. Derivation (Nguồn gốc / Cơ sở tạo thành)** | • Báo cáo Milestone 1 v5.0 (`LMS_Milestone1_v5.docx`): Các mục tiêu `OBJ-01..03`, các ràng buộc `CON-01..05`.<br>• Kết quả trao đổi với Giảng viên tại Nhật ký Tương tác (`CIL-01`, `CIL-02`, `CIL-04`, `CIL-05`, `CIL-07`).<br>• Ma trận chấm điểm định lượng công nghệ giữa Node.js/NestJS vs Spring Boot / Django. |
| **4. Composition (Cấu tạo thành phần)** | 1. Bảng tiêu chí hoàn thành thiết lập hạ tầng (Definition of Done - DoD).<br>2. Ma trận quyết định có trọng số (Weighted Decision Matrix) đánh giá Backend & Database.<br>3. Bộ 6 hồ sơ quyết định kiến trúc: `ADR-01` (Modular Monolith), `ADR-02` (React SPA + Vite + TypeScript), `ADR-03` (NestJS Pipeline Lifecycle), `ADR-04` (PostgreSQL 16 chuẩn 3NF), `ADR-05` (Email trường + OTP HMAC-SHA256 + JWT HttpOnly Cookie), `ADR-06` (Cô lập Mailer & File Storage).<br>4. Sơ đồ kiến trúc phân tầng (High-Level Architecture Diagram) và sơ đồ luồng dữ liệu.<br>5. Bảng thông số cấu hình môi trường chuẩn hóa (`.env` specifications). |
| **5. Format / Presentation (Định dạng)** | Văn bản Markdown chuẩn hóa lưu tại `docs/architecture.md` và tài liệu Microsoft Word đính kèm `docs/Dinh_huong_kien_truc_LMS_v2.docx`. |
| **6. Relevant Standards (Tiêu chuẩn áp dụng)** | • Tiêu chuẩn kiến trúc phần mềm ISO/IEC/IEEE 42010.<br>• Mẫu chuẩn Architecture Decision Records (Michael Nygard format).<br>• Nguyên lý thiết kế phần mềm sạch (Clean Architecture & Modular Monolith Pattern). |
| **7. Quality Criteria & Method (Tiêu chí & Phương pháp kiểm tra)** | • **Tiêu chí:** Các ràng buộc `CON-01..05` có giải pháp hoặc dẫn chiếu kế hoạch xử lý; các rủi ro `R-01..05` có biện pháp kiểm soát tương ứng trong kiến trúc hoặc kế hoạch quản lý; ranh giới và trách nhiệm các module trong sơ đồ kiến trúc được mô tả rõ. Phân nhóm sản phẩm `P3` phục vụ lập kế hoạch, không bắt buộc tương ứng một-một với module mã nguồn.<br>• **Phương pháp:** Review chéo giữa các thành viên kỹ thuật và PM; ghi nhận kết quả, điểm cần sửa và ý kiến thống nhất của nhóm. |

---

### 2.2. PD-02: Thiết kế Cơ sở Dữ liệu & Lược đồ PostgreSQL 16 (P2.2)

| Tiêu chuẩn PRINCE2 | Nội dung Chi tiết Sản phẩm |
|---|---|
| **1. Identifier (Mã định danh)** | `P2.2` – Relational Database Design, Schema & Seed Data. |
| **2. Description / Purpose (Mô tả & Mục đích)** | Thiết kế và hiện thực hóa mô hình cơ sở dữ liệu quan hệ cho toàn bộ hệ thống LMS; đảm bảo tính toàn vẹn, nhất quán dữ liệu; tối ưu hóa hiệu năng truy vấn cho các nghiệp vụ nộp bài trễ, tính điểm tự động và tổng hợp bảng điểm. |
| **3. Derivation (Nguồn gốc / Cơ sở tạo thành)** | • Báo cáo Milestone 1 v5.0: Toàn bộ phạm vi `SCOPE-01` đến `SCOPE-15`.<br>• Tài liệu Kiến trúc Hệ thống `P2.1` (`ADR-04`).<br>• Yêu cầu nghiệp vụ về lịch sử nộp bài (`OBJ-03`), vai trò người dùng và danh sách thành viên môn học (`CIL-01`, `CIL-06`). |
| **4. Composition (Cấu tạo thành phần)** | 1. Tệp DDL hoàn chỉnh `database/schema.sql` gồm **13 bảng lõi theo tài liệu CSDL**: `users`, `otp_codes`, `courses`, `course_members`, `materials`, `assignments`, `assignment_attachments`, `quiz_questions`, `quiz_options`, `submissions`, `quiz_answers`, `notifications`, `files`; phiên bản SQL hiện hành thêm `course_classes` và `class_members`, tổng **15 bảng**, cần đối chiếu tại CP-03.<br>2. Hai views SQL: `v_latest_submissions` chọn lần nộp mới nhất; `v_assignment_student_status` tổng hợp trạng thái nộp bài. Bảng điểm được tổng hợp từ dữ liệu gốc/lần nộp, không có view riêng tên `v_course_gradebook`.<br>3. Cơ chế toàn vẹn: `course_members` có `FOREIGN KEY (user_id, member_role) REFERENCES users(id, role)`; `quiz_questions` có khóa ngoại ghép `(assignment_id, assignment_type)` tham chiếu `assignments(id, type)`; các ràng buộc `CHECK`, `UNIQUE` và khóa ngoại khác bảo vệ dữ liệu bài nộp/đáp án.<br>4. Tệp dữ liệu mẫu `database/seed.sql` và bộ fixture thử nghiệm `database/fixtures/a10-demo.sql`.<br>5. Các migrations cập nhật phiên bản CSDL trong `database/migrations/`. |
| **5. Format / Presentation (Định dạng)** | • Mã nguồn SQL thực thi trên PostgreSQL 16 (`database/*.sql`).<br>• Tài liệu thuyết minh Microsoft Word chi tiết `docs/Tai_lieu_giai_thich_BTL_CSDL.docx`. |
| **6. Relevant Standards (Tiêu chuẩn áp dụng)** | • Chuẩn hóa dữ liệu bậc 3 (Third Normal Form - 3NF).<br>• Quy chuẩn đặt tên bảng và trường CSDL (snake_case, danh từ số nhiều cho bảng).<br>• Quy tắc toàn vẹn tham chiếu ACID trên RDBMS PostgreSQL. |
| **7. Quality Criteria & Method (Tiêu chí & Phương pháp kiểm tra)** | • **Tiêu chí:** Lược đồ thực thi thành công không lỗi cú pháp với `psql -v ON_ERROR_STOP=1`; nạp seed dữ liệu mẫu thành công; không có dị thường khi thêm/sửa/xóa (Anomalies); ma trận truy vết bao phủ 100% mã `SCOPE`.<br>• **Phương pháp:** Kiểm thử tự động trên PostgreSQL 16 container Docker qua script `npm run test:integration`. |

---

### 2.3. PD-03: Đặc tả Kỹ thuật Giao diện Lập trình Ứng dụng REST API (P2.3)

| Tiêu chuẩn PRINCE2 | Nội dung Chi tiết Sản phẩm |
|---|---|
| **1. Identifier (Mã định danh)** | `P2.3` – RESTful API Specification (OpenAPI 3.0.3). |
| **2. Description / Purpose (Mô tả & Mục đích)** | Xác lập bản "Hợp đồng giao tiếp kỹ thuật" (Technical Contract) giữa nhóm phát triển Backend (NestJS) và nhóm Frontend (React); đặc tả đường dẫn, phương thức HTTP, Request Body, Response Schema và mã lỗi cho **46 API Operations** trong phiên bản `docs/openapi.yaml` được đối chiếu ngày 09/11/2026. |
| **3. Derivation (Nguồn gốc / Cơ sở tạo thành)** | • Báo cáo Milestone 1 v5.0: Danh mục 15 yêu cầu chức năng `SCOPE-01..15`.<br>• Thiết kế CSDL `P2.2` (ánh xạ các thực thể dữ liệu vào REST resources).<br>• Tài liệu Kiến trúc `P2.1` (quy ước tiền tố `/api/v1`, chuẩn xác thực JWT cookie). |
| **4. Composition (Cấu tạo thành phần)** | Bao gồm **46 API Operations**, dùng chung tiền tố `/api/v1`, được nhóm trong PD như sau:<br>1. Hạ tầng & Sức khỏe — **1** operation: `/health`.<br>2. Xác thực & Phiên — **4** operations: `/auth/request-otp`, `/auth/verify-otp`, `/auth/me`, `/auth/logout`.<br>3. Tài khoản & Phân quyền — **5** operations: `/users`, `/users/import`, `/users/{userId}`.<br>4. Môn học, Thành viên, Tài liệu & File — **12** operations: `/courses/import`, `/courses/{courseId}/classes`, `/courses`, `/courses/{courseId}`, `/courses/{courseId}/members`, `/courses/{courseId}/materials`, `/materials/{materialId}`, `/files/{fileId}/download`.<br>5. Bài tập & Đề trắc nghiệm — **10** operations: `/courses/{courseId}/assignments`, `/assignments/{assignmentId}` và các đường dẫn con `publish`, `attachments`, `attachments/{fileId}`, `questions`.<br>6. Nộp bài & Chấm điểm — **7** operations: `/assignments/{assignmentId}/submissions`, `/assignments/{assignmentId}/submissions/me`, `/submissions/{submissionId}`, `/submissions/{submissionId}/grade`, `/submissions/{submissionId}/file`, `/grading/assignments`, `/grading/assignments/{assignmentId}/submissions`.<br>7. Thống kê & Bảng điểm — **3** operations: `/grades/me`, `/assignments/{assignmentId}/submission-status`, `/courses/{courseId}/gradebook`.<br>8. Thông báo — **4** operations: `/notifications`, `/notifications/unread-count`, `/notifications/{notificationId}/read`, `/notifications/read-all`.<br>Bảng truy vết trong `docs/traceability-matrix.md` dự kiến liên kết từng `SCOPE` với mã sản phẩm, `operationId` và test case; endpoint hạ tầng được ghi rõ không áp dụng mã phạm vi chức năng. |
| **5. Format / Presentation (Định dạng)** | Tệp cấu hình tiêu chuẩn `docs/openapi.yaml` (OpenAPI Specification 3.0.3) và tài liệu trích lục trong `docs/BTL_Kien_truc_backend.docx`. |
| **6. Relevant Standards (Tiêu chuẩn áp dụng)** | • Chuẩn OpenAPI Specification (OAS) 3.0.3.<br>• Nguyên tắc thiết kế RESTful API (sử dụng đúng động từ GET, POST, PUT, PATCH, DELETE và mã HTTP Status 200, 201, 204, 400, 401, 403, 404, 409, 429).<br>• Định dạng JSON chuẩn camelCase cho payload. |
| **7. Quality Criteria & Method (Tiêu chí & Phương pháp kiểm tra)** | • **Tiêu chí:** Đặc tả hợp lệ, render không lỗi trên Swagger UI / Redoc; đủ 46 operations tại phiên bản đối chiếu; `operationId` duy nhất, có `x-activity` và `x-roles` theo cấu trúc hiện tại; lỗi có schema `{ error: { code, message, details? } }`. Trước khi chốt baseline, ma trận truy vết phải bao phủ `SCOPE-01..15` bằng các operations và test case tương ứng.<br>• **Hiện trạng / phần cần hoàn thiện:** OpenAPI hiện có `x-activity`, `x-roles`, chưa có `x-scope-id`; `docs/traceability-matrix.md` đã được điền ngày 09/11/2026, cần QA review và bổ sung evidence thực thi trước khi nghiệm thu PD này.<br>• **Phương pháp:** Kiểm tra bằng OpenAPI Validator hoặc Spectral với bộ quy tắc phù hợp; đếm operations theo phương thức/đường dẫn và review ma trận với Milestone 1. |

---

### 2.4. PD-04: Phân hệ Xác thực Email Trường & Quản lý Phiên OTP (P3.1)

| Tiêu chuẩn PRINCE2 | Nội dung Chi tiết Sản phẩm |
|---|---|
| **1. Identifier (Mã định danh)** | `P3.1` – University Email OTP Authentication & Session Security Module. |
| **2. Description / Purpose (Mô tả & Mục đích)** | Triển khai phân hệ đăng nhập không mật khẩu (Passwordless) bằng địa chỉ email trường thuộc tên miền cho phép (mặc định `hcmut.edu.vn`) kết hợp mã OTP; cấp phát JWT có chữ ký và quản lý phiên qua cookie `HttpOnly`. Kiểm soát truy cập bằng xác minh token, kiểm tra trạng thái tài khoản và giới hạn yêu cầu OTP. |
| **3. Derivation (Nguồn gốc / Cơ sở tạo thành)** | • Báo cáo Milestone 1 v5.0: Yêu cầu chức năng `SCOPE-10` và mục tiêu `OBJ-01`.<br>• Biện pháp giảm thiểu rủi ro `R-01` (Rủi ro dịch vụ gửi mail gián đoạn).<br>• Đặc tả kỹ thuật API `P2.3` và thiết kế bảng `otp_codes` trong `P2.2`. |
| **4. Composition (Cấu tạo thành phần)** | 1. **Backend (`backend/src/auth/`)**:<br>   - `auth.controller.ts`: Tiếp nhận 4 endpoints xác thực.<br>   - `auth.service.ts` và `otp.util.ts`: Sinh OTP ngẫu nhiên 6 chữ số, băm HMAC-SHA256, kiểm tra thời hạn 5 phút, giới hạn 5 lần thử sai, hủy mã cũ và ngăn dùng lại.<br>   - `auth.guard.ts`: Xác minh JWT bằng `JwtService`, lấy token từ cookie hoặc Bearer header và kiểm tra lại tài khoản `ACTIVE` trong CSDL ở mỗi request.<br>   - `mail.service.ts`: Hỗ trợ 3 chế độ `console`, `smtp`, `http`; `console` dùng cho phát triển/dự phòng demo, việc gửi OTP qua email thật cần kiểm chứng riêng.<br>2. **Frontend**: `frontend/src/pages/Login.tsx` cung cấp màn hình email và OTP 6 ô; `frontend/src/services/auth.service.ts` gọi API; `frontend/src/context/AppContext.tsx` khôi phục phiên qua `GET /auth/me`. HTTP client gửi cookie với `credentials: include`.<br>3. **Phiên**: Cookie `lms_token` có `HttpOnly`, `SameSite=Lax`, `Secure` ở production, thời hạn 8 giờ; hướng dẫn nêu rõ logout xóa cookie nhưng Bearer token chưa có cơ chế thu hồi trước hạn. |
| **5. Format / Presentation (Định dạng)** | Mã nguồn NestJS/React (`.ts`, `.tsx`), hướng dẫn `docs/A5-huong-dan-dang-nhap.md` và bộ kiểm thử `backend/src/auth.test.ts`. |
| **6. Relevant Standards (Tiêu chuẩn áp dụng)** | • Quy tắc xác thực và quản lý phiên của dự án tại `ADR-05`, `docs/openapi.yaml` và hướng dẫn A5.<br>• RFC 7519 là tài liệu tham chiếu định dạng JSON Web Token. |
| **7. Quality Criteria & Method (Tiêu chí & Phương pháp kiểm tra)** | • **Tiêu chí:** Toàn bộ kiểm thử A5 đạt; OTP chỉ dùng một lần, hết hạn sau 5 phút và bị khóa sau 5 lần nhập sai; yêu cầu mã mới vô hiệu mã cũ; request OTP trả `202 Accepted` chung cho các email đúng định dạng mà không tiết lộ tài khoản có tồn tại; vượt giới hạn tần suất bị từ chối; tài khoản bị khóa không tiếp tục truy cập. Cookie có các thuộc tính đã quy định.<br>• **Phương pháp:** Tại `backend/`, chạy `npm test` theo `package.json` (build TypeScript rồi chạy Node.js test runner `node --test`), kiểm tra kết quả `auth.test.ts` cho mã đúng/sai, hết hạn, dùng lại, khóa tài khoản và rate limit. Kiểm tra `Set-Cookie` và luồng đăng nhập trên trình duyệt; thử gửi/nhận OTP qua SMTP/HTTP riêng vì test dùng mail giả lập không chứng minh việc giao email thật. |

---

### 2.5. PD-05: Kịch bản & Báo cáo Kiểm thử Chấp nhận Người dùng – UAT Report (P4.2)

| Tiêu chuẩn PRINCE2 | Nội dung Chi tiết Sản phẩm |
|---|---|
| **1. Identifier (Mã định danh)** | `P4.2` – User Acceptance Testing (UAT) Test Cases & Acceptance Report. |
| **2. Description / Purpose (Mô tả & Mục đích)** | Xây dựng bộ kịch bản kiểm thử toàn diện từ góc độ người dùng thực tế (Admin, Giảng viên, Sinh viên) và ghi nhận kết quả thực nghiệm vận hành hệ thống LMS nhằm phục vụ nghiệm thu chính thức với Khách hàng (Thầy Nguyễn Minh Tâm) tại Milestone 3. |
| **3. Derivation (Nguồn gốc / Cơ sở tạo thành)** | • Báo cáo Milestone 1 v5.0, mục 4.1 và 4.3: 15 mã phạm vi `SCOPE-01..15`, 3 mục tiêu `OBJ-01..03` và các thước đo hiệu quả.<br>• Quy trình nghiệp vụ ghi nhận tại Nhật ký Khách hàng `CIL-01..10`.<br>• Bản tích hợp đầy đủ `P4.1.2` và báo cáo kiểm thử tương ứng. |
| **4. Composition (Cấu tạo thành phần)** | 1. Ma trận test case truy vết tới `SCOPE-01..15`, phân chia theo 3 vai trò:<br>   - **Admin**: Đăng nhập OTP, quản trị/import tài khoản, khởi tạo môn học, phân công giảng viên và danh sách sinh viên.<br>   - **Giảng viên**: Quản lý tài liệu, tạo bài tập file/quiz, cấu hình deadline/allowLate, theo dõi trạng thái nộp bài, chấm điểm/nhận xét và xem bảng điểm.<br>   - **Sinh viên**: Tải tài liệu, nộp file/quiz, kiểm tra đúng hạn/trễ hạn và trường hợp không cho nộp trễ, xem lịch sử/điểm/phản hồi và nhận thông báo.<br>2. Kết quả Pass / Fail / Defect Log, kèm môi trường, phiên bản build và bằng chứng kiểm thử.<br>3. Bảng đo `OBJ-01..03`: danh sách người tham gia, bộ dữ liệu, thời gian tìm/tải tài liệu, thời gian tổng hợp thủ công và bằng hệ thống, đối chiếu điểm quiz, trạng thái nộp bài và thông báo.<br>4. Kết luận và xác nhận của đại diện Khách hàng/Sponsor. |
| **5. Format / Presentation (Định dạng)** | Văn bản báo cáo nghiệm thu chuyên nghiệp Microsoft Word / PDF (`docs/04-closure/uat-report.docx`). |
| **6. Relevant Standards (Tiêu chuẩn áp dụng)** | • Tiêu chuẩn quốc tế về tài liệu kiểm thử phần mềm ISO/IEC/IEEE 29119-3.<br>• Kỹ thuật thiết kế ca kiểm thử hộp đen: Phân vùng tương đương (Equivalence Partitioning) và Phân tích giá trị biên (Boundary Value Analysis). |
| **7. Quality Criteria & Method (Tiêu chí & Phương pháp kiểm tra)** | • **Tiêu chí chức năng:** Ma trận bao phủ đủ `SCOPE-01..15`, 100% ca kiểm thử trong bộ nghiệm thu đã thống nhất đạt PASS, không còn lỗi Critical/High chưa xử lý.<br>• **Tiêu chí hiệu quả:** Đạt các ngưỡng `OBJ-01..03` ở bảng đo bên dưới; mọi kết luận phải kèm số liệu thực tế.<br>• **Phương pháp:** QA chuẩn bị kịch bản và bộ dữ liệu; PM thống nhất danh sách người tham gia, số lượng mẫu và cách đo với Khách hàng trước UAT. Ghi số liệu của toàn bộ người tham gia/lần thử trong mẫu đã thống nhất, tổ chức Live UAT và lấy xác nhận kết quả. |

**Phép đo UAT dự kiến theo mục 4.3 của Milestone 1 v5.0**

| Mục tiêu | Ngưỡng nghiệm thu | Cách đo và bằng chứng cần ghi nhận |
|---|---|---|
| **OBJ-01 — Tìm và tải tài liệu** | Ít nhất **90%** sinh viên tham gia UAT tìm và tải được tài liệu cần thiết trong **dưới 60 giây**. | Giao yêu cầu tìm tài liệu trên cùng bộ dữ liệu đã chuẩn bị; đo từ lúc bắt đầu tìm đến khi tải thành công. Ghi thời gian từng sinh viên, số người đạt/tổng số người tham gia và tỷ lệ phần trăm; không loại ca thất bại khỏi mẫu. |
| **OBJ-01 — Phân quyền tài liệu** | **100%** tài liệu trong bộ kiểm thử hiển thị/tải đúng quyền theo danh sách môn học. | Thử tài khoản thuộc môn và ngoài môn cho từng tài liệu trong bộ dữ liệu; ghi kết quả cho cả giao diện và truy cập trực tiếp API tải file. |
| **OBJ-02 — Tổng hợp trạng thái nộp bài** | Thời gian giảng viên tổng hợp danh sách đã nộp/chưa nộp giảm ít nhất **50%** so với cách thủ công qua email. | Dùng cùng danh sách lớp và dữ liệu bài nộp, đo `T_thủ_công` và `T_hệ_thống` cho cùng đầu ra. Tỷ lệ giảm = `(T_thủ_công - T_hệ_thống) / T_thủ_công × 100%`, với `T_thủ_công > 0`; ghi số lần đo và thời gian trung bình mỗi cách. |
| **OBJ-02 — Chấm quiz tự động** | **100%** bài quiz trong bộ nghiệm thu được tính điểm đúng và trả điểm ngay sau khi nộp thành công. | So sánh điểm với đáp án/kết quả kỳ vọng đã tính độc lập; ghi phản hồi nộp bài, điểm hiển thị và bằng chứng đối chiếu. |
| **OBJ-03 — Truy vết lần nộp** | **100%** bài nộp trong bộ nghiệm thu ghi đúng thời điểm, lịch sử và nhãn Đúng hạn/Nộp trễ. | Đối chiếu thời điểm máy chủ với deadline; kiểm tra trước hạn, đúng hạn, sau hạn, nộp lại và từ chối nộp trễ khi `allowLate=false`. |
| **OBJ-03 — Điểm, phản hồi và thông báo** | **100%** bài được giảng viên chấm trong bộ nghiệm thu hiển thị đủ điểm/phản hồi và tạo thông báo in-app tương ứng. | Theo dõi từng bài từ thao tác chấm đến tài khoản sinh viên; lưu kết quả bảng điểm, lịch sử bài nộp và thông báo. |

Các ngưỡng trên giữ nguyên cam kết của Milestone 1; cỡ mẫu và số lần đo là chi tiết tổ chức UAT cần thống nhất trước khi thực hiện. Chưa có số liệu UAT tại thời điểm lập kế hoạch này.

---

## TASK 2.3. SƠ ĐỒ LUỒNG SẢN PHẨM (PRODUCT FLOW DIAGRAM – PFD)

### 3.1. Sơ đồ Luồng Sản phẩm Tổng thể (PFD Flowchart)

Sơ đồ luồng sản phẩm (PFD) mô tả **quan hệ đầu vào và phụ thuộc giữa các sản phẩm trong PBS**. Mũi tên liền `A → B` có nghĩa là phiên bản A đáp ứng tiêu chí của Increment liên quan phải có trước khi chấp nhận sản phẩm B. Nhóm có thể phát triển song song bằng hợp đồng API hoặc mock; sơ đồ không biểu diễn từng lần gọi API hay sự kiện nghiệp vụ khi phần mềm chạy. Nét đứt biểu diễn quan hệ tham chiếu/cập nhật thông tin, không phải điều kiện chặn hoàn thành.

Để phản ánh lộ trình Incremental trong Milestone 1 v5.0 (mục 8.3), PFD sử dụng các sản phẩm con `P3.5.1`, `P3.5.2`, `P4.1.1`, `P4.1.2` thay cho nút tổng hợp `P3.5` và `P4.1`:

* **Increment 1 — MVP, Progress Check 09/11/2026:** OTP, môn học/tài liệu và luồng tạo–nộp–chấm bài file cốt lõi; không yêu cầu quiz hoàn thành.
* **Increment 2 — Bản đầy đủ, Final Demo 07/12/2026:** Bổ sung quiz, hoàn thiện cấu hình nộp trễ, thông báo in-app và bảng điểm; kiểm thử hồi quy các chức năng MVP trước UAT.

`P3.4`, `P3.5.1` và các sản phẩm dùng chung được bàn giao theo phiên bản: phiên bản cốt lõi phục vụ MVP, phiên bản đầy đủ có toàn bộ quy tắc deadline/allowLate và nhãn nộp trễ phục vụ Increment 2. Đây là thứ tự bàn giao theo kế hoạch, không phải xác nhận các Increment đã hoàn thành.

```mermaid
flowchart TB
    %% -------------------------------------------------------------------------
    %% ĐỊNH NGHĨA PHONG CÁCH CÁC NHÓM SẢN PHẨM THEO CHUẨN PFD HÌNH 9.2
    %% -------------------------------------------------------------------------
    classDef p1 fill:#ededed,stroke:#8c8c8c,stroke-width:1.5px,color:#111827;
    classDef p2 fill:#dcebfa,stroke:#4a86c5,stroke-width:1.5px,color:#111827;
    classDef p3 fill:#dff2d8,stroke:#5a9e4b,stroke-width:1.5px,color:#111827;
    classDef p4 fill:#fce4d6,stroke:#d97736,stroke-width:1.5px,color:#111827;

    %% -------------------------------------------------------------------------
    %% KHỐI 1: QUẢN LÝ DỰ ÁN (P1)
    %% -------------------------------------------------------------------------
    subgraph SG1 ["P1. QUẢN LÝ DỰ ÁN"]
        P1_1["P1.1 CIL<br/>(Interaction Log)"]:::p1
        P1_2["P1.2 Báo cáo<br/>khởi tạo (M1)"]:::p1
        P1_3["P1.3 Baseline<br/>V1.0"]:::p1
        P1_4["P1.4 Risk<br/>register"]:::p1
        P1_5["P1.5 Weekly log,<br/>so sánh KH/TT"]:::p1
        P1_6["P1.6 Báo cáo cuối,<br/>bài học kinh nghiệm"]:::p1
    end

    %% -------------------------------------------------------------------------
    %% KHỐI 2: THIẾT KẾ KỸ THUẬT (P2)
    %% -------------------------------------------------------------------------
    subgraph SG2 ["P2. THIẾT KẾ KỸ THUẬT"]
        P2_1["P2.1 Kiến trúc,<br/>công nghệ (ADRs)"]:::p2
        P2_2["P2.2 Thiết kế<br/>CSDL (3NF)"]:::p2
        P2_3["P2.3 Đặc tả<br/>API (OpenAPI)"]:::p2
        P2_4["P2.4 Thiết kế<br/>giao diện (UI/UX)"]:::p2
    end

    %% -------------------------------------------------------------------------
    %% KHỐI 3: PHẦN MỀM HỆ THỐNG (P3)
    %% -------------------------------------------------------------------------
    subgraph SG3 ["P3. PHẦN MỀM HỆ THỐNG (MODULES)"]
        P3_1["P3.1 Xác thực<br/>OTP (Auth)"]:::p3
        P3_2["P3.2 Quản lý<br/>tài khoản"]:::p3
        P3_3["P3.3 Môn học<br/>và tài liệu"]:::p3
        P3_4["P3.4 Bài tập<br/>nộp file"]:::p3
        P3_5_1["P3.5.1 Nộp bài File<br/>và lịch sử"]:::p3
        P3_5_2["P3.5.2 Nộp bài Quiz<br/>và lịch sử"]:::p3
        P3_7["P3.7 Trắc nghiệm<br/>(Chấm tự động)"]:::p3
        P3_6["P3.6 Chấm điểm,<br/>phản hồi"]:::p3
        P3_8["P3.8 Thông báo<br/>in-app"]:::p3
        P3_9["P3.9 Thống kê,<br/>bảng điểm"]:::p3
    end

    %% -------------------------------------------------------------------------
    %% KHỐI 4: KIỂM THỬ & BÀN GIAO (P4)
    %% -------------------------------------------------------------------------
    subgraph SG4 ["P4. KIỂM THỬ & BÀN GIAO"]
        P4_1_1["P4.1.1 MVP tích hợp<br/>và báo cáo test I1"]:::p4
        P4_1_2["P4.1.2 Bản đầy đủ<br/>và báo cáo test I2"]:::p4
        P4_2["P4.2 Báo cáo<br/>UAT nghiệm thu"]:::p4
        P4_3["P4.3 Bản phát hành,<br/>demo hoàn chỉnh"]:::p4
    end

    %% -------------------------------------------------------------------------
    %% CÁC ĐƯỜNG DẪN LIÊN KẾT PHỤ THUỘC (CHUẨN HÌNH 9.2 PFD)
    %% -------------------------------------------------------------------------
    %% Nhóm Quản lý Dự án
    P1_1 --> P1_2
    P1_2 --> P1_3
    P1_3 --> P1_4
    P1_3 --> P1_5
    P1_4 -.-> P1_5
    P1_4 -.-> P1_6
    P1_5 --> P1_6

    %% Từ Quản lý Dự án sang Thiết kế
    P1_3 --> P2_1
    P2_1 --> P2_2
    P2_1 --> P2_3
    P2_1 --> P2_4
    P2_2 --> P2_3
    P2_3 --> P2_4

    %% Từ Thiết kế sang Phần mềm
    P2_2 --> P3_1
    P2_3 --> P3_1
    P3_1 --> P3_2
    P3_1 --> P3_3
    P2_4 --> P3_3

    %% Phụ thuộc sản phẩm phần mềm, tách nhánh File và Quiz
    P3_3 --> P3_4
    P3_4 --> P3_5_1
    P3_4 --> P3_7
    P3_4 --> P3_8
    P3_7 --> P3_5_2
    P3_5_1 --> P3_6
    P3_5_1 --> P3_9
    P3_5_2 --> P3_9
    P3_6 --> P3_8
    P3_6 --> P3_9

    %% MVP nộp File độc lập với Quiz, thông báo và bảng điểm đầy đủ
    P3_2 --> P4_1_1
    P3_6 --> P4_1_1

    %% Bản đầy đủ kế thừa MVP, kiểm thử hồi quy và bổ sung Increment 2
    P4_1_1 --> P4_1_2
    P3_5_2 --> P4_1_2
    P3_8 --> P4_1_2
    P3_9 --> P4_1_2

    %% Luồng Nghiệm thu Bàn giao & Đóng dự án
    P4_1_2 --> P4_2
    P4_2 --> P4_3
    P4_3 --> P1_6
```

---

### 3.2. Thuyết minh Chi tiết Các Luồng Phụ thuộc Logic

Các quan hệ dưới đây giải thích đầu vào cần có để nghiệm thu từng sản phẩm và từng Increment:

1. **Khởi tạo và Thiết lập Nền tảng (P1.1 → P1.3 → P2.1, P2.2)**:
   - `P1.1 (CIL)` ghi nhận toàn bộ yêu cầu của giảng viên, là cơ sở xây dựng `P1.2 (Báo cáo Milestone 1)`.
   - `P1.2` là đầu vào lập `P1.3 (Baseline V1.0)`. Phạm vi và giả định trong baseline định hướng việc chấp nhận `P2.1 (Kiến trúc)`; `P2.1` là đầu vào cho `P2.2 (Thiết kế CSDL)`, đúng với cạnh `P2.1 → P2.2`. Hai sản phẩm này không được mô tả là hai nhánh độc lập.
   - `P1.4 (Risk Register)` kế thừa các rủi ro đã nhận diện trong Milestone 1, được chi tiết hóa/cập nhật theo baseline; không đợi chốt baseline mới bắt đầu nhận diện rủi ro. Các nét đứt thể hiện tham chiếu thông tin rủi ro vào `P1.5 (Weekly Log)` và `P1.6 (Báo cáo tổng kết)`.

2. **Từ Thiết kế Kỹ thuật đến Triển khai Phần mềm (P2 → P3)**:
   - Bản thiết kế kiến trúc `P2.1` định hướng cho cả ba thành phần: CSDL `P2.2`, Đặc tả API `P2.3` và Giao diện `P2.4`.
   - Lược đồ CSDL `P2.2` và Đặc tả API `P2.3` là hai điều kiện tiên quyết bắt buộc để xây dựng `P3.1 (Module Xác thực OTP)`.
   - `P3.2 (Quản lý User)` và `P3.3 (Môn học, Thành viên & Tài liệu)` cần `P3.1` để nghiệm thu luồng có xác thực; hai phân hệ vẫn có thể được phát triển song song theo đặc tả API. `P3.3` còn sử dụng thiết kế giao diện `P2.4`. Với `SCOPE-02`, `P3.2` cung cấp dữ liệu tài khoản, còn `P3.3` chịu trách nhiệm dữ liệu môn học, giảng viên và danh sách sinh viên.

3. **Hai Nhánh Nộp bài và Các Sản phẩm Tổng hợp (P3.3 → P3.9)**:
   - `P3.3` cung cấp dữ liệu lớp học/thành viên để nghiệm thu `P3.4 (Bài tập & Deadline)`.
   - Nhánh file: `P3.4 → P3.5.1 → P3.6`. Chức năng nộp file và chấm điểm/phản hồi được tích hợp thành MVP mà không có cạnh phụ thuộc từ quiz `P3.7` hoặc `P3.5.2`.
   - Nhánh quiz: `P3.4 → P3.7 → P3.5.2`. `P3.7` cung cấp đề và engine tự chấm để `P3.5.2` xử lý gửi đáp án, trả kết quả và lưu lịch sử trong Increment 2.
   - `SCOPE-13` được kiểm chứng ở cả `P3.5.1` và `P3.5.2` theo cấu hình deadline/allowLate của `P3.4`; không gán riêng yêu cầu này cho engine quiz.
   - `P3.8 (Thông báo)` cần các sản phẩm bài tập và chấm điểm để kiểm thử thông báo khi công bố bài tập/có điểm. `P3.9 (Thống kê & Bảng điểm)` cần dữ liệu nộp file, nộp quiz và chấm điểm. Các cạnh thể hiện đầu vào kiểm thử/nghiệm thu sản phẩm, không phải thứ tự phát sinh sự kiện khi chạy hệ thống.

4. **Tích hợp theo Increment, Nghiệm thu và Bàn giao (P3 → P4 → P1.6)**:
   - `P4.1.1 (MVP & Báo cáo Test I1)` tích hợp quản lý tài khoản và luồng file; các sản phẩm OTP, môn học/tài liệu, bài tập và nộp file được bao hàm qua chuỗi phụ thuộc. Đây là bản chạy được dự kiến cho Progress Check 09/11/2026.
   - `P4.1.2 (Bản đầy đủ & Báo cáo Test I2)` kế thừa MVP, bổ sung nhánh quiz, thông báo và bảng điểm, đồng thời kiểm thử hồi quy và hoàn thiện quy tắc nộp trễ của cả hai hình thức bài tập.
   - Chỉ chuyển bản đầy đủ `P4.1.2` sang `P4.2 (UAT)` khi toàn bộ kiểm thử thuộc bộ nghiệm thu kỹ thuật đã thống nhất đạt PASS, không còn lỗi Critical/High và các ca bị skip hoặc chưa thực hiện được ghi rõ để xử lý trước nghiệm thu. UAT tiếp tục đo các chỉ tiêu `OBJ-01..03` theo PD-05.
   - Biên bản UAT đạt chuẩn là căn cứ để xuất bản `P4.3 (Release Package & Demo)`.
   - Bàn giao thành công `P4.3` cùng các số liệu theo dõi tuần `P1.5` và rủi ro `P1.4` là nguyên liệu đầu vào để nghiệm thu `P1.6 (Báo cáo Tổng kết Dự án & Bài học Kinh nghiệm)`.


**Cơ sở nguồn ngày 09/11/2026:** [Milestone 1 v5 → định hướng kiến trúc → thiết kế backend/CSDL](source-alignment.md). Giữ 15 SCOPE, 3 OBJ, 5 EX và các mốc nguồn; phân biệt thiết kế với evidence thực hiện.
