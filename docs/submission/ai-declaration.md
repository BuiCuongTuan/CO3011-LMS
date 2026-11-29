# Khai báo công cụ AI

M1 v5 khai báo Claude và Gemini hỗ trợ khung tài liệu, bảng biểu và mã truy vết. Giữ nguyên nội dung và ngày của M1; không tự xác nhận lại rằng mọi thành viên đã review các thay đổi mới.

OpenAI Codex hỗ trợ rà đề và Milestone 1, đối chiếu mã nguồn, soạn tài liệu và ca kiểm thử, tính lại lịch, chuẩn bị hồ sơ và xuất báo cáo phục vụ rà soát. Nhóm đối chiếu nội dung với source, log kiểm thử và bằng chứng theo từng phiên bản trước khi nộp.

Claude Code (Anthropic, các model Claude Sonnet, Opus và Haiku) được Lê Nguyễn Văn Sĩ dùng để hỗ trợ viết và sửa mã nguồn từ 31/10 đến 29/11/2026. Mỗi commit có Claude tham gia đều ghi dòng `Co-Authored-By: Claude …` trong commit message, có thể tra bằng `git log --grep` hoặc xem trailer. Các phần có hỗ trợ:

| Thời gian | Phần việc | Commit tiêu biểu |
|---|---|---|
| 31/10–01/11 | A7 môn học và tài liệu (backend, frontend), nhóm tài liệu theo chương, kiểm soát upload/tải tệp, nối đăng nhập OTP với frontend, sửa khóa ngoại `course_members` và Docker Compose PostgreSQL | `8962f81`, `1707bbc`, `af99895`, `b41ed0a`, `e230f1d` |
| 08/11 | Tài liệu Task 2.7–2.9: phân rã hoạt động, sổ rủi ro và phương án ứng phó | `2457eb1` |
| 26/11 | Trang chủ và màn hình môn học của giảng viên dùng dữ liệu thật, lọc theo lớp khi chấm, bảng tóm tắt điểm, trang chi tiết bài nộp QUIZ, tách `seed-demo.sql`, dọn file rỗng ở backend | `536a28a`, `57bde99`, `053c8e1`, `e4640b4`, `1379a6e` |
| 29/11 | Sửa BUG-01 (TC-39), chạy lại hồi quy QA và ghi biên bản; rà chéo tài liệu, sửa mâu thuẫn và link hỏng trong hồ sơ nộp | `3e8bb33`, `c887ecb` và commit sửa tài liệu cùng ngày |

Người dùng công cụ đọc lại, chạy test và chịu trách nhiệm với mã được commit. Kết quả kiểm thử trong hồ sơ là log chạy thật (xem [chỉ mục kiểm thử](../../tests/test-evidence.md)), không phải nội dung do AI viết ra.

Log build/test/validator là kết quả công cụ thực tế, có môi trường/lệnh riêng. Giờ làm việc của con người, kết quả UAT thực, contribution và quyết định acceptance vẫn cần người có trách nhiệm kiểm tra/xác nhận. Nhóm chịu trách nhiệm rà mã, dữ liệu, tính nhất quán và giải thích trong viva; việc dùng AI không thay nghĩa vụ đó.
