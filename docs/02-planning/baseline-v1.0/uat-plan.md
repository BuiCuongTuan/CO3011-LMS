# Kế hoạch UAT và đo mục tiêu

Lập **09/11/2026**, trạng thái **Planned**; không có kết quả chạy được khai báo. Đây là kế hoạch chất lượng Task 2; thực thi/evidence thuộc Task 3. Mã UAT dưới đây nối [ma trận truy vết](../../traceability-matrix.md).

## Phạm vi, người tham gia và môi trường

QA chủ trì; BE1/BE2/FE hỗ trợ một phiên chung 1h; PM tổng hợp và liên hệ Sponsor. Dự kiến 10 sinh viên và 2 giảng viên với tài khoản thử; số người và lịch cần Sponsor thống nhất trước CP-09. Dùng dữ liệu giả lập, không dùng thông tin thật của lớp khi chưa có cơ sở sử dụng. Chuẩn bị admin, hai giảng viên có môn khác nhau, sinh viên thành viên/không thành viên, một lớp chưa có submission, một lớp có nhiều lần nộp FILE/QUIZ, bài đúng hạn/quá hạn với allowLate bật/tắt.

Release candidate phải qua CP-08: integration/regression đã review, không lỗi Critical/High chưa xử lý. Trước phiên UAT cần CP-09, AR09, dữ liệu/backup, email OTP thử, máy/trình duyệt, version/commit và người tham gia được xác nhận. Nếu chưa đủ người hoặc môi trường không sẵn sàng, ghi Pending và lập lại lịch.

## Bộ ca tối thiểu

Mỗi hàng là một nhóm ca; QA tách thành các ca con với dữ liệu cụ thể, expected/actual và evidence trước CP-09. Các ca quyền phải thử cả tài khoản được phép và không được phép.

| ID / SCOPE | Thao tác kiểm chính | Kết quả mong đợi |
|---|---|---|
| UAT-01 / 01 | Admin tạo/import tài khoản, đổi trạng thái; SV thử thao tác admin | Dữ liệu hợp lệ được lưu; tài khoản khóa không tiếp tục truy cập; quyền trái phép bị chặn |
| UAT-02 / 02 | Import môn/lớp/GV/SV bằng dữ liệu hợp lệ và sai | Danh sách đúng, lỗi có thông tin, không tạo quan hệ sai |
| UAT-03 / 03 | GV xem danh sách môn, lớp và sinh viên thuộc phạm vi được giao. Thử mở môn ngoài phân công. Kiểm giao diện và thử cập nhật tên, học kỳ hoặc mô tả của môn được giao bằng API. | GV xem được dữ liệu trong phạm vi được giao. Môn ngoài phân công bị từ chối. Giao diện GV không có thao tác sửa thông tin môn. `PATCH /courses/{courseId}` bằng phiên GV trả 403 và metadata môn giữ nguyên. |
| UAT-04 / 04 | GV upload/sửa/xóa tài liệu; tải lại và thử sai quyền | Metadata và file khớp, danh sách cập nhật, tải trái quyền bị chặn |
| UAT-05 / 05 | Tạo/công bố FILE và QUIZ; sửa câu hỏi một đáp án | Hai luồng dùng được; SV không thấy đáp án đúng trước khi nộp |
| UAT-06 / 06 | Cấu hình deadline và allowLate; thử trước/đúng/sau hạn | Quy tắc theo timestamp máy chủ, không lệ thuộc giờ máy SV |
| UAT-07 / 07 | GV xem trạng thái lớp chưa nộp/đúng hạn/trễ | Danh sách bao gồm đủ roster, khớp bài/lần nộp và quy tắc tổng hợp |
| UAT-08 / 08 | GV chấm điểm/feedback, sửa điểm hợp lệ và thử điểm sai | Dữ liệu persist, quyền đúng, lỗi không gây cập nhật một phần |
| UAT-09 / 09 | Mở bảng điểm và đối chiếu dataset thủ công | Không thiếu SV, điểm/giá trị chưa chấm đúng quy tắc đã thống nhất |
| UAT-10 / 10 | Login OTP qua email; mã sai/hết hạn/tái sử dụng; logout | Mã hợp lệ tạo phiên đúng người, mã lỗi bị chặn; hành vi logout đúng đặc tả |
| UAT-11 / 11 | SV tìm đúng môn/tài liệu và tải file; thử môn chưa tham gia | Tải đúng file, quyền thành viên được áp dụng; ghi thời gian OBJ-01 |
| UAT-12 / 12 | Nộp FILE và làm QUIZ, nộp lại theo quy tắc | Lưu đúng nội dung/lần nộp; quiz chấm đúng; lỗi có thông tin và không mất dữ liệu đã xác nhận |
| UAT-13 / 13 | Nộp sau hạn khi allowLate bật rồi tắt cho FILE/QUIZ | Bật thì ghi nhãn trễ; tắt thì chặn, không tạo submission sai |
| UAT-14 / 14 | Xem lịch sử, điểm, feedback qua nhiều lần nộp | Dữ liệu đủ timestamp/trạng thái; không đọc bài của SV khác |
| UAT-15 / 15 | Công bố bài/chấm điểm; xem thông báo, unread, đánh dấu đọc | Đúng người nhận, đúng sự kiện, số chưa đọc nhất quán; không sửa thông báo người khác |

