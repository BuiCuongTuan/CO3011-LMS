# Project Baseline V1.0 — hồ sơ trình phê duyệt

**Phiên bản hồ sơ:** V1.0-draft, lập 08/11/2026. **Trạng thái:** chờ PM/nhóm rà soát và Sponsor/khách hàng thống nhất; chưa có chữ ký hay biên bản phê duyệt. Tên V1.0 là mã phiên bản dự kiến của sản phẩm `P1.3`, **không khẳng định đã được nghiệm thu**.

## 1. Cấu phần baseline

| Thành phần | Tài liệu kiểm soát | Nội dung đã chốt ở mức đề xuất |
|---|---|---|
| Phạm vi/sản phẩm | [PBS, Product Descriptions, PFD](../pbs-pfd.md) | `P1.3` cùng sản phẩm LMS; MVP `P4.1.1` cho 09/11 và full `P4.1.2` cho 07/12; FILE/QUIZ tách riêng |
| Hoạt động/checkpoint/ước lượng | [Task 2.4–2.6](../activity-network-checkpoints-effort.md) | 30 hoạt động cha, CP-01–CP-12, 214 ĐCN trước ứng phó |
| Hoạt động tinh chỉnh/rủi ro | [Task 2.7–2.9](../activity-refinement-risk-response.md) | 51 hoạt động gốc + 11 AR; 237 ĐCN công việc, 9 ĐCN dự phòng; RA-01–RA-12 |
| Nguồn lực | [Task 2.10](../resource-plan.md) | 5 người, một chủ trì/ID; tổng phân bổ 237 ĐCN; bảng availability chờ xác nhận |
| Lịch, Gantt, mạng, chi phí | [Task 2.11](../activity-network-gantt/schedule-cost.md), [dữ liệu cần điền](../activity-network-gantt/estimate-scenario.md) | Hai mốc cố định; cửa sổ mục tiêu cho Increment 2, UAT, demo; chuỗi găng ứng viên; công sức 246 ĐCN gồm dự phòng |
| Chất lượng và điều kiện nghiệm thu | [Quality review](quality-review.md), [CP-01–CP-12](../activity-network-checkpoints-effort.md) | Review theo cổng, phương án FAIL → sửa → kiểm lại, điều kiện UAT và sign-off |

**Quy tắc ưu tiên nguồn:** phạm vi, ngày mốc và vai trò lấy từ `docs/LMS_Milestone1_v5.docx`; mã sản phẩm và phụ thuộc lấy từ `pbs-pfd.md`; mã hoạt động/checkpoint/ĐCN lấy từ tài liệu Task 2.4–2.9. Ngày cửa sổ trong Task 2.11 và việc gán tên người là đề xuất Task 2.10–2.12, không phải dữ liệu gốc.

## 2. Các trị số kiểm soát

| Chỉ số | Trị số | Điều kiện sử dụng |
|---|---:|---|
| Công sức gốc sau tinh chỉnh | 214 ĐCN | 51 ID, không tính hoạt động cha đã tách |
| Công sức ứng phó | 23 ĐCN | 11 `ARxx` |
| **Cơ sở công sức** | **237 ĐCN** | 62 ID có người chủ trì |
| Dự phòng rủi ro | 9 ĐCN | Cấp dự án, PM kiểm soát giải ngân |
| **Hạn mức công sức** | **246 ĐCN** | Không quy đổi trực tiếp ra giờ/tiền |
| Progress Check | 09/11/2026 | CP-06, cần bằng chứng MVP thật |
| Final Demo | 07/12/2026 | CP-11, cần UAT và release/demo pass |
| Chi phí tiền/giờ, đường găng định lượng | Chờ xác nhận | Thiếu năng suất, availability và đơn giá |

## 3. Điều kiện phát hành V1.0 được phê duyệt

1. PM hoàn thành `AR03`: xác nhận giờ rảnh, lịch thi, việc ngoài dự án và G02 của cả 5 người; mỗi owner ghi giờ **còn lại** cho các ID của mình. Lịch được xếp lại theo predecessor và nguồn lực, có ngày từng ID, CPM/float hoặc phân tích mạng tương đương. Nếu mốc không khả thi, lập Change Request và trao đổi Sponsor.
2. Điền `docs/traceability-matrix.md` theo `SCOPE-01..15 → Pxx → API → test/CP`; kiểm tra lại khác biệt vai trò giữa Milestone 1 v5 và `docs/architecture.md`.
3. PM và QA rà kết quả CP-02/CP-03, tình trạng CP-06 tại Progress Check, định nghĩa UAT và kế hoạch chất lượng; không đánh dấu cổng PASS nếu chưa có báo cáo/biên bản.
4. Xác nhận cơ sở chi phí tiền hoặc ghi quyết định chính thức dùng ĐCN làm chỉ tiêu công sức; quy đổi 9 ĐCN thành thời gian đệm chỉ sau khi có dữ liệu năng suất/giờ. Đối chiếu rủi ro `RA-04` và dự phòng.
5. PM trình Sponsor/khách hàng bản lịch, chi phí, phạm vi và quality review; lưu ý kiến, quyết định, ngày hiệu lực và người chấp thuận bên dưới. Chỉ sau đó đổi `V1.0-draft` thành `V1.0-approved`.

## 4. Biên bản thỏa thuận và kiểm soát thay đổi

| Vai trò | Người/đại diện | Quyết định | Ngày | Bằng chứng/đường dẫn |
|---|---|---|---|---|
| PM — rà soát và trình | Bùi Tuấn Cường | Chờ | Chờ | Chờ |
| BE-1 / BE-2 / FE / QA — xác nhận phân công và giờ rảnh | Minh Quân / Duy Khoa / Gia Khánh / Văn Sĩ | Chờ | Chờ | Chờ |
| Sponsor/khách hàng — chấp thuận baseline | Thầy Nguyễn Minh Tâm hoặc đại diện được ủy quyền | Chờ | Chờ | Chờ |

Sau khi phê duyệt, PM lưu commit/hash tài liệu, ngày hiệu lực và bản PDF/biên bản vào Weekly Log. Mọi đổi phạm vi, ngày mốc, phân công vượt khả năng, quỹ dự phòng hoặc chi phí phải có mã Change Request, lý do, tác động tới sản phẩm/lịch/chi phí/rủi ro, quyết định của người có thẩm quyền và phiên bản baseline mới. Bảng trên cố ý để **Chờ** vì không thể thay lời đồng ý của người thật bằng tài liệu viết sẵn.
