# Task 2.11 - Lịch và cơ sở chi phí theo Milestone 1

Nguồn kế hoạch S4 lập ngày **09/11/2026**. Lịch các phiên bản nộp xem tại [V2.0](../baseline-versions/Project-Baseline-V2.0.md) và [V3.0](../baseline-versions/Project-Baseline-V3.0.md). Căn cứ chính: [Milestone 1 v5 và các tài liệu kiến trúc/backend/CSDL](../source-alignment.md). M1 mục 2.5 CON-01 và 8.3 xác định Incremental Delivery: **MVP/FILE cho 09/11/2026**, full gồm QUIZ/allowLate/in-app/report/gradebook cho **07/12/2026**. Các mốc này giữ nguyên; ngày forecast không thay deadline. Yêu cầu hình thức Task 2.11 lấy từ Assignment trang 4.

## 1. Công suất và cách sử dụng scenario

Mỗi người **15h/tuần**, trừ **1h G02** cho họp/log/risk theo M1 mục 7.4, còn **14h** hoạt động/peer review/hỗ trợ. Phân đều thứ hai–thứ sáu 2,8h/ngày; không giảm công suất cố định ở bất kỳ tuần nào, không mặc nhiên làm cuối tuần. Vai trò FE là Khoa theo xác nhận hiện hành của PM.

Hạn nộp toàn bộ dự án/hồ sơ là **09/12/2026** theo PM; giữ demo **07/12** của M1. S4 là kế hoạch được chọn để tổ chức công việc.

S0/S1 là đối chứng nếu xây mới, không phải baseline thay cho dự án đã khởi tạo từ M1. S2/S3/S4 ước lượng phần còn lại ngày 09/11 trên phạm vi M1; điều kiện đầu vào là 34 ID lập kế hoạch/MVP đã được chấp nhận. Chưa có evidence cho mọi ID thì không coi điều kiện đó là actual hoàn thành. Danh sách đầy đủ ở `model-summary.json` và các dòng `ASSUMED_ACCEPTED_PRE_START` có ngày actual trống.

| Scenario | Điều kiện | Chủ trì còn lại | Review | Hỗ trợ | Forecast demo | Forecast closure |
|---|---|---:|---:|---:|---|---|
| S0 | Đối chứng xây mới toàn bộ 62 ID, không thay kế hoạch M1 | 281h | 62h | 10h | 2027-03-03 | 2027-03-08 |
| S1 | MVP đạt, giả sử I2 phải xây mới | 117h | 28h | 10h | 2026-12-31 | 2027-01-06 |
| S2 | MVP đạt; remaining theo code/thiết kế, mạng chuẩn | 71h | 28h | 10h | 2026-12-14 | 2026-12-17 |
| S3 | Như S2; song song theo hợp đồng API và chuẩn bị test/UAT sớm | 71h | 28h | 10h | 2026-12-09 | 2026-12-14 |
| S4 | Kế hoạch hiện hành: review độc lập trong pha V, không giảm effort | 71h | 28h | 10h | 2026-12-07 | 2026-12-09 |

S3 giữ nguyên effort và đầy đủ 15 SCOPE. Theo thiết kế backend, UI soạn câu hỏi chỉ cần authoring API: **A18.3 sau A18.1**; API nộp quiz cần engine: **A19.1 sau A18.2**; UI làm bài đợi cả **A19.1 và A18.3**. Chuẩn bị regression A23.1 sau MVP; chạy regression A23.2 vẫn đợi A22.3. Chuẩn bị môi trường A25.1 sau A24; chạy UAT A25.2 vẫn đợi A23.3 và AR09. Đây là đề xuất dependency để review theo ranh giới module/Incremental Delivery, không tự công bố đã approved; xem CR-T2-02 và source alignment.

**Phương án hiện hành S4:** giữ đủ effort và dependency của S3, bố trí 1h peer review **ngay trong giờ kiểm chứng/sửa lỗi V của owner**. Reviewer khác người và phải có nội dung đủ kiểm; successor chỉ bắt đầu sau khi cả owner/reviewer hoàn tất. A26 vẫn là quyết định độc lập sau UAT. Không bỏ kiểm thử, giảm effort hoặc tăng 15h/người/tuần.

**Demo 07/12; log, closure và hồ sơ nộp hoàn tất 09/12/2026**, đáp ứng hạn nộp toàn dự án PM vừa xác nhận. Khoảng 03–04/12 để dự phòng kỹ thuật trước demo; 08–09/12 hoàn thiện bộ nộp. Xem [đối chiếu đường Gantt](gantt-alignment.md). Lịch còn phụ thuộc inputs/estimates và lịch hẹn Sponsor/người UAT được xác nhận; không phải báo cáo actual.

## 2. Ngày từng ID còn lại của S4

[CSV đủ 62 ID và predecessor](schedule-S4.csv), [Gantt S4 và các phương án đối chiếu](gantt.html), [tải nguồn lực](weekly-load-S4.csv). Bảng sau chỉ hiển thị 28 ID còn lại; 34 ID có điều kiện không bị xóa khỏi hồ sơ.

