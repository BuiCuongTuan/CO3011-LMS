# Hồ sơ rà soát kế hoạch trước V3.0

> Hồ sơ đối chiếu lịch sử. [V1.0 gốc](../baseline-versions/Project-Baseline-V1.0.md) giữ lịch ban đầu. [V3.0](../baseline-versions/Project-Baseline-V3.0.md) áp dụng hạn nộp cuối **23:59 ngày 29/11/2026**. Các ngày bên dưới là số liệu tại lần rà 09/11, chỉ để đối chiếu.

Hồ sơ bổ sung theo đề gốc, không xác nhận baseline đã được chấp thuận trước đây. Task 2.12 cần agreement thật; tại lần rà 09/11 (Progress Check), phương án S4 dự kiến Final Demo 07/12 và hoàn tất hồ sơ 09/12. Hạn hiện hành là 23:59 ngày 29/11/2026 theo V3.0.

Cơ sở chính của kế hoạch: [Milestone 1 v5 và các tài liệu thiết kế](../source-alignment.md). Giữ nguyên Incremental Delivery, 15 SCOPE, 3 OBJ, 5 EX và mốc Final Demo 07/12 của M1 tại thời điểm rà; code hiện tại chỉ dùng đối chiếu mức hoàn thành.

## Bộ hồ sơ kiểm soát

| Cấu phần                    | Tài liệu                                                                                                                                                                                                             |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Đề gốc và Task 2.1–2.12     | [Checklist](../task-2-compliance.md); Assignment trang 4–7                                                                                                                                                           |
| PBS, 5 PD, PFD              | [2.1–2.3](../pbs-pfd.md)                                                                                                                                                                                             |
| Mạng, checkpoint, ĐCN       | [2.4–2.6](../activity-network-checkpoints-effort.md)                                                                                                                                                                 |
| Refinement và risk response | [2.7–2.9](../activity-refinement-risk-response.md), [risk index](../risk-register.md)                                                                                                                                |
| Nguồn lực hiện hành         | [Resource plan](../resource-plan.md)                                                                                                                                                                                 |
| Estimate, schedule và cost  | [Phương pháp](../activity-network-gantt/estimate-scenario.md), [schedule/cost](../activity-network-gantt/schedule-cost.md)                                                                                           |
| Dữ liệu tính toán           | [Lịch S4](../activity-network-gantt/schedule-S4.csv), [tải tuần](../activity-network-gantt/weekly-load-S4.csv), [CPM](../activity-network-gantt/cpm-remaining-S4.csv), [Gantt](../activity-network-gantt/gantt.html) |
| Traceability và quality     | [Ma trận](../../traceability-matrix.md), [quality review](quality-review.md), [UAT plan](uat-plan.md)                                                                                                                |
| Agreement / change control  | [Agreement](agreement.md), [Change Log](../../change-request-log.md)                                                                                                                                                 |

Ưu tiên nguồn: Assignment xác định yêu cầu bài tập; LMS xác định hạn; M1 v5 xác định SCOPE/OBJ và mốc nhóm đã ghi nhận; xác nhận PM ngày 09/11 thay vai trò dự kiến của Khoa sang FE; PBS/PFD xác định mã sản phẩm; 2.4–2.9 xác định mạng/ĐCN/risk; script và CSV là scenario lập ngày 09/11.

## Trị số trình review

| Chỉ số               | Giá trị / giới hạn                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Quy mô               | 214 ĐCN gốc + 23 ứng phó = 237; quỹ 9; hạn mức 246 ĐCN                                                                         |
| Toàn phạm vi giờ     | 281 chủ trì + 62 review + 10 hỗ trợ = 353h trực tiếp, chưa G02; không phải actual                                              |
| Remaining S4         | 71 chủ trì + 28 review + 10 hỗ trợ = 109h; 34 ID tiền đề chỉ là giả định chấp nhận                                             |
| G02 còn lại          | 5 tuần × 5 người × 1h = 25h; tổng còn lại 134h                                                                                 |
| Cost còn lại dự thảo | 134h gồm G02; dự phòng 18h; hạn mức công sức 152h. Kế hoạch mua mới 0 VND theo CON-03 và phương án local/open-source/free-tier |
| Availability         | 15h/người/tuần đã xác nhận; trừ G02 còn 14h đồng đều mỗi tuần, không giảm công suất cố định                                    |
| Progress Check       | Nguồn 09/11/2026; chưa tự xác nhận CP-06 PASS                                                                                  |
| Final Demo           | Nguồn M1 07/12/2026; S4 demo 07/12/2026, hoàn tất hồ sơ/closure 09/12/2026. Thay bằng V3.0: demo 28/11, nộp **29/11/2026**     |
| Closure              | S4: hoàn tất hồ sơ 09/12/2026. Hiện hành theo V3.0: hạn nộp cuối 23:59 ngày 29/11/2026                                         |

Chi phí chính là công sức theo M1 mục 3.3; không đặt đơn giá lương hay hạn mức mua dịch vụ. 0 VND là kế hoạch không mua mới theo phương án local/free-tier, không phải kết luận actual bằng 0. Quỹ 9 ĐCN và 18h là hai ước lượng riêng; chưa có actual trước 09/11 nên remaining không thay baseline lịch sử toàn dự án.

## Điều kiện phát hành V1.0-approved

1. Owners review thời gian còn lại, phân công BE, giờ/ngày và availability; đối chiếu code/test/evidence. Các ID đầu vào S4 có kết quả thật hoặc được lên lịch bổ sung.
2. Team/client thống nhất lịch và cách bảo vệ mốc demo và hạn nộp của phiên bản đang áp dụng (hiện là V3.0, hạn 29/11). Không tự nâng 15h/tuần hoặc dời hạn nguồn. Review các cạnh S4; regression vẫn sau integration, UAT vẫn sau regression/readiness.
3. QA review ma trận và quality arrangements. Không đánh PASS cho test rỗng/code stub; không bắt buộc hoàn thành toàn bộ UAT tương lai trước khi phê duyệt kế hoạch.
4. PM/Sponsor thống nhất cơ sở công sức, phương án local/free-tier và quỹ dự phòng; nếu cần mua dịch vụ, phải ghi chi phí và ngày dự kiến bằng Change Request. Nếu cần baseline toàn dự án, bổ sung hồ sơ gốc/actual trước 09/11 có nguồn.
5. Lưu agreement thật, ý kiến/điều kiện/quyết định, commit/hash và ngày hiệu lực. Chỉ đổi trạng thái khi các điều kiện được đáp ứng.

**Hạn nộp toàn bộ dự án:** 23:59 ngày 29/11/2026 theo [V3.0](../baseline-versions/Project-Baseline-V3.0.md) và [CR-29-11](../../03-monitoring/change-requests/CR-29-11-deadline.md). Tại lần rà 09/11, phương án S4 dự kiến demo 07/12 và hoàn tất log/closure/hồ sơ 09/12. Lịch M1 trước đó vẫn được lưu để đối chiếu, không dùng ngày planned thay actual.

Bản rà này từng dự kiến release/rehearsal 02/12, buffer 03–04/12, demo 07/12, A29 07–08/12 và A30 08–09/12. Reviewer tham gia trong pha V với đủ giờ riêng, không chờ owner xong mới bắt đầu review; A26 vẫn tách quyết định sau UAT.
