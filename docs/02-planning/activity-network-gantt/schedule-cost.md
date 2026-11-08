# Task 2.11 — Lịch nguồn lực và cơ sở chi phí

> Tình trạng: **lịch mục tiêu có điều kiện, chưa là lịch khả thi đã phê duyệt**. Lập ngày 08/11/2026 theo [PBS/PFD](../pbs-pfd.md), [mạng/checkpoint](../activity-network-checkpoints-effort.md), [hoạt động và rủi ro](../activity-refinement-risk-response.md), [kế hoạch nguồn lực](../resource-plan.md). Hai ngày 09/11 và 07/12/2026 là mốc cố định trong nguồn. Các ngày còn lại dưới đây là **đề xuất điều hành**, không phải số liệu lịch sẵn có trên GitHub.

## 1. Phụ thuộc và mốc

| Cổng / hoạt động | Điều kiện vào | Đầu ra / cổng tiếp theo |
|---|---|---|
| `CP-02` / `A03.1–A03.3` | `G01`, `AR03` trước `A03.2` | Hồ sơ kế hoạch được review; `A03.3` lập chi phí và chất lượng |
| `CP-03–CP-05` | Thiết kế `A06–A09`, OTP `A10`, FILE `A11–A15` cùng `AR01`, `AR04`, `AR05` | Thiết kế và module đạt tiêu chí để tích hợp MVP |
| `CP-06` | `A16`, `A17`, `AR02`, `AR06` | MVP `P4.1.1`, báo cáo test cho Progress Check **09/11/2026** |
| `CP-07` | `A18–A21`, `AR07`; kiểm tra riêng từng module | Increment 2 sẵn để ghép, nhánh này có thể chạy song song Increment 1 nếu predecessor cho phép |
| `CP-08` | `A22.1–A22.3`, `A23.1–A23.3`, `AR08`, `AR10` | Bản tích hợp đầy đủ và báo cáo hồi quy |
| `CP-09` | `A23`, `A24`, `AR09` trước `A25.1` | Sponsor và PM thống nhất kế hoạch UAT, dữ liệu và cách đo |
| `CP-10` | `A25.1–A25.3`, `A26` | Sponsor/đại diện khách hàng chấp thuận kết quả UAT |
| `CP-11` | `A27`, `AR11`, `A28` | Final Demo **07/12/2026** và bàn giao |
| `CP-12` | `A29`, `A30`, `G02` | Báo cáo kết thúc và nghiệm thu cuối |

`AR01–AR06` và `A03.1–A17` nằm trên nhánh điều kiện của MVP. Vì 09/11/2026 là ngày kế tiếp thời điểm lập lịch, **không tự ghi các hoạt động này là đã hoàn thành**: PM phải kiểm tra commit, test report, biên bản CP-01–CP-06 và trạng thái `ARxx` trước khi báo Progress Check. Nếu thiếu bằng chứng, đánh dấu cổng FAIL hoặc pending và báo Sponsor tác động; không ghi ngày hoàn tất hồi tố.

## 2. Lịch mục tiêu để nhóm hiệu chỉnh

| Giai đoạn | Bắt đầu đề xuất | Kết thúc đề xuất | ID chính / owner đầu mối | Điều kiện để giữ cửa sổ |
|---|---|---|---|---|
| Xác minh MVP và Progress Check | 09/11 | 09/11 | `A17`, `CP-06` — QA/PM | Có bằng chứng hoàn thành `A16`, `A17`, `AR02`, `AR06` và MVP chấm FILE |
| Chốt phản hồi, prototype QUIZ | 10/11 | 11/11 | `AR10` — PM; `AR07` — BE-2; `A24` — QA có thể bắt đầu sớm | `AR10` sau `A17`; `AR07` sau `A07.3` và `A08.3` |
| Xây QUIZ, lịch sử và thông báo | 12/11 | 19/11 | `A18.1–A18.3`, `A19.1–A19.2`, `A20` — BE-2/FE | Theo thứ tự bên trong nhánh; `A20` có thể làm song song nếu predecessor hợp lệ |
| Báo cáo/bảng điểm, review module | 18/11 | 20/11 | `A21.1–A21.2`, `CP-07` — BE-1/FE/QA | `A21.1` chỉ sau `A14.2`, `A15`, `A19.2`; đủ review CP-07 |
| Tích hợp đầy đủ và hồi quy | 20/11 | 25/11 | `AR08`, `A22.1–A22.3`, `A23.1–A23.3`, `CP-08` — BE-1/QA | `A22.1` sau `A17`, `A19.2`, `A20`, `A21.2`, `AR08`, `AR10` |
| Chuẩn bị và pilot UAT | 23/11 | 26/11 | `A24`, `AR09`, `CP-09` — QA/PM | Pilot sau `A17` và `A24`; CP-09 đợi CP-08 và kế hoạch đã thống nhất |
| UAT và ghi lỗi/kiểm lại | 26/11 | 01/12 | `A25.1–A25.3` — QA; BE/FE xử lý lỗi | `A25.1` sau `A23.3`, `A24`, `AR09`; người tham gia có lịch thật |
| Xác nhận UAT | 02/12 | 02/12 | `A26`, `CP-10` — PM điều phối, Sponsor quyết định | Có kết quả PASS/FAIL, Defect Log và đo OBJ; nếu FAIL phải lên lịch lại |
| Gói release và diễn tập | 03/12 | 04/12 | `A27`, `AR11` — PM/QA và nhóm | `AR11` sau `A27`; kiểm tra Docker/máy sạch và phương án dự phòng |
| Cửa sổ điều hành đề xuất | 04/12 | 04/12 | PM | Chỉ dùng nếu lịch thực tế cho phép; **không phải phép quy đổi của 9 ĐCN dự phòng** |
| Final Demo / bàn giao | 07/12 | 07/12 | `A28`, `CP-11` — cả nhóm; PM chủ trì | `AR11` và `A27` đã xong; Sponsor tham gia |
| Đóng dự án | 08/12 | 10/12 | `A29`, `A30`, `CP-12` — PM/cả nhóm | Cửa sổ đề xuất, không phải hạn nguồn; chờ nghiệm thu cuối |

