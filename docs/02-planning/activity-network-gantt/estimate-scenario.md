# Phụ lục — Dữ liệu ước lượng để cập nhật lịch

> Nguồn chuẩn: [Task 2.4–2.6](../activity-network-checkpoints-effort.md), [Task 2.7–2.9](../activity-refinement-risk-response.md). Đơn vị ĐCN chỉ đo công sức tương đối; bảng này **không gán số giờ giả**.

| Thành phần | Số hoạt động | ĐCN | Cách dùng |
|---|---:|---:|---|
| Gốc sau tinh chỉnh | 51 | 214 | Theo ID `G01`, `Axx` hoặc `Axx.n`; không cộng lại hoạt động cha đã tách |
| Ứng phó rủi ro | 11 | 23 | `AR01–AR11`, có predecessor/successor riêng |
| **Công việc đã lập kế hoạch** | **62** | **237** | Tổng 214 + 23 |
| Quỹ dự phòng rủi ro còn lại | — | 9 | Cấp dự án; chỉ dùng khi có quyết định và ghi Change Log |
| **Hạn mức công sức** | — | **246** | 237 + 9; không phải giờ/ngày/tiền |

| Người | Công việc ĐCN | Giờ cần làm còn lại theo từng ID | Giờ rảnh ròng theo tuần | Ngày dự kiến xong đã hiệu chỉnh |
|---|---:|---|---|---|
| Tuấn Cường | 66 | Chờ người nhận việc ước lượng | Chờ `AR03` | Chờ lập lịch |
| Minh Quân | 49 | Chờ người nhận việc ước lượng | Chờ `AR03` | Chờ lập lịch |
| Duy Khoa | 48 | Chờ người nhận việc ước lượng | Chờ `AR03` | Chờ lập lịch |
| Gia Khánh | 32 | Chờ người nhận việc ước lượng | Chờ `AR03` | Chờ lập lịch |
| Văn Sĩ | 42 | Chờ người nhận việc ước lượng | Chờ `AR03` | Chờ lập lịch |

Để tính lịch và đường găng bằng CPM, thêm vào **mỗi hoạt động**: giờ còn lại, ngày sớm nhất được bắt đầu theo bằng chứng predecessor, giờ ròng của owner ở từng tuần, và các review bắt buộc. Nếu cần quy đổi 9 ĐCN thành số ngày đệm trước hai mốc, phải dùng tốc độ thực tế hoặc ước lượng giờ của chính nhóm; không có hệ số chung trong tài liệu nguồn.