| ID | Owner | Bắt đầu kế hoạch | Kết thúc kế hoạch |
|---|---|---|---|
| A24 | QA | 2026-11-10 | 2026-11-11 |
| AR07 | BE2 | 2026-11-09 | 2026-11-09 |
| A18.1 | BE2 | 2026-11-09 | 2026-11-10 |
| A18.2 | BE2 | 2026-11-10 | 2026-11-10 |
| A18.3 | FE | 2026-11-10 | 2026-11-11 |
| A19.1 | BE2 | 2026-11-10 | 2026-11-11 |
| A20 | BE2 | 2026-11-16 | 2026-11-18 |
| A19.2 | FE | 2026-11-11 | 2026-11-12 |
| A21.1 | BE1 | 2026-11-12 | 2026-11-16 |
| AR08 | BE1 | 2026-11-18 | 2026-11-19 |
| AR09 | QA | 2026-11-12 | 2026-11-12 |
| AR10 | PM | 2026-11-10 | 2026-11-10 |
| A21.2 | FE | 2026-11-16 | 2026-11-18 |
| A22.1 | BE1 | 2026-11-19 | 2026-11-20 |
| A22.2 | BE1 | 2026-11-20 | 2026-11-20 |
| A22.3 | QA | 2026-11-23 | 2026-11-23 |
| A23.1 | QA | 2026-11-09 | 2026-11-09 |
| A23.2 | QA | 2026-11-23 | 2026-11-25 |
| A23.3 | QA | 2026-11-25 | 2026-11-25 |
| A25.1 | QA | 2026-11-11 | 2026-11-12 |
| A25.2 | QA | 2026-11-25 | 2026-11-26 |
| A25.3 | QA | 2026-11-26 | 2026-11-27 |
| A26 | PM | 2026-11-30 | 2026-11-30 |
| A27 | PM | 2026-11-30 | 2026-12-01 |
| AR11 | QA | 2026-12-01 | 2026-12-02 |
| A28 | PM | 2026-12-07 | 2026-12-07 |
| A29 | PM | 2026-12-07 | 2026-12-08 |
| A30 | PM | 2026-12-08 | 2026-12-09 |

Ngày là kế hoạch, không phải actual. CSV kiểm predecessor bằng ô 0,2h và `finish_slot_exclusive`, nên các công việc cùng ngày chỉ hợp lệ nếu thứ tự ô đúng. Demo giữ 2h liên tục cùng ngày cho cả nhóm; UAT có phiên chung 1h với developers, các giờ QA khác để chuẩn bị/ghi nhận và retest. Giờ Sponsor/người tham gia ngoài nhóm cần thống nhất trước cổng.

## 3. Milestone và quality gates

| Mốc/cổng | Thời điểm / điều kiện | Evidence cần có |
|---|---|---|
| CP-06 / Progress Check | Deadline M1 09/11 | MVP OTP/môn/tài liệu/FILE/chấm; A17, AR02/AR06 và quyết định thật |
| CP-07 | Sau A18–A21 | QUIZ, in-app và report/gradebook đủ scope; reviewer độc lập |
| CP-08 | Sau A23.3 | Báo cáo hồi quy, lỗi Critical/High được xử lý |
| CP-09 | Sau A23.3/A24/AR09, trước A25.2 | Bộ UAT/SCOPE/OBJ, dữ liệu, phương pháp đo và người tham gia đã thống nhất |
| CP-10 | Sau A26 | Sponsor chấp nhận kết quả UAT; không chỉ PM hoàn thành giờ công |
| CP-11 / Final Demo | Deadline M1 07/12; kế hoạch S4 07/12 | A27/AR11, release chạy máy sạch, nhóm và Sponsor tham gia |
| CP-12 | Sau A30; hạn hoàn tất/nộp S4 09/12 | Logs, closure/lessons và checklist bộ nộp; hạn 09/12 theo xác nhận PM |

MVP không phụ thuộc quiz/in-app/report. Full phải kế thừa MVP và đủ phạm vi M1 trước nghiệm thu. Chưa có evidence thì CP vẫn Planned/Pending.

## 4. Phân tích mạng

CPM mạng chuẩn toàn phạm vi: **229 giờ công suất lịch** đến closure; [bảng ES/EF/LS/LF/float](cpm-logical.csv). CPM remaining S4: **52 giờ công suất lịch**; [bảng còn lại](cpm-remaining-S4.csv). Không dùng tổng giờ-người của nhiều người làm duration.

Chuỗi găng logic remaining S4 (float = 0): `AR07 → A18.1 → A18.2 → A19.1 → A19.2 → A21.1 → A21.2 → A22.1 → A22.2 → A22.3 → A23.2 → A23.3 → A25.2 → A25.3 → A26 → A27 → AR11 → A28 → A29 → A30`.

CPM chưa xét tranh chấp người/chờ Sponsor/mốc release demo. Lịch nguồn lực kiểm riêng từng ô owner/reviewer/support, không trùng công suất; kết quả không được gọi là “CPM đã tính cả mọi ràng buộc”. Dữ liệu [reservations](resource-reservations-S4.csv) cho phép đối chiếu tải, kể cả hỗ trợ UAT/demo.

