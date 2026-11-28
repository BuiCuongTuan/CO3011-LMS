# Hướng dẫn bộ ca UAT chi tiết

**Dữ liệu và kết quả MÔ PHỎNG; chưa có phiên UAT thật.** Ngày lập 24/11/2026. Bộ 15 nhóm UAT được chi tiết thành 30 ca dương/âm, có steps, expected, actual_simulated, severity, owner và retest. Các trường real_result/signoff/evidence vẫn NOT_RUN/PENDING/NONE.

## Chuẩn bị có thể lặp lại

1. Dùng database local/test riêng với schema hiện hành và migration cần thiết. Tạo tài khoản Admin active `admin.uat@lms.test` trong DB test theo schema users; không có mật khẩu trong hệ thống OTP. Đặt `ALLOWED_EMAIL_DOMAINS=lms.test`, `MAIL_DRIVER=console` cho môi trường này; OTP lấy từ terminal, không gửi email thật.
2. Admin import [fixture JSON](uat-import-fixture.json). Fixture có hai môn, mỗi môn một giảng viên; môn A có ba SV, môn B không có SV. Lấy ID từ response hoặc danh sách API, không giả định ID database bắt đầu từ 1.
3. Dùng giao diện tạo các bài theo [dataset](uat-dataset-simulated.json): FILE-10, FILE-20, QUIZ-5, DRAFT. Tạo hai câu quiz điểm 2 và 3 với lựa chọn đúng A/B. Chọn deadline còn hiệu lực theo đồng hồ server cho các ca thường; các ca deadline tự thay cấu hình và khôi phục sau chạy.
4. Để tạo scoreboard_seed: SV-1 nộp FILE-10 lần 1, GV chấm 8/10, SV-1 nộp lại chưa chấm; SV-1 nộp FILE-20 và được chấm 10/20; SV-2 nộp FILE-20 và được chấm 0/20; SV-3 chưa nộp. Trung bình /10 mong đợi lần lượt 5, 0, null.
5. Dùng file thử PDF/DOCX/ZIP thực tế cho upload. So sánh hash trước/sau download; không coi phần mở rộng .pdf là bằng chứng nội dung. Chuẩn bị thêm file 10 MB + 1 byte và .exe cho ca âm.
6. Reset bằng cách khôi phục snapshot DB test hoặc tạo dataset mới trước nhóm ca làm thay đổi dữ liệu; tuyệt đối không suy trạng thái group khác từ kết quả simulation. UAT-09 yêu cầu dựng lại scoreboard_seed sau UAT-08 đã chấm lần 2.

## Đọc kết quả

[30 ca chi tiết](uat-detailed-simulated.csv) minh họa 29 PASS và 1 FAIL ở lần chạy giả định đầu tiên; ca UAT-07-P được giả định retest PASS. [15 nhóm tổng hợp](uat-results-simulated.csv) vẫn là 14 PASS/1 FAIL trước retest. Hai số đếm khác nhau vì một bên là nhóm, một bên là ca con; không phải hai kết quả UAT thật mâu thuẫn.

[Defect và retest](uat-defects-simulated.json) chỉ là ví dụ cho SIM-DEF-01. Khi chạy thật, tạo file kết quả riêng, ghi commit, ngày/giờ, tên/role tester, expected/actual, ảnh/log thật và xử lý lỗi; không chỉ đổi nhãn SIMULATED hoặc chép PASS từ CSV này.

Tái tạo dataset/ca chi tiết: `python scripts/build_detailed_uat.py`. Các file đo OBJ-01..03 mô phỏng được tạo bởi `build_simulated_evidence.py` và giữ nhãn giả định.
