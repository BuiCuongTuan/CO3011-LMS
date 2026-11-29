# TASK 2 - ACTIVITY NETWORK, CHECKPOINTS & EFFORT ESTIMATION (2.4–2.6)

> **Môn học:** CO3011 - Quản lý Dự án Phần mềm
> **Dự án:** Hệ thống Quản lý Học tập (Learning Management System - LMS)
> **Nhóm:** Nhóm 1; PM: Bùi Tuấn Cường; Sponsor/Giảng viên: Thầy Nguyễn Minh Tâm
> **Cơ sở trực tiếp:** `docs/02-planning/pbs-pfd.md` (Task 2.1–2.3, v1.1, 07/11/2026); tài liệu nguồn nêu `docs/LMS_Milestone1_v5.docx`, `docs/architecture.md`, `database/schema.sql`, `docs/openapi.yaml`.
> **Phạm vi tài liệu:** Activity Network (2.4), Checkpoints (2.5) và Bottom-up Effort Estimation (2.6). Đây là **kế hoạch chuẩn để truy vết**, không phải báo cáo xác nhận công việc hoặc checkpoint đã đạt PASS.
> **Quy ước:** Quan hệ phụ thuộc kế thừa từ PBS/PFD; mức effort tương đối được định nghĩa trong mục 2.6; người phê duyệt được chỉ định theo **vai trò**, không suy diễn danh tính thành viên.

## Tổng quan sản phẩm lập kế hoạch

| Task | Đầu ra | Cách sử dụng trong các Task tiếp theo |
|---|---|---|
| **2.4** | 30 activity `A01-A30`, product mapping, predecessors và 4 sơ đồ AON | Cơ sở phân rã hoạt động (2.7) và xác định thứ tự thực hiện (2.11) |
| **2.5** | 12 checkpoint `CP-01–CP-12`, tiêu chí, bằng chứng, reviewer/approver và quy trình FAIL | Cơ sở lập quality plan và milestone gates (2.11–2.12) |
| **2.6** | Phân rã bottom-up và định lượng **điểm công sức tương đối** cho 30 activity theo B/T/V | Cơ sở so sánh khối lượng, ưu tiên phân rã và phân bổ nguồn lực (2.7–2.10) |

**Nguyên tắc nhất quán:** Giữ mạng phụ thuộc theo PBS/PFD. Increment 1 có Progress Check 09/11/2026. Mốc 07/12 của Increment 2 thuộc Milestone 1. Lịch chốt và nộp hiện hành theo [V3.0](baseline-versions/Project-Baseline-V3.0.md) là **29/11/2026**.

