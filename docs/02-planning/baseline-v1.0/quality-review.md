# Task 2.12(a) — Rà soát chất lượng kế hoạch

> Ngày rà soát tài liệu: 08/11/2026. Phạm vi: sản phẩm 2.1–2.9 trên `main` đã cập nhật, [nguồn lực](../resource-plan.md), [lịch và chi phí](../activity-network-gantt/schedule-cost.md). Đây là **kết quả review hồ sơ**, không phải biên bản kiểm thử hệ thống hoặc phê duyệt của PM/Sponsor.

## 1. Tiêu chí và kết quả review

| Tiêu chí kiểm tra | Bằng chứng / kết quả | Trạng thái | Việc cần làm trước khi khóa baseline |
|---|---|---|---|
| Phạm vi sản phẩm, trình tự | [PBS/PFD](../pbs-pfd.md) phân biệt `P4.1.1` MVP và `P4.1.2` full; FILE `P3.5.1` và QUIZ `P3.5.2`. MVP phải có OTP, tài liệu, tạo/nộp/chấm FILE. | Có trong nguồn | PM kiểm tra lại với Sponsor nếu phạm vi thay đổi tại Progress Check. |
| Hoạt động, tiền đề, điểm kiểm | [Task 2.4–2.6](../activity-network-checkpoints-effort.md) có A01–A30, CP-01–CP-12; [Task 2.7–2.9](../activity-refinement-risk-response.md) chuyển thành 51 hoạt động + 11 AR. Lịch giữ các điều kiện quan trọng AR và CP. | Đã đối chiếu ở mức hồ sơ | Ghi bằng chứng PASS/FAIL cho từng CP khi thực hiện; không tự coi CP đã PASS. |
| Công sức không đếm trùng | 214 + 23 = 237 ĐCN; 9 ĐCN dự phòng; tổng hạn mức 246 ĐCN. Bảng nguồn lực gán 62 ID đúng một chủ trì; `G02` nằm ngoài tổng. | Đạt về số học | Dùng actual giờ và ĐCN hoàn thành để cập nhật hằng tuần. |
| Nguồn lực và lịch khả thi | Có người chủ trì và cửa sổ mục tiêu, nhưng thiếu lịch rảnh/thi/việc khác và giờ còn lại theo ID; riêng `RA-04` vẫn ở mức cao trong Task 2.9. | **Chưa đạt để khóa lịch** | Hoàn thành `AR03`, nhập giờ ròng, hiệu chỉnh xung đột người dùng chung và tính lại ngày/đường găng. |
| Mốc và dự phòng | Nguồn cố định Progress Check 09/11/2026 và Final Demo 07/12/2026. 9 ĐCN chưa thể chuyển thành ngày đệm có cơ sở. | Có mốc, thiếu chứng minh đệm | Dùng tốc độ/giờ còn lại được nhóm xác nhận để tính đệm; báo Sponsor nếu vượt mốc. |
| Chi phí | Có cơ sở công sức 237 + 9 ĐCN. Chưa có đơn giá giờ công, báo giá và hóa đơn dịch vụ. | **Chưa đủ baseline tiền** | Xác nhận quy tắc quy tiền hoặc ghi rõ Sponsor chấp thuận chỉ theo công sức; điền chi phí tiền thực tế. |
| Truy vết yêu cầu và test | [PBS/PFD](../pbs-pfd.md) đòi `SCOPE-01..15 → API/test`; `docs/traceability-matrix.md` hiện rỗng. | **Chưa đạt** | Điền ma trận, review tại CP-03 và dùng trong CP-09/CP-10. |
| Nhất quán người phụ trách | Milestone 1 v5 và Task 2.8 quy định BE-1/BE-2/FE; `docs/architecture.md` lại gọi Minh Quân là FE và Gia Khánh là BE. Bảng phân công theo Milestone 1 v5/Task 2.8. | **Có xung đột nguồn** | PM xác nhận RACI thực tế và sửa tài liệu kiến trúc hoặc bảng phân công; ghi Change Log. |
| Chất lượng UAT | CP-09 kiểm kịch bản/dữ liệu/người tham gia; CP-10 do Sponsor chấp thuận kết quả. [PBS/PFD](../pbs-pfd.md) nêu `OBJ-01..03`, trong đó OBJ-01 ≥90% tìm/tải tài liệu dưới 60 giây. | Có tiêu chí, chưa có kết quả | Xác nhận cỡ mẫu, phương pháp đo; lưu PASS/FAIL, Defect Log, phép đo và chữ ký. |
| Phát hành và đóng | CP-11 kiểm gói release/demo, CP-12 kiểm Weekly Log và báo cáo kết thúc; AR11 diễn tập trước A28. | Có trình tự | Ghi bằng chứng thực tế và quyết định tại cổng. |

