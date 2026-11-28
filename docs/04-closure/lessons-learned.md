# Bài học từ quá trình hoàn thiện LMS

Ngày 24/11/2026. Bài học dưới đây dựa trên quan sát code/hồ sơ và kết quả công cụ; phần định lượng effort của nhóm chưa có dữ liệu thật. Đây là nội dung để nhóm review, không tự nhận đã diễn ra cuộc họp closure.

| Quan sát có căn cứ | Bài học và thay đổi nên áp dụng |
|---|---|
| Bảng điểm có giao diện nhưng thiếu API thật; metadata UI từng dùng mảng submission rỗng | Definition of Done cần workflow UI–API–DB và ca roster chưa nộp; không đếm màn hình để suy độ hoàn thành |
| Retry sau mất mạng có thể tạo attempt mới | Thiết kế requestId từ đầu; lưu mọi attempt và kiểm retry sau deadline |
| CSV kế hoạch không có dù tài liệu có link | Commit các đầu ra cần review hoặc có generator/validator tái tạo; kiểm link trước khi nộp |
| Tài liệu 09/11 vẫn ghi notification thiếu sau khi module đã triển khai | Giữ snapshot lịch sử và thêm update có ngày/version, không lặng lẽ đổi baseline |
| Chưa có timesheet/UAT thật | Thu actual theo ngày/activity ngay khi làm; dùng mẫu ngắn và reviewer xác nhận mỗi tuần |
| Full integration phát hiện lỗi cấu hình module mới và truy vấn aggregate | Kiểm full app bootstrap, RBAC và PostgreSQL thật bên cạnh test unit/UI |

Nên lặp lại: chia increment FILE trước/QUIZ sau, query tham số hóa và transaction, test quyền trái phép, lưu baseline cũ và dữ liệu nguồn tính lịch. Nên thay đổi: rehearsal sớm trên database demo, chốt acceptance rules trước integration, tập hợp bằng chứng hằng tuần. Số 1,8h rework và 135,8h tổng chỉ thuộc mô phỏng, không dùng làm bài học định lượng đã đo.