**Cách đọc ngày:** ngày bắt đầu/kết thúc là cửa sổ mục tiêu của *nhóm việc*, không thay thế ngày của từng ID. Việc 20/11 vừa hoàn thành CP-07 vừa bắt đầu ghép chỉ hợp lệ nếu kiểm tra/approval hoàn tất trước khi ghép. `A24` có thể chạy sớm, nhưng `A25` không thể bắt đầu trước CP-08/CP-09. Ngày 04/12 là cửa sổ quản lý tự đề xuất, chưa được chứng minh đủ để hấp thụ 9 ĐCN. Thứ bảy/chủ nhật 05–06/12 không được mặc nhiên tính là ngày làm việc.

```mermaid
gantt
    title Lịch mục tiêu có điều kiện (ngày đề xuất, không phải baseline đã duyệt)
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    section Mốc
    Progress Check CP-06 :milestone, m1, 2026-11-09, 0d
    Final Demo CP-11 :milestone, m2, 2026-12-07, 0d
    section Increment 2
    Phản hồi và prototype :2026-11-10, 2d
    QUIZ và thông báo :2026-11-12, 8d
    Báo cáo và CP-07 :2026-11-18, 3d
    Tích hợp và CP-08 :2026-11-20, 6d
    section Nghiệm thu
    Kịch bản và pilot UAT :2026-11-23, 4d
    UAT :2026-11-26, 6d
    CP-10 :milestone, m3, 2026-12-02, 0d
    Release và diễn tập :2026-12-03, 2d
```

## 3. Mạng, đường găng và giới hạn tính toán

Chuỗi phụ thuộc **ứng viên găng** từ QUIZ đến demo là `AR07 → A18.1 → A18.2 → A18.3 → A19.1 → A19.2 → A21.1 → A21.2 → A22.1 → A22.2 → A22.3 → A23.1 → A23.2 → A23.3 → A25.1 → A25.2 → A25.3 → A26 → A27 → AR11 → A28`. Các nhánh `A20`, `AR08`, `AR10` đi vào `A22.1`; `A24`, `AR09` đi vào UAT; chúng có thể trở thành găng nếu về muộn. Cổng CP và các owner dùng chung (BE-1, BE-2, FE, QA, PM) có thể làm dịch đường găng. Đây là **phân tích logic**, chưa phải kết quả CPM định lượng. Chưa có giờ còn lại/ID và lịch rảnh/tuần nên không thể tính ES/EF/LS/LF, float, độ dài đường găng hoặc khẳng định ngày 07/12 khả thi. Điền dữ liệu ở [phụ lục ước lượng](estimate-scenario.md), lập lịch có xét owner, rồi tính lại mạng trước khi xin phê duyệt baseline.

## 4. Cơ sở chi phí

| Khoản | Cơ sở hiện có | Giá trị kế hoạch | Ghi chú |
|---|---|---:|---|
| Công sức tạo sản phẩm sau tinh chỉnh | Task 2.7 | 214 ĐCN | Đã gồm kiểm tra thông thường trong gói việc nguồn |
| Ứng phó rủi ro | Task 2.9 | 23 ĐCN | 11 hoạt động riêng, không đếm hai lần |
| **Cơ sở công sức trực tiếp** | 214 + 23 | **237 ĐCN** | Theo [phân công](../resource-plan.md) |
| Dự phòng rủi ro còn lại | Task 2.9, RE còn 8,35 làm tròn | 9 ĐCN | PM quản lý, giải ngân theo rủi ro/Change Log |
| **Hạn mức công sức dự kiến** | 237 + 9 | **246 ĐCN** | Không tự xem là 246 giờ hoặc tiền |
| Chi phí tiền mặt | Chưa có đơn giá, hóa đơn, giới hạn miễn phí đã xác nhận | Chờ xác nhận | Không ghi 0 VND khi chưa đối chiếu dịch vụ thực dùng |
| Chi phí lao động quy tiền | Chưa có giờ và đơn giá theo người | Chờ tính | `Σ(giờ ước lượng × đơn giá)` nếu môn học yêu cầu quy tiền |

PM ghi riêng **planned ĐCN**, actual giờ/chi phí, committed chi phí, dự báo còn lại và quỹ dự phòng đã dùng mỗi tuần. Không trừ 9 ĐCN để che việc vượt 237 ĐCN. Nếu một rủi ro kích hoạt, ghi mã RA, hoạt động phát sinh, số ĐCN được duyệt, thay đổi lịch và người phê duyệt. Mốc, chi phí tiền và đường găng chỉ được khóa khi [các điều kiện baseline](../baseline-v1.0/README.md) được đáp ứng.
