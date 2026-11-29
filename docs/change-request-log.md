# Nhật ký thay đổi hồ sơ Task 2

Cập nhật 09/11/2026 theo yêu cầu PM, bổ sung đến 29/11/2026. Lịch sử chỉnh sửa trước và sau lần rà 09/11 được giữ trong Git. Không có baseline approved hoặc đồng ý của Sponsor được tạo thay.

Lịch S4 ban đầu ghi demo ngày 07/12 và hoàn tất hồ sơ ngày 09/12. Các lần điều chỉnh sau đó được ghi trong V2.0, V3.0 và CR-29-11 bên dưới. Khi có quyết định của nhóm hoặc Sponsor, ghi người quyết định, ngày hiệu lực, phiên bản và bằng chứng.

| Mã | Nguồn / lý do | Thay đổi và tác động | Trạng thái |
|---|---|---|---|
| DOC-T2-01 | PM yêu cầu hoàn thiện hồ sơ theo Assignment | Checklist 12 mục; traceability; estimate/lịch/tải/CPM/Gantt/cost/quality/agreement | Đã sửa tài liệu, chưa phải phê duyệt baseline |
| DOC-T2-02 | Xác nhận ở thời điểm lập Task 2: Khoa FE, mỗi người 15h/tuần | Bố trí Minh Quân BE1/Gia Khánh BE2 để owners review; giữ chức năng và scope M1 | FE/15h đã được xác nhận; nhánh BE cần owners review |
| DOC-T2-05 | PM bỏ giảm công suất cố định và yêu cầu ưu tiên M1/kiến trúc/backend/CSDL | Công suất 14h ròng/tuần sau G02 cho mọi tuần; tính lại CSV/lịch/Gantt/cost. Source alignment ghi rõ M1 → kiến trúc → backend/CSDL → hiện trạng | Đã áp dụng vào hồ sơ hiện hành; snapshot cũ giữ riêng |
| CR-T2-02 | M1 Incremental Delivery và module/API cho phép chuẩn bị song song | S4: A18.3 sau A18.1; A19.1 sau A18.2; A19.2 sau cả hai nhánh. A23.1 sau A17, A23.2 sau A23.1+A22.3; A25.1 sau A24, A25.2 sau A25.1+A23.3+AR09. Không giảm effort/bỏ cổng | Đề xuất dependency để review; S3 cũ demo 09/12 được giữ để đối chiếu; S4 review trong pha V đưa demo về 07/12, closure/hồ sơ 09/12 |
| ISSUE-T2-03 | Backend report/notification còn stub, AppModule thiếu module tương ứng | A20/A21.1/A21.2 là công việc bắt buộc theo thiết kế M1, vẫn 6h chủ trì/ID; không coi scope mới hoặc bỏ khỏi kế hoạch | Snapshot 09/11 đã phản ánh vào remaining/ma trận. Bản hiện hành có ReportsModule và NotificationsModule; xem traceability |
| DOC-T2-06 | CON-03 và M1 mục 3.3: học thuật/open-source/free-tier, effort là chi phí chính | Rút đề xuất tự quy tiền nhân công/mua dịch vụ trước đó. Baseline remaining 134h, quỹ 18h; dự kiến mua mới 0 VND theo phương án local | Đã sửa theo M1; cost/remaining và agreement vẫn cần review, chưa có chi trả |
| ISSUE-T2-07 | Đối chiếu phiên bản thiết kế/hiện trạng | Word mô tả 13 bảng lõi/41 API; SQL hiện có thêm 2 bảng lớp và OpenAPI có 46 operations ở lần rà 09/11 và 52 hiện hành; data access dùng pg/Repository | Ghi rõ ở source alignment/CP-03; không tự thêm hoặc loại SCOPE |
| CR-T2-08 | PM yêu cầu toàn bộ dự án/hồ sơ xong để nộp 09/12 | Chọn S4; đủ 71h chủ trì + 28h review + 10h hỗ trợ; review độc lập song song trong pha V, A26 vẫn sau UAT. Release/rehearsal 02/12; buffer 03–04/12; demo 07/12; A29/A30 xong 09/12. G02 còn 25h, baseline remaining 134h, quỹ 18h riêng | Đã cập nhật kế hoạch theo yêu cầu PM; chưa tự ghi team/Sponsor sign-off hoặc actual PASS |
| DOC-24-11 | PM yêu cầu hoàn thiện hồ sơ và bằng chứng | Hoàn thiện report/gradebook, khôi phục CSV, bổ sung hồ sơ kiểm thử, bàn giao và báo cáo | Code/docs chờ review; không coi là approval baseline |
| CR-26-11-EXCEL | PM bổ sung chức năng ngày 26/11; phiếu lập hồi cứu 29/11 | Thêm nút xuất Excel bảng điểm cho giảng viên (chỉ frontend, dùng API bảng điểm sẵn có, thêm `exceljs`). Vượt loại trừ EX-05 ở phần Excel, không làm PDF, 15 SCOPE không đổi. Có test TC-46. Xem [phiếu thay đổi](03-monitoring/change-requests/CR-26-11-excel-export.md) | Đã tích hợp. Chưa có xác nhận của Sponsor |
| DOC-29-11-SCOPE-03 | PM ghi nhận thống nhất nội bộ nhóm ngày 29/11/2026 | Làm rõ GV xem môn/lớp được giao và quản lý nghiệp vụ trong phạm vi được giao. Cập nhật thông tin môn thuộc Admin. Đồng bộ ma trận, phạm vi bàn giao và UAT-03 với source hiện hành. | Đã ghi nhận thống nhất nội bộ nhóm. Chưa có xác nhận riêng của Sponsor trong hồ sơ. |
| CR-29-11 | Giảng viên thông báo trên lớp ngày 16/11/2026, đổi hạn nộp 06/12 thành 29/11 | Hạn nộp sớm hơn 7 ngày. So với mốc nội bộ V2.0 ngày 07/12, lịch A30 rút 8 ngày. Xem [phân tích tác động](03-monitoring/change-requests/CR-29-11-deadline.md). | Nhóm áp dụng [V3.0](02-planning/baseline-versions/Project-Baseline-V3.0.md), ưu tiên tích hợp và kiểm thử, chuẩn bị hồ sơ song song và nộp qua website trường. |

## CR-V2-ROLE

Thay đổi phân công có hiệu lực từ [Baseline V2.0](02-planning/baseline-versions/Project-Baseline-V2.0.md) và được giữ ở [V3.0](02-planning/baseline-versions/Project-Baseline-V3.0.md), theo cập nhật của PM.

| Vai trò | Trước V2.0 | Từ V2.0 | Phần việc tiếp nhận |
|---|---|---|---|
| BE1 | Đặng Minh Quân | Lê Nguyễn Văn Sĩ | CSDL, API môn học và tài liệu, tích hợp và review theo vai trò BE1 |
| QA | Lê Nguyễn Văn Sĩ | Đặng Minh Quân | Kiểm thử chức năng, hồi quy, điều phối UAT và bằng chứng chất lượng |

Mã hoạt động, phạm vi, thời hạn và ước lượng theo vai trò giữ nguyên. Công việc đã thực hiện và các phiên kiểm thử vẫn ghi theo người thực hiện có bằng chứng.