## 2. Cách kiểm soát chất lượng theo cổng

| Cổng | Người review / quyết định theo nguồn | Điều phải xuất trình | Nếu không đạt |
|---|---|---|---|
| CP-02 | Nhóm lập kế hoạch + PM; PM rà hồ sơ | PBS/PFD, mạng hoạt động, giả định, kế hoạch nền ban đầu | Sửa hồ sơ A03, review lại trước khi khóa |
| CP-03 | Reviewer kỹ thuật/DB/API/UI; PM sau review | ADR, schema/seed, OpenAPI, UI flows, ma trận SCOPE → API/test | Sửa đặc tả, truy vết và kiểm lại |
| CP-04–CP-05 | BE/FE/QA reviewers; PM sau review | Test auth, bảo mật OTP, luồng FILE đến chấm/feedback | Sửa lỗi, chạy lại test liên quan |
| CP-06 | QA + nhóm tích hợp; PM cổng MVP, Sponsor đánh giá Progress Check | MVP chạy, báo cáo test I1, trạng thái AR02/AR06 | Ghi FAIL/pending, thông báo tác động mốc |
| CP-07–CP-08 | Owners module, QA, tích hợp; PM sau review | QUIZ/thông báo/báo cáo, smoke và hồi quy MVP | Sửa lỗi chặn trước UAT |
| CP-09 | QA + PM; PM/Sponsor thống nhất | Ca UAT đủ SCOPE, dữ liệu, môi trường, người tham gia, cách đo OBJ | Dời phiên UAT hoặc bổ sung bằng chứng |
| CP-10 | QA + PM review; Sponsor/đại diện khách hàng chấp thuận | UAT PASS/FAIL, Defect Log, số đo OBJ, retest | Ghi từ chối, xử lý và xin nghiệm thu lại |
| CP-11–CP-12 | Nhóm tích hợp/QA/PM; PM/Sponsor theo cổng | Release/demo, log, báo cáo tổng kết | Sửa gói bàn giao hoặc báo cáo, review lại |

Nguồn chi tiết về reviewer, approver và thủ tục FAIL là [Task 2.5](../activity-network-checkpoints-effort.md). Người chủ trì hoạt động trong Task 2.10 **không tự thay thế người phê duyệt cổng**.

## 3. Kết luận review và hành động

Hồ sơ đã đủ cấu trúc để trình **review bản nháp Baseline V1.0**: có PBS/PFD, mạng, rủi ro, gán người, cửa sổ lịch, Gantt, logic đường găng, cơ sở công sức/chi phí, cổng chất lượng. Chưa đủ bằng chứng để ghi trạng thái **approved** hoặc khẳng định lịch và chi phí khả thi. Danh mục tồn tại cần PM theo dõi: `Q-01` giờ rảnh/thi + G02, `Q-02` ước lượng giờ còn lại từng ID và CPM, `Q-03` ma trận truy vết rỗng, `Q-04` xung đột vai trò trong kiến trúc, `Q-05` chi phí tiền, `Q-06` biên bản CP và thỏa thuận Sponsor. Mọi mục phải có owner, hạn xử lý và bằng chứng đóng trong Weekly Log/Change Log trước khi đổi trạng thái baseline.
