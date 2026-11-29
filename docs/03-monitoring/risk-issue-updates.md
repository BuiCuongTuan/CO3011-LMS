# Nhật ký rủi ro và vấn đề ngày 29/11/2026

| ID | Vấn đề hoặc rủi ro | Phản ứng và bằng chứng | Trạng thái |
|---|---|---|---|
| ISSUE-REPORT | Báo cáo và bảng điểm từng thiếu dữ liệu hoạt động | Đối chiếu code và các ca kiểm tại [ma trận truy vết](../traceability-matrix.md) | Có triển khai, chờ xác nhận tại cổng nghiệm thu |
| ISSUE-PLAN-CSV | Liên kết CSV kế hoạch từng bị thiếu | Đối chiếu các CSV hoạt động, lịch và nguồn lực trong hồ sơ kế hoạch | Đã khôi phục dữ liệu kế hoạch |
| ISSUE-DB-LOCAL | Kết nối local database từng gặp ECONNREFUSED | Áp dụng migration theo runbook và kiểm trên môi trường chạy đã chốt | Chờ bằng chứng từ database bàn giao |
| ISSUE-COURSE-RETENTION | [CIL-12 ngày 30/10](../01-initiation/client-interaction-log.md): xóa vật lý một môn có thể xóa bài tập và bài nộp, kéo theo điểm và phản hồi lưu trong bài nộp. | [Schema](../../database/schema.sql) còn chuỗi cascade từ môn → bài tập → bài nộp. [Controller môn học](../../backend/src/courses/courses.controller.ts) chưa có endpoint xóa môn. Đề xuất BE1 xác định cách hạn chế xóa vật lý hoặc lưu trữ môn, QA kiểm chứng khả năng giữ bài nộp và tra cứu điểm, PM chốt phương án. | Mở, chưa có bằng chứng xử lý lưu giữ dữ liệu. |
| ISSUE-ACCEPTANCE | Thiếu bảng giờ đã xác nhận và hồ sơ UAT/OBJ | QA và PM cập nhật [phiếu UAT](uat/README.md) và [sổ actual](actuals-template.csv). [CIL-13](../01-initiation/client-interaction-log.md) ghi nhận giảng viên đã trải nghiệm demo. | Mở |
| RA-04/10/12 | Hạn 29/11 rút ngắn cửa sổ nghiệm thu, diễn tập và bàn giao | Kiểm tra khả dụng, log test và kế hoạch xử lý trong [CR-29-11](change-requests/CR-29-11-deadline.md) | Theo dõi theo V3.0 |

PM cập nhật xác suất, tác động, dấu hiệu kích hoạt và chủ sở hữu khi có bằng chứng mới. Ghi ngày và nguồn khi thay đổi trạng thái.
