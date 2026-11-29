# Quy trình thực hiện và ghi nhận UAT

Đặng Minh Quân (QA từ Baseline V2.0) điều phối 30 ca thuộc 15 nhóm yêu cầu. PM thống nhất phiên bản chạy, người tham gia, thời gian và tiêu chí với bên nghiệm thu trước CP-09.

## Chuẩn bị môi trường và dữ liệu kiểm thử

1. Dùng cơ sở dữ liệu dành riêng cho kiểm thử. Áp dụng schema và migration theo [runbook](../../submission/runbook.md), dùng tài khoản Admin, hai GV phụ trách hai môn riêng, SV thuộc và ngoài môn. Các ca kiểm giao nhận OTP qua email cần kênh gửi/nhận phù hợp và log thời điểm nhận.
2. Chuẩn bị một lớp có bài nộp và một lớp trống. Tạo bài FILE, bài QUIZ với hai câu có điểm 2 và 3, bài chưa công bố, trường hợp trước/sau deadline và bật/tắt cho phép nộp trễ. Dùng ID thực của bản ghi trên môi trường kiểm thử.
3. Với kiểm bảng điểm, chuẩn bị một điểm 8/10 đã lưu có lần nộp sau chưa chấm, bài 10/20, điểm 0/20 và học viên chưa có bài. Với mỗi phép đo, ghi rõ bộ lọc và công thức theo phạm vi ca. Khôi phục dữ liệu đầu vào trước khi thử lại.
4. Chuẩn bị tệp hợp lệ, tệp quá giới hạn, tệp loại không được hỗ trợ và đối chiếu hash khi tải lại. Chuẩn bị bộ dữ liệu chung để so sánh cách tổng hợp thủ công với thao tác trên LMS.

## Phản hồi trước bàn giao

[CIL-13 ngày 23/11](../../01-initiation/client-interaction-log.md) ghi nhận giảng viên đã trải nghiệm website và yêu cầu hoàn thiện phần còn lại, rà giao diện và kiểm tra lại luồng nghiệp vụ. QA dùng phản hồi để lập checklist kiểm bản bàn giao và ghi kết quả từng ca vào hồ sơ UAT.

## Ghi nhận kết quả

- [Danh mục và phiếu ghi kết quả 30 ca](uat-cases.csv). Ghi ngày, người chạy, SHA, kết quả quan sát, trạng thái và link bằng chứng. Nếu có lỗi, ghi mức độ, người xử lý và kết quả từng lần kiểm tra lại.
- [Sổ đo mục tiêu](objective-measurements.csv). Ghi từng phép đo, mẫu, thời gian, số đạt/tổng và nguồn số liệu. Chỉ tổng hợp tỷ lệ sau khi có dữ liệu và mẫu đã thống nhất.
- QA tổng hợp các lỗi còn mở, bằng chứng và kết quả mục tiêu để PM trình quyết định CP-10. Biên bản cần ghi ngày, người quyết định, phạm vi được chấp nhận và điều kiện còn lại.
