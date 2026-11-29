# Quy trình thực hiện và ghi nhận UAT

Đặng Minh Quân (QA từ Baseline V2.0) điều phối 30 ca thuộc 15 nhóm yêu cầu. PM thống nhất phiên bản chạy, người tham gia, thời gian và tiêu chí với bên nghiệm thu trước CP-09.

## Chuẩn bị môi trường và dữ liệu kiểm thử

1. Dùng cơ sở dữ liệu dành riêng cho kiểm thử. Áp dụng schema và migration theo [runbook](../../submission/runbook.md), dùng tài khoản Admin, hai GV phụ trách hai môn riêng, SV thuộc và ngoài môn. Các ca kiểm giao nhận OTP qua email cần kênh gửi/nhận phù hợp.
2. Chuẩn bị một lớp có bài nộp và một lớp trống. Tạo bài FILE, bài QUIZ với hai câu có điểm 2 và 3, bài chưa công bố, trường hợp trước/sau deadline và bật/tắt cho phép nộp trễ. Dùng ID thực của bản ghi trên môi trường kiểm thử.
3. Với kiểm bảng điểm, chuẩn bị một điểm 8/10 đã lưu có lần nộp sau chưa chấm, bài 10/20, điểm 0/20 và học viên chưa có bài. Với mỗi phép đo, ghi rõ bộ lọc và công thức theo phạm vi ca. Khôi phục dữ liệu đầu vào trước khi thử lại.
4. Chuẩn bị tệp hợp lệ, tệp quá giới hạn, tệp loại không được hỗ trợ và đối chiếu hash khi tải lại. Chuẩn bị bộ dữ liệu chung để so sánh cách tổng hợp thủ công với thao tác trên LMS.

## Phản hồi trước bàn giao

[CIL-13 ngày 23/11](../../01-initiation/client-interaction-log.md) ghi nhận giảng viên đã trải nghiệm website và yêu cầu hoàn thiện phần còn lại, rà giao diện và kiểm tra lại luồng nghiệp vụ. QA dùng phản hồi để lập checklist kiểm bản bàn giao và ghi kết quả từng ca vào hồ sơ UAT.

## Kết quả chạy thử do nhóm báo cáo

Ngày ghi nhận **29/11/2026**. Bùi Tuấn Cường báo đã chạy thử bộ **30 ca trong 15 nhóm yêu cầu** và tất cả đều đạt. [Phiếu UAT](uat-cases.csv) ghi lại kết quả **30 PASS theo báo cáo**.

CP-10 là bước rà soát nội bộ kết quả kiểm thử của nhóm trước khi nộp bài.

## Kết quả đo mục tiêu

[Sổ đo OBJ](objective-measurements.csv) ghi lại kết quả do Bùi Tuấn Cường cung cấp.

| Chỉ số | Kết quả ghi nhận | Đối chiếu ngưỡng |
| --- | --- | --- |
| OBJ-01 — Tìm và tải đúng tài liệu trong dưới 60 giây | 5/5 sinh viên, tương đương 100% | Đạt ngưỡng ≥90% trong mẫu |
| OBJ-01 — Tài liệu hiển thị đúng quyền theo lớp | 10/10 trường hợp, tương đương 100% | Đạt |
| OBJ-02 — Thời gian tổng hợp trạng thái nộp bài | Excel thủ công khoảng 5 phút, LMS 30 giây để xem đủ trạng thái | Giảm khoảng 90%. Đạt ngưỡng ≥50%. |
| Tham khảo — Thời gian nhập danh sách 10 sinh viên | Excel thủ công 10 phút, LMS nhập qua JSON hơn 5 phút | Mức giảm dưới 50% theo thời gian báo cáo. |
| OBJ-02 — Điểm QUIZ đúng sau khi nộp | 4/4 lượt, tương đương 100% | Đạt về độ chính xác trong mẫu |
| OBJ-03 — Dấu thời gian và nhãn đúng hạn/trễ hạn | 6/6 bài, tương đương 100% | Đạt |
| OBJ-03 — Điểm, phản hồi và thông báo sau chấm | 6/6 lượt, tương đương 100% | Đạt |

## Ghi nhận kết quả

- [Danh mục và phiếu ghi kết quả 30 ca](uat-cases.csv). Ghi ngày, người chạy, SHA, kết quả quan sát, và trạng thái. Nếu có lỗi, ghi mức độ, người xử lý và kết quả từng lần kiểm tra lại.
- [Sổ đo mục tiêu](objective-measurements.csv). Ghi mẫu, thời gian và số đạt/tổng theo chỉ số. Giữ thời gian ở mức ước lượng khi số giây chính xác chưa được ghi nhận.
- QA tổng hợp kết quả UAT, các lỗi còn mở và số đo mục tiêu để PM và QA rà soát tại CP-10. Các vấn đề còn mở được ghi trong hồ sơ nộp.