## Phép đo OBJ và tiêu chí chấp nhận

- **OBJ-01:** ghi thời gian từng sinh viên tìm/tải đúng tài liệu với cùng mức hướng dẫn. Ngưỡng ≥90% hoàn thành dưới 60 giây; với 10 SV cần ít nhất 9 người đạt. Thất bại và lần thử lại đều giữ trong log; không bỏ mẫu bất lợi sau khi đo.
- **OBJ-02:** hai giảng viên tổng hợp cùng lớp/dataset bằng thủ công và hệ thống, cùng đầu ra. Lưu thời gian từng cách, thứ tự đo và số lần; T_thủ_công > 0. Mức giảm `(T_thủ_công − T_hệ_thống)/T_thủ_công × 100%` cần ≥50%; cách lấy trung bình/đối sánh phải thống nhất trước đo để giảm hiệu ứng học.
- **OBJ-03:** đối chiếu toàn bộ bài/lần nộp/điểm/feedback trong dataset đã chốt; 100% bản ghi cần truy vết đúng, lưu cả bản ghi lệch. Mẫu dữ liệu không được mô tả là đại diện cho toàn bộ vận hành thật khi chưa có cơ sở.

CP-10 cần 100% ca trong bộ nghiệm thu đã thống nhất PASS, không còn Critical/High và các ngưỡng OBJ đạt; ca skip/chưa chạy không tính PASS. Sponsor quyết định chấp thuận, chấp thuận có điều kiện hoặc từ chối theo thẩm quyền; không tự viết kết luận thay Sponsor.

## Lưu kết quả và xử lý lỗi

Mỗi ca lưu: ID, ngày/người chạy/vai trò, commit, dataset, bước thực hiện, expected, actual, PASS/FAIL/Pending, thời gian đo, ảnh/log và issue. QA phân severity, giao owner, lưu retest trên version sửa và kiểm hồi quy liên quan; không xóa kết quả lỗi cũ. Nếu tăng số phiên hoặc cần sửa lớn, owner tăng remaining estimate và PM tính lại schedule/cost trước khi xin nghiệm thu.


## Chi tiết hóa chuẩn bị UAT ngày 24/11

[Dataset/hướng dẫn chạy](../../03-monitoring/simulation/uat-execution-guide.md) và [30 ca dương/âm](../../03-monitoring/simulation/uat-detailed-simulated.csv) cụ thể hóa 15 nhóm phía trên. Kết quả điền sẵn là MÔ PHỎNG theo yêu cầu PM, chưa phải thực thi UAT. Giữ cả FAIL/defect/retest và các trường real_result=NOT_RUN, real_signoff=PENDING.
