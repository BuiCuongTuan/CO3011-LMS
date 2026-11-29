# CR-29-11 · Điều chỉnh hạn nộp dự án CO3011-LMS

| Trường | Ghi nhận |
| --- | --- |
| Sự kiện | Giảng viên thông báo trên lớp ngày **16/11/2026** rằng hạn nộp chuyển từ **06/12/2026** sang **29/11/2026**, sớm hơn **7 ngày lịch**. |
| Nguồn | Thông báo trực tiếp trên lớp do nhóm ghi nhận. Xem [CIL-14](../../01-initiation/client-interaction-log.md). |
| Ngày cập nhật hồ sơ | 29/11/2026. |
| Mốc so sánh kế hoạch | [V2.0](../../02-planning/baseline-versions/Project-Baseline-V2.0.md) lưu mốc nội bộ **07/12/2026**. Mốc A30 ngày 29/11 trong [V3.0](../../02-planning/baseline-versions/Project-Baseline-V3.0.md) sớm hơn lịch V2.0 **8 ngày lịch**. |
| Quyết định của nhóm | Dùng V3.0 để điều phối lịch rút ngắn, giữ A01–A30, 15 SCOPE và ngưỡng chất lượng. Điều chỉnh quyền SCOPE-03 được theo dõi riêng tại DOC-29-11-SCOPE-03. |

## Phương án và tác động

| Phương án | Đánh giá |
| --- | --- |
| Giữ lịch V2.0 đến 07/12 | Còn thời gian đệm nhưng A30 vượt hạn mới 8 ngày. Nhóm giữ lịch này để đối chiếu. |
| Rút ngắn lịch chốt sản phẩm và chuẩn bị hồ sơ song song | Nhóm chọn phương án này để giữ phạm vi và các bước kiểm tra. Kế hoạch đưa A26–A29 và AR11 về 28/11, A30 về 29/11. PM/QA có thể chuẩn bị runbook, báo cáo và danh mục hồ sơ song song với hồi quy, sau đó điền kết quả khi có. |

Thay đổi tác động đến lịch chốt bản tích hợp, UAT, demo và PDF. V3.0 giữ **109 giờ trực tiếp** theo kế hoạch, giảm G02 từ **25 xuống 15 giờ**, đưa tổng phần còn lại trước dự phòng từ **134 xuống 124 giờ-người**. Dự phòng **18 giờ** theo dõi riêng. Kịch bản giữ tải đến 27/11 cần bố trí thêm **8 giờ QA và 2 giờ PM** trong tuần cuối. Đây là mức tải kế hoạch. Hồ sơ chưa ghi chi phí tiền mặt thực tế phát sinh từ thay đổi. Rủi ro chính là thiếu người kiểm tra cuối tuần và thời gian sửa lỗi bị thu hẹp. Nhóm giữ hồi quy và UAT trong chuỗi công việc ưu tiên. [Lịch và chi phí](../../02-planning/activity-network-gantt/schedule-cost.md) · [Nhật ký rủi ro](../risk-issue-updates.md)

## Việc đã áp dụng và kết quả ghi nhận

| Việc áp dụng | Ghi nhận |
| --- | --- |
| Đổi lịch điều hành và cập nhật hồ sơ | V3.0 cập nhật các mốc tích hợp, kiểm thử và chốt hồ sơ. A30 có hạn 29/11. V1.0 và V2.0 được lưu để so sánh. |
| Gửi bản demo và hướng dẫn sớm | Nhóm gửi bản demo ngày **23/11** để giảng viên trải nghiệm. Phản hồi cùng ngày được dùng để rà giao diện và luồng nghiệp vụ trước khi chốt bản nộp. [CIL-13](../../01-initiation/client-interaction-log.md) |
| Ưu tiên tích hợp rồi hồi quy các luồng chính | Thông báo được tích hợp ngày 23/11, báo cáo/bảng điểm ngày 24/11. Ngày 28–29/11 có bộ QA mở rộng và lượt hồi quy, gồm kiểm tra lại frontend sau khi sửa BUG-01. [Planned vs Actual](../planned-vs-actual.md) · [Kết quả kiểm thử](../../../tests/test-evidence.md) |
| Ghi kết quả chất lượng vào hồ sơ nộp | Nhóm báo cáo **30/30 ca UAT đạt** và cập nhật số đo OBJ vào báo cáo tiến độ. [UAT và số đo OBJ](../uat/README.md) |
| Chốt quy trình rà soát và nộp | Nhóm rà hồ sơ nội bộ, chốt bản trên `main` và nộp qua website của trường theo checklist. Ngày nộp thực tế và SHA bản được nộp cập nhật khi có. [Checklist nộp](../../submission/ready-checklist.md) |