## 5. Cost baseline theo CON-03 và M1 mục 3.3

Dự án học thuật, không có ngân sách thương mại. Chi phí chính là công sức 5 thành viên; ưu tiên open-source, Docker cục bộ và free-tier. Chi phí được trình bày bằng giờ-người; tài liệu nguồn không quy định đơn giá nhân công hoặc ngân sách mua dịch vụ. Không tính NPV/IRR khi không có dòng tiền thương mại, phù hợp M1 mục 3.3.

| Khoản | Cơ sở | Công sức kế hoạch | Tiền mặt mua mới |
|---|---|---:|---:|
| Chủ trì remaining | 28 ID theo đầu ra thiết kế/hiện trạng | 71h | 0 VND |
| Peer review | 1h/ID, khác owner | 28h | 0 VND |
| Hỗ trợ UAT/demo | Developers/QA được giữ giờ trong lịch | 10h | 0 VND |
| **Công việc trực tiếp** | 71 + 28 + 10 | **109h** | **0 VND** |
| G02 | 5 tuần có công việc × 5 người × 1h | 25h | 0 VND |
| **Baseline công sức còn lại trước dự phòng** | Trực tiếp + G02 | **134h** | **0 VND** |
| Dự phòng rework đề xuất | BE1/BE2/FE/QA mỗi vai trò 4h, PM 2h | 18h | 0 VND |
| **Hạn mức công sức remaining đề xuất** | Baseline + dự phòng | **152h** | **0 VND** |

0 VND là **kế hoạch không mua mới** theo phương án chạy local/Docker và dùng tài nguyên sẵn có/free-tier, không khẳng định đã kiểm mọi quota hay actual chi tiêu bằng 0. Nếu cần nâng gói dịch vụ, PM phải ghi nhu cầu/báo giá/tác động và xin quyết định trước khi cập nhật cost baseline; không tự phát sinh mua. Chưa có actual trước 09/11 nên bảng remaining không thay chi phí thực tế toàn dự án.

Theo quy mô: 214 ĐCN gốc + 23 ĐCN AR = 237 ĐCN; quỹ 9; hạn mức 246 ĐCN. Theo ước lượng giờ độc lập toàn phạm vi: 281h chủ trì + 62h review + 10h hỗ trợ = 353h trực tiếp, chưa gồm G02 lịch sử. Không cộng 353h với remaining 109h; không đổi 1 ĐCN thành số giờ cố định. 18h dự phòng là estimate hành động riêng, không phải phép đổi 9 ĐCN. Quỹ chỉ dùng khi trigger có thật và được ghi log; buffer 03–04/12 dành cho rework nhỏ, không bảo đảm hấp thụ toàn bộ mọi rủi ro.

### Phân kỳ công sức remaining

| Tuần bắt đầu | Trực tiếp | G02 | Tổng giờ | Tiền mặt mua mới |
|---|---:|---:|---:|---:|
| 2026-11-09 | 37h | 5h | 42h | 0 VND |
| 2026-11-16 | 25h | 5h | 30h | 0 VND |
| 2026-11-23 | 22h | 5h | 27h | 0 VND |
| 2026-11-30 | 8h | 5h | 13h | 0 VND |
| 2026-12-07 | 17h | 5h | 22h | 0 VND |

[CSV phân kỳ](cost-phasing-S4.csv) là baseline công sức theo thời gian; tiền mặt dự kiến không mua mới. Từng người ghi actual/remaining riêng trong Weekly Log; không dùng 0 cho số giờ chưa ghi.

## 6. Căn cứ kỹ thuật và phần còn mở

- Report/in-app nằm trong thiết kế M1/backend/DB dù một số file hiện còn rỗng. A20/A21.1/A21.2 giữ 6h chủ trì/ID cho triển khai/tích hợp, không loại khỏi scope hoặc giả định chỉ review nhỏ.
- Các nhóm khác có code/test source nên remaining là estimate rà soát/sửa, chưa phải PASS. `activity-estimates.csv` có `source_refs` và `estimation_basis`; owners cần review giờ theo đầu ra, không viện M1 làm nguồn cho con số giờ do người soạn đề xuất.
- Khác biệt 13 bảng lõi/15 bảng hiện hành, 41 thao tác trong thiết kế gốc, 46 ở bản rà 09/11 và 52 ở bản hiện hành và Prisma/pg được ghi ở [source alignment](../source-alignment.md), không tự sửa cam kết M1 theo số file.
- Sensitivity trong `model-summary.json` so sánh M/P của S2/S3/S4, giữ công suất 14h ròng mỗi tuần; giữ mức công suất cố định trong phép so sánh. Đây không phải xác suất trễ được đo.
- Trước khi khóa: review inputs/remaining, giờ hẹn UAT/Sponsor, lịch giữ demo 07/12 và hoàn tất/nộp 09/12, cost theo CON-03 và team/client agreement. Giữ deadline và lịch sử; không lấy ngày forecast làm mốc mới.