**Mục lục:** [Task 2.4](#task-24---activity-list--ideal-activity-network) · [Task 2.5](#task-25---checkpoints--reviewapproval-plan) · [Task 2.6](#task-26---bottom-up-effort-estimation)

---

## TASK 2.4 - ACTIVITY LIST & IDEAL ACTIVITY NETWORK

### 1. Phương pháp chuyển từ sản phẩm sang hoạt động

Activity Network được dẫn xuất từ PBS và PFD đã xác định, theo các nguyên tắc:

1. **Product** là đầu ra (danh từ, ký hiệu `P...`); **activity** là công việc tạo/kiểm tra đầu ra (động từ + danh từ, ký hiệu `A...`).
2. Mỗi hoạt động có một sản phẩm PBS được truy vết; một sản phẩm có thể có nhiều hoạt động nếu cần tách bước tích hợp, kiểm thử hay nghiệm thu.
3. Quan hệ `A → B` (nét liền) là *phụ thuộc logic để hoàn thành/được chấp nhận* công việc B, không phải sự hạn chế do người làm hay thời gian rảnh. Các nhóm có thể lập trình song song trên hợp đồng API/mock, nhưng nghiệm thu cuối phải đáp ứng các đầu vào trong PFD.
4. Quan hệ `A -.-> B` (nét đứt) chỉ biểu diễn *tham chiếu thông tin*, không phải predecessor bắt buộc khi tính đường găng.
5. Hai Increment được phân biệt: **Increment 1/MVP - Progress Check 09/11/2026** chỉ cần nhánh FILE cốt lõi; **Increment 2 - bản đầy đủ theo V3.0** thêm QUIZ, notification và reporting. Hai mốc là kế hoạch trong tài liệu nguồn, không phải xác nhận đã đạt.
6. **Không gán effort, elapsed time, ngày bắt đầu/kết thúc hay cá nhân thực hiện trong Task 2.4** vì các dữ liệu đó thuộc Task 2.6, 2.10 và 2.11.
7. Các sản phẩm con `P1.3.1–P1.3.3` và `P2.2.1–P2.2.3` thuộc các **hoạt động cha** `A03` và `A07`. Task 2.7 phân rã công việc cha theo chính các sản phẩm con này, đồng thời giữ nguyên mã truy vết và phụ thuộc của hoạt động cha.

#### Cách đọc bảng

- `Predecessors`: các hoạt động phải hoàn thành trước hoạt động hiện tại; tất cả quan hệ trong cột là phụ thuộc logic dạng finish-to-start để biểu diễn mạng lý tưởng (trừ ghi chú riêng).
- `PBS`: mã sản phẩm mà hoạt động trực tiếp tạo ra, kiểm thử hoặc nghiệm thu.
- `I1/I2`: sản phẩm liên quan Increment 1 / Increment 2; `QL` là công việc quản lý xuyên suốt dự án.

### 2. Danh sách hoạt động (Activity List)

| ID | Activity (verb + noun) | Sản phẩm / Kết quả kiểm chứng | PBS | Predecessors | Nhóm |
|:--:|---|---|:--:|:--:|:--:|
| **A01** | **Record client interactions** - Ghi nhận trao đổi khách hàng | Nhật ký CIL và yêu cầu đã làm rõ | P1.1 | - | QL |
| **A02** | **Prepare initiation report** - Lập báo cáo khởi tạo | Báo cáo Milestone 1 | P1.2 | A01 | QL |
| **A03** | **Establish project baseline** - Lập đường cơ sở dự án | Hồ sơ Project Baseline V1.0 | P1.3 | A02 | QL |
| **A04** | **Update risk register** - Cập nhật sổ rủi ro | Risk register, chi tiết hóa rủi ro từ Milestone 1 | P1.4 | A03 | QL |
| **A05** | **Establish weekly logs** - Thiết lập nhật ký tuần | Cấu trúc nhật ký tiến độ, cơ chế so sánh KH/TT | P1.5 | A03 | QL |
| **A06** | **Document system architecture** - Soạn kiến trúc hệ thống | Kiến trúc, quyết định công nghệ và ADR | P2.1 | A03 | Thiết kế |
| **A07** | **Design database schema** - Thiết kế lược đồ CSDL | Lược đồ PostgreSQL, quan hệ và dữ liệu mẫu | P2.2 | A06 | Thiết kế |
| **A08** | **Specify REST API** - Đặc tả API REST | Hợp đồng OpenAPI thống nhất Backend/Frontend | P2.3 | A06, A07 | Thiết kế |
| **A09** | **Design user interfaces** - Thiết kế giao diện người dùng | Thiết kế UI/UX và luồng tương tác | P2.4 | A06, A08 | Thiết kế |
| **A10** | **Implement OTP authentication** - Triển khai xác thực OTP | Phân hệ đăng nhập, phiên JWT và phân quyền truy cập cơ bản | P3.1 | A07, A08 | Phần mềm |
| **A11** | **Implement account management** - Triển khai quản lý tài khoản | Chức năng tài khoản, import và phân quyền | P3.2 | A10 | Phần mềm |
| **A12** | **Implement course management** - Triển khai quản lý môn học | Môn học, thành viên, tài liệu và giao diện liên quan | P3.3 | A09, A10 | Phần mềm |
| **A13** | **Implement file assignments** - Triển khai bài tập FILE | Bài tập, file đề bài, deadline/allowLate theo mức của Increment | P3.4 | A12 | Phần mềm |
| **A14** | **Implement file submissions** - Triển khai nộp bài FILE | Upload, nộp lại và lịch sử FILE | P3.5.1 | A13 | I1 |
| **A15** | **Implement grading and feedback** - Triển khai chấm điểm, phản hồi | Chấm file, nhận xét và dữ liệu điểm | P3.6 | A14 | I1 |
| **A16** | **Integrate MVP modules** - Tích hợp module MVP | Bản tích hợp chức năng cốt lõi có tài khoản, môn học, FILE, chấm điểm | P4.1.1 | A11, A15 | I1 |
| **A17** | **Verify MVP integration** - Kiểm thử bản MVP | Kết quả kiểm thử và báo cáo Increment 1 | P4.1.1 | A16 | I1 |
| **A18** | **Implement quiz engine** - Triển khai bộ máy QUIZ | Câu hỏi và xử lý chấm tự động | P3.7 | A13 | I2 |
| **A19** | **Implement quiz submissions** - Triển khai nộp bài QUIZ | Gửi đáp án, nhận điểm, lịch sử và trạng thái nộp trễ | P3.5.2 | A18 | I2 |
| **A20** | **Implement in-app notifications** - Triển khai thông báo nội bộ | Thông báo bài tập và phản hồi điểm | P3.8 | A13, A15 | I2 |
| **A21** | **Implement progress reports** - Triển khai báo cáo tiến độ | Thống kê nộp bài và bảng điểm tổng hợp | P3.9 | A14, A15, A19 | I2 |
| **A22** | **Integrate full system** - Tích hợp hệ thống đầy đủ | Bản tích hợp Increment 2 kế thừa MVP | P4.1.2 | A17, A19, A20, A21 | I2 |
| **A23** | **Verify full integration** - Kiểm thử hệ thống đầy đủ | Báo cáo kiểm thử Increment 2 và hồi quy MVP | P4.1.2 | A22 | I2 |
| **A24** | **Prepare UAT scenarios** - Chuẩn bị kịch bản UAT | Bộ ca kiểm thử nghiệm thu truy vết SCOPE/OBJ | P4.2 | A08 | Bàn giao |
| **A25** | **Execute user acceptance tests** - Thực hiện UAT | Bằng chứng kiểm thử, Pass/Fail, Defect Log, số đo OBJ | P4.2 | A23, A24 | Bàn giao |
| **A26** | **Approve UAT results** - Phê duyệt kết quả UAT | Báo cáo UAT được xác nhận | P4.2 | A25 | Bàn giao |
| **A27** | **Package release deliverables** - Đóng gói sản phẩm phát hành | Mã nguồn, cấu hình, tài liệu và bộ demo | P4.3 | A26 | Bàn giao |
| **A28** | **Demonstrate released system** - Trình diễn bản phát hành | Buổi demo và kết quả bàn giao | P4.3 | A27 | Bàn giao |
| **A29** | **Consolidate weekly logs** - Tổng hợp nhật ký tuần | Dữ liệu đo tiến độ/kế hoạch–thực tế đến khi bàn giao | P1.5 | A05, A28 | QL |
| **A30** | **Prepare closure report** - Lập báo cáo tổng kết | Báo cáo Milestone 3, bài học kinh nghiệm | P1.6 | A28, A29 | QL |

**Giải thích bổ sung:**

- `A11` (tài khoản) và `A12` (môn học) có thể triển khai song song sau `A10`, đúng thuyết minh PFD; dữ liệu tài khoản từ `A11` là đầu vào khi tích hợp/kiểm thử đầy đủ tại `A16`.
- Nhánh `A13 → A14 → A15 → A16 → A17` tạo được MVP mà **không chờ** `A18/A19` (QUIZ), `A20` (notification), `A21` (reporting).
- `A24` có thể chuẩn bị từ hợp đồng API trước khi xong phần mềm, nhưng **UAT thực tế và nghiệm thu** (`A25/A26`) phải chờ `A23`. Đây là cách tách một sản phẩm `P4.2` thành các công việc có thể lập kế hoạch sớm mà không vi phạm PFD.
- `A04` là Risk Register cập nhật xuyên suốt. PFD chỉ có mũi tên **nét đứt** từ P1.4 sang P1.5 và P1.6; vì vậy sơ đồ bên dưới chỉ sử dụng quan hệ tham chiếu cho A04, không dùng để chặn đường găng.
- `A05` tạo cấu trúc nhật ký; việc cập nhật theo kỳ là hoạt động quản lý lặp lại (level-of-effort), còn `A29` tổng hợp nhật ký phục vụ Closure. Độ dài thời gian lịch được xây dựng ở Task 2.11, không suy ra trực tiếp từ mạng lý tưởng.

### 3. Sơ đồ mạng hoạt động lý tưởng (Ideal Activity Network - AON)

#### Sơ đồ chia theo giai đoạn để dễ đọc

Thay vì thu nhỏ 30 hoạt động vào một hình duy nhất, mạng AON được **chia thành bốn sơ đồ** để đọc rõ trên GitHub hoặc VS Code. Các nút lặp lại giữa sơ đồ là **điểm nối cùng một activity** (ví dụ A13, A17, A23), không phải công việc mới. Cột `Predecessors` ở bảng Activity List là nguồn đầy đủ để kiểm tra quan hệ. Sơ đồ AON thể hiện phụ thuộc logic; lịch có xét nguồn lực là đầu ra Task 2.10–2.11.

##### A. Khởi tạo & Thiết kế

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontSize": "22px", "fontFamily": "Arial"}, "flowchart": {"nodeSpacing": 60, "rankSpacing": 80, "padding": 18}}}%%
flowchart TB
    A01["A01 · Record client<br/>interactions"]
    A02["A02 · Prepare initiation<br/>report"]
    A03["A03 · Establish project<br/>baseline"]
    A04["A04 · Update risk<br/>register"]
    A05["A05 · Establish weekly<br/>logs"]
    A06["A06 · Document system<br/>architecture"]
    A07["A07 · Design database<br/>schema"]
    A08["A08 · Specify REST<br/>API"]
    A09["A09 · Design user<br/>interfaces"]
    A01 --> A02
    A02 --> A03
    A03 --> A04
    A03 --> A05
    A03 --> A06
    A06 --> A07
    A06 --> A08
    A07 --> A08
    A06 --> A09
    A08 --> A09
    classDef management fill:#f1f5f9,stroke:#64748b,color:#0f172a,stroke-width:2px;
    classDef design fill:#dbeafe,stroke:#2563eb,color:#0f172a,stroke-width:2px;
    classDef file fill:#dcfce7,stroke:#16a34a,color:#0f172a,stroke-width:2px;
    classDef quiz fill:#fef3c7,stroke:#d97706,color:#0f172a,stroke-width:2px;
    classDef handover fill:#fce7f3,stroke:#db2777,color:#0f172a,stroke-width:2px;
    class A01,A02,A03,A04,A05 management;
    class A06,A07,A08,A09 design;
```

##### B. Nền tảng & Increment 1 - FILE

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontSize": "22px", "fontFamily": "Arial"}, "flowchart": {"nodeSpacing": 60, "rankSpacing": 80, "padding": 18}}}%%
flowchart TB
    A07["A07 · Design database<br/>schema"]
    A08["A08 · Specify REST<br/>API"]
    A09["A09 · Design user<br/>interfaces"]
    A10["A10 · Implement OTP<br/>authentication"]
    A11["A11 · Implement account<br/>management"]
    A12["A12 · Implement course<br/>management"]
    A13["A13 · Implement file<br/>assignments"]
    A14["A14 · Implement file<br/>submissions"]
    A15["A15 · Implement grading<br/>and feedback"]
    A16["A16 · Integrate MVP<br/>modules"]
    A17["A17 · Verify MVP<br/>integration"]
    A07 --> A10
    A08 --> A10
    A10 --> A11
    A10 --> A12
    A09 --> A12
    A12 --> A13
    A13 --> A14
    A14 --> A15
    A11 --> A16
    A15 --> A16
    A16 --> A17
    classDef management fill:#f1f5f9,stroke:#64748b,color:#0f172a,stroke-width:2px;
    classDef design fill:#dbeafe,stroke:#2563eb,color:#0f172a,stroke-width:2px;
    classDef file fill:#dcfce7,stroke:#16a34a,color:#0f172a,stroke-width:2px;
    classDef quiz fill:#fef3c7,stroke:#d97706,color:#0f172a,stroke-width:2px;
    classDef handover fill:#fce7f3,stroke:#db2777,color:#0f172a,stroke-width:2px;
    class A07,A08,A09 design;
    class A10,A11,A12,A13,A14,A15,A16,A17 file;
```

##### C. Increment 2 - QUIZ, Thông báo & Báo cáo

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontSize": "22px", "fontFamily": "Arial"}, "flowchart": {"nodeSpacing": 60, "rankSpacing": 80, "padding": 18}}}%%
flowchart TB
    A13["A13 · Implement file<br/>assignments"]
    A14["A14 · Implement file<br/>submissions"]
    A15["A15 · Implement grading<br/>and feedback"]
    A17["A17 · Verify MVP<br/>integration"]
    A18["A18 · Implement quiz<br/>engine"]
    A19["A19 · Implement quiz<br/>submissions"]
    A20["A20 · Implement in-app<br/>notifications"]
    A21["A21 · Implement progress<br/>reports"]
    A22["A22 · Integrate full<br/>system"]
    A23["A23 · Verify full<br/>integration"]
    A13 --> A18
    A18 --> A19
    A13 --> A20
    A15 --> A20
    A14 --> A21
    A15 --> A21
    A19 --> A21
    A17 --> A22
    A19 --> A22
    A20 --> A22
    A21 --> A22
    A22 --> A23
    classDef management fill:#f1f5f9,stroke:#64748b,color:#0f172a,stroke-width:2px;
    classDef design fill:#dbeafe,stroke:#2563eb,color:#0f172a,stroke-width:2px;
    classDef file fill:#dcfce7,stroke:#16a34a,color:#0f172a,stroke-width:2px;
    classDef quiz fill:#fef3c7,stroke:#d97706,color:#0f172a,stroke-width:2px;
    classDef handover fill:#fce7f3,stroke:#db2777,color:#0f172a,stroke-width:2px;
    class A13,A14,A15,A17 file;
    class A18,A19,A20,A21,A22,A23 quiz;
```

##### D. Nghiệm thu, Bàn giao & Đóng dự án

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontSize": "22px", "fontFamily": "Arial"}, "flowchart": {"nodeSpacing": 60, "rankSpacing": 80, "padding": 18}}}%%
flowchart TB
    A04["A04 · Update risk<br/>register"]
    A05["A05 · Establish weekly<br/>logs"]
    A08["A08 · Specify REST<br/>API"]
    A23["A23 · Verify full<br/>integration"]
    A24["A24 · Prepare UAT<br/>scenarios"]
    A25["A25 · Execute user<br/>acceptance tests"]
    A26["A26 · Approve UAT<br/>results"]
    A27["A27 · Package release<br/>deliverables"]
    A28["A28 · Demonstrate released<br/>system"]
    A29["A29 · Consolidate weekly<br/>logs"]
    A30["A30 · Prepare closure<br/>report"]
    A08 --> A24
    A23 --> A25
    A24 --> A25
    A25 --> A26
    A26 --> A27
    A27 --> A28
    A05 --> A29
    A28 --> A29
    A28 --> A30
    A29 --> A30
    A04 -. "Tham chiếu rủi ro" .-> A29
    A04 -. "Tham chiếu rủi ro" .-> A30
    classDef management fill:#f1f5f9,stroke:#64748b,color:#0f172a,stroke-width:2px;
    classDef design fill:#dbeafe,stroke:#2563eb,color:#0f172a,stroke-width:2px;
    classDef file fill:#dcfce7,stroke:#16a34a,color:#0f172a,stroke-width:2px;
    classDef quiz fill:#fef3c7,stroke:#d97706,color:#0f172a,stroke-width:2px;
    classDef handover fill:#fce7f3,stroke:#db2777,color:#0f172a,stroke-width:2px;
    class A04,A05,A29,A30 management;
    class A08 design;
    class A23 quiz;
    class A24,A25,A26,A27,A28 handover;
```

> **Quy ước:** Nút là activity; mũi tên liền là predecessor bắt buộc, mũi tên đứt là tham chiếu. Các màu phân nhóm hoạt động, không thể hiện tiến độ. Các nút cầu nối lặp lại có cùng ID trong bảng và không tính hai lần.



### 4. Đối chiếu Activity Network với PFD (kiểm tra truy vết)

| Luồng sản phẩm trong PFD 2.3 | Hoạt động đối ứng trong Task 2.4 | Kiểm tra |
|---|---|---|
| P1.1 → P1.2 → P1.3 | A01 → A02 → A03 | Giữ nguyên |
| P1.3 → P2.1 → P2.2 → P2.3 | A03 → A06 → A07 → A08 | Giữ nguyên; A06 → A08 là đầu vào bổ sung trực tiếp của PFD |
| P2.1, P2.3 → P2.4 | A06, A08 → A09 | Giữ nguyên |
| P2.2, P2.3 → P3.1 | A07, A08 → A10 | Giữ nguyên |
| P3.1 → P3.2 và P3.1, P2.4 → P3.3 | A10 → A11; A10, A09 → A12 | Giữ hai nhánh phát triển song song |
| P3.3 → P3.4 → P3.5.1 → P3.6 | A12 → A13 → A14 → A15 | Nhánh FILE của I1 |
| P3.2, P3.6 → P4.1.1 | A11, A15 → A16 → A17 | Tích hợp + kiểm thử MVP |
| P3.4 → P3.7 → P3.5.2 | A13 → A18 → A19 | Nhánh QUIZ của I2 |
| P3.4, P3.6 → P3.8 | A13, A15 → A20 | Thông báo |
| P3.5.1, P3.5.2, P3.6 → P3.9 | A14, A19, A15 → A21 | Thống kê/bảng điểm |
| P4.1.1, P3.5.2, P3.8, P3.9 → P4.1.2 | A17, A19, A20, A21 → A22 → A23 | Tích hợp + kiểm thử I2 |
| P4.1.2 → P4.2 → P4.3 → P1.6 | A23 → A25 → A26 → A27 → A28 → A30 | Các bước UAT, phát hành, demo, đóng dự án |
| P1.3 → P1.5 → P1.6 | A03 → A05 → A29 → A30 | Lập và tổng hợp nhật ký theo tiến độ |

### 5. Quy ước sử dụng mạng hoạt động trong kế hoạch chung

1. **Thứ tự sản phẩm:** giữ quan hệ `P1.3 → P2.1` như PFD của Task 2.3. `A03` xây dựng **hồ sơ cơ sở kế hoạch** để triển khai các nhóm sản phẩm; việc rà soát chất lượng, cập nhật số liệu và ký duyệt Project Baseline V1.0 được thể hiện trong quy trình kiểm soát và Task 2.12. Đây là phân biệt giữa **phụ thuộc logic** và **thời điểm phê duyệt bản kế hoạch**.
2. **Phân rã có kiểm soát:** A01–A30 là mã cấp hoạt động cha. Task 2.7 dùng bảng B/T/V ở Task 2.6 để tách gói công việc lớn; mọi hoạt động con phải kế thừa mã cha và sản phẩm PBS tương ứng.
3. **Chuẩn bị UAT theo pha:** `A24` soạn kịch bản từ `A08` để tận dụng hợp đồng API; `A25` chỉ được bắt đầu khi hoàn tất `A23` và `A24`. Cách tách này giữ đúng điều kiện nghiệm thu `P4.1.2 → P4.2`.
4. **Tách nỗ lực và lịch:** mạng AON không sử dụng số người hoặc lịch rảnh làm predecessor. Bảng điểm công sức của 2.6 phục vụ đánh giá khối lượng, còn resource-constrained schedule được xây dựng ở Task 2.10–2.11.

### 6. Liên kết với Task 2.5 và 2.6

- **Checkpoint:** gắn CP-01–CP-12 vào ranh giới sản phẩm/hoạt động tương ứng; kiểm tra nội dung, bằng chứng, vai trò reviewer/approver và cơ chế FAIL → sửa → kiểm tra lại.
- **Effort:** sử dụng cùng mã `A01–A30`, tách mỗi hoạt động thành B (phân tích), T (thực hiện), V (kiểm chứng), sau đó đánh giá mức công sức tương đối theo thang quy ước ở mục 2.6.

---

## TASK 2.5 - CHECKPOINTS & REVIEW/APPROVAL PLAN

### 1. Mục tiêu, nguyên tắc và quy ước

**Mục tiêu:** Thêm các *checkpoint* (điểm kiểm soát/chấp thuận chất lượng) ở những điểm kết thúc sản phẩm hoặc chuyển giai đoạn trong mạng hoạt động lý tưởng. Mỗi checkpoint trả lời bốn câu: **kiểm tra gì, dựa trên bằng chứng nào, ai review/approve, nếu không đạt phải làm gì**.

- Checkpoint **không phải hoạt động phát triển mới** và **không thay thế** các predecessor của `A01`–`A30` trong Task 2.4. Mã `CP-xx` chỉ là mốc review/decision đặt tại ranh giới của hoạt động/sản phẩm.
- `PASS`: đủ tiêu chí, có bằng chứng và xác nhận của người duyệt tương ứng; giai đoạn/sản phẩm có thể được tiếp nhận. `FAIL`: chưa đủ tiêu chí hoặc còn lỗi chặn nghiệm thu; ghi issue/defect, trả lại hoạt động liên quan để sửa rồi kiểm tra lại. `CONDITIONAL`: chỉ dùng với điều kiện còn mở **không chặn** phần việc tiếp theo, được PM ghi rõ hạn, người xử lý và mốc tái kiểm tra; **không dùng** thay thế PASS cho UAT hay phát hành chính thức.
- **Reviewer** là vai trò thực hiện kiểm tra nội dung; **Approver** là vai trò quyết định chấp nhận. Trong tài liệu nguồn, PM là **Bùi Tuấn Cường**, Sponsor/giảng viên là **Thầy Nguyễn Minh Tâm**. **QA** là chức năng kiểm thử/đảm bảo chất lượng; **technical reviewer** là thành viên có chuyên môn liên quan, thực hiện review chéo (không tự duyệt phần mình làm). PM điều phối và chấp thuận nội bộ; Sponsor xác nhận tại các cổng nghiệm thu với khách hàng. Bảng bên dưới ghi **vai trò** để người nhận việc ở Task 2.10 gắn vào các trách nhiệm này.
- Phương pháp kiểm tra: đọc chéo tài liệu, rà soát traceability, chạy test có bằng chứng, kiểm tra Git commit/build/defect log; **không tuyên bố PASS khi chưa có bằng chứng thực tế**.
- **Mốc kế hoạch từ nguồn:** Progress Check Increment 1 **09/11/2026**, Final Demo Increment 2 **07/12/2026** theo Milestone 1, xem lịch V3.0 cho đợt cuối. Đây là mục tiêu lịch trình, không phải trạng thái hoàn thành hoặc ngày duyệt của checkpoint.

### 2. Bảng checkpoint tổng hợp - liên kết Activity Network

| Checkpoint | Đặt sau activity | Sản phẩm PBS được kiểm soát | Trọng tâm kiểm tra | Reviewer (vai trò) | Approver (vai trò) |
|:--:|:--:|:--:|---|---|---|
| **CP-01** | A02 | P1.1, **P1.2** | Phạm vi, mục tiêu, yêu cầu khách hàng, hồ sơ M1 | PM + người phụ trách yêu cầu | Sponsor/giảng viên |
| **CP-02** | A03 | **P1.3** | Tính đầy đủ của *bản kế hoạch nền ban đầu*, giả định và phụ thuộc | Nhóm lập kế hoạch + PM | PM (rà soát hồ sơ kế hoạch nền) |
| **CP-03** | A06–A09 | **P2.1–P2.4** | ADR, schema/seed, API contract, UI flows và nhất quán kỹ thuật | Technical/DB/API/UI reviewers | PM (sau review kỹ thuật) |
| **CP-04** | A10 | **P3.1** | Bảo mật OTP, phân quyền phiên đăng nhập, test xác thực | Backend reviewer + QA | PM (sau review kỹ thuật) |
| **CP-05** | A11–A15 | **P3.2–P3.6** (luồng FILE) | Tài khoản, môn học, tạo bài, nộp file, chấm/nhận xét | Backend + Frontend reviewers + QA | PM (sau review kỹ thuật) |
| **CP-06** | A17 | **P4.1.1** | MVP tích hợp, báo cáo test Increment 1 | QA + nhóm tích hợp | PM (cổng MVP); Sponsor đánh giá Progress Check |
| **CP-07** | A18–A21 | **P3.7, P3.5.2, P3.8, P3.9** | QUIZ, lịch sử quiz, thông báo, báo cáo/bảng điểm | Owners module + reviewer độc lập + QA | PM (sau review kỹ thuật) |
| **CP-08** | A23 | **P4.1.2** | Full integration, hồi quy MVP, các lỗi chặn UAT | QA + nhóm tích hợp | PM (sau review kỹ thuật) |
| **CP-09** | A23 & A24, trước A25 | **P4.2** (kế hoạch/kịch bản UAT) | Bộ ca UAT, dữ liệu, cách đo, người tham gia | QA + PM | PM và Sponsor thống nhất kế hoạch UAT |
| **CP-10** | A26 | **P4.2** (kết quả UAT) | PASS/FAIL, Defect Log, đo OBJ, xác nhận nghiệm thu | QA + PM | Sponsor/đại diện khách hàng |
| **CP-11** | A27–A28 | **P4.3** | Gói release, tài liệu chạy/demo, bàn giao thực tế | Nhóm tích hợp + QA + PM | PM (phát hành nội bộ); Sponsor (bàn giao) |
| **CP-12** | A29–A30 | **P1.5, P1.6** | Nhật ký KH/TT, rủi ro, bài học, báo cáo kết thúc | PM + thành viên nhóm | Sponsor/giảng viên nghiệm thu báo cáo cuối |

> **Căn cứ CP-05 kiểm tra cả A11–A15?** `A16 (Integrate MVP modules)` có predecessor `A11` và `A15`. Do đó cổng trước MVP cần kiểm tra cả tài khoản và luồng FILE, không được chỉ kiểm tra mỗi nộp FILE.

> **Căn cứ CP-09 ở trước A25 nhưng không đợi đến A26?** `A24 (Prepare UAT scenarios)` có thể thực hiện sớm từ `A08`, nhưng `A25 (Execute UAT)` chỉ được bắt đầu khi đủ cả `A23` và `A24`. CP-09 kiểm tra điều kiện sẵn sàng, còn CP-10 mới phê duyệt kết quả UAT sau khi chạy.

### 3. Nội dung chi tiết từng checkpoint

#### CP-01 - Phê duyệt hồ sơ khởi tạo (sau A02)

- **Kiểm tra:** `P1.2` phản ánh thông tin `P1.1 (CIL)`; có mục tiêu `OBJ-01..03`, phạm vi `SCOPE-01..15`, ràng buộc `CON-01..05`, cơ sở chia Increment và cơ chế ghi nhận thay đổi yêu cầu trong CIL.
- **Bằng chứng:** `docs/LMS_Milestone1_v5.docx`, CIL, danh mục phạm vi, biên bản nhận xét/đồng thuận.
- **Reviewer / Approver:** PM/người quản lý yêu cầu rà soát; Sponsor/giảng viên xác nhận hồ sơ khởi tạo.
- **Nếu FAIL:** Sửa yêu cầu/đối chiếu CIL, chốt điểm chưa rõ với giảng viên, cập nhật Milestone 1 rồi trình kiểm tra lại; không sử dụng phiên bản chưa thống nhất làm đầu vào chính thức.

#### CP-02 - Xác nhận kế hoạch nền ban đầu (sau A03)

- **Kiểm tra:** `P1.3` có cấu trúc phạm vi, sản phẩm, network, các thành phần phạm vi, PBS/PFD, activity network, tài nguyên, lịch biểu, chi phí và chất lượng; phương pháp ước lượng và giả định được mô tả nhất quán.
- **Bằng chứng:** Hồ sơ cơ sở kế hoạch P1.3, PBS/PFD, danh mục giả định và kết quả review CP-02.
- **Reviewer / Approver:** Nhóm lập kế hoạch + PM review; PM cho phép dùng làm đầu vào thiết kế. Thủ tục nghiệm thu **Project Baseline V1.0** cuối cùng được đặt tại Task 2.12.
- **Nếu FAIL:** Bổ sung tài liệu thiếu, rà soát sự liên kết giữa PBS/PFD và activity network, sửa giả định/ước lượng rồi review lại.
- **Ranh giới kiểm soát:** CP-02 kiểm tra hồ sơ kế hoạch ở mức đầu vào để triển khai thiết kế theo PFD; CP-03 kiểm tra bằng chứng thiết kế và ma trận truy vết. Quyết định phê duyệt Project Baseline V1.0 của Milestone 2 sử dụng các kết quả đó tại Task 2.12. Vì vậy không thay đổi cạnh `P1.3 → P2.1` trong AON.

#### CP-03 - Rà soát thiết kế kỹ thuật (sau A06–A09)

- **Kiểm tra `P2.1`:** Có các quyết định ADR-01..06; yêu cầu/rủi ro `CON-01..05`, `R-01..05` có giải pháp hoặc kế hoạch xử lý; ranh giới module và quy trình request rõ ràng (theo PD-01).
- **Kiểm tra `P2.2`:** Schema PostgreSQL 16 phản ánh **13 bảng lõi và 2 bảng lớp bổ sung (15 bảng SQL hiện hành), 2 views** theo PD-02; DDL/seed/migration chạy kiểm tra; các FK/CHECK/UNIQUE quan trọng hoạt động; có giải thích/ma trận truy vết thiết kế.
- **Kiểm tra `P2.3`:** Đặc tả `docs/openapi.yaml` tuân OAS 3.0.3, **46 HTTP operations** tại phiên bản đối chiếu 09/11/2026; `operationId` không trùng; `x-activity`, `x-roles` và schema lỗi đúng; ma trận truy vết `SCOPE-01..15` được hoàn thiện và review trước khi phê duyệt baseline chính thức. Không tự coi `x-scope-id` đã tồn tại vì tài liệu nguồn nói hiện chưa có.
- **Kiểm tra `P2.4`:** UI/UX thể hiện luồng Admin/Lecturer/Student và khớp API/phạm vi. Tiêu chí kiểm tra này được suy ra từ định nghĩa `P2.4` trong PBS và nhánh `P2.3 → P2.4` của PFD.
- **Bằng chứng:** `docs/architecture.md`, `database/schema.sql`, `database/seed.sql`, `docs/openapi.yaml`, thiết kế UI/UX, kết quả schema tests/API validation, `docs/traceability-matrix.md` (sản phẩm kiểm chứng truy vết thuộc hoạt động A08/CP-03).
- **Reviewer / Approver:** Reviewer chuyên môn kiến trúc, DB, API và UI; PM chấp nhận kết quả review.
- **Nếu FAIL:** Sửa phần thiết kế chưa đạt; ghi rõ thay đổi lan sang schema/API/UI, cập nhật hợp đồng liên quan, kiểm tra lại rồi mới dùng phiên bản đó làm mốc nghiệm thu kỹ thuật.

#### CP-04 - Rà soát xác thực và bảo mật (sau A10)

- **Kiểm tra:** `P3.1` đủ luồng yêu cầu/kiểm tra OTP và xác thực phiên; OTP 6 chữ số, dùng một lần, TTL 5 phút, giới hạn 5 lần sai, yêu cầu mã mới hủy mã cũ; bảo vệ tài khoản vô hiệu hóa và rate limit; cookie/JWT đúng cấu hình đã định. Test mô phỏng không được coi là bằng chứng gửi email thật qua SMTP/HTTP (theo PD-04).
- **Bằng chứng:** `backend/src/auth/`, `backend/src/auth.test.ts`, log test, kết quả kiểm tra cookie/login trên trình duyệt; kiểm thử dịch vụ mail thật khi kiểm tra kênh gửi email thực tế.
- **Reviewer / Approver:** Backend reviewer + QA; PM/technical approver.
- **Nếu FAIL:** Tạo defect bảo mật, sửa và chạy lại auth tests/kiểm tra vai trò; lỗi đăng nhập hoặc phân quyền trọng yếu phải khắc phục trước khi nghiệm thu module.

#### CP-05 - Kiểm tra các module chuẩn bị cho MVP (sau A11–A15, trước A16)

- **Kiểm tra:** Quản lý tài khoản và membership phù hợp `SCOPE-01..04`; giảng viên tạo/công bố bài FILE (`P3.4`); sinh viên nộp/nộp lại và xem lịch sử (`P3.5.1`); xử lý deadline/`allowLate` theo cấu hình; chấm điểm/nhận xét (`P3.6`) và kiểm tra phân quyền. Không yêu cầu nhánh QUIZ (`P3.7`, `P3.5.2`) hoàn tất để qua gate này.
- **Bằng chứng:** API smoke tests, màn hình ba vai trò, dữ liệu submission/attempt, log build/test, hồ sơ lỗi.
- **Reviewer / Approver:** Reviewer Backend/Frontend + QA; PM chấp thuận sau review kỹ thuật.
- **Nếu FAIL:** Giao lại cho owner module liên quan; kiểm tra sửa lỗi cùng các endpoint dùng chung, test lại luồng FILE trước khi nhận vào tích hợp `A16`.

#### CP-06 - Nghiệm thu kỹ thuật Increment 1 / MVP (sau A17)

- **Kiểm tra:** `P4.1.1` chạy được luồng OTP → môn học/tài liệu → tạo/công bố/nộp FILE → chấm/nhận xét; đã có báo cáo test Increment 1 và ghi nhận đầy đủ lỗi còn mở. Nhánh QUIZ không phải điều kiện bắt buộc của checkpoint này theo PFD.
- **Bằng chứng:** bản build, demo script MVP, log automated/integration tests, kết quả test thủ công và defect log.
- **Reviewer / Approver:** QA/nhóm tích hợp review; PM ra quyết định sẵn sàng MVP; Sponsor đánh giá theo mốc Progress Check.
- **Nếu FAIL:** Dừng chấp nhận MVP, phân loại lỗi, sửa thành phần gây lỗi, tích hợp/kiểm thử lại qua `A16–A17` rồi xin đánh giá lại. **Mốc 09/11/2026 là kế hoạch**, không đồng nghĩa kết quả đã PASS.

#### CP-07 - Kiểm tra các module Increment 2 (sau A18–A21, trước A22)

- **Kiểm tra:** `P3.7` soạn câu hỏi/chấm tự động; `P3.5.2` nộp QUIZ, lưu lịch sử, trả điểm; `P3.8` tạo/xem thông báo in-app; `P3.9` thống kê trạng thái nộp và bảng điểm. Quy tắc `deadline/allowLate` của QUIZ được thử ở phân hệ bài tập/nộp bài, không gán riêng cho quiz engine. Kiểm tra route nộp FILE và QUIZ dùng chung không xung đột.
- **Bằng chứng:** test/module demo, dữ liệu mẫu, kết quả đối chiếu điểm quiz, kết quả phân quyền, defect log.
- **Reviewer / Approver:** Người thực hiện module + reviewer chéo + QA; PM chấp thuận sau review kỹ thuật.
- **Nếu FAIL:** Chặn chấp nhận module chưa đạt; sửa, test lại cả luồng QUIZ và hồi quy FILE tại điểm chia sẻ API; chưa đưa phần chưa đạt vào bản tích hợp cuối `A22`.

#### CP-08 - Nghiệm thu kỹ thuật tích hợp đầy đủ (sau A23)

- **Kiểm tra:** `P4.1.2` kế thừa MVP, có nhánh QUIZ, nộp trễ, thông báo, bảng điểm; chạy kiểm thử tích hợp và hồi quy MVP. Theo điều kiện chuyển sang UAT trong PFD: **toàn bộ ca của bộ nghiệm thu kỹ thuật đã thống nhất phải PASS, không còn lỗi Critical/High**, ca skip/chưa thực hiện được phải ghi nhận và giải quyết trước UAT.
- **Bằng chứng:** version/commit build, báo cáo test Increment 2, regression results, defect list theo severity và quyết định chấp thuận kỹ thuật.
- **Reviewer / Approver:** QA + nhóm tích hợp; PM chấp thuận sau review kỹ thuật.
- **Nếu FAIL:** Không chuyển sang `A25 (Execute UAT)`; sửa, tích hợp lại `A22`, chạy lại `A23` và hồi quy các chức năng liên quan.

#### CP-09 - Xác nhận sẵn sàng thực hiện UAT (sau A23 & A24, trước A25)

- **Kiểm tra:** Bộ ca UAT truy vết `SCOPE-01..15`, đủ luồng Admin/Giảng viên/Sinh viên và tình huống lỗi/biên. Bộ dữ liệu, người tham gia, số lần đo, cách đo `OBJ-01..03`, môi trường/version và mẫu lưu bằng chứng được PM/Sponsor thống nhất. Đã PASS CP-08.
- **Bằng chứng:** test plan & test cases, traceability matrix, UAT environment checklist, phương án thu thập số đo được duyệt.
- **Reviewer / Approver:** QA chuẩn bị, PM review; Sponsor/đại diện khách hàng thống nhất kế hoạch UAT.
- **Nếu FAIL:** Chỉnh kịch bản/dữ liệu/cỡ mẫu hoặc môi trường, review lại; không bắt đầu chạy UAT trên kế hoạch thiếu căn cứ.

#### CP-10 - Chấp thuận kết quả UAT (sau A26)

- **Kiểm tra:** Theo PD-05: **100% ca UAT đã thống nhất PASS**, không còn lỗi Critical/High; các phép đo có dữ liệu thật và đạt cam kết: ≥90% sinh viên UAT tìm/tải tài liệu trong <60 giây; 100% tài liệu test đúng quyền; giảm ≥50% thời gian tổng hợp nộp bài so với thủ công; 100% quiz trong bộ UAT chấm đúng/trả điểm sau nộp; 100% bài nộp UAT đúng timestamp/lịch sử/nhãn hạn; 100% bài được chấm trong bộ UAT có điểm/phản hồi/thông báo như dự kiến.
- **Bằng chứng:** báo cáo UAT `P4.2`, danh sách participants/data samples, từng kết quả PASS/FAIL, thời gian đo, đối chiếu tính điểm, Defect Log, chữ ký/xác nhận khách hàng.
- **Reviewer / Approver:** QA + PM kiểm tra; Sponsor/đại diện khách hàng phê duyệt.
- **Nếu FAIL:** Ghi defect, xác định phạm vi phải sửa, sửa phần mềm, kiểm thử hồi quy, tổ chức UAT lại đối với các ca chịu ảnh hưởng; không chuyển sang chấp nhận bản phát hành chính thức.

#### CP-11 - Kiểm tra gói phát hành và demo (sau A27–A28)

- **Kiểm tra:** `P4.3` có source/build chạy được, hướng dẫn thiết lập/dữ liệu demo, danh mục cấu hình và bằng chứng kiểm thử đi kèm; thực hiện demo theo luồng đã thống nhất, ghi nhận vấn đề/bàn giao. Tiêu chí kiểm tra cấu hình không tiết lộ bí mật và khả năng triển khai lại là cách kiểm chứng tính sử dụng được của gói phát hành P4.3.
- **Bằng chứng:** Git release/tag hoặc commit được bàn giao, README, deployment guide, demo record, danh mục artefact.
- **Reviewer / Approver:** Nhóm tích hợp + QA + PM; Sponsor/giảng viên xác nhận tại cổng bàn giao.
- **Nếu FAIL:** Sửa tài liệu/gói phát hành/môi trường, chạy thử lại, tái demo khi cần; không đánh dấu bàn giao hoàn tất khi bản giao không sử dụng được.

#### CP-12 - Phê duyệt đóng dự án (sau A29–A30)

- **Kiểm tra:** `P1.5` phản ánh nhật ký tuần và so sánh kế hoạch/thực tế; `P1.6` tổng hợp kết quả bàn giao, biến động, rủi ro và bài học kinh nghiệm; kết luận phù hợp bằng chứng từ `P4.3` và hồ sơ kiểm tra trước đó.
- **Bằng chứng:** weekly logs, bản tổng hợp KH/TT, risk register, biên bản bàn giao, closure report.
- **Reviewer / Approver:** PM + thành viên nhóm rà soát; Sponsor/giảng viên nghiệm thu báo cáo cuối.
- **Nếu FAIL:** Bổ sung bằng chứng còn thiếu, đối chiếu số liệu KH/TT, hoàn thiện kết luận và trình lại trước khi đóng dự án.

### 4. Minh họa vị trí checkpoint (không thay thế mạng AON của Task 2.4)

Để tránh sơ đồ bị thu nhỏ, các checkpoint được chia thành **ba sơ đồ nhỏ**. Mỗi mũi tên trong phần này chỉ có nghĩa *“hoạt động/sản phẩm được kiểm tra tại checkpoint”*; **không phải mũi tên predecessor** giữa các hoạt động. Quan hệ phụ thuộc bắt buộc vẫn lấy từ bảng `Predecessors` của Task 2.4.

#### 4.1. Khởi tạo và thiết kế

```mermaid
flowchart LR
    A02["A02 · Initiation report"] --> C01{{"CP-01 · M1 review"}}
    A03["A03 · Project baseline"] --> C02{{"CP-02 · Baseline review"}}
    DES["A06–A09 · Design outputs"] --> C03{{"CP-03 · Design review"}}
    A10["A10 · OTP authentication"] --> C04{{"CP-04 · Auth review"}}
    classDef gate fill:#fef3c7,stroke:#b45309,color:#111827,stroke-width:2px;
    class C01,C02,C03,C04 gate;
```

#### 4.2. Hai Increment

```mermaid
flowchart LR
    FILE["A11–A15 · MVP modules"] --> C05{{"CP-05 · FILE/module review"}}
    MVP["A17 · MVP verification"] --> C06{{"CP-06 · MVP gate"}}
    QUIZ["A18–A21 · Increment 2 modules"] --> C07{{"CP-07 · I2 module review"}}
    FULL["A23 · Full verification"] --> C08{{"CP-08 · Full system gate"}}
    classDef gate fill:#fef3c7,stroke:#b45309,color:#111827,stroke-width:2px;
    class C05,C06,C07,C08 gate;
```

#### 4.3. UAT, bàn giao và tổng kết

```mermaid
flowchart LR
    READY["A23 + A24 · Tested system + UAT plan"] --> C09{{"CP-09 · UAT readiness"}}
    UAT["A26 · UAT result approval"] --> C10{{"CP-10 · UAT acceptance"}}
    REL["A27–A28 · Release + demo"] --> C11{{"CP-11 · Release review"}}
    CLOSE["A29–A30 · Logs + closure"] --> C12{{"CP-12 · Closure review"}}
    classDef gate fill:#fef3c7,stroke:#b45309,color:#111827,stroke-width:2px;
    class C09,C10,C11,C12 gate;
```

**Quy tắc áp dụng:** CP-06 không tạo predecessor mới cho A18–A21; nhánh QUIZ có thể triển khai song song với Increment 1 khi các tiền đề của nó đã sẵn sàng. A24 cũng có thể chuẩn bị trước A23. Checkpoint chỉ quyết định việc **chấp nhận chất lượng sản phẩm**, không viết lại thứ tự phát triển trong PFD.

### 5. Quy trình xử lý FAIL và ghi nhận phê duyệt

```mermaid
flowchart LR
    C["Tới checkpoint"] --> E["Review bằng chứng + tiêu chí"]
    E --> D{"Đạt?"}
    D -- PASS --> P["Ghi approver, phiên bản, ngày, bằng chứng"]
    P --> N["Chấp nhận sản phẩm / chuyển bước kế tiếp"]
    D -- FAIL --> F["Mở issue/defect, mức độ và người xử lý"]
    F --> R["Rework ở activity liên quan"]
    R --> T["Retest và cập nhật bằng chứng"]
    T --> E
    D -- CONDITIONAL --> L["Ghi điều kiện + hạn xử lý + tái kiểm tra"]
    L --> E
```

**Cấu trúc biên bản checkpoint** (áp dụng thống nhất cho 12 cổng kiểm soát):

| Trường | Nội dung cần ghi |
|---|---|
| Checkpoint ID | CP-xx |
| Activity/Product | `Axx` / `P...` |
| Version / Commit / Ngày kiểm tra | Định danh chính xác phiên bản và thời điểm reviewer kiểm tra |
| Reviewer(s) | Họ tên, vai trò chức năng và kết luận kiểm tra |
| Approver | Họ tên, vai trò và quyết định chấp thuận |
| Criteria & Evidence links | Tiêu chí của CP tương ứng và đường dẫn biên bản/test report/defect |
| Decision | PASS / FAIL / CONDITIONAL |
| Open issues / Severity | Mã lỗi, mức độ ảnh hưởng và phạm vi xử lý |
| Owner & Due date for rework | Người xử lý và hạn xử lý khi quyết định FAIL hoặc CONDITIONAL |
| Date of recheck / Sign-off | Thời điểm kiểm tra lại và quyết định ký xác nhận |

### 6. Đối chiếu PBS/PFD và quy tắc chuyển giao

| Nguồn PBS/PFD | Checkpoint đối ứng | Ghi chú |
|---|---|---|
| `P1.1 → P1.2 → P1.3` | CP-01, CP-02 | CP-02 duyệt hồ sơ kế hoạch nền; Task 2.12 kiểm soát phê duyệt Baseline V1.0 |
| `P2.1 → P2.2 → P2.3 → P2.4` | CP-03 | Đối chiếu thiết kế và ma trận truy vết |
| `P2.2/P2.3 → P3.1` | CP-04 | Kiểm tra xác thực theo PD-04 |
| `P3.3 → P3.4 → P3.5.1 → P3.6` | CP-05 | Đảm bảo FILE cốt lõi không bị lệ thuộc QUIZ |
| `P3.2/P3.6 → P4.1.1` | CP-06 | Increment 1 / MVP |
| `P3.4 → P3.7 → P3.5.2`, thêm P3.8 và P3.9 | CP-07 | Increment 2 |
| `P4.1.1 + P3.5.2 + P3.8 + P3.9 → P4.1.2` | CP-08 | Test đầy đủ và hồi quy |
| `P4.1.2 → P4.2` | CP-09, CP-10 | Chuẩn bị, thực thi, nghiệm thu UAT |
| `P4.2 → P4.3 → P1.6` | CP-11, CP-12 | Bàn giao và tổng kết |

**Quy tắc chuyển giao cho các Task kế tiếp:**

1. **Phân nhiệm theo vai trò:** Reviewer/approver trong bảng là **trách nhiệm chức năng**. Task 2.10 gắn thành viên thực tế vào từng vai trò dựa trên kỹ năng và nguồn lực; không đổi mã CP khi gán người.
2. **Phê duyệt Baseline:** CP-02 là cổng review nội bộ đối với hồ sơ kế hoạch làm đầu vào. CP-03 kiểm tra thiết kế/traceability; Task 2.12 tổ chức phê duyệt và quản lý phiên bản Baseline V1.0 dựa trên các sản phẩm đã kiểm tra.
3. **Ghi nhận bằng chứng:** Mỗi checkpoint có tiêu chí và loại bằng chứng xác định sẵn; quyết định PASS/FAIL chỉ được ghi trong biên bản khi checkpoint thực sự được thực hiện. Đây là **kế hoạch kiểm soát chất lượng**, không phải log kết quả kiểm thử.
4. **Giữ độc lập Increment:** CP-06 không bổ sung predecessor cho `A18–A21` (nhánh QUIZ). `A24` chuẩn bị trước bản tích hợp, còn CP-09/CP-10 kiểm soát việc bắt đầu và chấp thuận UAT.

**Đầu ra Task 2.5:** 12 checkpoint có vị trí, điều kiện, bằng chứng, tuyến reviewer/approver, quy trình FAIL → rework → retest → re-approve, và quy tắc gắn người/ghi kết quả khi triển khai thực tế.

---

## TASK 2.6 - BOTTOM-UP EFFORT ESTIMATION

### 1. Phạm vi và đơn vị ước lượng

**Mục đích:** lượng hóa tương đối công sức thực hiện của **30 hoạt động A01–A30** để so sánh quy mô, xác định hoạt động cần phân rã ở Task 2.7 và làm cơ sở ưu tiên phân bổ nguồn lực ở Task 2.10. Việc đánh giá căn cứ vào **khối lượng sản phẩm, số thành phần và độ rộng phạm vi kiểm chứng** trong PBS/PFD, không dựa trên giả định mỗi thành viên làm đủ 8 giờ/ngày.

**Đơn vị sử dụng:** **ĐCN - Điểm công sức quy ước** (*relative effort points*). Một ĐCN là đơn vị **so sánh khối lượng trong kế hoạch**, **không bằng một giờ-người, một ngày-người hoặc một ngày lịch**. Số liệu của Task 1 (10 ngày), Task 2 (2 ngày) là thời hạn thực hiện các bài tập môn học; chúng không dùng để quy đổi công sức của toàn bộ dự án LMS. Dự án có 5 thành viên; tổng điểm ĐCN không được chia cho 5 để suy ra thời lượng.

**Ba gói việc của mỗi hoạt động:**

- **B - Analyze/Specify:** phân tích, xác định yêu cầu, thiết kế hoặc chuẩn bị đầu vào.
- **T - Produce/Implement:** tạo tài liệu, mã nguồn, dữ liệu, cấu hình, tích hợp hoặc thực thi chính.
- **V - Verify/Review:** kiểm tra sản phẩm, review chéo và khắc phục lỗi nhỏ thuộc phạm vi gói việc.

### 2. Thang điểm và phương pháp bottom-up

Mỗi gói **B/T/V** được chấm từ **1 đến 3 ĐCN** theo phạm vi trong PBS/PFD:

| Điểm | Đặc trưng khối lượng | Dấu hiệu kiểm chứng |
|:--:|---|---|
| **1** | Một đầu ra đơn lẻ, phạm vi hẹp, một nguồn đầu vào chính | Một mẫu biểu, một bộ ghi nhận hoặc một lượt review nội dung |
| **2** | Nhiều thành phần hoặc cần đối chiếu giữa các đối tượng trong một luồng nghiệp vụ | Nhiều nguồn yêu cầu, các vai trò hoặc các bước kiểm tra chức năng |
| **3** | Công việc xuyên module, nhiều nhóm nghiệp vụ, nhiều hiện vật kỹ thuật hoặc kiểm chứng tích hợp/toàn hệ thống | API + FE/BE + DB, tích hợp, bảo mật, hồi quy hoặc UAT nhiều vai trò |

**Quy tắc tính:**

```text
ĐCN(Ai) = ĐCN(Bi) + ĐCN(Ti) + ĐCN(Vi)
ĐCN(tổng dự án) = Σ ĐCN(Ai), với i = 01..30
```

Quy trình bottom-up được thực hiện thống nhất theo **ba cấp**: (1) mô tả cụ thể gói B/T/V của mỗi activity theo PBS/PFD; (2) chấm điểm riêng từng gói dựa trên thang chuẩn; (3) cộng tổng gói thành hoạt động, cộng các hoạt động thành nhóm và toàn dự án. Đây là **baseline công sức tương đối phục vụ lập kế hoạch**; không gán trực tiếp chi phí hoặc ngày hoàn thành từ các điểm này.

### 3. Bảng phân rã và ước lượng theo từng hoạt động

| ID | PBS | B - Phân tích / Đặc tả | T - Thực hiện | V - Kiểm chứng / Review | B | T | V | Tổng ĐCN |
|:--:|:--:|---|---|---|--:|--:|--:|--:|
| **A01** | P1.1 | Đối chiếu nguồn yêu cầu | Ghi CIL | Rà soát độ đầy đủ | 1 | 1 | 1 | **3** |
| **A02** | P1.2 | Tổng hợp phạm vi & ràng buộc | Biên soạn Milestone 1 | Đọc chéo và đối chiếu CIL | 2 | 2 | 1 | **5** |
| **A03** | P1.3 | Phân rã sản phẩm & hoạt động | Soạn bộ kế hoạch baseline | Rà soát tính nhất quán liên phần | 3 | 3 | 3 | **9** |
| **A04** | P1.4 | Nhận diện rủi ro theo hoạt động | Lập risk register & ứng phó | Đọc chéo và rà soát traceability | 2 | 2 | 2 | **6** |
| **A05** | P1.5 | Xác lập chỉ số tiến độ | Thiết lập mẫu weekly logs | Kiểm tra mẫu & quy tắc nhập | 1 | 1 | 1 | **3** |
| **A06** | P2.1 | Phân tích ràng buộc & ADR | Soạn kiến trúc & sơ đồ | Review kỹ thuật liên module | 3 | 3 | 2 | **8** |
| **A07** | P2.2 | Phân tích thực thể & quan hệ | Xây DDL, seed, migration | Chạy schema test và kiểm tra toàn vẹn | 3 | 3 | 3 | **9** |
| **A08** | P2.3 | Phân tích hợp đồng API | Soạn/đối chiếu OpenAPI | Validate schema và ma trận phạm vi | 3 | 3 | 3 | **9** |
| **A09** | P2.4 | Thiết kế luồng ba vai trò | Xây UI/UX & nguyên mẫu | Rà soát luồng với hợp đồng API | 2 | 3 | 2 | **7** |
| **A10** | P3.1 | Phân tích OTP, phiên, bảo mật | Triển khai auth FE/BE | Kiểm tra mã, phiên, quyền, rate-limit | 3 | 3 | 3 | **9** |
| **A11** | P3.2 | Phân tích user roles & import | Triển khai APIs và giao diện users | Kiểm tra import và phân quyền | 2 | 3 | 2 | **7** |
| **A12** | P3.3 | Phân tích course/member/material | Triển khai FE/BE liên quan | Kiểm tra quyền tải và membership | 3 | 3 | 3 | **9** |
| **A13** | P3.4 | Đặc tả đề bài, deadline, allowLate | Triển khai assignment và attachment | Kiểm tra quyền, định dạng, hạn | 2 | 3 | 3 | **8** |
| **A14** | P3.5.1 | Phân tích lần nộp và deadline | Triển khai upload & submission history | Kiểm tra retry, lịch sử và late | 2 | 3 | 3 | **8** |
| **A15** | P3.6 | Phân tích quy tắc chấm & phản hồi | Triển khai grading/feedback | Kiểm tra điểm, lưu và quyền | 2 | 3 | 2 | **7** |
| **A16** | P4.1.1 | Xác định điểm nối MVP | Tích hợp các module MVP | Smoke test nối luồng FILE | 2 | 3 | 2 | **7** |
| **A17** | P4.1.1 | Soạn bộ kiểm thử MVP | Thực thi tích hợp và regression I1 | Tổng hợp kết quả/defect log | 2 | 2 | 3 | **7** |
| **A18** | P3.7 | Phân tích cấu trúc quiz và quy tắc điểm | Triển khai câu hỏi & chấm tự động | Kiểm tra tính điểm, bảo mật đáp án | 3 | 3 | 3 | **9** |
| **A19** | P3.5.2 | Phân tích câu trả lời & attempt | Triển khai quiz submissions | Kiểm tra submit/history/late | 2 | 3 | 3 | **8** |
| **A20** | P3.8 | Phân tích sự kiện thông báo | Triển khai notification | Kiểm tra giao diện và quyền nhận | 2 | 2 | 2 | **6** |
| **A21** | P3.9 | Phân tích thống kê & điểm | Triển khai reports/gradebook | Đối chiếu tính đúng dữ liệu tổng hợp | 2 | 3 | 3 | **8** |
| **A22** | P4.1.2 | Rà soát phụ thuộc I2 | Tích hợp toàn hệ thống | Smoke test và xử lý route chung | 3 | 3 | 3 | **9** |
| **A23** | P4.1.2 | Lập bộ regression I2 | Thực thi test toàn hệ thống | Tổng hợp bằng chứng và severity | 3 | 3 | 3 | **9** |
| **A24** | P4.2 | Ánh xạ SCOPE/OBJ tới UAT | Soạn test cases và dữ liệu UAT | Review traceability và cách đo | 3 | 2 | 2 | **7** |
| **A25** | P4.2 | Chuẩn bị người dùng, kịch bản và môi trường | Thực thi UAT và thu số đo | Đối chiếu defect và kết quả | 3 | 3 | 3 | **9** |
| **A26** | P4.2 | Tổng hợp hồ sơ kết quả UAT | Biên soạn báo cáo nghiệm thu | Kiểm tra chữ ký/quyết định | 2 | 2 | 2 | **6** |
| **A27** | P4.3 | Lập danh mục bàn giao | Đóng gói source/build/docs | Kiểm tra chạy lại và dữ liệu demo | 2 | 2 | 2 | **6** |
| **A28** | P4.3 | Soạn kịch bản demo | Thực hiện trình diễn | Ghi nhận phản hồi/bàn giao | 2 | 2 | 2 | **6** |
| **A29** | P1.5 | Tập hợp nhật ký tuần | Tổng hợp KH/TT và biến động | Đối chiếu đầy đủ dữ liệu | 1 | 2 | 1 | **4** |
| **A30** | P1.6 | Phân tích kết quả và rủi ro | Soạn báo cáo tổng kết | Review lessons learned và đầu ra | 2 | 2 | 2 | **6** |

**Kiểm tra phép cộng:** B = **68 ĐCN**; T = **76 ĐCN**; V = **70 ĐCN**; tổng = **214 ĐCN**. Mỗi activity có đúng ba gói việc, tương ứng tổng điểm trong khoảng 3–9 ĐCN.

### 4. Tổng hợp công sức và chỉ dẫn ưu tiên

| Nhóm sản phẩm PBS | Số hoạt động | Tổng ĐCN | Chức năng trong kế hoạch |
|---|--:|--:|---|
| Quản lý dự án | 7 | **36** | Tài liệu quản trị, risk, baseline, closure |
| Thiết kế kỹ thuật | 4 | **33** | Kiến trúc, CSDL, API, UI/UX |
| Phần mềm chức năng | 10 | **79** | Auth, courses, assignments, submissions, quiz, grading, notifications, reporting |
| Tích hợp, kiểm thử & bàn giao | 9 | **66** | Increment 1/2, kiểm thử, UAT, release/demo |
| **Tổng** | **30** | **214** | Đối chiếu bằng tổng B + T + V |

**Quy tắc vận dụng cho Task 2.7:** mọi hoạt động có **từ 8 ĐCN trở lên** được đưa vào danh sách ưu tiên phân rã để điều khiển tiến độ, gồm: `A03, A06, A07, A08, A10, A12, A13, A14, A18, A19, A21, A22, A23, A25`. Khi tách, dùng mã con dạng `A03.1`, `A03.2`… và bảo toàn tổng ĐCN của hoạt động cha; chỉ thay đổi điểm sau khi nội dung gói việc thực sự thay đổi. Hoạt động dưới 8 ĐCN vẫn tách nếu chứa rủi ro tích hợp hoặc đầu ra cần nghiệm thu độc lập.

### 5. Quy tắc chống đếm trùng

1. **Kiểm thử module và kiểm thử tích hợp:** `V` của `A10–A15` và `A18–A21` chỉ tính kiểm chứng cấp module. `A17` và `A23` tính tích hợp, hồi quy và chứng cứ kiểm thử toàn luồng.
2. **Tích hợp và xác minh:** `A16`/`A22` thực hiện ghép các module; `A17`/`A23` thực hiện kiểm chứng và báo cáo test. Không đưa cùng một gói công việc vào cả hai.
3. **Nghiệm thu:** `A24` soạn kịch bản UAT, `A25` tổ chức thực thi, `A26` tổng hợp hồ sơ phê duyệt. Phân ranh theo đầu ra nên không cộng lặp.
4. **Checkpoint:** `CP-01–CP-12` là các cổng quyết định chất lượng; effort review thông thường nằm ở gói V hoặc hoạt động nghiệp vụ tương ứng, không tự thêm 12 hoạt động mới.
5. **Nhật ký:** `A05` thiết lập cơ chế, `A29` tổng hợp cuối dự án; công việc cập nhật log định kỳ được mô tả trong Task 2.10–2.11 như công tác quản lý lặp lại khi lập lịch.
6. **Baseline và risk register:** `A03` xây cấu trúc hồ sơ kế hoạch; `A04` xây sổ rủi ro và biện pháp ứng phó. Số điểm của từng hoạt động gắn với phần việc riêng, không ghi cùng một kết quả ở cả hai.

### 6. Phân biệt effort và elapsed time; liên kết Task 2.7–2.12

| Khái niệm | Định nghĩa | Đầu ra ứng dụng |
|---|---|---|
| **Relative effort (ĐCN)** | Đo quy mô tương đối theo gói B/T/V; cộng được giữa các hoạt động theo cùng thang điểm | Phân rã công việc, so sánh khối lượng và ưu tiên phân bổ |
| **Effort theo giờ-người** | Tổng giờ làm việc thực sự dự kiến của những người thực hiện | Cơ sở lập chi phí nhân công sau khi nhóm hiệu chuẩn ĐCN bằng dữ liệu làm việc hoặc ước lượng chuyên gia |
| **Elapsed time** | Khoảng thời gian thực tế từ lúc bắt đầu đến lúc kết thúc hoạt động, có xét thời gian chờ, lịch rảnh và phụ thuộc | Xây dựng schedule, Gantt và phân tích đường găng |

**Quy tắc hiệu chuẩn ở Task 2.10–2.11:** việc chuyển ĐCN thành giờ-người sử dụng **năng suất đã ghi nhận của nhóm** hoặc **ước lượng do người trực tiếp nhận việc cung cấp** cho từng gói. Không coi 1 ĐCN tương đương một số giờ cố định. Effort theo giờ-người, chi phí, ngày bắt đầu/kết thúc và critical path chỉ được suy ra sau khi có khả năng làm việc và lịch của người nhận nhiệm vụ. **Ngày Progress Check 09/11/2026 và Final Demo 07/12/2026 là mốc thời gian lịch sử theo PBS/PFD**, không phải kết quả chia tổng ĐCN cho 5 thành viên.

**Kế thừa sang các Task kế tiếp:**

- **Task 2.7:** ưu tiên tách các hoạt động có tổng ≥8 ĐCN và các hoạt động nhiều đầu ra; giữ mã cha, sản phẩm PBS và các predecessors.
- **Task 2.8–2.9:** liên kết rủi ro/risk response với `Axx` và `CP-xx`; công xử lý rủi ro là gói hoạt động có ranh giới riêng, tránh tính đúp trong các điểm V.
- **Task 2.10:** gán thành viên vào gói B/T/V, xét kỹ năng và lịch rảnh; dùng ĐCN để so sánh tải công việc trước khi quy đổi ra giờ-người.
- **Task 2.11:** tạo resource-constrained schedule từ predecessors, ước lượng giờ-người và công suất từng thành viên; phân tích đường găng và Gantt trên **thời lượng lịch**, không trên điểm ĐCN.
- **Task 2.12:** kiểm tra nhất quán `PBS/PFD → Axx → CP-xx → effort/schedule/cost/quality`, sau đó lưu Project Baseline V1.0 cùng quy trình thay đổi phiên bản.

**Kết luận Task 2.6:** 30 hoạt động đã được phân rã và ước lượng bằng một thang công sức tương đối thống nhất; tổng **214 ĐCN** là chỉ số **khối lượng kế hoạch**, không phải số giờ lao động. Điều này bảo đảm các phần sau có cơ sở định lượng tương đối để phân rã và phân bổ việc mà không phải sử dụng số giờ tự đặt.


## Bổ sung 09/11/2026 - Ước lượng giờ và phân công hiện hành

214 ĐCN trong tài liệu là quy mô tương đối. Để đáp ứng Task 2.6/2.10/2.11 của Assignment, [phụ lục ước lượng](activity-network-gantt/estimate-scenario.md) bổ sung giờ O/M/P theo từng ID lá sau tinh chỉnh, giờ peer review/hỗ trợ riêng và phương pháp phân biệt effort/duration. Tổng scope sau AR là 237 ĐCN; mô hình giờ toàn phạm vi 353h trực tiếp là estimate độc lập, không phải phép đổi ĐCN và không phải actual. [Resource plan](resource-plan.md) cập nhật Khoa làm FE, mỗi người 15h/tuần theo xác nhận hiện hành của PM, không giảm công suất cố định. Mạng lý tưởng gốc không bị đổi; các cạnh song song theo hợp đồng API và chuẩn bị sớm của S4 được ghi riêng trong Change Log và CSV.

Nguồn kỹ thuật trực tiếp: [định hướng kiến trúc, backend và CSDL kế thừa M1](source-alignment.md). Cột `source_refs`/`estimation_basis` trong CSV ghi căn cứ đầu ra của từng ID; các số giờ là ước lượng sau PBS/PFD, không trích ngược thành số liệu M1.
