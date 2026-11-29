# Bài học từ quá trình thực hiện LMS

Tổng hợp ngày **29/11/2026** từ nhật ký dự án, kết quả kiểm thử và hồ sơ đóng góp của Nhóm 1. Nhánh nộp là **`main`**. Nhóm nộp báo cáo và liên kết mã nguồn qua website của trường.

| Quan sát trong dự án | Bài học áp dụng cho dự án sau |
| --- | --- |
| Nhóm tích hợp luồng FILE và chấm điểm trước khi hoàn thiện QUIZ, thông báo và bảng điểm. | Giữ cách triển khai theo increment. Với mỗi luồng, kiểm tra xuyên suốt từ giao diện qua API đến dữ liệu trước khi mở rộng phạm vi. |
| Báo cáo trạng thái nộp cần đối chiếu danh sách cả lớp, gồm cả người chưa nộp. Trong mẫu đối chiếu, LMS giảm thời gian xem đủ trạng thái từ khoảng 5 phút xuống 30 giây. | Chuẩn bị sẵn bộ dữ liệu kiểm tra và đo cùng một đầu ra trên hai quy trình. Đưa các trường hợp chưa nộp, điểm 0 và chưa chấm vào bộ kiểm tra bảng điểm. |
| Retry sau mất mạng có thể tạo lượt nộp trùng. BUG-01 cũng cho thấy đồng hồ thiết bị ảnh hưởng đến việc mở form nộp. | Kiểm tra retry bằng cùng request ID và kiểm tra ranh giới hạn nộp trên cả giao diện lẫn máy chủ. Ghi rõ giới hạn kỹ thuật còn lại khi tổng kết. |
| Báo cáo đầu kỳ từng ghi thiếu thông báo và bảng điểm. Hai module được tích hợp ngày 23 và 24/11. | Giữ mốc báo cáo cũ để đối chiếu. Cập nhật trạng thái, ngày tích hợp và nguồn đối chiếu khi xuất bản báo cáo cuối kỳ. |
| Sau khi giảng viên thông báo ngày 16/11 đổi hạn nộp từ 06/12 sang 29/11, nhiều việc rà soát, demo và hoàn thiện hồ sơ tập trung vào cuối tuần. | Chuẩn bị trước runbook, bảng số liệu và bản PDF. Dành thời gian cuối cho chạy thử đúng commit trên nhánh nộp, kiểm tra quyền truy cập và kiểm tra các liên kết. |
| Nhóm báo cáo 30/30 ca UAT đạt và ghi tổng 308 giờ-người do năm thành viên tự ước tính và cung cấp. Số giờ đang được tổng hợp theo thành viên. | Ghi công sức theo tuần và hoạt động chính ngay trong nhật ký. Khi tổng kết UAT, lưu kết quả từng ca và số đo theo đúng tiêu chí đã đặt. |

Nguồn đối chiếu [Planned vs Actual](../03-monitoring/planned-vs-actual.md), [UAT và số đo OBJ](../03-monitoring/uat/README.md), [nhật ký rủi ro và vấn đề](../03-monitoring/risk-issue-updates.md) và [kế hoạch nộp](closure-plan.md).
