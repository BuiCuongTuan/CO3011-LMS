# Planned vs Actual — Progress Check 09/11/2026

> **Mốc số liệu Git 09/11/2026.** Nhận xét về module chưa triển khai ở phần progress check phản ánh mốc đó. Tại lần rà source 29/11/2026, QUIZ, báo cáo/bảng điểm và thông báo đã có implementation; xem [ma trận truy vết](../traceability-matrix.md). Mốc Git vẫn được giữ để đối chiếu kế hoạch.

**Dự án:** CO3011-LMS · **Ngày lập:** 09/11/2026 · **Trạng thái:** báo cáo theo bằng chứng Git cục bộ, chờ nhóm bổ sung actual giờ và kết quả nghiệm thu.

**Repository:** [BuiCuongTuan/CO3011-LMS](https://github.com/BuiCuongTuan/CO3011-LMS). Mốc code được kiểm tra là [`9b3e884`](https://github.com/BuiCuongTuan/CO3011-LMS/commit/9b3e88464359f50cbf84ad2d1d27c879310dede0), commit trên `main` lúc **22:24:32 ngày 08/11/2026, UTC+07**. Những thay đổi tài liệu trong working tree ngày 09/11 được ghi riêng, chưa thuộc commit này.

## 1. Kết quả tại thời điểm báo cáo

Luồng MVP theo Milestone 1 — **OTP → môn học/tài liệu → giao bài FILE → sinh viên nộp FILE → giảng viên chấm điểm/phản hồi** — đã có code được tích hợp vào `main` trước Progress Check 09/11. Các đợt tích hợp chính diễn ra từ 31/10 đến 06/11; chức năng import lớp/môn phía Admin được bổ sung ngày 08/11. Đây là bằng chứng tiến độ triển khai và tích hợp code; việc đạt CP-06 còn cần kết quả chạy demo, kiểm thử và quyết định chấp nhận thực tế.

So với ngày kết thúc trên Gantt tham chiếu, OTP, môn học/tài liệu và FILE vào `main` muộn hơn kế hoạch từng module. Riêng code chấm điểm tối thiểu được tích hợp ngày 05/11, sớm hơn mốc tham chiếu 06/11 một ngày. Vì chưa có ngày nghiệm thu, chưa thể kết luận toàn bộ MVP đã hoàn thành đúng hạn 06/11 chỉ từ lịch sử merge.

Phần full increment vẫn còn việc: notification/report độc lập chưa có triển khai đầy đủ; quiz đã có code nhưng cần kiểm chứng và hoàn thiện theo phạm vi M1. Kế hoạch remaining S4 giữ **demo 07/12 và hoàn tất bộ nộp 09/12**. Chưa đủ dữ liệu actual giờ để tính sai lệch công sức, năng suất hay chỉ số Earned Value.

## 2. Nguồn và quy tắc đối chiếu

| Nguồn | Sử dụng trong báo cáo | Giới hạn |
|---|---|---|
| [Milestone 1 v5](../LMS_Milestone1_v5.docx), [đối chiếu nguồn](../02-planning/source-alignment.md) | Phạm vi MVP/FILE, full increment, Progress Check 09/11 và demo 07/12 | Không thay bằng phạm vi suy ra từ tên branch |
| [Gantt tham chiếu gốc](<../reference/gantt-source-resequenced.html>) | Planned start/finish lịch sử trong bảng mục 3 | Chưa có bằng chứng đây là baseline đã được phê duyệt; file nằm ngoài repository |
| Lịch sử Git local đến SHA nêu trên | Ngày commit, tác giả, quan hệ ancestry, ngày tích hợp vào dòng chính | Connector GitHub không truy cập được repo; `ls-remote` cũng không thành công. Chưa xác nhận trạng thái remote mới nhất, review, CI hoặc nội dung PR trực tiếp |
| [Lịch S4](../02-planning/activity-network-gantt/schedule-S4.csv), [schedule/cost](../02-planning/activity-network-gantt/schedule-cost.md), [đường Gantt](../02-planning/activity-network-gantt/gantt-alignment.md) | Kế hoạch remaining lập/cập nhật 09/11 | Draft; không dùng ngược làm planned đã duyệt trước khi code được viết |
| [Weekly log](../weekly-logs/week-01.md), [test evidence](../../tests/test-evidence.md), [giải thích code MVP](../Giai_thich_code_MVP.md) | Đối chiếu dữ liệu giờ, kiểm thử và hiện trạng module | Weekly log hiện chưa có actual giờ phát triển; inventory test chưa thay thế test run |

**Quy tắc đọc:**

- “Commit triển khai” là một mốc có bằng chứng code, không mặc nhiên là actual start hoặc ngày hoàn thành toàn bộ module.
- “Vào main” là commit đầu tiên trên chuỗi `--first-parent` của HEAD hiện tại chứa commit triển khai tương ứng, xác định bằng quan hệ ancestor. Dùng thời gian **committer** của commit tích hợp, quy về UTC+07. Không dùng ngày tạo branch hoặc ngày mở PR thay ngày tích hợp.
- “Chấp nhận” cần test/demo/biên bản thật. Không điền ngày merge vào cột nghiệm thu.
- Sai lệch lịch = **ngày vào main − planned finish**, tính theo **ngày lịch**, dấu `+` là muộn; đây là chỉ báo tích hợp so với Gantt tham chiếu, chưa phải sai lệch ngày nghiệm thu so với baseline approved.
- Mã A1–A15/A8a/A9a trong Gantt gốc khác hệ A01–A30/AR trong Task 2. Dùng tên đầu ra và [crosswalk](../02-planning/activity-network-gantt/gantt-alignment.md), không nối theo số trùng nhau.
- `Chưa ghi nhận` không có nghĩa là 0 giờ, chưa làm việc hoặc kiểm thử thất bại. Không tính phần trăm hoàn thành từ số commit/PR.

## 3. Planned vs Actual về lịch triển khai

Các ngày trong bảng đều thuộc **năm 2026**. Bảng theo dõi mốc tích hợp code đã quan sát; mọi dòng vẫn cần evidence kiểm chứng đầu ra trước khi đóng activity.

| ID Gantt gốc / đầu ra | Planned start–finish | Mốc code quan sát | Vào main / evidence | Lệch ngày lịch | Đánh giá tại 09/11 |
|---|---|---|---|---:|---|
| A1 — môi trường/kiến trúc | 05–07/10 | Cấu trúc repo 15/10; foundation 24/10 | [c5ffdf2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c5ffdf2542fed1754aa0a64a6810d58da72db0cc), 24/10 | +17* | Có foundation; chưa có biên bản hoàn thành môi trường |
| A2 — thiết kế CSDL | 08–13/10 | Foundation/schema 24/10; có các sửa đổi sau đó | [c5ffdf2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c5ffdf2542fed1754aa0a64a6810d58da72db0cc), 24/10 | +11* | Có schema, không coi bản đầu là thiết kế cuối đã duyệt |
| A3 — API/kiến trúc backend | 08–12/10 | Foundation kiến trúc 24/10; backend tiếp tục phát triển | [c5ffdf2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c5ffdf2542fed1754aa0a64a6810d58da72db0cc), 24/10 | +12* | Mốc artifact ban đầu; chưa xác định finish thiết kế |
| A4 — UI/UX | 08–13/10 | React UI được đưa vào main 31/10 | [622eb7b](https://github.com/BuiCuongTuan/CO3011-LMS/commit/622eb7b9ddf1fb58ffd7fe3b27f9ea8c3ffb2fa5), 31/10 | — | Code UI và nghiệm thu thiết kế UI/UX là hai đầu ra khác nhau; không tính lệch finish thiết kế |
| A5 — OTP/email trường | 14–20/10 | Backend OTP 25/10; chuyển NestJS 30/10 | [85273d2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/85273d235f2ab1b5b6c0ebf6f1441d22bd85e975), 31/10 | +11 | Code auth vào main; cần kiểm chứng luồng UI–API–OTP thực tế |
| A6 — Admin/tài khoản/phân quyền | 21–26/10 | Triển khai tài khoản 05/11 | [c2eedb4](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c2eedb4a4d949892cc7a5d39ba478ec1ecfae28c), 05/11 | +10 | Code tối thiểu được tích hợp; bổ sung import theo dòng riêng bên dưới |
| A7 — môn học/tài liệu | 21–26/10 | Backend 31/10, FE và sửa upload/download 01/11 | [6ea7de7](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6ea7de76bca1a688857598bfdfb55c8c82f3c1fd), 05/11 | +10 | Có code end-to-end; cần test quyền và file |
| A8a — tạo/giao bài FILE | 27–29/10 | CRUD/publish API 04/11 | [6506fae](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6506fae99f370c022d7a5aafecd2ef19e3139ba5), 06/11 | +8 | Code FILE được tích hợp; cần kiểm tra publish/quyền/deadline |
| A9a — sinh viên nộp FILE | 30/10–03/11 | Attachment/history và nối FE 04/11 | [6506fae](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6506fae99f370c022d7a5aafecd2ef19e3139ba5), 06/11 | +3 | Có code upload/lịch sử; cần kiểm chứng file thật và quyền truy cập |
| A10 — chấm điểm/phản hồi tối thiểu | 04–06/11 | Triển khai chấm điểm 05/11 | [c2eedb4](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c2eedb4a4d949892cc7a5d39ba478ec1ecfae28c), 05/11 | −1 | Sớm ở mốc tích hợp code; chưa có actual nghiệm thu |
| A8b — soạn quiz/chấm tự động | 30/10–03/11 | Câu hỏi/engine 01/11; draft/publish 02/11 | [dedee99](https://github.com/BuiCuongTuan/CO3011-LMS/commit/dedee99293e726d7d78a11af4fb459c2079143b1), 06/11 | +3 | Có code; full increment vẫn cần review và kiểm thử |
| A9b — làm bài quiz | 04–06/11 | Submit/auto-grade 01/11; bổ sung FE/test 02/11 | [dedee99](https://github.com/BuiCuongTuan/CO3011-LMS/commit/dedee99293e726d7d78a11af4fb459c2079143b1), 06/11 | 0 | Đúng ngày tham chiếu ở mốc tích hợp, chưa khẳng định đủ tiêu chí |
| A10b — hoàn thiện điểm/late/quiz | 09–10/11 | Có code liên quan ở grading/quiz | Chưa xác định mốc đóng toàn bộ đầu ra | — | Đang trong cửa sổ kế hoạch; cần checklist phạm vi và regression |
| A11 — thông báo in-app | 30/10–03/11 | Grading có ghi notification; controller độc lập còn rỗng | Chưa có evidence hoàn tất | — | Quá planned finish, còn thiếu luồng in-app đầy đủ; không tính số ngày trễ hoàn thành khi chưa có finish |
| A12 — thống kê/báo cáo | 09–11/11 | Có số đếm/roster cục bộ; controller report độc lập còn rỗng | Chưa có evidence hoàn tất | — | Đến hạn bắt đầu theo tham chiếu; chưa đủ module report/gradebook |
| A13 — kiểm thử tích hợp toàn hệ thống | 12–18/11 | Có mã test; chưa có báo cáo run được xác nhận trong hồ sơ rà soát | Chưa ghi nhận actual finish | — | Planned; chạy và lưu log theo S4, không đổi test source thành PASS |
| A14 — UAT/hoàn thiện | 19–24/11 | Chưa có biên bản UAT thật | Chưa ghi nhận | — | Planned, cần người tham gia và quyết định chấp nhận |
| A15 — triển khai/chuẩn bị demo | 25–26/11 | Có cấu hình chạy; chưa có release nghiệm thu | Chưa ghi nhận | — | Planned; kiểm tra máy sạch và rehearsal theo S4 |
| Bổ sung import lớp/môn Admin | Không có dòng riêng trong Gantt gốc | [8bcae96](https://github.com/BuiCuongTuan/CO3011-LMS/commit/8bcae96d7ba9d74550e627d27ce3d9346e4f5cc9), 08/11 | [9b3e884 / PR #14](https://github.com/BuiCuongTuan/CO3011-LMS/pull/14), 08/11 | — | Có code import; không tự coi đây là scope change, cần đối chiếu M1/PD |

\* A1–A3 chỉ so ngày artifact foundation có trong Git với ngày kế hoạch; chưa đủ căn cứ xác định actual finish thiết kế/môi trường. Không cộng các số lệch của nhiều dòng thành tổng số ngày trễ dự án. Một merge có thể tích hợp nhiều đầu ra.

### Milestone tổng hợp

| Mốc | Planned | Actual có bằng chứng | Kết luận |
|---|---|---|---|
| MVP code ready theo Gantt tham chiếu | 06/11 | Các nhánh core FILE/grading đã vào main chậm nhất 06/11 | Có code để kiểm tra luồng MVP; chưa có bằng chứng đạt toàn bộ acceptance |
| Progress Check / CP-06 | 09/11 theo M1 | Chưa có biên bản buổi trình bày, test/demo và quyết định CP-06 trong dữ liệu đã kiểm tra | Chờ ghi nhận kết quả thực tế |
| Final demo | 07/12 theo M1 | Chưa diễn ra tại thời điểm báo cáo | Giữ mốc S4 |
| Hoàn tất/nộp toàn dự án | 09/12 theo xác nhận PM | Chưa diễn ra tại thời điểm báo cáo | Giữ mốc S4, cần evidence nộp thật |

## 4. Register commit, PR và merge

Ngày trong bảng là ngày tích hợp trên main theo Git local. Link GitHub dùng remote và SHA/PR number có trong lịch sử; khả năng truy cập link phụ thuộc quyền repository.

| Ngày vào main | Commit / PR | Nội dung quan sát được |
|---|---|---|
| 24/10 | [c5ffdf2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c5ffdf2542fed1754aa0a64a6810d58da72db0cc), subject có `#1` | Foundation/schema/kiến trúc; số PR chỉ được xác nhận từ subject |
| 31/10 | [622eb7b](https://github.com/BuiCuongTuan/CO3011-LMS/commit/622eb7b9ddf1fb58ffd7fe3b27f9ea8c3ffb2fa5), subject có `#3` | React UI; không suy ra review/CI từ squash commit |
| 31/10 | [85273d2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/85273d235f2ab1b5b6c0ebf6f1441d22bd85e975) | Tích hợp OTP/NestJS, gồm commit triển khai của Gia Khánh |
| 05/11 | [6ea7de7](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6ea7de76bca1a688857598bfdfb55c8c82f3c1fd) | Merge môn học/tài liệu |
| 05/11 | [c2eedb4](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c2eedb4a4d949892cc7a5d39ba478ec1ecfae28c) | Merge tài khoản/chấm điểm |
| 06/11 | [6506fae](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6506fae99f370c022d7a5aafecd2ef19e3139ba5) | Merge `feat/a8a-a9a-file` |
| 06/11 | [dedee99](https://github.com/BuiCuongTuan/CO3011-LMS/commit/dedee99293e726d7d78a11af4fb459c2079143b1) | Merge `feat/a8b-a9b-backend`; subject không chứa số PR |
| 08/11 13:31 | [PR #10](https://github.com/BuiCuongTuan/CO3011-LMS/pull/10), [c019f94](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c019f9492e5b4c42fb878173dcbb4bf344155696) | Task 2.1–2.3, PBS/PD/PFD |
| 08/11 13:32 | [PR #11](https://github.com/BuiCuongTuan/CO3011-LMS/pull/11), [4f99f77](https://github.com/BuiCuongTuan/CO3011-LMS/commit/4f99f779b0469df9ec9ec8e69b9c81e92b3cbdba) | Task 2.4–2.6, network/checkpoint/effort |
| 08/11 13:32 | [PR #12](https://github.com/BuiCuongTuan/CO3011-LMS/pull/12), [0be0ff8](https://github.com/BuiCuongTuan/CO3011-LMS/commit/0be0ff813772e43ae52e7fdd4de2743411f4a68b) | Task 2.7–2.9, refinement/risk/response |
| 08/11 22:24 | [PR #13](https://github.com/BuiCuongTuan/CO3011-LMS/pull/13), [338d3f2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/338d3f203cec4f14d6a1a528fe39cac64642d553) | Task 2.10–2.12, resource/schedule/baseline |
| 08/11 22:24 | [PR #14](https://github.com/BuiCuongTuan/CO3011-LMS/pull/14), [9b3e884](https://github.com/BuiCuongTuan/CO3011-LMS/commit/9b3e88464359f50cbf84ad2d1d27c879310dede0) | Import lớp/môn ở Admin từ nhánh A6-A10 |

Các merge branch không có số PR được dẫn bằng commit; báo cáo không gán số PR suy đoán. Lịch sử commit cũng không xác nhận reviewer đã approve hay CI đã pass.

### Dấu vết đóng góp theo tác giả Git

| Tác giả Git | Ví dụ công việc có bằng chứng | Commit triển khai tiêu biểu |
|---|---|---|
| `Nguyen Gia Khanh` | OTP, chuyển backend sang NestJS; tài liệu 2.10–2.12 | `440cfbb`, `2aa2d93`, `3fb1e4b` |
| `Khoa` | FE foundation, quiz engine/authoring/FE/test; tài liệu 2.1–2.3 | `9091357`, `b666bf2`, `a0367ff`, `63b6813`, `555b449` |
| `dangquan1609` | Assignment FILE, submission history, nối React; tài liệu 2.4–2.6 | `6d2ceb9`, `15931e2`, `e871a1a`, `60c01d0` |
| `Hades1123` | Môn học/tài liệu, UI nối API, sửa upload/download; tài liệu 2.7–2.9 | `8962f81`, `1707bbc`, `af99895`, `2457eb1` |
| `BuiCuongTuan` | Foundation, tài khoản/chấm điểm, import và tích hợp các nhánh | `c5ffdf2`, `f44890c`, `8bcae96`, các merge trên main |

Đây là dấu vết authorship, không phải bảng xếp hạng đóng góp hoặc timesheet. Người merge không mặc nhiên là người viết toàn bộ code; không tự ánh xạ alias chưa xác nhận sang tên thật. Vai trò hiện hành Khoa là FE không xóa đóng góp quiz trong lịch sử.

## 5. Planned vs Actual về công sức

PM đã xác nhận **5 người, mỗi người khoảng 15h/tuần**. S4 dành 1h/người/tuần cho G02, còn 14h cho công việc/review/hỗ trợ; đây là giả định phân bổ kế hoạch, không phải actual đã làm. Kế hoạch không giảm công suất cố định ở tuần nào.

| Khoản remaining từ 09/11 | Planned S4 (giờ-người) | Actual giờ đã ghi nhận | Sai lệch công sức |
|---|---:|---|---|
| Owner thực hiện 28 ID còn lại | 71 | Chưa ghi nhận | Chưa tính được |
| Peer review độc lập | 28 | Chưa ghi nhận | Chưa tính được |
| Hỗ trợ UAT/demo | 10 | Chưa ghi nhận | Chưa tính được |
| **Công việc trực tiếp** | **109** | **Chưa ghi nhận** | **Chưa tính được** |
| G02, 5 tuần × 5 người × 1h | 25 | Chưa ghi nhận | Chưa tính được |
| **Remaining trước dự phòng** | **134** | **Chưa ghi nhận** | **Chưa tính được** |
| Dự phòng rework đề xuất | 18 | Chưa có ghi nhận sử dụng | Không tự cộng vào actual |
| **Hạn mức remaining đề xuất** | **152** | **Chưa ghi nhận** | **Chưa tính được** |

Nguồn: [schedule/cost S4](../02-planning/activity-network-gantt/schedule-cost.md). Các số trên là estimate remaining cập nhật **sau khi nhiều module đã được triển khai**, không phải planned effort lịch sử của phần đã merge. Không lấy 134h hoặc 152h trừ số giờ ước đoán từ Git để tuyên bố tiết kiệm/vượt ngân sách. Không cộng lại các dòng tổng với dòng thành phần.

Actual công sức trước 09/11 chưa có timesheet đủ tin cậy trong hồ sơ kiểm tra. Chưa có cơ sở tính `Actual − Planned`, tỷ lệ vượt effort, SPI/CPI hoặc năng suất. Chi phí tiền mặt actual cũng chưa được xác minh; phương án không mua mới/local/free-tier là kế hoạch.

### Bảng cần từng thành viên cập nhật

| Thành viên / vai trò hiện hành | Công suất gross | Actual giờ phát triển trước 09/11 | Actual giờ review/test/tài liệu | Evidence cần bổ sung |
|---|---|---|---|---|
| Bùi Tuấn Cường / PM | 15h/tuần | Chưa ghi nhận | Chưa ghi nhận | Log theo ngày/activity; phân biệt code, merge, quản lý |
| Đặng Minh Quân / BE1 | 15h/tuần | Chưa ghi nhận | Chưa ghi nhận | Log và commit/PR tương ứng |
| Nguyễn Gia Khánh / BE2 | 15h/tuần | Chưa ghi nhận | Chưa ghi nhận | Log và commit/PR tương ứng |
| Nguyễn Trần Đức Duy Khoa / FE | 15h/tuần | Chưa ghi nhận | Chưa ghi nhận | Log cả FE/quiz/review nếu có |
| Lê Nguyễn Văn Sĩ / QA | 15h/tuần | Chưa ghi nhận | Chưa ghi nhận | Test session, kết quả và giờ thực tế |

Nếu phải hồi cứu giờ, người thực hiện tự xác nhận khoảng thời gian và ghi rõ **ước lượng hồi cứu**, kèm căn cứ. Khi chưa có log, không chia đều effort hoặc chuyển 15h/tuần thành giờ đã thực hiện.

## 6. Sai lệch, vấn đề và hành động điều chỉnh

| Phát hiện | Căn cứ / tác động | Hành động cần làm | Owner đề xuất / điểm kiểm |
|---|---|---|---|
| Code ở nhánh xuất hiện trước ngày tích hợp vài ngày | A7 có sửa code 01/11 nhưng vào main 05/11; quiz có code 01–02/11 nhưng vào main 06/11. Khoảng cách này không chứng minh thời gian review hay thời gian chờ thuần túy | Merge theo increment nhỏ; ghi ngày ready-for-review, review và merge để phân biệt nguyên nhân lần sau | PM + module owner / các lần merge tiếp theo |
| Có xử lý xung đột tích hợp | Subject `faf63e0` ghi xử lý xung đột A7; `b52dff3` ghi xung đột submission. Có rủi ro regression; chưa đủ căn cứ lượng hóa rework giờ | Chạy regression môn/tài liệu/FILE/quiz/grading trên SHA tích hợp; ghi lỗi và retest | BE1/BE2/FE + QA / trước CP-06 và các gate tiếp theo |
| Notification/report full chưa đủ | `backend/src/controllers/notification.controller.ts` và `report.controller.ts` còn rỗng; ghi notification trong grading/số đếm roster chỉ đáp ứng một phần | Hoàn thiện API, UI, quyền và kiểm thử theo scope M1; không đánh dấu module hoàn tất chỉ vì có file/service FE | BE2 phụ trách A20; BE1/FE A21 / mục tiêu 18/11 theo S4 |
| Tài liệu Task 2 vào Git sau một số module MVP | Commit tài liệu 07–08/11, trong khi module tích hợp từ 31/10–06/11. Không chứng minh kế hoạch đã được approved trước triển khai | Giữ Gantt tham chiếu; ghi ngày hiệu lực revision S4 và quyết định review thật; không sửa ngày để tái dựng trình tự giả | PM + nhóm / review bản kế hoạch 09/11 |
| Thiếu actual effort và acceptance evidence | Weekly log chưa có giờ phát triển; chưa có biên bản CP-06/UAT trong hồ sơ đối chiếu | Mỗi người bổ sung log; QA lưu lệnh/run log, môi trường, SHA, PASS/FAIL; PM ghi quyết định gate | Từng thành viên + QA/PM / cập nhật tại Progress Check, phần thiếu hoàn tất 10/11 |
| S4 phụ thuộc điều kiện đầu vào | 34 ID đang mang nhãn `ASSUMED_ACCEPTED_PRE_START`, actual date trống; code merge chưa chứng minh tất cả 34 ID đã đạt | Rà từng ID với evidence; ID chưa đạt phải thêm remaining/rework và tính lại tải/forecast | Owner + reviewer, PM tổng hợp / trước khi chốt baseline |

Các nguyên nhân sâu hơn như bận việc, thiếu năng lực hoặc chờ phản hồi không được suy ra từ khoảng trống commit. Nhóm cần bổ sung xác nhận nếu dùng các nguyên nhân đó trong báo cáo chính thức.

## 7. Kế hoạch tiếp theo đến hạn 09/12

Đây là **planned/forecast S4**, chưa có actual completion. S4 giữ trình tự Gantt: tính năng → tích hợp/hồi quy → UAT → chấp thuận → release/demo → closure. Chuẩn bị test/UAT được làm sớm theo dependency; review độc lập trong pha V vẫn phải đủ giờ và xử lý lỗi chặn.

| Đầu ra / gate | Planned S4 | Actual tại 09/11 | Điều kiện để ghi Done |
|---|---|---|---|
| Rà quiz, authoring/taking UI/API | 09–12/11 | Code đã merge; chưa xác nhận đóng scope | Đủ hợp đồng, quyền, attempt/auto-grade và review |
| Hoàn thiện in-app/report/gradebook | 12–18/11 | Còn thiếu đầu ra full | API/UI tích hợp, đủ tiêu chí scope M1 |
| Tích hợp và regression | 18–25/11; chuẩn bị từ 09/11 | Chưa có báo cáo run toàn hệ thống được xác nhận | A22/A23/AR08, kết quả test và defect/retest |
| Chạy UAT/retest | 25–27/11; chuẩn bị 10–12/11 | Chưa có UAT thật | Người tham gia, kịch bản/đo lường, kết quả và xử lý lỗi |
| Quyết định chấp thuận | 30/11 | Chưa diễn ra | A26/CP-10 có quyết định của người có thẩm quyền |
| Release/rehearsal | 30/11–02/12 | Chưa có release chấp nhận | A27/AR11, chạy máy sạch và dữ liệu/demo dự phòng |
| Buffer kỹ thuật | 03–04/12 | Chưa sử dụng được ghi nhận | Chỉ dùng khi có issue/rework, cập nhật tải và giờ thật |
| Final demo / A28 | **07/12** | Chưa diễn ra | Evidence buổi demo, phiên bản release và kết quả |
| Tổng hợp log / A29 | 07–08/12 | Chưa diễn ra | Planned/actual, risk/change, contribution đủ dữ liệu |
| Closure và bộ nộp / A30 | **08–09/12** | Chưa diễn ra | Báo cáo cuối, bàn giao, checklist và evidence nộp |

Theo [agreement](../02-planning/baseline-v1.0/agreement.md), nhóm/Sponsor chưa có quyết định phê duyệt toàn bộ estimates/baseline trong hồ sơ hiện tại. Hạn 09/12 đã được PM xác nhận; forecast vẫn phụ thuộc remaining thực tế, đầu vào MVP và lịch UAT/Sponsor. Khi gate lệch, cập nhật remaining và tác động ngay, giữ bản lịch cũ để đối chiếu.

## 8. Cách cập nhật và kiểm tra lại bằng chứng

Mỗi kỳ báo cáo, chốt một SHA và ngày cut-off; giữ lại bản báo cáo kỳ trước. Với từng activity, bổ sung actual start/finish được owner xác nhận, giờ thực hiện, remaining, link PR/commit, test run và quyết định chấp nhận. Một activity chỉ đóng khi đủ đầu ra và reviewer/gate yêu cầu.

Các lệnh chỉ đọc dùng để kiểm tra Git:

```powershell
git rev-parse HEAD
git remote get-url origin
git log --first-parent --reverse --format="%H|%cI|%s" HEAD
git log --all --format="%H|%aI|%cI|%an|%s"
git show --stat <commit-sha>
git merge-base --is-ancestor <implementation-sha> <main-commit-sha>
```

`%aI` là thời gian tác giả, `%cI` là thời gian committer. Để tìm lần vào main của một commit triển khai, duyệt chuỗi first-parent từ cũ đến mới và chọn commit đầu tiên khiến `merge-base --is-ancestor` trả mã 0. Cách này kiểm tra ancestry, không chỉ chọn merge có tên giống module. Squash có thể làm commit gốc không còn là ancestor; khi đó cần đối chiếu nội dung/diff và ghi rõ giới hạn, như mốc UI trong báo cáo này.

**Thông tin còn thiếu để chốt bản nộp:** actual giờ theo người/activity; ngày nghiệm thu module/CP-06; kết quả test/demo thực tế; metadata PR/review/CI nếu nhóm cung cấp quyền truy cập; quyết định review baseline S4. Báo cáo hiện đủ để trình bày tiến độ Git và lịch dự kiến, chưa đủ để tuyên bố số giờ actual hoặc toàn bộ MVP đã được nghiệm thu.


## Cập nhật hiện trạng ngày 24/11/2026

Các mục 1–8 phía trên là snapshot 09/11, không phải đánh giá hiện hành. Notification đã triển khai; report/gradebook và FILE được hoàn thiện trong working tree hiện tại, xem [traceability](../traceability-matrix.md) và [test evidence](../../tests/test-evidence.md). CSV kế hoạch đã tái tạo và validator đạt. Actual giờ của nhóm vẫn chưa được cung cấp.

Theo yêu cầu PM, [bộ dữ liệu mô phỏng](simulation/README.md) dùng lịch S4 làm nguồn, tổng kịch bản 135,8h so với baseline dự thảo 134h, rework giả định 1,8h, còn quỹ 16,2h. Giờ giả định đến cutoff 24/11 là 80,4h; không phải actual thật. Mọi bản ghi sau cutoff là forecast giả định. [Change-impact](change-impact-simulated.md) và [V2 proposed](baseline-v2.0-proposed.md) không thay cho event/phê duyệt của giảng viên.


Rà tính di động 24/11: [Gantt tham chiếu nguyên bản](../reference/gantt-source-resequenced.html) đã được sao lưu trong repo cùng SHA-256; các nhận xét lịch sử về file ngoài repo ở trên được giữ để chỉ rõ nguồn gốc.
