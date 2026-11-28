# Phân tích thay đổi mô phỏng SIM CR 01

**MÔ PHỎNG theo yêu cầu PM ngày 24/11/2026; không phải change/event do giảng viên đã giao, không có phê duyệt thật.** Dùng làm ví dụ điền Task 3.6–3.8; thay bằng sự kiện thực khi có.

Tình huống giả định ngày 24/11: bảng tổng hợp chỉ hiện sinh viên có submission và lấy điểm lần cũ khi lần mới chưa chấm. Yêu cầu làm rõ là giữ toàn bộ roster, dùng attempt mới nhất và phân biệt chưa nộp/chờ chấm/0 điểm. Đây là sửa chất lượng để đạt SCOPE-07/09 và OBJ-02/03, không thêm tính năng ngoài phạm vi.

| Phương án giả định | Tác động | Đánh giá trong mô phỏng |
|---|---|---|
| Giữ màn hình mẫu để kịp demo | Không có thêm effort nhưng không đáp ứng SCOPE-07/09 | Loại |
| Làm report từ roster và latest attempts, thêm regression | Thêm 1,8h và kiểm thử; giữ phạm vi/mốc | Phương án đề xuất |
| Tính thêm trọng số điểm học phần/xuất Excel | Mở rộng scope, cần client định nghĩa trọng số/định dạng | Hoãn ngoài phạm vi |

| Khía cạnh | Tác động giả định và cách xử lý |
|---|---|
| Product / requirement | P3.9; SCOPE-07/09; không thay 15 SCOPE, 3 OBJ |
| Activities | Chi tiết hóa A21.1/A21.2 và AR08 thành BE 0,6h, FE 0,4h, QA 0,6h, PM 0,2h |
| Resource | Dùng công suất trống theo CSV; vẫn tối đa 15h/người/tuần |
| Effort / cost | 134h → 135,8h trong kịch bản; dùng 1,8h trong quỹ 18h, còn 16,2h; tiền mua dịch vụ giả định 0 VND |
| Schedule | Xếp rework vào công suất trống; demo 07/12 và nộp 09/12 giữ nguyên trong forecast |
| Risk | RA-08: sai dữ liệu tổng hợp; giảm bằng test roster đầy đủ, latest attempt, điểm 0 và quyền |
| Quality | Không UAT thật khi thiếu regression; giả định một ca FAIL rồi retest PASS ngày 27/11 |
| Decision / authority | Đề xuất, chờ owner/PM review và Sponsor quyết định nếu thay baseline |

Lower-level plan được chi tiết hóa khi quy tắc aggregate lộ ra ở integration: kiểm cặp sinh viên/bài tập, trạng thái từng lần nộp, thang điểm khác nhau, quyền xem và transaction snapshot. Không viết ngược các chi tiết này thành kế hoạch đã có trước M1.

Dữ liệu tính lại: [effort mô phỏng](simulation/effort-simulated.csv), [tải tuần mô phỏng](simulation/weekly-comparison-simulated.csv), [lịch đối chiếu](simulation/schedule-comparison-simulated.csv). Tất cả trường real_actual/real_signoff vẫn trống hoặc PENDING.
