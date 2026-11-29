# TASK 2 - ACTIVITY REFINEMENT, RISK REGISTER & RISK RESPONSES (2.7–2.9)

> **Môn học:** CO3011 - Quản lý Dự án Phần mềm
> **Dự án:** Hệ thống Quản lý Học tập (Learning Management System - LMS)
> **Nhóm:** Nhóm 1; PM: Bùi Tuấn Cường; Sponsor/Giảng viên: Thầy Nguyễn Minh Tâm
> **Cơ sở trực tiếp:** `docs/02-planning/activity-network-checkpoints-effort.md` (Task 2.4–2.6: A01–A30, CP-01–CP-12, 214 ĐCN); `docs/02-planning/pbs-pfd.md` (Task 2.1–2.3, v1.1); rủi ro cấp cao `R-01..R-05`, thang đo xác suất/tác động và phân công vai trò trong `docs/LMS_Milestone1_v5.docx` (mục 7.3, 8.2).
> **Phạm vi tài liệu:** Tinh chỉnh cấu trúc hoạt động để kiểm soát được (2.7), sổ rủi ro cấp hoạt động (2.8) và bổ sung hoạt động ứng phó rủi ro vào kế hoạch, ước lượng (2.9). Đây là **kế hoạch chuẩn để truy vết**, không phải báo cáo xác nhận rủi ro đã xảy ra hay biện pháp đã thực hiện.
> **Quy ước:** Giữ nguyên mã `Axx`, `CP-xx`, `Pxx` và đơn vị **ĐCN** (điểm công sức quy ước) của Task 2.4–2.6. Chủ sở hữu rủi ro được chỉ định theo **vai trò** trong Milestone 1 mục 7.3; Task 2.10 xác nhận người nhận việc cụ thể.

## Tổng quan sản phẩm lập kế hoạch

| Task | Đầu ra | Cách sử dụng trong các Task tiếp theo |
|---|---|---|
| **2.7** | Tiêu chí kiểm soát được; phân rã 13 hoạt động lớn thành 35 hoạt động con; gộp hoạt động quá ngắn (`G01`, gói lặp `G02`); mạng hoạt động tinh chỉnh **51 hoạt động, vẫn 214 ĐCN** | Đơn vị gán người (2.10), lập lịch và theo dõi tiến độ hàng tuần (2.11) |
| **2.8** | Sổ rủi ro cấp hoạt động `RA-01–RA-12`: nguyên nhân → sự kiện → hệ quả, xác suất, tác động, độ phơi nhiễm, **RE quy ra ĐCN**, chủ sở hữu, dấu hiệu kích hoạt, biện pháp giảm thiểu và dự phòng | Cơ sở chọn hoạt động ứng phó (2.9) và quỹ dự phòng (2.11) |
| **2.9** | 11 hoạt động ứng phó `AR01–AR11` (prototype, pilot, thu thập thông tin, chuẩn bị dự phòng, diễn tập); ước lượng lại **237 ĐCN + 9 ĐCN dự phòng**; cập nhật tiêu chí checkpoint | Đầu vào resource plan (2.10), schedule/cost baseline (2.11), Baseline V1.0 (2.12) |

**Nguyên tắc nhất quán:** Không thay đổi phụ thuộc logic ở cấp hoạt động cha của Task 2.4. Không thay đổi tổng 214 ĐCN khi chỉ tái cấu trúc (2.7). Công sức ứng phó rủi ro được cộng thành **gói hoạt động riêng** (2.9), không nhét vào gói V của hoạt động khác. Hai mốc **Progress Check 09/11/2026** và **Final Demo 07/12/2026** là mốc kế hoạch gốc. [V3.0](baseline-versions/Project-Baseline-V3.0.md) áp dụng hạn nộp **29/11/2026**.

