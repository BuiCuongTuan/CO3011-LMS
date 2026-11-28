# Task 2 - Đối chiếu đề gốc và hướng dẫn review

Ngày cập nhật: **09/11/2026**. Nguồn yêu cầu: `CO3011_Assignment_2026 (1).pdf` trong folder QLDAPM, trang 4 (Task 2), trang 5 (Mandatory Traceability), trang 6 (Assessment), trang 7 (Submission và AI). Không tự gán hạn Milestone 2 vì đề nói ngày cụ thể do LMS công bố.

Đề yêu cầu **ít nhất 5 PD**; hồ sơ hiện có 5 PD nên đáp ứng số lượng. Đề không bắt buộc mô tả toàn bộ sản phẩm bằng PD riêng. Đề không yêu cầu toàn bộ UAT đã thực thi ở Task 2; Task 2 cần kế hoạch chất lượng và thỏa thuận baseline. Bằng chứng UAT thực tế thuộc giai đoạn thực thi.

| Mục | Yêu cầu của đề (diễn giải) | Hồ sơ / bằng chứng | Đánh giá ngày 09/11 |
|---|---|---|---|
| 2.1 | PBS, phân biệt deliverable và intermediate | [PBS/PFD](pbs-pfd.md) | Có |
| 2.2 | Ít nhất 5 PD, đủ 7 trường | [5 PD](pbs-pfd.md#task-22-bảng-mô-tả-sản-phẩm-product-descriptions--pds) | Có |
| 2.3 | PFD, dependency và instance cụ thể | [PFD](pbs-pfd.md); tách FILE/QUIZ, MVP/full | Có |
| 2.4 | Activity dẫn xuất từ sản phẩm, tên động từ + danh từ, mạng lý tưởng | [2.4–2.6](activity-network-checkpoints-effort.md) | Có |
| 2.5 | Checkpoint: kiểm gì, ai review/approve, xử lý FAIL | CP-01–CP-12 trong [2.5](activity-network-checkpoints-effort.md) | Có kế hoạch; không tự đánh PASS |
| 2.6 | Bottom-up effort, phương pháp, giả định; phân biệt elapsed time | B/T/V 214 ĐCN và [ước lượng giờ từng ID](activity-network-gantt/estimate-scenario.md) | Đã bổ sung giờ; chờ owner review |
| 2.7 | Tách hoạt động dài, gộp việc quá ngắn | [2.7–2.9](activity-refinement-risk-response.md), 51 hoạt động sau tinh chỉnh | Có; kích thước ĐCN cần kiểm lại bằng giờ thực tế |
| 2.8 | Risk cấp hoạt động: likelihood, impact, owner, reduction và contingency | RA-01–RA-12, owner theo vai trò; [gán người hiện tại](resource-plan.md) | Có; định lượng là ước lượng |
| 2.9 | Đưa công việc ứng phó vào mạng và effort | 11 AR, 23 ĐCN, các cạnh AR được đưa vào CSV | Có |
| 2.10 | Nguồn lực thực tế, part-time, thi/việc ngoài, nguồn lực chung; lịch khả thi | [Nguồn lực](resource-plan.md), lịch S2/S4 và tải từng tuần | Đã tính tải S4: demo 07/12, closure/hồ sơ 09/12; còn cần xác nhận inputs/estimates |
| 2.11 | Schedule và cost baseline: ngày từng activity, dependency, milestone, Gantt, critical path | [Lịch/chi phí](activity-network-gantt/schedule-cost.md), CSV, CPM, Gantt HTML | Có bản tính để review; cần quyết định xử lý mốc |
| 2.12 | Review chất lượng, team/client agreement, thiết lập V1.0 | [Baseline](baseline-v1.0/README.md), [quality review](baseline-v1.0/quality-review.md), [agreement](baseline-v1.0/agreement.md) | Bản nháp đầy đủ cấu phần; **chưa có agreement thật** |
| Truy vết bắt buộc | Objective → product → activity → resource → risk → test → checkpoint | [Ma trận](../traceability-matrix.md) | Đã điền 15 SCOPE; liên kết test chưa đồng nghĩa PASS |

## Những việc còn phải xác nhận để hoàn thành Task 2

1. PM và owners xác nhận effort còn lại, các đầu vào đã đạt và công suất giờ trong ngày; không dùng code hiện có thay cho biên bản PASS.
2. Review S4: giữ đủ effort, đồng thời hóa peer review với pha V và chuẩn bị test/UAT sớm theo dependency; demo 07/12, closure/hồ sơ 09/12. Backend báo cáo/thông báo vẫn nằm trong scope bắt buộc. Kiểm inputs/estimates trước khi nhóm xác nhận baseline.
3. Review baseline công sức và quỹ dự phòng; tiền mặt kế hoạch 0 VND theo phương án local/free-tier của CON-03, không tự gán đơn giá nhân công hoặc mua dịch vụ.
4. Lưu ý kiến thật của nhóm và Sponsor vào agreement; chỉ khi đó mới phát hành V1.0-approved.

## Phân biệt estimate, actual và lịch sử

Các ước lượng giờ và scenario mới được lập **09/11/2026** để review kế hoạch hiện tại; không phải kế hoạch đã tồn tại từ tháng 9/10, không phải actual, và không thay thế baseline đã được phê duyệt trước đây nếu nhóm có bản đó. Bản tài liệu trước chỉnh sửa được lưu trong `baseline-v1.0/archive/pre-review-2026-11-09.json` kèm SHA-256. Các mốc 09/11 và 07/12 lấy từ Milestone 1 v5; cần kiểm lại thông báo LMS vì PDF không ấn định các ngày này.

AI hỗ trợ phiên rà soát này: **OpenAI Codex**, dùng để đối chiếu đề, phát hiện mâu thuẫn, lập ma trận, soạn tài liệu và tính scenario/CPM. Nhóm chịu trách nhiệm review các giả định và bảo vệ quyết định khi viva; chưa có tuyên bố tất cả thành viên đã review.

Cơ sở lập kế hoạch nghiệp vụ: [Milestone 1 v5 và tài liệu kiến trúc/backend/CSDL](source-alignment.md). Lịch hiện hành dùng 15h/người/tuần, không giảm công suất cố định; S0/S1 chỉ là đối chứng xây mới, không thay kế hoạch Incremental Delivery của M1.


## Cập nhật bộ hồ sơ ngày 24/11/2026

CSV liên kết đã được tái tạo đầy đủ; validator kế hoạch đạt 62 ID/5 lịch/CPM/công suất/links. Notification và report có implementation, nên các ghi chú thiếu code của phiên 09/11 ở trên là lịch sử. Agreement baseline vẫn chờ thật. PM yêu cầu tạo số liệu giả để minh họa; [bộ simulation](../03-monitoring/simulation/README.md) giữ nhãn rõ, không dùng làm actual/UAT/sign-off. Xem [checklist nộp](../submission/ready-checklist.md).