**Mục lục:** [Task 2.7](#task-27---activity-refinement-for-control) · [Task 2.8](#task-28---activity-level-risk-register) · [Task 2.9](#task-29---risk-response-plan-revision)

---

## TASK 2.7 - ACTIVITY REFINEMENT FOR CONTROL

### 1. Tiêu chí "kiểm soát được"

Một hoạt động được coi là **kiểm soát được** khi PM có thể biết chắc nó đã xong hay chưa tại mỗi kỳ báo cáo tuần (họp nhóm và Weekly Log theo Milestone 1 mục 7.4), mà không cần ước đoán phần trăm hoàn thành.

| Mã | Tiêu chí | Cách kiểm tra |
|:--:|---|---|
| **C1** | Có **một đầu ra kiểm chứng được** (tài liệu, PR đã merge, kết quả test, biên bản) | Cột "Bằng chứng hoàn thành" trong bảng hoạt động |
| **C2** | Quy mô trong **dải 3–8 ĐCN**: đủ lớn để đáng theo dõi riêng, đủ nhỏ để thường hoàn thành trong một kỳ báo cáo | Điểm ĐCN của Task 2.6 |
| **C3** | Một **nhóm kỹ năng chính** chịu trách nhiệm (PM, BE, FE hoặc QA); người khác chỉ hỗ trợ | Cột "Kỹ năng" |
| **C4** | **Không vắt qua** ranh giới Increment hoặc checkpoint | Đối chiếu bảng CP của Task 2.5 |

**Quy tắc phân rã (D):** Hoạt động trong danh sách ưu tiên ≥8 ĐCN của Task 2.6 được phân rã khi vi phạm ít nhất một tiêu chí: có nhiều đầu ra kiểm chứng độc lập (C1), cần nhiều nhóm kỹ năng (C3), hoặc kéo dài quá một kỳ báo cáo. Hoạt động 9 ĐCN luôn được phân rã; hoạt động 8 ĐCN chỉ giữ nguyên khi có một đầu ra và một nhóm kỹ năng. Mỗi hoạt động con 3–4 ĐCN, đặt mã `Axx.n`, giữ sản phẩm PBS của cha, và **tổng ĐCN các con bằng ĐCN cha**.

**Quy tắc gộp (G):** Hoạt động ≤3 ĐCN được gộp với một hoạt động **liền kề** khi cùng nhóm sản phẩm, cùng vai trò chịu trách nhiệm, cùng checkpoint, và kết quả gộp không vượt 8 ĐCN. Các việc lặp lại chỉ mất vài chục phút mỗi tuần được gộp vào một gói theo dõi định kỳ. Hoạt động con không được nhỏ hơn 3 ĐCN; phần review và sửa lỗi nhỏ của hoạt động con nằm luôn trong chính nó (đúng định nghĩa gói V ở Task 2.6).

**Quy tắc đo tiến độ:** Mọi hoạt động sau tinh chỉnh dùng **quy tắc 0/100**: chỉ tính hoàn thành khi có bằng chứng ở C1. Không báo cáo "đang làm 60%".

### 2. Sàng lọc danh sách ưu tiên từ Task 2.6

| Hoạt động | ĐCN | Dấu hiệu theo C1–C4 | Quyết định |
|:--:|:--:|---|---|
| **A03** | 9 | Ba sản phẩm con `P1.3.1–P1.3.3`, kéo dài từ Task 2.4 đến 2.12 | Phân rã 3 con (đúng chỉ dẫn mục 1.7 của Task 2.4) |
| **A06** | 8 | Một đầu ra `P2.1`, một nhóm kỹ năng (kiến trúc), review gộp tại CP-03 | **Giữ nguyên**: tách ra chỉ tạo hoạt động "review" quá nhỏ |
| **A07** | 9 | Ba sản phẩm con `P2.2.1–P2.2.3` | Phân rã 3 con |
| **A08** | 9 | Hai nhóm endpoint phục vụ hai Increment, cộng bước validate riêng | Phân rã 3 con |
| **A10** | 9 | Gửi mã (BE), phiên đăng nhập (BE), giao diện và kiểm thử bảo mật (FE+QA); chứa rủi ro R-01 | Phân rã 3 con |
| **A12** | 9 | Môn học/thành viên, lưu trữ tài liệu, giao diện | Phân rã 3 con |
| **A13** | 8 | Cần cả BE (API) và FE (UI) | Phân rã 2 con |
| **A14** | 8 | Cần cả BE và FE; chứa rủi ro R-05 | Phân rã 2 con |
| **A18** | 9 | Soạn câu hỏi, engine chấm, giao diện; chứa rủi ro R-02 | Phân rã 3 con |
| **A19** | 8 | Cần cả BE và FE | Phân rã 2 con |
| **A21** | 8 | Hai đầu ra: thống kê nộp bài và bảng điểm | Phân rã 2 con |
| **A22** | 9 | Ghép nhánh, xử lý xung đột, smoke test là ba bước có bằng chứng riêng | Phân rã 3 con |
| **A23** | 9 | Soạn bộ hồi quy, chạy test, báo cáo | Phân rã 3 con |
| **A25** | 9 | Chuẩn bị môi trường/người tham gia, chạy phiên UAT, ghi lỗi/kiểm lại | Phân rã 3 con |
| **A01** | 3 | ≤3 ĐCN; liền kề A02, cùng PM, cùng CP-01, cùng giai đoạn khởi tạo | **Gộp với A02** thành `G01` (8 ĐCN) |
| **A05** | 3 | ≤3 ĐCN nhưng không có đối tác hợp lệ (xem mục 4) | Giữ nguyên |

### 3. Phân rã các hoạt động lớn

Kỹ năng: `PM` quản lý dự án, `BE` backend, `FE` frontend, `QA` kiểm thử. Cột Predecessors áp dụng quy tắc nối ở mục 5.

| ID | Activity (verb + noun) | Bằng chứng hoàn thành | PBS | Predecessors | Kỹ năng | ĐCN |
|:--:|---|---|:--:|:--:|:--:|--:|
| **A03** | *Establish project baseline* (cha) | | P1.3 | | | **9** |
| A03.1 | **Construct activity network** - Lập mạng hoạt động | Activity network, checkpoint, effort, risk (Task 2.4–2.9) được review | P1.3.2 | G01 | PM | 3 |
| A03.2 | **Allocate resources and schedule** - Phân bổ nguồn lực, lập lịch | Resource plan, Gantt, đường găng (Task 2.10–2.11) | P1.3.1 | A03.1 | PM | 3 |
| A03.3 | **Establish cost and quality baseline** - Lập baseline chi phí, chất lượng | Cost baseline, quality plan, hồ sơ Baseline V1.0 (Task 2.11–2.12) | P1.3.3 | A03.2 | PM | 3 |
| **A07** | *Design database schema* (cha) | | P2.2 | | | **9** |
| A07.1 | **Design relational schema** - Thiết kế lược đồ quan hệ | `schema.sql` 13 bảng lõi + 2 bảng lớp, 2 view, ràng buộc FK/CHECK/UNIQUE | P2.2.1 | A06 | BE | 3 |
| A07.2 | **Prepare seed data** - Chuẩn bị dữ liệu mẫu | `seed.sql`, fixtures nạp được trên DB sạch | P2.2.2 | A07.1 | BE | 3 |
| A07.3 | **Document schema traceability** - Tài liệu hóa và truy vết CSDL | Tài liệu giải thích thiết kế, kết quả schema test | P2.2.3 | A07.1, A07.2 | BE | 3 |
| **A08** | *Specify REST API* (cha) | | P2.3 | | | **9** |
| A08.1 | **Specify core endpoints** - Đặc tả endpoint lõi | Auth, users, courses, materials trong `openapi.yaml` | P2.3 | A06, A07.3 | BE | 3 |
| A08.2 | **Specify assessment endpoints** - Đặc tả endpoint đánh giá | Assignments, submissions, grading, quiz, notifications, reports | P2.3 | A08.1 | BE | 3 |
| A08.3 | **Validate API contract** - Kiểm tra hợp đồng API | OAS 3.0.3 hợp lệ, `operationId` không trùng, `x-roles` đúng, ma trận SCOPE | P2.3 | A08.1, A08.2 | BE | 3 |
| **A10** | *Implement OTP authentication* (cha) | | P3.1 | | | **9** |
| A10.1 | **Implement OTP issuing** - Triển khai phát mã OTP | `request-otp`: mã 6 số băm HMAC, TTL 5 phút, cooldown, gửi mail | P3.1 | A07.3, A08.3 | BE | 3 |
| A10.2 | **Implement session verification** - Triển khai xác minh và phiên | `verify-otp` ≤5 lần sai, JWT HttpOnly cookie, guard vai trò, `me`, `logout` | P3.1 | A10.1 | BE | 3 |
| A10.3 | **Integrate login interface** - Tích hợp giao diện đăng nhập | Màn hình OTP, khôi phục phiên; auth tests và checklist bảo mật PASS | P3.1 | A10.2 | FE + QA | 3 |
| **A12** | *Implement course management* (cha) | | P3.3 | | | **9** |
| A12.1 | **Implement course membership API** - Triển khai API môn học, thành viên | Endpoint courses/members, phân quyền admin và thành viên | P3.3 | A10.3 | BE | 3 |
| A12.2 | **Implement material storage** - Triển khai lưu trữ tài liệu | Upload/download, whitelist đuôi file, giới hạn dung lượng, rollback khi lỗi | P3.3 | A12.1 | BE | 3 |
| A12.3 | **Integrate course interfaces** - Tích hợp giao diện môn học | Màn hình môn học/tài liệu ba vai trò dùng API thật | P3.3 | A09, A12.2 | FE | 3 |
| **A13** | *Implement file assignments* (cha) | | P3.4 | | | **8** |
| A13.1 | **Implement assignment API** - Triển khai API bài tập | Tạo/công bố bài, deadline, `allowLate`, file đề bài | P3.4 | A12.3 | BE | 4 |
| A13.2 | **Integrate assignment interfaces** - Tích hợp giao diện bài tập | Màn hình giảng viên tạo bài, sinh viên xem đề | P3.4 | A13.1 | FE | 4 |
| **A14** | *Implement file submissions* (cha) | | P3.5.1 | | | **8** |
| A14.1 | **Implement file submission API** - Triển khai API nộp file | Nộp, nộp lại, lịch sử, timestamp máy chủ, nhãn trễ | P3.5.1 | A13.2 | BE | 4 |
| A14.2 | **Integrate submission interfaces** - Tích hợp giao diện nộp bài | Màn hình nộp và lịch sử; test các ca nộp lại/nộp trễ | P3.5.1 | A14.1 | FE | 4 |
| **A18** | *Implement quiz engine* (cha) | | P3.7 | | | **9** |
| A18.1 | **Implement question authoring API** - Triển khai API soạn câu hỏi | Câu hỏi một đáp án đúng, ẩn đáp án với sinh viên | P3.7 | A13.2 | BE | 3 |
| A18.2 | **Implement auto-grading engine** - Triển khai chấm tự động | Hàm chấm có unit test đối chiếu điểm | P3.7 | A18.1 | BE | 3 |
| A18.3 | **Integrate quiz authoring interface** - Tích hợp giao diện soạn quiz | Màn hình giảng viên soạn và xem trước quiz | P3.7 | A18.2 | FE | 3 |
| **A19** | *Implement quiz submissions* (cha) | | P3.5.2 | | | **8** |
| A19.1 | **Implement quiz attempt API** - Triển khai API làm quiz | Gửi đáp án, nhận điểm từ engine, lịch sử, nhãn trễ | P3.5.2 | A18.3 | BE | 4 |
| A19.2 | **Integrate quiz-taking interface** - Tích hợp giao diện làm quiz | Màn hình sinh viên làm bài và xem kết quả | P3.5.2 | A19.1 | FE | 4 |
| **A21** | *Implement progress reports* (cha) | | P3.9 | | | **8** |
| A21.1 | **Implement submission statistics** - Triển khai thống kê nộp bài | Thống kê trạng thái nộp theo bài tập, khớp dữ liệu mẫu | P3.9 | A14.2, A15, A19.2 | BE | 4 |
| A21.2 | **Implement course gradebook** - Triển khai bảng điểm môn | Bảng điểm FE+BE, đối chiếu tổng hợp với dữ liệu nguồn | P3.9 | A21.1 | FE | 4 |
| **A22** | *Integrate full system* (cha) | | P4.1.2 | | | **9** |
| A22.1 | **Merge Increment 2 modules** - Ghép module Increment 2 | Nhánh tích hợp chứa QUIZ, thông báo, báo cáo trên nền MVP | P4.1.2 | A17, A19.2, A20, A21.2 | BE | 3 |
| A22.2 | **Resolve shared routes and migrations** - Xử lý route và migration dùng chung | Không còn xung đột route nộp FILE/QUIZ; schema migrate được từ bản MVP | P4.1.2 | A22.1 | BE | 3 |
| A22.3 | **Smoke-test integrated build** - Smoke test bản tích hợp | Build chạy được, luồng chính ba vai trò thông suốt | P4.1.2 | A22.2 | QA | 3 |
| **A23** | *Verify full integration* (cha) | | P4.1.2 | | | **9** |
| A23.1 | **Prepare regression suite** - Chuẩn bị bộ hồi quy | Bộ test Increment 2 + hồi quy MVP truy vết SCOPE | P4.1.2 | A22.3 | QA | 3 |
| A23.2 | **Execute system regression** - Chạy kiểm thử hồi quy toàn hệ thống | Log test, danh sách lỗi theo severity | P4.1.2 | A23.1 | QA | 3 |
| A23.3 | **Report Increment 2 test results** - Báo cáo kết quả test Increment 2 | Báo cáo test, quyết định đủ điều kiện sang UAT | P4.1.2 | A23.2 | QA | 3 |
| **A25** | *Execute user acceptance tests* (cha) | | P4.2 | | | **9** |
| A25.1 | **Prepare UAT environment** - Chuẩn bị môi trường UAT | Môi trường, dữ liệu, tài khoản, lịch người tham gia đã xác nhận | P4.2 | A23.3, A24 | QA | 3 |
| A25.2 | **Conduct UAT sessions** - Thực hiện phiên UAT | Kết quả PASS/FAIL từng ca, số đo OBJ-01..03 | P4.2 | A25.1 | QA | 3 |
| A25.3 | **Record UAT defects and retests** - Ghi lỗi và kiểm thử lại UAT | Defect Log, kết quả retest các ca bị ảnh hưởng | P4.2 | A25.2 | QA | 3 |

**Kiểm tra bảo toàn:** 13 hoạt động cha (9 hoạt động 9 ĐCN, 4 hoạt động 8 ĐCN) = **113 ĐCN**; 35 hoạt động con cộng lại cũng **113 ĐCN**.

### 4. Gộp các hoạt động quá ngắn

| Mã | Gồm | Lý do gộp | ĐCN | Predecessors | Checkpoint |
|:--:|---|---|--:|:--:|:--:|
| **G01** | **Complete project initiation** - Hoàn tất khởi tạo dự án = A01 + A02 | A01 chỉ 3 ĐCN, liền kề A02, cùng PM, cùng nhóm P1, cùng được kiểm tại CP-01. Theo dõi riêng một nhật ký CIL ban đầu không thêm thông tin cho PM | 3 + 5 = **8** | - | CP-01 |
| **G02** | **Run weekly control cycle** - Vận hành chu kỳ kiểm soát tuần (gói lặp, *level-of-effort*) | Gộp các việc chỉ mất vài chục phút mỗi tuần: cập nhật Weekly Log (P1.5), rà trạng thái `RA-xx` và dấu hiệu kích hoạt (P1.4), ghi CIL mới sau Milestone 1 (P1.1), lập biên bản checkpoint và biên bản họp. Lên lịch từng việc riêng sẽ tạo hàng chục hoạt động không kiểm soát được | Không cộng thêm (*) | A04, A05 | Bằng chứng cho CP-12 |

(*) Theo quy tắc chống đếm trùng số 5 của Task 2.6, công việc cập nhật định kỳ được xử lý ở Task 2.10–2.11 như **phần công suất trừ trước** của mỗi thành viên. G02 kéo dài từ sau A04/A05 đến A29 dưới dạng hoạt động bao (*hammock*), không nằm trên đường găng.

**Các ứng viên gộp bị loại (áp dụng đúng quy tắc G):**

| Ứng viên | Lý do không gộp |
|---|---|
| A04 + A05 | Tổng 9 ĐCN, vượt trần 8; hai đầu ra khác nhau (risk register, mẫu weekly log) |
| A05 + A29 | Cùng P1.5 nhưng A05 làm đầu dự án, A29 làm cuối dự án; gộp lại tạo hoạt động kéo dài cả học kỳ, trái với C2 |
| A29 + A30 | Tổng 10 ĐCN, vượt trần 8; CP-12 vẫn kiểm soát chung cả hai |
| A16 + A17 | Tổng 14 ĐCN; Task 2.6 (quy tắc chống đếm trùng 2) tách tích hợp và kiểm chứng; CP-06 cần kiểm chứng độc lập |
| A26 + A25.3 | A26 là quyết định của Sponsor, A25.3 là việc của QA; khác vai trò, vi phạm C3 |

### 5. Quy tắc nối phụ thuộc sau phân rã

1. **Predecessor ngoài** của hoạt động cha được gắn vào hoạt động con **đầu tiên cần đầu vào đó**. Ví dụ: A09 (UI design) gắn vào `A12.3` vì A12.1–A12.2 là API, không cần bản thiết kế giao diện.
2. **Successor** của hoạt động cha nối từ hoạt động con **cuối cùng**, tức con tạo đầu ra hoàn chỉnh. Ví dụ: A15 nối từ `A14.2`; A24 nối từ `A08.3`.
3. **Không thêm, không bớt** quan hệ ở cấp hoạt động cha. Mọi cạnh của Task 2.4 vẫn đúng khi gom các con lại.
4. **Tinh chỉnh tùy chọn, chưa áp dụng vào mạng chuẩn:** `A11` và `A12.1` có thể bắt đầu sau `A10.2` (đã có guard); `A23.1` có thể soạn từ sau `A17`; một phần `A25.1` có thể làm sau `A24`. Task 2.11 chỉ được dùng các cạnh này khi cần rút ngắn lịch và phải ghi lại thay đổi.

### 6. Mạng hoạt động đã tinh chỉnh

Các sơ đồ chỉ vẽ phần có thay đổi. Nhánh A26–A30 và quan hệ tham chiếu của A04 giữ nguyên như sơ đồ D của Task 2.4. Nút lặp lại giữa các sơ đồ là điểm nối của cùng một hoạt động.

#### A. Khởi tạo, kế hoạch và thiết kế

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontSize": "22px", "fontFamily": "Arial"}, "flowchart": {"nodeSpacing": 60, "rankSpacing": 80, "padding": 18}}}%%
flowchart TB
    G01["G01 · Complete project<br/>initiation (A01+A02)"]
    A031["A03.1 · Construct<br/>activity network"]
    A032["A03.2 · Allocate resources<br/>and schedule"]
    A033["A03.3 · Establish cost and<br/>quality baseline"]
    A04["A04 · Update risk<br/>register"]
    A05["A05 · Establish weekly<br/>logs"]
    A06["A06 · Document system<br/>architecture"]
    A071["A07.1 · Design<br/>relational schema"]
    A072["A07.2 · Prepare<br/>seed data"]
    A073["A07.3 · Document schema<br/>traceability"]
    A081["A08.1 · Specify core<br/>endpoints"]
    A082["A08.2 · Specify assessment<br/>endpoints"]
    A083["A08.3 · Validate API<br/>contract"]
    A09["A09 · Design user<br/>interfaces"]
    G01 --> A031 --> A032 --> A033
    A033 --> A04
    A033 --> A05
    A033 --> A06
    A06 --> A071 --> A072 --> A073
    A071 --> A073
    A06 --> A081
    A073 --> A081
    A081 --> A082 --> A083
    A081 --> A083
    A06 --> A09
    A083 --> A09
    classDef management fill:#f1f5f9,stroke:#64748b,color:#0f172a,stroke-width:2px;
    classDef design fill:#dbeafe,stroke:#2563eb,color:#0f172a,stroke-width:2px;
    class G01,A031,A032,A033,A04,A05 management;
    class A06,A071,A072,A073,A081,A082,A083,A09 design;
```

#### B. Increment 1 - FILE

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontSize": "22px", "fontFamily": "Arial"}, "flowchart": {"nodeSpacing": 60, "rankSpacing": 80, "padding": 18}}}%%
flowchart TB
    A073["A07.3 · Document schema<br/>traceability"]
    A083["A08.3 · Validate API<br/>contract"]
    A09["A09 · Design user<br/>interfaces"]
    A101["A10.1 · Implement<br/>OTP issuing"]
    A102["A10.2 · Implement session<br/>verification"]
    A103["A10.3 · Integrate login<br/>interface"]
    A11["A11 · Implement account<br/>management"]
    A121["A12.1 · Implement course<br/>membership API"]
    A122["A12.2 · Implement<br/>material storage"]
    A123["A12.3 · Integrate course<br/>interfaces"]
    A131["A13.1 · Implement<br/>assignment API"]
    A132["A13.2 · Integrate assignment<br/>interfaces"]
    A141["A14.1 · Implement file<br/>submission API"]
    A142["A14.2 · Integrate submission<br/>interfaces"]
    A15["A15 · Implement grading<br/>and feedback"]
    A16["A16 · Integrate MVP<br/>modules"]
    A17["A17 · Verify MVP<br/>integration"]
    A073 --> A101
    A083 --> A101
    A101 --> A102 --> A103
    A103 --> A11
    A103 --> A121 --> A122 --> A123
    A09 --> A123
    A123 --> A131 --> A132 --> A141 --> A142 --> A15
    A11 --> A16
    A15 --> A16 --> A17
    classDef design fill:#dbeafe,stroke:#2563eb,color:#0f172a,stroke-width:2px;
    classDef file fill:#dcfce7,stroke:#16a34a,color:#0f172a,stroke-width:2px;
    class A073,A083,A09 design;
    class A101,A102,A103,A11,A121,A122,A123,A131,A132,A141,A142,A15,A16,A17 file;
```

#### C. Increment 2 và UAT

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontSize": "22px", "fontFamily": "Arial"}, "flowchart": {"nodeSpacing": 60, "rankSpacing": 80, "padding": 18}}}%%
flowchart TB
    A083["A08.3 · Validate API<br/>contract"]
    A132["A13.2 · Integrate assignment<br/>interfaces"]
    A142["A14.2 · Integrate submission<br/>interfaces"]
    A15["A15 · Implement grading<br/>and feedback"]
    A17["A17 · Verify MVP<br/>integration"]
    A181["A18.1 · Implement question<br/>authoring API"]
    A182["A18.2 · Implement<br/>auto-grading engine"]
    A183["A18.3 · Integrate quiz<br/>authoring interface"]
    A191["A19.1 · Implement quiz<br/>attempt API"]
    A192["A19.2 · Integrate quiz-taking<br/>interface"]
    A20["A20 · Implement in-app<br/>notifications"]
    A211["A21.1 · Implement<br/>submission statistics"]
    A212["A21.2 · Implement course<br/>gradebook"]
    A221["A22.1 · Merge Increment 2<br/>modules"]
    A222["A22.2 · Resolve shared<br/>routes and migrations"]
    A223["A22.3 · Smoke-test<br/>integrated build"]
    A231["A23.1 · Prepare<br/>regression suite"]
    A232["A23.2 · Execute system<br/>regression"]
    A233["A23.3 · Report Increment 2<br/>test results"]
    A24["A24 · Prepare UAT<br/>scenarios"]
    A251["A25.1 · Prepare UAT<br/>environment"]
    A252["A25.2 · Conduct UAT<br/>sessions"]
    A253["A25.3 · Record UAT<br/>defects and retests"]
    A26["A26 · Approve UAT<br/>results"]
    A132 --> A181 --> A182 --> A183 --> A191 --> A192
    A132 --> A20
    A15 --> A20
    A142 --> A211
    A15 --> A211
    A192 --> A211 --> A212
    A17 --> A221
    A192 --> A221
    A20 --> A221
    A212 --> A221
    A221 --> A222 --> A223 --> A231 --> A232 --> A233
    A083 --> A24
    A233 --> A251
    A24 --> A251
    A251 --> A252 --> A253 --> A26
    classDef design fill:#dbeafe,stroke:#2563eb,color:#0f172a,stroke-width:2px;
    classDef file fill:#dcfce7,stroke:#16a34a,color:#0f172a,stroke-width:2px;
    classDef quiz fill:#fef3c7,stroke:#d97706,color:#0f172a,stroke-width:2px;
    classDef handover fill:#fce7f3,stroke:#db2777,color:#0f172a,stroke-width:2px;
    class A083 design;
    class A132,A142,A15,A17 file;
    class A181,A182,A183,A191,A192,A20,A211,A212,A221,A222,A223,A231,A232,A233 quiz;
    class A24,A251,A252,A253,A26 handover;
```

### 7. Kết quả Task 2.7

| Chỉ số | Trước (Task 2.4–2.6) | Sau Task 2.7 |
|---|--:|--:|
| Số hoạt động trong mạng | 30 | **51** (15 giữ nguyên + 35 con + G01) |
| Hoạt động 9 ĐCN | 9 | **0** |
| Hoạt động 8 ĐCN | 5 | 2 (`A06`, `G01`: một đầu ra, một vai trò) |
| Quy mô nhỏ nhất / lớn nhất | 3 / 9 | 3 / 8 |
| Tổng ĐCN | 214 | **214** (không đổi) |
| Gói lặp ngoài mạng | - | `G02` (công suất trừ trước, lập ở 2.10–2.11) |

Hoạt động giữ nguyên: `A04, A05, A06, A09, A11, A15, A16, A17, A20, A24, A26, A27, A28, A29, A30`. Tổng theo nhóm sản phẩm vẫn là Quản lý dự án 36, Thiết kế 33, Phần mềm 79, Tích hợp/kiểm thử/bàn giao 66.

---

## TASK 2.8 - ACTIVITY-LEVEL RISK REGISTER

### 1. Phương pháp và thang đo

Rủi ro được nhận diện **theo từng hoạt động** của mạng đã tinh chỉnh, kế thừa `R-01..R-05` của Milestone 1 và bổ sung rủi ro mới chỉ lộ ra khi xuống cấp hoạt động. Mỗi rủi ro được viết theo cấu trúc **Nguyên nhân → Sự kiện → Hệ quả** như Milestone 1 mục 8.2.

**Xác suất (P)** dùng đúng thang của Milestone 1; giá trị giữa khoảng được dùng để tính RE:

| Mức | Khoảng (M1) | Điểm | P dùng để tính |
|---|---|:--:|:--:|
| Thấp (L) | < 10% | 1 | 5% |
| Trung bình (M) | 10–29% | 2 | 20% |
| Đáng kể (S) | 30–50% | 3 | 40% |
| Cao (H) | > 50% | 4 | 60% |

**Tác động (I)** theo thang M1: 1 = lệch effort/tiến độ < 10%; 2 = 10–19%; 3 = 20–29%; 4 = > 30% hoặc chặn luồng nghiệm thu cốt lõi.

**Định lượng:**

```text
Điểm phơi nhiễm = Điểm P × Điểm I          (1–16)
RE (ĐCN)        = P × ΔĐCN
ΔĐCN            = công sức phát sinh nếu rủi ro xảy ra (rework, làm lại, kiểm thử lại),
                  ước lượng cùng thang ĐCN của Task 2.6
```

Xếp hạng: **12–16 Rất cao**, **8–9 Cao**, **4–6 Trung bình**, **1–3 Thấp**. Điểm phơi nhiễm dùng để xếp thứ tự ưu tiên; RE (ĐCN) dùng để tính quỹ dự phòng ở Task 2.9. RE chỉ đo **công sức làm lại**; tác động đến mốc cố định được ghi ở cột riêng vì ĐCN không phản ánh hết (xem mục 7 của Task 2.9).

**Vai trò chủ sở hữu rủi ro** (theo Milestone 1 mục 7.3):

| Mã vai trò | Trách nhiệm trong M1 |
|:--:|---|
| **PM** | Điều phối, quản lý rủi ro, đầu mối với Sponsor |
| **BE-1** | Backend: thiết kế CSDL, API môn học, tài liệu, bài tập (SCOPE-03..06) |
| **BE-2** | Backend: xác thực OTP, tài khoản, nộp bài, chấm điểm, thông báo (SCOPE-01, 02, 08, 10, 12, 15) |
| **FE** | Frontend: UI ba vai trò, trạng thái nộp bài, bảng điểm (SCOPE-07, 09, 11, 13, 14) |
| **QA** | Kế hoạch kiểm thử, test cases, kiểm thử tích hợp, điều phối UAT |

Chủ sở hữu rủi ro chịu trách nhiệm theo dõi dấu hiệu kích hoạt, thực hiện biện pháp giảm thiểu và đề xuất kích hoạt dự phòng. PM là người phê duyệt dùng quỹ dự phòng.

### 2. Nhận diện rủi ro theo hoạt động

| ID | Nguồn | Hoạt động bị ảnh hưởng | Nguyên nhân → Sự kiện → Hệ quả | Dấu hiệu kích hoạt (trigger) |
|:--:|:--:|---|---|---|
| **RA-01** | R-01 | A10.1; dùng lại ở A25.2, A28 | Phụ thuộc SMTP gói miễn phí → email OTP bị rate-limit, trễ hoặc vào thư rác → người dùng không đăng nhập được, toàn bộ luồng dừng, kể cả khi UAT/demo | Trong test, > 10% email OTP lỗi hoặc đến sau 60 giây; nhà cung cấp cảnh báo quota |
| **RA-02** | Mới | A10.2, A10.3 | Logic OTP và phiên có nhiều điều kiện bảo mật (TTL, giới hạn lần sai, hủy mã cũ, cookie) → lỗi bảo mật phát hiện muộn → CP-04 FAIL, sửa auth và kiểm lại mọi module dùng guard | Auth test FAIL; review phát hiện lỗi phân quyền |
| **RA-03** | R-04 | A08.3 → A12.3, A13.2, A14.2, A16 | BE và FE làm song song trên OpenAPI → code lệch hợp đồng (field, status code, schema lỗi) → sửa lại khi tích hợp A16, trễ MVP | > 3 lỗi tích hợp FE/BE trong một tuần; PR đổi API mà không sửa `openapi.yaml` |
| **RA-04** | R-03 | Chuỗi A12–A17 (trước 09/11); A22–A30 (trước hạn 29/11 theo V3.0) | Năm thành viên học song song, deadline môn khác → giờ công thực tế giảm ở tuần cao điểm → hoạt động trên chuỗi chính trễ, nguy cơ lỡ mốc | Weekly Log: hoạt động trễ ≥ 1 tuần; thành viên báo bận > 50% thời gian trong tuần tới |
| **RA-05** | R-05 | A13.1, A14.1, A19.1 | Deadline/`allowLate` có nhiều ca biên, lệch múi giờ client–server → gán sai nhãn đúng hạn/trễ hoặc chặn nhầm → sai lịch sử nộp bài, vi phạm OBJ-03, phải sửa dữ liệu | Unit test ca biên (đúng giây deadline, đổi múi giờ) FAIL |
| **RA-06** | R-05 | A12.2, A14.1 | File lớn, nhiều sinh viên nộp cùng lúc sát hạn, dung lượng lưu trữ hạn chế → upload lỗi, timeout, đầy đĩa → mất bài nộp, không đạt OBJ-03 | Dung lượng lưu trữ > 70%; tỷ lệ upload lỗi > 2% trong test |
| **RA-07** | R-02 | A18.1–A18.3, A19.1 | Chấm tự động kết hợp quy tắc nộp trễ có nhiều ca biên → effort vượt 20–29% như M1 dự báo → trễ Increment 2 | Hoạt động A18.x vượt ĐCN kế hoạch > 25% hoặc trễ > 1 tuần |
| **RA-08** | Mới | A21.1, A21.2 | Số liệu tổng hợp từ nhiều bảng (submissions, grades, quiz) → thống kê hoặc bảng điểm lệch dữ liệu nguồn → CP-07 FAIL, giảm độ tin cậy OBJ-02/03 | Đối chiếu với dữ liệu mẫu bị lệch |
| **RA-09** | Mới | A22.1–A22.3 | Nhiều nhánh tính năng cùng sửa module submissions, route và migration → xung đột merge, hồi quy MVP → sửa lại khi tích hợp, trễ A23. Lịch sử Git đã có tiền lệ: commit `b52dff3` phải giải quyết xung đột submissions khi ghép nhánh quiz vào `main` | Xung đột merge ở file dùng chung; test hồi quy MVP FAIL sau khi ghép |
| **RA-10** | Mới | A25.1, A25.2 | UAT diễn ra cuối học kỳ, sinh viên bận thi; cần đo OBJ (≥ 90% sinh viên tìm tài liệu < 60 giây, giảm ≥ 50% thời gian tổng hợp) → thiếu người tham gia hoặc không đo được → CP-10 thiếu bằng chứng, phải tổ chức lại UAT | < 70% người đã đăng ký xác nhận tham gia, 1 tuần trước UAT |
| **RA-11** | R-04 | A17 → A18–A21 | Sponsor xem MVP tại Progress Check 09/11 → yêu cầu sửa hoặc bổ sung → phải làm lại, nguy cơ vượt phạm vi | Có yêu cầu mới ngoài SCOPE/EX được ghi vào CIL |
| **RA-12** | R-01, R-05 | A27, A28 | Demo phụ thuộc môi trường (mạng, hosting miễn phí, SMTP, dữ liệu demo) → lỗi môi trường khi trình diễn → demo gián đoạn, ảnh hưởng nghiệm thu cuối | Bản release không chạy lại được trên máy sạch |

### 3. Định lượng rủi ro

| ID | P | I | Điểm | Xếp hạng | ΔĐCN | Cơ sở ΔĐCN | RE (ĐCN) | Tác động mốc | Chủ sở hữu |
|:--:|:--:|:--:|:--:|:--:|--:|---|--:|---|:--:|
| **RA-01** | S (40%) | 4 | 12 | **Rất cao** | 6 | Đổi nhà cung cấp/làm mock (≈ A10.1) + tổ chức lại một phiên UAT/demo | **2.4** | Chặn cả hai mốc và UAT | BE-2 |
| **RA-02** | M (20%) | 3 | 6 | Trung bình | 3 | Sửa và kiểm lại auth (≈ A10.2) | **0.6** | Chặn CP-04 | BE-2 |
| **RA-03** | S (40%) | 2 | 6 | Trung bình | 6 | Sửa FE/BE cho khoảng hai hoạt động con lệch hợp đồng | **2.4** | Trễ Progress Check | BE-1 |
| **RA-04** | H (60%) | 3 | 12 | **Rất cao** | 3 | Chi phí bàn giao, làm quen khi chia lại việc; tác động chính là lịch | **1.8** | Trễ cả hai mốc | PM |
| **RA-05** | M (20%) | 3 | 6 | Trung bình | 3 | Sửa logic, script tính lại trạng thái, kiểm lại | **0.6** | Vi phạm OBJ-03 | BE-2 |
| **RA-06** | M (20%) | 4 | 8 | **Cao** | 4 | Sửa upload, xử lý bài nộp bị ảnh hưởng, kiểm lại | **0.8** | Vi phạm OBJ-03 | BE-2 |
| **RA-07** | S (40%) | 3 | 9 | **Cao** | 8 | 25% × 33 ĐCN của A13, A14, A18, A19 (mức lệch 20–29% của R-02) | **3.2** | Trễ Final Demo | BE-2 |
| **RA-08** | M (20%) | 2 | 4 | Trung bình | 3 | Sửa truy vấn/view, đối chiếu lại | **0.6** | Chặn CP-07 | FE |
| **RA-09** | H (60%) | 2 | 8 | **Cao** | 5 | Giải xung đột, chạy lại hồi quy MVP | **3.0** | Trễ A23, rút ngắn thời gian UAT | BE-1 |
| **RA-10** | S (40%) | 3 | 9 | **Cao** | 5 | Tổ chức lại một vòng UAT (≈ A25.1 + một phần A25.2) | **2.0** | Thiếu bằng chứng CP-10 | QA |
| **RA-11** | M (20%) | 2 | 4 | Trung bình | 5 | 15% × 31 ĐCN phần mềm Increment 2 (A18–A21), mức lệch 10–19% của R-04 | **1.0** | Đội phạm vi Increment 2 | PM |
| **RA-12** | M (20%) | 4 | 8 | **Cao** | 4 | Dựng lại môi trường, demo lại | **0.8** | Ảnh hưởng nghiệm thu cuối | QA |
| | | | | | | **Tổng RE trước ứng phó** | **19.2** | | |

### 4. Biện pháp giảm thiểu và dự phòng

**Giảm thiểu** (*risk reduction*) được thực hiện chủ động, làm giảm xác suất hoặc tác động, và được đưa vào kế hoạch ở Task 2.9. **Dự phòng** (*contingency*) chỉ thực hiện khi dấu hiệu kích hoạt xuất hiện, dùng quỹ dự phòng, không lên lịch trước.

| ID | Chiến lược | Giảm thiểu (thực hiện chủ động) | Dự phòng (khi bị kích hoạt) |
|:--:|---|---|---|
| **RA-01** | Giảm + chuẩn bị dự phòng | `AR01` thử nghiệm sớm SMTP với email trường; cooldown 60 giây chống gửi lặp. `AR02` cấu hình sẵn nhà cung cấp thứ hai và chế độ mock OTP cho staging/demo | Chuyển sang nhà cung cấp thứ hai hoặc mock OTP; báo người tham gia UAT/demo; ghi sự cố vào Weekly Log |
| **RA-02** | Chấp nhận có kiểm soát | Không thêm hoạt động: checklist bảo mật (mã 6 số, dùng một lần, TTL 5 phút, ≤ 5 lần sai, hủy mã cũ, cookie HttpOnly, rate limit) nằm trong gói V của `A10.3` và tiêu chí CP-04; review chéo bắt buộc | Hotfix, thu hồi phiên bằng cách đổi JWT secret, chạy lại auth tests và test phân quyền các module |
| **RA-03** | Giảm | `AR04` thiết lập kiểm tra hợp đồng: test so khớp response với `openapi.yaml`; PR đổi API phải sửa spec | Đóng băng phiên bản API cho Increment 1; FE thêm lớp adapter; dời các field không thiết yếu sang Increment 2 |
| **RA-04** | Giảm (thu thập thông tin) | `AR03` thu thập lịch thi, deadline môn khác và lịch rảnh của 5 thành viên, làm đầu vào cho `A03.2`; review chéo để tránh phụ thuộc một người | PM chia lại việc cho người rảnh hơn; dùng quỹ thời gian đệm trước mốc; thu MVP về luồng FILE tối thiểu |
| **RA-05** | Giảm (prototype) | `AR05` làm prototype quy tắc deadline và nhãn trễ, có unit test ca biên; dùng timestamp máy chủ (`timestamptz`) | Script tính lại trạng thái từ timestamp đã lưu; gửi giảng viên danh sách bài bị ảnh hưởng để rà soát |
| **RA-06** | Giảm | Whitelist đuôi file, giới hạn dung lượng, rollback khi lỗi (nằm trong đặc tả `A12.2`/`A14.1`); `AR06` kiểm thử tải và ca biên khi nộp sát hạn | Dọn file mồ côi hoặc mở rộng dung lượng; bật `allowLate` cho bài bị ảnh hưởng; khôi phục từ log máy chủ |
| **RA-07** | Né tránh + giảm | Giữ quy tắc quiz như M1 (một đáp án đúng, không đếm ngược); `AR07` làm prototype engine chấm trước `A18.1` | Chuyển tính năng quiz không cốt lõi vào backlog qua Change Request; điều thêm một backend hỗ trợ (như M1) |
| **RA-08** | Chấp nhận có kiểm soát | Không thêm hoạt động: quy tắc tính nằm trong gói B của `A21.1`, đối chiếu dữ liệu mẫu nằm trong gói V của `A21.2` | Trình bày bảng điểm rút gọn từ view sẵn có; sửa sau và kiểm lại |
| **RA-09** | Giảm (diễn tập) | `AR08` diễn tập tích hợp: ghép thử các nhánh Increment 2 lên bản MVP và chạy hồi quy; merge `main` thường xuyên; một người phụ trách migration | Quay về tag MVP, ghép lần lượt từng module; tạm loại module gây lỗi khỏi bản tích hợp |
| **RA-10** | Giảm (pilot) | `AR09` tuyển người tham gia, chạy UAT thử với 2–3 người trên bản MVP để kiểm tra kịch bản và cách đo | Tổ chức UAT trực tuyến; mời người thay thế; sắp xếp lại phiên trong cửa sổ trước 29/11 và báo ngay nếu không đủ người |
| **RA-11** | Giảm (thu thập thông tin) | `AR10` phân loại phản hồi Progress Check theo SCOPE/EX/CIL ngay sau mốc; áp dụng quy trình kiểm soát thay đổi | Lập Change Request trình Sponsor; đánh đổi bớt tính năng ưu tiên thấp |
| **RA-12** | Giảm (diễn tập) | `AR11` diễn tập demo trên máy sạch bằng Docker Compose và bộ dữ liệu demo cố định | Môi trường dự phòng chạy local, video demo quay sẵn, chế độ mock OTP |

### 5. Ma trận rủi ro (trước ứng phó)

| P \ I | 1 - Thấp | 2 - Trung bình | 3 - Đáng kể | 4 - Cao |
|---|:--:|:--:|:--:|:--:|
| **4 - Cao (> 50%)** | | RA-09 | **RA-04** | |
| **3 - Đáng kể (30–50%)** | | RA-03 | RA-07, RA-10 | **RA-01** |
| **2 - Trung bình (10–29%)** | | RA-08, RA-11 | RA-02, RA-05 | RA-06, RA-12 |
| **1 - Thấp (< 10%)** | | | | |

Hai rủi ro **Rất cao** (RA-01, RA-04) trùng với hai rủi ro ưu tiên số 1 và số 3 của Milestone 1. Rủi ro **Cao** tập trung ở nhánh Increment 2 và UAT (RA-07, RA-09, RA-10, RA-12), là các hoạt động gần Final Demo, nơi ít thời gian đệm nhất.

### 6. Theo dõi rủi ro

- **Chu kỳ:** rà trong gói `G02` mỗi tuần. Chủ sở hữu báo trạng thái dấu hiệu kích hoạt; PM cập nhật P, I, RE nếu thay đổi.
- **Tại checkpoint:** mỗi CP-xx kiểm tra các `RA-xx` gắn với hoạt động nó kiểm soát (xem bảng cập nhật ở Task 2.9 mục 6).
- **Leo thang:** rủi ro chuyển sang Rất cao, hoặc quỹ dự phòng đã dùng > 50% trước Final Demo → PM báo Sponsor theo cơ chế leo thang cấp 2 của Milestone 1 mục 5 (Project Authority).
- **Cấu trúc bản ghi** trong sổ rủi ro vận hành (P1.4):

| Trường | Nội dung cần ghi |
|---|---|
| ID / Nguồn | `RA-xx` / `R-0x` hoặc "Mới" |
| Hoạt động / Checkpoint | `Axx.n` / `CP-xx` |
| Mô tả | Nguyên nhân → Sự kiện → Hệ quả |
| P, I, Điểm, RE | Giá trị hiện tại và ngày đánh giá lại |
| Chủ sở hữu | Vai trò và người được gán ở Task 2.10 |
| Dấu hiệu kích hoạt | Ngưỡng đo được |
| Giảm thiểu / Dự phòng | Mã `ARxx` và hành động dự phòng |
| Trạng thái | Open / Monitoring / Triggered / Closed |
| ĐCN dự phòng đã dùng | Ghi khi kích hoạt dự phòng |

**Đầu ra Task 2.8:** 12 rủi ro cấp hoạt động có xác suất, tác động, điểm phơi nhiễm, RE theo ĐCN (tổng **19.2 ĐCN**), chủ sở hữu, dấu hiệu kích hoạt, biện pháp giảm thiểu và dự phòng.

---

## TASK 2.9 - RISK-RESPONSE PLAN REVISION

### 1. Nguyên tắc bổ sung vào kế hoạch

| Loại | Có trong mạng hoạt động? | Có cộng vào ĐCN baseline? | Ví dụ |
|---|:--:|:--:|---|
| **Hoạt động giảm thiểu** (prototype, pilot, thu thập thông tin, diễn tập, kiểm thử bổ sung) | Có, mã `ARxx` | Có | AR01, AR03, AR09 |
| **Chuẩn bị dự phòng** (dựng sẵn phương án thay thế để kích hoạt nhanh) | Có, mã `ARxx` | Có | AR02 |
| **Hành động dự phòng** (chỉ làm khi bị kích hoạt) | Không | Không; dùng **quỹ dự phòng** | Chuyển nhà cung cấp SMTP, quay về tag MVP |

- Mỗi hoạt động `ARxx` có **một đầu ra quyết định** (go/no-go, kết quả đo, phương án được chọn), đặt tên verb + noun như Task 2.4.
- Hoạt động `ARxx` có quy mô 2–3 ĐCN và được **miễn ngưỡng dưới 3 ĐCN** của Task 2.7: chúng là việc đóng khung thời gian (*time-boxed*). Nếu gộp vào hoạt động phát triển, công sức xử lý rủi ro sẽ bị ẩn đi, trái với chỉ dẫn "gói hoạt động có ranh giới riêng" của Task 2.6.
- Không cộng trùng: những rủi ro đã có biện pháp nằm sẵn trong gói B/V của một hoạt động (RA-02, RA-08) thì **không** tạo thêm `ARxx`.

### 2. Hoạt động ứng phó rủi ro bổ sung

| ID | Activity (verb + noun) | Loại | Rủi ro | Đầu ra / quyết định | Predecessors | Successors | Kỹ năng | ĐCN |
|:--:|---|---|:--:|---|:--:|:--:|:--:|--:|
| **AR01** | **Prototype OTP email delivery** - Thử nghiệm gửi email OTP | Prototype | RA-01 | Báo cáo tỷ lệ gửi thành công và độ trễ tới hộp thư trường; chọn nhà cung cấp chính | A06 | A10.1 | BE | 2 |
| **AR02** | **Prepare OTP fallback mode** - Chuẩn bị chế độ OTP dự phòng | Chuẩn bị dự phòng | RA-01 | Nhà cung cấp thứ hai và mock OTP bật/tắt bằng biến môi trường, đã thử chuyển đổi | A10.1 | A17 | BE | 2 |
| **AR03** | **Collect team availability** - Thu thập lịch rảnh của nhóm | Thu thập thông tin | RA-04 | Bảng lịch rảnh, deadline môn khác của 5 thành viên | G01 | A03.2 | PM | 2 |
| **AR04** | **Set up API contract checks** - Thiết lập kiểm tra hợp đồng API | Kiểm thử bổ sung | RA-03 | Test so khớp response với `openapi.yaml` chạy được; checklist PR | A08.3 | A16 | BE | 2 |
| **AR05** | **Prototype late-submission rules** - Thử nghiệm quy tắc nộp trễ | Prototype | RA-05 | Bộ unit test ca biên deadline/`allowLate`/múi giờ PASS; quy tắc được chốt | A07.3 | A13.1 | BE | 2 |
| **AR06** | **Test upload limits near deadline** - Kiểm thử giới hạn upload sát hạn | Kiểm thử bổ sung | RA-06 | Kết quả nộp đồng thời, file quá dung lượng, rớt mạng giữa chừng | A14.1 | A17 | QA | 2 |
| **AR07** | **Prototype quiz grading engine** - Thử nghiệm engine chấm quiz | Prototype | RA-07 | Engine chấm mẫu trên dữ liệu thử; quyết định giữ hoặc thu hẹp quy tắc | A07.3, A08.3 | A18.1 | BE | 2 |
| **AR08** | **Rehearse Increment 2 integration** - Diễn tập tích hợp Increment 2 | Diễn tập | RA-09 | Danh sách xung đột route/migration và hướng xử lý; hồi quy MVP sau khi ghép thử | A17 | A22.1 | BE | 2 |
| **AR09** | **Pilot UAT sessions** - Chạy thử UAT | Pilot | RA-10 | Danh sách người tham gia đã xác nhận; kịch bản và cách đo OBJ đã chỉnh sau pilot | A17, A24 | A25.1 | QA | 3 |
| **AR10** | **Assess Progress Check feedback** - Đánh giá phản hồi Progress Check | Thu thập thông tin | RA-11 | Phản hồi được phân loại: trong SCOPE / cần Change Request / loại trừ | A17 | A22.1 | PM | 2 |
| **AR11** | **Rehearse release demo** - Diễn tập buổi demo | Diễn tập | RA-12 | Chạy được trên máy sạch; video demo dự phòng | A27 | A28 | QA | 2 |
| | | | | | | | **Tổng** | **23** |

**Ghi chú về AR10:** kết quả phân loại phản hồi cũng là tham chiếu (nét đứt) cho các hoạt động A18–A21 đang làm. Thay đổi phạm vi chỉ có hiệu lực qua Change Request, không tự thêm predecessor bắt buộc.

### 3. Rủi ro không cần hoạt động mới

| ID | Lý do không thêm `ARxx` | Kiểm soát nằm ở đâu |
|:--:|---|---|
| RA-02 | Biện pháp chính là checklist bảo mật và review chéo, vốn là việc kiểm chứng của chính hoạt động auth | Gói V của `A10.3`; tiêu chí CP-04 |
| RA-08 | Đặc tả quy tắc tính và đối chiếu dữ liệu đã có trong gói B và V của Task 2.6 ("Phân tích thống kê & điểm", "Đối chiếu tính đúng dữ liệu tổng hợp") | `A21.1` (B), `A21.2` (V); tiêu chí CP-07 |

### 4. Mạng hoạt động sau khi bổ sung hoạt động ứng phó

Sơ đồ chỉ vẽ các nút `ARxx` (màu đỏ) và điểm nối của chúng vào mạng đã tinh chỉnh ở Task 2.7.

#### A. Kế hoạch, thiết kế và Increment 1

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontSize": "22px", "fontFamily": "Arial"}, "flowchart": {"nodeSpacing": 60, "rankSpacing": 80, "padding": 18}}}%%
flowchart TB
    G01["G01 · Complete project<br/>initiation"]
    A031["A03.1 · Construct<br/>activity network"]
    AR03["AR03 · Collect team<br/>availability"]
    A032["A03.2 · Allocate resources<br/>and schedule"]
    A06["A06 · Document system<br/>architecture"]
    AR01["AR01 · Prototype OTP<br/>email delivery"]
    A073["A07.3 · Document schema<br/>traceability"]
    A083["A08.3 · Validate API<br/>contract"]
    AR04["AR04 · Set up API<br/>contract checks"]
    AR05["AR05 · Prototype late-<br/>submission rules"]
    AR07["AR07 · Prototype quiz<br/>grading engine"]
    A101["A10.1 · Implement<br/>OTP issuing"]
    AR02["AR02 · Prepare OTP<br/>fallback mode"]
    A131["A13.1 · Implement<br/>assignment API"]
    A141["A14.1 · Implement file<br/>submission API"]
    AR06["AR06 · Test upload limits<br/>near deadline"]
    A16["A16 · Integrate MVP<br/>modules"]
    A17["A17 · Verify MVP<br/>integration"]
    A181["A18.1 · Implement question<br/>authoring API"]
    G01 --> A031 --> A032
    G01 --> AR03 --> A032
    A06 --> AR01 --> A101
    A073 --> AR05 --> A131
    A073 --> AR07
    A083 --> AR07 --> A181
    A083 --> AR04 --> A16
    A101 --> AR02 --> A17
    A141 --> AR06 --> A17
    A16 --> A17
    classDef management fill:#f1f5f9,stroke:#64748b,color:#0f172a,stroke-width:2px;
    classDef design fill:#dbeafe,stroke:#2563eb,color:#0f172a,stroke-width:2px;
    classDef file fill:#dcfce7,stroke:#16a34a,color:#0f172a,stroke-width:2px;
    classDef quiz fill:#fef3c7,stroke:#d97706,color:#0f172a,stroke-width:2px;
    classDef risk fill:#fee2e2,stroke:#dc2626,color:#0f172a,stroke-width:2px;
    class G01,A031,A032 management;
    class A06,A073,A083 design;
    class A101,A131,A141,A16,A17 file;
    class A181 quiz;
    class AR01,AR02,AR03,AR04,AR05,AR06,AR07 risk;
```

#### B. Increment 2, UAT và phát hành

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontSize": "22px", "fontFamily": "Arial"}, "flowchart": {"nodeSpacing": 60, "rankSpacing": 80, "padding": 18}}}%%
flowchart TB
    A17["A17 · Verify MVP<br/>integration"]
    A24["A24 · Prepare UAT<br/>scenarios"]
    AR08["AR08 · Rehearse Increment 2<br/>integration"]
    AR10["AR10 · Assess Progress<br/>Check feedback"]
    AR09["AR09 · Pilot UAT<br/>sessions"]
    A181["A18.1 · Implement question<br/>authoring API"]
    A221["A22.1 · Merge Increment 2<br/>modules"]
    A251["A25.1 · Prepare UAT<br/>environment"]
    A27["A27 · Package release<br/>deliverables"]
    AR11["AR11 · Rehearse<br/>release demo"]
    A28["A28 · Demonstrate released<br/>system"]
    A17 --> AR08 --> A221
    A17 --> AR10 --> A221
    AR10 -. "Tham chiếu phạm vi (qua CR)" .-> A181
    A17 --> AR09
    A24 --> AR09 --> A251
    A27 --> AR11 --> A28
    classDef file fill:#dcfce7,stroke:#16a34a,color:#0f172a,stroke-width:2px;
    classDef quiz fill:#fef3c7,stroke:#d97706,color:#0f172a,stroke-width:2px;
    classDef handover fill:#fce7f3,stroke:#db2777,color:#0f172a,stroke-width:2px;
    classDef risk fill:#fee2e2,stroke:#dc2626,color:#0f172a,stroke-width:2px;
    class A17 file;
    class A181,A221 quiz;
    class A24,A251,A27,A28 handover;
    class AR08,AR09,AR10,AR11 risk;
```

**Ảnh hưởng tới đường găng logic (chưa xét nguồn lực):** 10 trên 11 hoạt động `ARxx` chạy **song song** với chuỗi chính vì predecessor của chúng xong sớm hơn nhiều so với successor. Ví dụ: AR01 chỉ cần A06 và chạy song song A07–A08; AR05 và AR07 chạy song song A08–A13. Chỉ **AR11** nằm trên chuỗi cuối `A27 → AR11 → A28`; được chấp nhận vì diễn tập là điều kiện thực tế để demo không thất bại. Khi Task 2.10 xếp nguồn lực, các `ARxx` dùng chung người với chuỗi chính có thể làm dài lịch; khi đó ưu tiên giữ AR01, AR07, AR08, AR09 (các rủi ro Rất cao/Cao).

### 5. Ước lượng lại

#### 5.1. Công sức theo nhóm sản phẩm

| Nhóm sản phẩm PBS | ĐCN Task 2.6 | `ARxx` bổ sung | ĐCN sau Task 2.9 |
|---|--:|---|--:|
| Quản lý dự án | 36 | AR03, AR10 (+4) | **40** |
| Thiết kế kỹ thuật | 33 | - | **33** |
| Phần mềm chức năng | 79 | AR01, AR02, AR05, AR07 (+8) | **87** |
| Tích hợp, kiểm thử & bàn giao | 66 | AR04, AR06, AR08, AR09, AR11 (+11) | **77** |
| **Tổng baseline hoạt động** | **214** | **+23** (+10.7%) | **237** |
| Quỹ dự phòng (PM giữ, không gán vào hoạt động) | - | Làm tròn lên tổng RE còn lại 8.35 | **9** |
| **Tổng ngân sách công sức** | | | **246 ĐCN** |

Số hoạt động trong mạng: 51 (sau 2.7) + 11 `ARxx` = **62**.

#### 5.2. Rủi ro còn lại sau ứng phó

| ID | P / Δ / RE trước | Hoạt động ứng phó | P / Δ / RE sau | Điểm và xếp hạng sau | RE giảm |
|:--:|---|:--:|---|---|--:|
| RA-01 | 40% / 6 / 2.4 | AR01, AR02 | 20% / 3 / 0.6 | 2×3 = 6, Trung bình | 1.8 |
| RA-02 | 20% / 3 / 0.6 | (A10.3, CP-04) | 20% / 3 / 0.6 | 2×3 = 6, Trung bình | 0 |
| RA-03 | 40% / 6 / 2.4 | AR04 | 20% / 6 / 1.2 | 2×2 = 4, Trung bình | 1.2 |
| RA-04 | 60% / 3 / 1.8 | AR03 | 60% / 2 / 1.2 | 4×2 = 8, **Cao** | 0.6 |
| RA-05 | 20% / 3 / 0.6 | AR05 | 5% / 3 / 0.15 | 1×3 = 3, Thấp | 0.45 |
| RA-06 | 20% / 4 / 0.8 | AR06 | 5% / 4 / 0.2 | 1×4 = 4, Trung bình | 0.6 |
| RA-07 | 40% / 8 / 3.2 | AR07 | 20% / 6 / 1.2 | 2×3 = 6, Trung bình | 2.0 |
| RA-08 | 20% / 3 / 0.6 | (A21.1, A21.2) | 20% / 3 / 0.6 | 2×2 = 4, Trung bình | 0 |
| RA-09 | 60% / 5 / 3.0 | AR08 | 40% / 3 / 1.2 | 3×2 = 6, Trung bình | 1.8 |
| RA-10 | 40% / 5 / 2.0 | AR09 | 20% / 3 / 0.6 | 2×2 = 4, Trung bình | 1.4 |
| RA-11 | 20% / 5 / 1.0 | AR10 | 20% / 3 / 0.6 | 2×2 = 4, Trung bình | 0.4 |
| RA-12 | 20% / 4 / 0.8 | AR11 | 5% / 4 / 0.2 | 1×4 = 4, Trung bình | 0.6 |
| **Tổng** | **RE 19.2** | **23 ĐCN** | **RE 8.35** | Không còn rủi ro Rất cao | **10.85** |

RA-04 vẫn ở mức Cao trong đánh giá ban đầu vì lịch học và deadline môn khác là yếu tố bên ngoài: AR03 chỉ giúp xếp lịch tránh tuần cao điểm, không làm giảm xác suất. Rủi ro này tiếp tục được xử lý ở Task 2.10 (cân bằng tải) và Task 2.11 (thời gian đệm trước mốc).

#### 5.3. Quy tắc dùng quỹ dự phòng

- Quỹ **9 ĐCN** do PM giữ, chỉ chi cho **hành động dự phòng** ở mục 4 của Task 2.8 khi dấu hiệu kích hoạt đã xuất hiện và được ghi vào Weekly Log.
- Mỗi lần chi ghi: `RA-xx`, hành động, ĐCN đã dùng, người phê duyệt.
- Đã dùng > 50% quỹ trước Final Demo, hoặc một sự kiện cần > 4 ĐCN → leo thang lên Sponsor, cân nhắc Change Request.
- Task 2.11 quy đổi 9 ĐCN thành thời gian đệm đặt trước hai mốc 09/11/2026 và 07/12/2026 trong kế hoạch nguồn (theo biện pháp dự phòng của R-03 trong M1). V3.0 theo dõi quỹ 9 ĐCN riêng theo dấu hiệu kích hoạt, không rải vào từng hoạt động.

### 6. Cập nhật tiêu chí checkpoint

Không thêm checkpoint mới. Các CP hiện có bổ sung tiêu chí kiểm tra kết quả của `ARxx` và trạng thái `RA-xx` liên quan:

| Checkpoint | Bổ sung tiêu chí | Rủi ro kiểm soát |
|:--:|---|:--:|
| CP-02 | Có bảng lịch rảnh (AR03) làm đầu vào resource plan; sổ rủi ro RA-01–RA-12 đã được review | RA-04 |
| CP-03 | Đã chạy kiểm tra hợp đồng API (AR04) | RA-03 |
| CP-04 | Có báo cáo prototype SMTP (AR01); đã thử chuyển sang chế độ OTP dự phòng (AR02); checklist bảo mật PASS | RA-01, RA-02 |
| CP-05 | Unit test ca biên nộp trễ PASS (AR05); có kết quả kiểm thử upload sát hạn (AR06) | RA-05, RA-06 |
| CP-06 | Phản hồi Progress Check đã được ghi vào CIL để AR10 phân loại | RA-11 |
| CP-07 | Có quyết định từ prototype engine chấm (AR07); bảng điểm khớp dữ liệu mẫu | RA-07, RA-08 |
| CP-08 | Có kết quả diễn tập tích hợp (AR08); hồi quy MVP PASS | RA-09 |
| CP-09 | Đã chạy UAT thử (AR09); đủ người tham gia đã xác nhận | RA-10 |
| CP-11 | Đã diễn tập trên máy sạch (AR11); có video và môi trường dự phòng | RA-12 |

### 7. Đánh giá hiệu quả và giới hạn

- **Chi phí và lợi ích theo ĐCN:** 23 ĐCN ứng phó làm RE giảm 10.85 ĐCN. Tỷ lệ giảm RE trên chi phí từng biện pháp nằm trong khoảng 0.2–1.0, tức nếu chỉ tính công sức làm lại thì phần lớn biện pháp "lỗ".
- **Vì sao vẫn giữ:** RE theo ĐCN chỉ đo công sức làm lại. Nó không đo được hệ quả khi lỡ mốc cố định (CON-01 không dời được), khi UAT thiếu bằng chứng (CP-10 FAIL), hay khi demo thất bại trước Sponsor. Đây là các tác động không tuyến tính ở cột "Tác động mốc". Vì vậy nhóm quyết định theo **mức phơi nhiễm**: mọi rủi ro Rất cao/Cao trước ứng phó đều có biện pháp; rủi ro Trung bình chỉ có biện pháp khi chặn một mốc hoặc một OBJ; RA-02 và RA-08 được chấp nhận có kiểm soát.
- **Ứng viên cắt nếu thiếu nguồn lực ở Task 2.10:** AR10 (RE giảm 0.4) và AR05 (RE giảm 0.45). Cắt thì phải ghi lại RE tương ứng vào quỹ dự phòng.
- **Độ tin cậy số liệu:** P, ΔĐCN là ước lượng chuyên gia của nhóm theo thang M1, chưa có dữ liệu lịch sử. Sau Progress Check, PM hiệu chỉnh lại bằng dữ liệu thực tế trong Weekly Log của Increment 1.

### 8. Liên kết Task 2.10–2.12

- **Task 2.10:** gán người vào 62 hoạt động (51 + 11 `ARxx`) và vai trò chủ sở hữu `RA-xx`; trừ trước công suất cho `G02`; dùng bảng AR03 để cân bằng tải theo giờ rảnh.
- **Task 2.11:** lập lịch có xét nguồn lực trên 237 ĐCN; đặt thời gian đệm từ quỹ 9 ĐCN trước hai mốc; kiểm tra lại đường găng khi các `ARxx` dùng chung người với chuỗi chính.
- **Task 2.12:** kiểm tra nhất quán `PBS/PFD → Axx/Axx.n/ARxx → CP-xx → RA-xx → effort/schedule/cost`; đưa sổ rủi ro và quỹ dự phòng vào Project Baseline V1.0.

**Kết luận Task 2.7–2.9:** Mạng hoạt động được tinh chỉnh từ 30 thành 51 hoạt động kiểm soát được (3–8 ĐCN, tổng vẫn 214 ĐCN). Có 12 rủi ro cấp hoạt động được định lượng với tổng RE 19.2 ĐCN. Kế hoạch bổ sung 11 hoạt động ứng phó (23 ĐCN), đưa baseline lên **237 ĐCN**, cộng **9 ĐCN dự phòng** cho rủi ro còn lại (RE 8.35). Sau ứng phó không còn rủi ro Rất cao; RA-04 (thiếu giờ công) vẫn ở mức Cao và được chuyển tiếp sang Task 2.10–2.11.


## Cập nhật liên kết ngày 09/11/2026

Vai trò PM/BE-1/BE-2/FE/QA ở trên là trách nhiệm chức năng. Tên hiện hành theo [resource plan](resource-plan.md): PM Tuấn Cường, BE1 Văn Sĩ, BE2 Gia Khánh, FE Duy Khoa, QA Minh Quân theo phân công từ V2.0; thay phân công dự kiến trong M1 khi có khác biệt. Giữ nguyên scores/RE ước lượng ở bước 2.8–2.9, chưa coi là dữ liệu rủi ro đã đo. Availability mới nhất giữ 15h/người/tuần, không giảm công suất cố định; rủi ro mất giờ ngoài dự kiến vẫn được theo dõi theo R-03 của M1. [Mô hình 2.11](activity-network-gantt/schedule-cost.md) đã đưa AR vào predecessor, ghi riêng lịch S4 chuẩn bị hồi quy/UAT sớm và giữ cổng thực thi. Quỹ 9 ĐCN chưa thể tự đổi thành buffer ngày; dự phòng giờ được ước lượng riêng theo hành động, không có hệ số đổi cố định.


**Cơ sở nguồn ngày 09/11/2026:** [Milestone 1 v5 → định hướng kiến trúc → thiết kế backend/CSDL](source-alignment.md). Giữ 15 SCOPE, 3 OBJ, 5 EX và các mốc nguồn; phân biệt thiết kế với evidence thực hiện.
