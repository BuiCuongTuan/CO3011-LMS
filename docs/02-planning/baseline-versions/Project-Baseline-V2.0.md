# Đường cơ sở dự án CO3011-LMS V2.0

**Môn học** CO3011 – Quản lý Dự án Phần mềm  
**Dự án** Hệ thống Quản lý Học tập (LMS), Nhóm 1  
**Phụ trách hồ sơ** Bùi Tuấn Cường (PM)  
**Hạn hoàn tất và nộp hồ sơ** **07/12/2026**  
**Phiên bản trước** [Project Baseline V1.0](Project-Baseline-V1.0.md)

## 1. Thay đổi kế hoạch

V2.0 chuyển từ các công việc MVP A1–A10 sang hệ thống **30 hoạt động cha A01–A30** cho toàn dự án. Increment 1 giữ luồng FILE/MVP và mốc Progress Check 09/11. Increment 2 hoàn thiện QUIZ, thông báo, báo cáo và bảng điểm cùng các bước tích hợp, kiểm thử, UAT, demo và tổng kết. Theo phạm vi Milestone 1, bộ kế hoạch tiếp tục theo dõi 15 SCOPE, 3 mục tiêu và 5 mục loại trừ.

Hạn 07/12 áp dụng cho cả sản phẩm và hồ sơ. Lịch chi tiết kế thừa S4 qua ngày 02/12. Để đủ thời gian tổng hợp và rà soát hồ sơ, kế hoạch xếp **demo dùng để đóng A28 vào 03/12**, sau khi đóng gói và diễn tập. Mốc demo 07/12 vẫn là mốc tham chiếu của Milestone 1. Lịch hẹn 03/12 cần được xác nhận với bên tham gia. Nếu buổi demo bắt buộc giữ vào 07/12, PM phải tính lại A29/A30 và xác nhận cách chốt hồ sơ trong ngày.

### Điều chỉnh phân công từ V2.0

| Vai trò | Người phụ trách từ V2.0 | Trách nhiệm |
|---|---|---|
| BE1 | **Lê Nguyễn Văn Sĩ** | CSDL, API môn học và tài liệu, tích hợp backend, review theo phân công BE1 |
| QA | **Đặng Minh Quân** | Kiểm thử chức năng, hồi quy, điều phối UAT và lưu bằng chứng nghiệm thu |

Thay đổi được ghi tại [CR-V2-ROLE](../../change-request-log.md#cr-v2-role). Các mã vai trò trong lịch, phạm vi và ước lượng công suất giữ nguyên. Các phần việc đã thực hiện theo dõi theo tác giả và bằng chứng Git.

## 2. Phân chia công việc A01–A30

| Mã | Hoạt động và đầu ra | Vai trò chủ trì |
|---|---|---|
| A01 | Ghi nhận trao đổi khách hàng và yêu cầu đã làm rõ | PM |
| A02 | Lập báo cáo khởi tạo Milestone 1 | PM |
| A03 | Lập mạng hoạt động, lịch, chi phí và chất lượng | PM |
| A04 | Cập nhật sổ rủi ro | PM |
| A05 | Thiết lập nhật ký tuần và cách so sánh kế hoạch với thực tế | PM |
| A06 | Lập tài liệu kiến trúc hệ thống | PM |
| A07 | Thiết kế CSDL, chuẩn bị dữ liệu mẫu và truy vết | BE1 |
| A08 | Đặc tả và kiểm tra hợp đồng REST API | BE1 |
| A09 | Thiết kế giao diện người dùng | FE |
| A10 | Phát mã OTP, xác thực phiên và tích hợp màn hình đăng nhập | BE2, FE |
| A11 | Quản lý tài khoản và quyền | BE2 |
| A12 | Quản lý môn, thành viên và lưu trữ tài liệu | BE1, FE |
| A13 | Triển khai và nối giao diện giao bài | BE1, FE |
| A14 | Triển khai và nối giao diện nộp FILE | BE2, FE |
| A15 | Chấm điểm và trả phản hồi | BE2 |
| A16 | Tích hợp các module MVP | BE1 |
| A17 | Kiểm thử tích hợp MVP | QA |
| A18 | Soạn QUIZ, xây engine chấm tự động và tích hợp UI | BE2, FE |
| A19 | Làm và nộp bài QUIZ, hiển thị kết quả | BE2, FE |
| A20 | Triển khai thông báo trong hệ thống | BE2 |
| A21 | Triển khai thống kê nộp bài và bảng điểm | BE1, FE |
| A22 | Tích hợp Increment 2, xử lý migration, chạy smoke test | BE1, QA |
| A23 | Chuẩn bị, chạy và báo cáo kiểm thử hồi quy | QA |
| A24 | Chuẩn bị kịch bản UAT | QA |
| A25 | Chuẩn bị môi trường, thực hiện UAT, ghi lỗi và kiểm thử lại | QA |
| A26 | Điều phối quyết định nghiệm thu UAT và ghi bằng chứng | PM |
| A27 | Đóng gói bản phát hành và hướng dẫn chạy | PM |
| A28 | Trình diễn bản phát hành | PM, cả nhóm tham gia |
| A29 | Tổng hợp nhật ký, bằng chứng tiến độ, rủi ro và thay đổi | PM |
| A30 | Hoàn thiện báo cáo cuối và hồ sơ nộp | PM |

**Quy đổi mã MVP** từ V1.0 sang V2.0 theo đầu ra.

| V1.0 | V2.0 | Đầu ra chung |
|---|---|---|
| A1 | A06 và phần thiết lập môi trường phục vụ phát triển | Nền tảng dự án và kiến trúc |
| A2, A3, A4 | A07, A06/A08, A09 tương ứng | CSDL, kiến trúc/API, thiết kế UI |
| A5, A6, A7 | A10, A11, A12 tương ứng | OTP, tài khoản/phân quyền, môn và tài liệu |
| A8 (A8a), A9 (A9a), A10 | A13, A14, A15 tương ứng | Giao FILE, nộp FILE, chấm và phản hồi |

A01 và A02 được lập lịch chung dưới mã G01. G02 là chu kỳ kiểm soát hằng tuần gồm nhật ký, rủi ro, trao đổi khách hàng và biên bản. Mạng chi tiết có 62 hoạt động được gán người, gồm 51 hoạt động sau phân rã và 11 hoạt động ứng phó AR. G02 được tính riêng vào công suất định kỳ.

## 3. Lịch thực hiện và điểm kiểm

| Mốc hoặc nhóm việc | Cửa sổ kế hoạch năm 2026 | Điều kiện hoàn thành |
|---|---|---|
| A06–A17, CP-06 | 09/11 Progress Check | Luồng FILE/MVP sẵn sàng để kiểm chứng và trình bày |
| A18–A21, CP-07 | 09–18/11 theo các nhánh S4 | QUIZ, thông báo và báo cáo/bảng điểm đáp ứng tiêu chí kiểm tra |
| A22–A23, CP-08 | 19–25/11 | Bản tích hợp, smoke test, hồi quy và báo cáo kết quả |
| A24, AR09, A25 | Chuẩn bị 10–12/11, chạy và retest 25–27/11 | Kịch bản đủ điều kiện, có kết quả UAT và ghi lỗi |
| A26, CP-10 | 30/11 | Quyết định nghiệm thu có căn cứ từ UAT và retest |
| A27, AR11 | 30/11–02/12 | Gói chạy, dữ liệu demo và diễn tập trên môi trường kiểm tra |
| A28, CP-11 | 03/12 | Trình diễn bản phát hành, lưu phản hồi và bằng chứng |
| A29 | 04/12 | Khóa nhật ký, số liệu và bằng chứng phục vụ báo cáo |
| A30, CP-12 | 04–**07/12** | Hoàn tất báo cáo PDF, repository và bộ hồ sơ nộp |

A29 hoàn tất trước khi chốt A30. PM dành 2 giờ cho A29 ngày 04/12, bắt đầu A30 vào cuối ngày và dành tối đa 2,8 giờ công việc trực tiếp ngày 07/12 để hoàn tất 3 giờ chủ trì A30. QA dành 1 giờ review A30 trong pha kiểm chứng.

## 4. Nguồn lực, công sức và điều kiện kiểm soát

| Hạng mục | Kế hoạch |
|---|---|
| Nhóm | PM Bùi Tuấn Cường, BE1 Lê Nguyễn Văn Sĩ, BE2 Nguyễn Gia Khánh, FE Nguyễn Trần Đức Duy Khoa, QA Đặng Minh Quân |
| Công suất | 15 giờ/người/tuần, gồm 1 giờ G02 và 14 giờ công việc trực tiếp |
| Quy mô | 214 ĐCN gốc + 23 ĐCN ứng phó = 237 ĐCN. Quỹ 9 ĐCN đưa hạn mức lên 246 ĐCN. ĐCN là điểm công sức tương đối. |
| Ước lượng từ 09/11 | 71 giờ chủ trì + 28 giờ review + 10 giờ hỗ trợ = 109 giờ trực tiếp nếu 34 hoạt động tiền đề trong S4 đã đủ điều kiện |
| G02 và dự phòng | 25 giờ G02 trong 5 tuần. Tổng 134 giờ, dự phòng 18 giờ, hạn mức 152 giờ. |

PM xác minh bằng chứng của các hoạt động tiền đề, xác nhận lịch UAT/demo và theo dõi tải QA trong tuần 23/11. Nếu một cổng chất lượng chưa đạt, ghi lỗi và kiểm thử lại trước bước kế tiếp. Trong hồ sơ phát hành, lưu phiên bản hoặc SHA, kết quả test/UAT, Client Interaction Log, Weekly Logs, ma trận truy vết và so sánh kế hoạch với thực tế.

## 5. Phương pháp đối chiếu tiến độ

PM dùng lịch chi tiết bên dưới để so sánh ngày kế hoạch với từng bằng chứng thực tế. Ngày tích hợp, ngày kiểm thử và ngày nghiệm thu được ghi riêng. Đối chiếu cả giờ công và thay đổi phạm vi trong Weekly Log và Change Log.

## 6. Danh mục 62 hoạt động và lịch chi tiết

### 34 công việc tiền đề cho kỳ lập lịch từ 09/11

Mạng chi tiết giữ tất cả công việc tiền đề. S4 dùng các mã này làm điều kiện đầu vào tại 09/11 và để trống ngày riêng cho từng mã. Các mốc theo nhóm đối chiếu với Gantt V1.0 và Progress Check. Giá trị O/M/P là ước lượng giờ chủ trì lạc quan, khả dĩ nhất và bi quan của toàn hoạt động.

| Mã | Công việc | PBS | Tiền đề trực tiếp | Chủ trì / review | O/M/P (h) | Review (h) | ĐCN |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G01 | Hoàn tất khởi tạo (A01 và A02) | P1.1, P1.2 | — | PM / QA | 6/8/12 | 1 | 8 |
| A03.1 | Lập mạng hoạt động | P1.3.2 | G01 | PM / QA | 4/6/9 | 1 | 3 |
| AR03 | Thu thập lịch rảnh của nhóm | P1.4 | G01 | PM / QA | 1/2/3 | 1 | 2 |
| A03.2 | Phân bổ nguồn lực, lập lịch | P1.3.1 | A03.1, AR03 | PM / QA | 3/4/6 | 1 | 3 |
| A03.3 | Lập baseline chi phí, chất lượng | P1.3.3 | A03.2 | PM / QA | 3/4/6 | 1 | 3 |
| A04 | Cập nhật sổ rủi ro | P1.4 | A03.3 | PM / QA | 3/4/6 | 1 | 6 |
| A05 | Thiết lập nhật ký tuần | P1.5 | A03.3 | PM / QA | 1/2/3 | 1 | 3 |
| A06 | Soạn kiến trúc hệ thống | P2.1 | A03.3 | PM / QA | 4/6/9 | 1 | 8 |
| A07.1 | Thiết kế lược đồ quan hệ | P2.2.1 | A06 | BE1 / BE2 | 4/6/9 | 1 | 3 |
| AR01 | Thử nghiệm gửi email OTP | P1.4 | A06 | BE2 / BE1 | 2/3/5 | 1 | 2 |
| A07.2 | Chuẩn bị dữ liệu mẫu | P2.2.2 | A07.1 | BE1 / BE2 | 2/3/5 | 1 | 3 |
| A07.3 | Tài liệu hóa và truy vết CSDL | P2.2.3 | A07.1, A07.2 | BE1 / BE2 | 2/3/5 | 1 | 3 |
| A08.1 | Đặc tả endpoint lõi | P2.3 | A06, A07.3 | BE1 / BE2 | 3/4/6 | 1 | 3 |
| AR05 | Thử nghiệm quy tắc nộp trễ | P1.4 | A07.3 | BE2 / BE1 | 2/3/5 | 1 | 2 |
| A08.2 | Đặc tả endpoint đánh giá | P2.3 | A08.1 | BE1 / BE2 | 4/6/9 | 1 | 3 |
| A08.3 | Kiểm tra hợp đồng API | P2.3 | A08.1, A08.2 | BE1 / BE2 | 2/3/5 | 1 | 3 |
| A09 | Thiết kế giao diện người dùng | P2.4 | A06, A08.3 | FE / BE1 | 6/8/12 | 1 | 7 |
| A10.1 | Triển khai phát mã OTP | P3.1 | A07.3, A08.3, AR01 | BE2 / BE1 | 4/6/9 | 1 | 3 |
| AR04 | Thiết lập kiểm tra hợp đồng API | P1.4 | A08.3 | BE1 / BE2 | 2/3/5 | 1 | 2 |
| A10.2 | Triển khai xác minh và phiên | P3.1 | A10.1 | BE2 / BE1 | 4/6/9 | 1 | 3 |
| AR02 | Chuẩn bị chế độ OTP dự phòng | P1.4 | A10.1 | BE2 / BE1 | 2/3/5 | 1 | 2 |
| A10.3 | Tích hợp giao diện đăng nhập | P3.1 | A10.2 | FE / BE1 | 3/4/6 | 1 | 3 |
| A11 | Triển khai quản lý tài khoản | P3.2 | A10.3 | BE2 / BE1 | 6/8/12 | 1 | 7 |
| A12.1 | Triển khai API môn học, thành viên | P3.3 | A10.3 | BE1 / BE2 | 4/6/9 | 1 | 3 |
| A12.2 | Triển khai lưu trữ tài liệu | P3.3 | A12.1 | BE1 / BE2 | 4/6/9 | 1 | 3 |
| A12.3 | Tích hợp giao diện môn học | P3.3 | A09, A12.2 | FE / BE1 | 4/6/9 | 1 | 3 |
| A13.1 | Triển khai API bài tập | P3.4 | A12.3, AR05 | BE1 / BE2 | 4/6/9 | 1 | 4 |
| A13.2 | Tích hợp giao diện bài tập | P3.4 | A13.1 | FE / BE1 | 3/4/6 | 1 | 4 |
| A14.1 | Triển khai API nộp file | P3.5.1 | A13.2 | BE2 / BE1 | 4/6/9 | 1 | 4 |
| A14.2 | Tích hợp giao diện nộp bài | P3.5.1 | A14.1 | FE / BE1 | 3/4/6 | 1 | 4 |
| AR06 | Kiểm thử giới hạn upload sát hạn | P1.4 | A14.1 | QA / PM | 2/3/5 | 1 | 2 |
| A15 | Triển khai chấm điểm, phản hồi | P3.6 | A14.2 | BE2 / BE1 | 6/8/12 | 1 | 7 |
| A16 | Tích hợp module MVP | P4.1.1 | A11, A15, AR04 | BE1 / BE2 | 3/4/6 | 1 | 7 |
| A17 | Kiểm thử bản MVP | P4.1.1 | A16, AR02, AR06 | QA / PM | 4/6/9 | 1 | 7 |

### 28 công việc có lịch trong kỳ và gói lặp G02

Mỗi dòng ghi lịch của phiên bản này. Khi tiền đề kết thúc cùng ngày, công việc tiếp theo chỉ bắt đầu sau khi đủ bằng chứng của tiền đề.

| Mã | Công việc | PBS | Tiền đề trực tiếp | Chủ trì / review | Lịch 2026 | Chủ trì / review / hỗ trợ (h) | O/M/P toàn hoạt động (h) | ĐCN |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A24 | Chuẩn bị kịch bản UAT | P4.2 | A08.3 | QA / PM | 10/11–11/11 | 3/1/0 | 4/6/9 | 7 |
| AR07 | Thử nghiệm engine chấm quiz | P1.4 | A07.3, A08.3 | BE2 / BE1 | 09/11 | 1/1/0 | 3/4/6 | 2 |
| A18.1 | Triển khai API soạn câu hỏi | P3.7 | A13.2, AR07 | BE2 / BE1 | 09/11–10/11 | 2/1/0 | 4/6/9 | 3 |
| A18.2 | Triển khai chấm tự động | P3.7 | A18.1 | BE2 / BE1 | 10/11 | 2/1/0 | 4/6/9 | 3 |
| A18.3 | Tích hợp giao diện soạn quiz | P3.7 | A18.1 | FE / BE1 | 10/11–11/11 | 2/1/0 | 3/4/6 | 3 |
| A19.1 | Triển khai API làm quiz | P3.5.2 | A18.2 | BE2 / BE1 | 10/11–11/11 | 2/1/0 | 4/6/9 | 4 |
| A20 | Triển khai thông báo nội bộ | P3.8 | A13.2, A15 | BE2 / BE1 | 16/11–18/11 | 6/1/0 | 4/6/9 | 6 |
| A19.2 | Tích hợp giao diện làm quiz | P3.5.2 | A19.1, A18.3 | FE / BE1 | 11/11–12/11 | 2/1/0 | 3/4/6 | 4 |
| A21.1 | Triển khai thống kê nộp bài | P3.9 | A14.2, A15, A19.2 | BE1 / BE2 | 12/11–16/11 | 6/1/0 | 4/6/9 | 4 |
| AR08 | Diễn tập tích hợp Increment 2 | P1.4 | A17 | BE1 / BE2 | 18/11–19/11 | 2/1/0 | 2/3/5 | 2 |
| AR09 | Chạy thử UAT | P1.4 | A17, A24 | QA / PM | 12/11 | 2/1/0 | 3/4/6 | 3 |
| AR10 | Đánh giá phản hồi Progress Check | P1.4 | A17 | PM / QA | 10/11 | 1/1/0 | 1/2/3 | 2 |
| A21.2 | Triển khai bảng điểm môn | P3.9 | A21.1 | FE / BE1 | 16/11–18/11 | 6/1/0 | 4/6/9 | 4 |
| A22.1 | Ghép module Increment 2 | P4.1.2 | A17, A19.2, A20, A21.2, AR08, AR10 | BE1 / BE2 | 19/11–20/11 | 2/1/0 | 3/4/6 | 3 |
| A22.2 | Xử lý route và migration dùng chung | P4.1.2 | A22.1 | BE1 / BE2 | 20/11 | 2/1/0 | 3/4/6 | 3 |
| A22.3 | Smoke test bản tích hợp | P4.1.2 | A22.2 | QA / PM | 23/11 | 2/1/0 | 2/3/5 | 3 |
| A23.1 | Chuẩn bị bộ hồi quy | P4.1.2 | A17 | QA / PM | 09/11 | 2/1/0 | 3/4/6 | 3 |
| A23.2 | Chạy kiểm thử hồi quy toàn hệ thống | P4.1.2 | A23.1, A22.3 | QA / PM | 23/11–25/11 | 4/1/0 | 4/6/9 | 3 |
| A23.3 | Báo cáo kết quả test Increment 2 | P4.1.2 | A23.2 | QA / PM | 25/11 | 1/1/0 | 1/2/3 | 3 |
| A25.1 | Chuẩn bị môi trường UAT | P4.2 | A24 | QA / PM | 11/11–12/11 | 2/1/0 | 2/3/5 | 3 |
| A25.2 | Thực hiện phiên UAT | P4.2 | A25.1, A23.3, AR09 | QA / PM | 25/11–26/11 | 4/1/3 | 4/6/9 | 3 |
| A25.3 | Ghi lỗi và kiểm thử lại UAT | P4.2 | A25.2 | QA / PM | 26/11–27/11 | 3/1/0 | 3/4/6 | 3 |
| A26 | Phê duyệt kết quả UAT | P4.2 | A25.3 | PM / QA | 30/11 | 1/1/0 | 1/2/3 | 6 |
| A27 | Đóng gói sản phẩm phát hành | P4.3 | A26 | PM / QA | 30/11–01/12 | 2/1/0 | 3/4/6 | 6 |
| AR11 | Diễn tập buổi demo | P1.4 | A27 | QA / PM | 01/12–02/12 | 2/1/0 | 2/3/5 | 2 |
| A28 | Trình diễn bản phát hành | P4.3 | A27, AR11 | PM / QA | 03/12 | 2/1/7 | 1/2/3 | 6 |
| A29 | Tổng hợp nhật ký tuần | P1.5 | A05, A28 | PM / QA | 04/12 | 2/1/0 | 2/3/5 | 4 |
| A30 | Lập báo cáo tổng kết | P1.6 | A28, A29 | PM / QA | 04/12–07/12 | 3/1/0 | 3/4/6 | 6 |

| Gói lặp | Tuần bắt đầu năm 2026 | Công sức và đầu ra |
| --- | --- | --- |
| G02 | 09/11, 16/11, 23/11, 30/11, 07/12 | 1 giờ/người/tuần, 25 giờ cả nhóm. Rà tiến độ và rủi ro, chốt Weekly Log, ghi quyết định và cập nhật Client Interaction Log. |

### Tải trực tiếp theo tuần và vai trò

Giờ trong bảng là giờ trực tiếp theo phiên bản, đã gồm giờ review và hỗ trợ. G02 tính riêng. Quỹ 18 giờ theo dõi riêng khi phát sinh.

| Tuần bắt đầu | PM | QA | BE1 | BE2 | FE | Tổng trực tiếp | G02 cả nhóm |
|---|---:|---:|---:|---:|---:|---:|---:|
| 09/11 | 5 | 10 | 11 | 7 | 4 | 37 | 5 |
| 16/11 | 0 | 0 | 9 | 10 | 6 | 25 | 5 |
| 23/11 | 5 | 14 | 1 | 1 | 1 | 22 | 5 |
| 30/11 | 8,2 | 7 | 2 | 2 | 2 | 21,2 | 5 |
| 07/12 | 2,8 | 1 | 0 | 0 | 0 | 3,8 | 5 |

## 7. Phạm vi, loại trừ và tiêu chí nghiệm thu

| Mã | Vai trò | Đầu ra bắt buộc | Hoạt động | Cổng kiểm | Căn cứ |
| --- | --- | --- | --- | --- | --- |
| SCOPE-01 | Admin | Quản lý tài khoản người dùng (tạo mới, cập nhật trạng thái, khóa/mở khóa) và phân quyền 3 cấp (Admin, Giảng viên, Sinh viên). | A11 | CP-05 | CIL-01, Task 1.6 |
| SCOPE-02 | Admin | Khởi tạo sẵn hoặc nhập dữ liệu môn học, danh sách giảng viên phụ trách và danh sách sinh viên thuộc từng lớp/môn học. | A11, A12.1/A12.3 | CP-05 | CIL-06 |
| SCOPE-03 | Giảng viên | Quản lý thông tin môn học/lớp học được phân công phụ trách. | A12.1/A12.3 | CP-05 | CIL-00, CIL-05 |
| SCOPE-04 | Giảng viên | Đăng tải, cập nhật, phân loại và quản lý tài liệu học tập riêng theo từng môn học/lớp. | A12.2/A12.3 | CP-05 | CIL-05 |
| SCOPE-05 | Giảng viên | Tạo và quản lý bài tập thuộc hai hình thức: (a) bài tập nộp file đính kèm và (b) bài tập trắc nghiệm chấm điểm tự động. | A13, A18 | CP-05/07 | CIL-02 |
| SCOPE-06 | Giảng viên | Cấu hình hạn nộp và tùy chọn cho phép hoặc không cho phép nộp bài trễ hạn ở mức từng bài tập. | A13, A19 | CP-05/07 | CIL-10 |
| SCOPE-07 | Giảng viên | Theo dõi danh sách và trạng thái nộp bài của sinh viên theo từng bài tập (Đã nộp đúng hạn / Nộp trễ / Chưa nộp). | A21.1 | CP-07 | CIL-03, CIL-10 |
| SCOPE-08 | Giảng viên | Chấm điểm, điều chỉnh điểm (đối với bài nộp trễ nếu cần) và ghi nhận phản hồi/nhận xét cho từng bài nộp của sinh viên. | A15 | CP-05 | CIL-00, CIL-10 |
| SCOPE-09 | Giảng viên | Xem bảng điểm tổng hợp của toàn bộ sinh viên trong lớp/môn học trực tiếp trên hệ thống. | A21.1/A21.2 | CP-07 | CIL-03 |
| SCOPE-10 | Sinh viên | Đăng nhập hệ thống bằng địa chỉ email trường kết hợp xác thực qua mã OTP gửi về email (áp dụng chung cho người dùng hệ thống). | A10.1–A10.3 | CP-04 | CIL-04 |
| SCOPE-11 | Sinh viên | Xem danh sách các môn học đã tham gia và truy cập/tải xuống tài liệu học tập của từng môn học. | A12.1–A12.3 | CP-05 | CIL-00, CIL-05 |
| SCOPE-12 | Sinh viên | Xem chi tiết yêu cầu bài tập, thời hạn nộp và thực hiện nộp bài (tải file đính kèm hoặc làm bài trắc nghiệm trực tuyến). | A13/A14/A19 | CP-05/07 | CIL-02 |
| SCOPE-13 | Sinh viên | Thực hiện nộp bài sau thời hạn nếu bài tập được giảng viên cấu hình cho phép nộp trễ; hệ thống tự động ghi nhận và hiển thị nhãn 'Nộp trễ'. | A13/A14/A19 | CP-05/07 | CIL-10 |
| SCOPE-14 | Sinh viên | Xem lịch sử nộp bài, trạng thái bài làm, điểm số đạt được và phản hồi chi tiết từ giảng viên. | A14/A15/A19 | CP-05/07 | CIL-00, CIL-03 |
| SCOPE-15 | Sinh viên | Nhận thông báo ngay trong ứng dụng khi giảng viên đăng bài tập mới hoặc khi bài làm đã có điểm/phản hồi. | A20 | CP-07 | CIL-09 |

### Loại trừ theo Milestone 1

| Mã | Hạng mục | Ranh giới | Căn cứ |
| --- | --- | --- | --- |
| EX-01 | Đăng ký môn học & Học phí | Hệ thống không xử lý quy trình sinh viên tự đăng ký môn học/lớp học hay thanh toán học phí. Dữ liệu môn học và danh sách lớp được khởi tạo sẵn hoặc import. | CIL-06 |
| EX-02 | Ứng dụng di động riêng | Không phát triển ứng dụng native/hybrid trên iOS hay Android; chỉ phát triển duy nhất giao diện web responsive dùng qua trình duyệt. | CIL-07 |
| EX-03 | Nhắn tin thời gian thực (Real-time Chat) | Không bắt buộc chức năng chat trực tuyến giữa giảng viên và sinh viên; chỉ xem xét như tính năng mở rộng (Could-have) nếu nhóm còn dư thời gian. | CIL-08 |
| EX-04 | Thông báo sự kiện qua Email & SSO | Không tích hợp SSO trường và không bắt buộc gửi email cho các sự kiện có bài tập mới/có điểm (chỉ bắt buộc thông báo in-app SCOPE-15). Khác với email OTP dùng để xác thực đăng nhập (SCOPE-10). | CIL-04, CIL-09 |
| EX-05 | Xuất báo cáo ra file Excel/PDF & Thư viện chung | Không bắt buộc chức năng xuất bảng điểm/báo cáo ra file Excel hoặc PDF và không làm thư viện tài liệu dùng chung toàn trường. | CIL-03, CIL-05 |

### Mục tiêu và thước đo nghiệm thu

| Mã | Kết quả | Mục tiêu con | Tiêu chí kiểm tra |
| --- | --- | --- | --- |
| OBJ-01 | Tập trung tài liệu và thông tin môn | SUB-01a phân quyền/OTP/import, SUB-01b quản lý và tìm tải tài liệu | ≥90% SV UAT tìm và tải trong dưới 60 giây. 100% tài liệu trong mẫu hiển thị đúng theo lớp. |
| OBJ-02 | Số hóa giao nhận bài tập và chấm quiz | SUB-02a luồng FILE và nộp trễ, SUB-02b tạo đề/làm bài/chấm QUIZ | Giảm ≥50% thời gian tổng hợp danh sách nộp so với thủ công cùng đầu vào. 100% bài QUIZ trong tập kiểm chứng tính điểm đúng sau nộp. |
| OBJ-03 | Truy vết quá trình nộp, chấm và phản hồi | SUB-03a dấu thời gian, nhãn và bảng điểm, SUB-03b phản hồi và thông báo | 100% bài trong tập đối chiếu có timestamp và nhãn đúng. Bài được chấm hiển thị điểm, phản hồi và có thông báo in-app tương ứng. |

## 8. Cổng kiểm soát và bằng chứng

| Cổng | Hoạt động | Sản phẩm | Tiêu chí review | Người review | Bên quyết định |
| --- | --- | --- | --- | --- | --- |
| CP-01 | A02 | P1.1, P1.2 | Phạm vi, mục tiêu, yêu cầu khách hàng, hồ sơ M1 | PM + người phụ trách yêu cầu | Sponsor/giảng viên |
| CP-02 | A03 | P1.3 | Tính đầy đủ của *bản kế hoạch nền ban đầu*, giả định và phụ thuộc | Nhóm lập kế hoạch + PM | PM (rà soát hồ sơ kế hoạch nền) |
| CP-03 | A06–A09 | P2.1–P2.4 | ADR, schema/seed, API contract, UI flows và nhất quán kỹ thuật | Technical/DB/API/UI reviewers | PM (sau review kỹ thuật) |
| CP-04 | A10 | P3.1 | Bảo mật OTP, phân quyền phiên đăng nhập, test xác thực | Backend reviewer + QA | PM (sau review kỹ thuật) |
| CP-05 | A11–A15 | P3.2–P3.6 (luồng FILE) | Tài khoản, môn học, tạo bài, nộp file, chấm/nhận xét | Backend + Frontend reviewers + QA | PM (sau review kỹ thuật) |
| CP-06 | A17 | P4.1.1 | MVP tích hợp, báo cáo test Increment 1 | QA + nhóm tích hợp | PM (cổng MVP); Sponsor đánh giá Progress Check |
| CP-07 | A18–A21 | P3.7, P3.5.2, P3.8, P3.9 | QUIZ, lịch sử quiz, thông báo, báo cáo/bảng điểm | Owners module + reviewer độc lập + QA | PM (sau review kỹ thuật) |
| CP-08 | A23 | P4.1.2 | Full integration, hồi quy MVP, các lỗi chặn UAT | QA + nhóm tích hợp | PM (sau review kỹ thuật) |
| CP-09 | A23 & A24, trước A25 | P4.2 (kế hoạch/kịch bản UAT) | Bộ ca UAT, dữ liệu, cách đo, người tham gia | QA + PM | PM và Sponsor thống nhất kế hoạch UAT |
| CP-10 | A26 | P4.2 (kết quả UAT) | PASS/FAIL, Defect Log, đo OBJ, xác nhận nghiệm thu | QA + PM | Sponsor/đại diện khách hàng |
| CP-11 | A27–A28 | P4.3 | Gói release, tài liệu chạy/demo, bàn giao thực tế | Nhóm tích hợp + QA + PM | PM (phát hành nội bộ); Sponsor (bàn giao) |
| CP-12 | A29–A30 | P1.5, P1.6 | Nhật ký KH/TT, rủi ro, bài học, báo cáo kết thúc | PM + thành viên nhóm | Sponsor/giảng viên nghiệm thu báo cáo cuối |

Ở CP-09, chuẩn bị dữ liệu và người tham gia trước UAT. Ở CP-10, ghi kết quả theo SCOPE/OBJ, lỗi, retest, phiên bản chạy và quyết định. Chuỗi kết thúc dự án giữ thứ tự UAT → quyết định → release → diễn tập → demo → tổng hợp nhật ký → đóng hồ sơ.

## 9. Rủi ro và công việc ứng phó

| Mã | Việc chịu ảnh hưởng | Owner | Dấu hiệu kích hoạt | Giảm thiểu và chuẩn bị | Ứng phó khi phát sinh |
| --- | --- | --- | --- | --- | --- |
| RA-01 | A10.1; dùng lại ở A25.2, A28 | BE-2 | Trong test, > 10% email OTP lỗi hoặc đến sau 60 giây; nhà cung cấp cảnh báo quota | `AR01` thử nghiệm sớm SMTP với email trường; cooldown 60 giây chống gửi lặp. `AR02` cấu hình sẵn nhà cung cấp thứ hai và chế độ mock OTP cho staging/demo | Chuyển sang nhà cung cấp thứ hai hoặc mock OTP; báo người tham gia UAT/demo; ghi sự cố vào Weekly Log |
| RA-02 | A10.2, A10.3 | BE-2 | Auth test FAIL; review phát hiện lỗi phân quyền | Không thêm hoạt động: checklist bảo mật (mã 6 số, dùng một lần, TTL 5 phút, ≤ 5 lần sai, hủy mã cũ, cookie HttpOnly, rate limit) nằm trong gói V của `A10.3` và tiêu chí CP-04; review chéo bắt buộc | Hotfix, thu hồi phiên bằng cách đổi JWT secret, chạy lại auth tests và test phân quyền các module |
| RA-03 | A08.3 → A12.3, A13.2, A14.2, A16 | BE-1 | > 3 lỗi tích hợp FE/BE trong một tuần; PR đổi API mà không sửa `openapi.yaml` | `AR04` thiết lập kiểm tra hợp đồng: test so khớp response với `openapi.yaml`; PR đổi API phải sửa spec | Đóng băng phiên bản API cho Increment 1; FE thêm lớp adapter; dời các field không thiết yếu sang Increment 2 |
| RA-04 | Chuỗi A12–A17 (trước 09/11); A22–A25 (trước 07/12) | PM | Weekly Log: hoạt động trễ ≥ 1 tuần; thành viên báo bận > 50% thời gian trong tuần tới | `AR03` thu thập lịch thi, deadline môn khác và lịch rảnh của 5 thành viên, làm đầu vào cho `A03.2`; review chéo để tránh phụ thuộc một người | PM chia lại việc cho người rảnh hơn; dùng quỹ thời gian đệm trước mốc; thu MVP về luồng FILE tối thiểu |
| RA-05 | A13.1, A14.1, A19.1 | BE-2 | Unit test ca biên (đúng giây deadline, đổi múi giờ) FAIL | `AR05` làm prototype quy tắc deadline và nhãn trễ, có unit test ca biên; dùng timestamp máy chủ (`timestamptz`) | Script tính lại trạng thái từ timestamp đã lưu; gửi giảng viên danh sách bài bị ảnh hưởng để rà soát |
| RA-06 | A12.2, A14.1 | BE-2 | Dung lượng lưu trữ > 70%; tỷ lệ upload lỗi > 2% trong test | Whitelist đuôi file, giới hạn dung lượng, rollback khi lỗi (nằm trong đặc tả `A12.2`/`A14.1`); `AR06` kiểm thử tải và ca biên khi nộp sát hạn | Dọn file mồ côi hoặc mở rộng dung lượng; bật `allowLate` cho bài bị ảnh hưởng; khôi phục từ log máy chủ |
| RA-07 | A18.1–A18.3, A19.1 | BE-2 | Hoạt động A18.x vượt ĐCN kế hoạch > 25% hoặc trễ > 1 tuần | Giữ quy tắc quiz như M1 (một đáp án đúng, không đếm ngược); `AR07` làm prototype engine chấm trước `A18.1` | Chuyển tính năng quiz không cốt lõi vào backlog qua Change Request; điều thêm một backend hỗ trợ (như M1) |
| RA-08 | A21.1, A21.2 | FE | Đối chiếu với dữ liệu mẫu bị lệch | Không thêm hoạt động: quy tắc tính nằm trong gói B của `A21.1`, đối chiếu dữ liệu mẫu nằm trong gói V của `A21.2` | Trình bày bảng điểm rút gọn từ view sẵn có; sửa sau và kiểm lại |
| RA-09 | A22.1–A22.3 | BE-1 | Xung đột merge ở file dùng chung; test hồi quy MVP FAIL sau khi ghép | `AR08` diễn tập tích hợp: ghép thử các nhánh Increment 2 lên bản MVP và chạy hồi quy; merge `main` thường xuyên; một người phụ trách migration | Quay về tag MVP, ghép lần lượt từng module; tạm loại module gây lỗi khỏi bản tích hợp |
| RA-10 | A25.1, A25.2 | QA | < 70% người đã đăng ký xác nhận tham gia, 1 tuần trước UAT | `AR09` tuyển người tham gia, chạy UAT thử với 2–3 người trên bản MVP để kiểm tra kịch bản và cách đo | Tổ chức UAT trực tuyến; mời người thay thế; kéo dài cửa sổ UAT trong phần đệm trước 07/12 |
| RA-11 | A17 → A18–A21 | PM | Có yêu cầu mới ngoài SCOPE/EX được ghi vào CIL | `AR10` phân loại phản hồi Progress Check theo SCOPE/EX/CIL ngay sau mốc; áp dụng quy trình kiểm soát thay đổi | Lập Change Request trình Sponsor; đánh đổi bớt tính năng ưu tiên thấp |
| RA-12 | A27, A28 | QA | Bản release không chạy lại được trên máy sạch | `AR11` diễn tập demo trên máy sạch bằng Docker Compose và bộ dữ liệu demo cố định | Môi trường dự phòng chạy local, video demo quay sẵn, chế độ mock OTP |

## 10. Bàn giao và đóng hồ sơ

| Công việc | Mã hoặc nhịp kiểm soát | Đầu ra phải lưu |
| --- | --- | --- |
| Chốt phát hành và hướng dẫn chạy | A27, AR11 | SHA/tag, repository, dữ liệu demo, kiểm tra môi trường, phương án trình diễn dự phòng |
| Thực hiện demo và bàn giao | A28, CP-11 | Luồng demo, danh sách tham dự, phản hồi và bằng chứng bàn giao |
| Tổng hợp thực tế và thay đổi | G02 và A29 | CIL, Weekly Logs, planned vs actual, risk và change log, giờ thực tế có nguồn |
| Hoàn thiện báo cáo và kiểm tra bộ nộp | A30, CP-12 | Báo cáo PDF, baselines, Gantt, estimates, truy vết, test/UAT, bài học, đóng góp và khai báo AI nếu áp dụng |
| Nộp và lưu dấu vết | Cuối A30 | Kiểm link repository, quyền truy cập, định dạng và ghi nhận thời điểm nộp thực tế |

## 11. Xác nhận phiên bản

| Nội dung | Căn cứ hoặc xác nhận | Ngày hiệu lực và bằng chứng |
|---|---|---|
| Hạn 07/12/2026 | Mốc do PM cung cấp cho V2.0 | Bổ sung nguồn thông báo khi có |
| Lịch demo, phân công và hiệu lực phiên bản | Cần ghi nhận quyết định của bên liên quan | — |

## 12. Hồ sơ tham chiếu

- Task 2.4–2.9 tại `docs/02-planning/activity-network-checkpoints-effort.md` và `docs/02-planning/activity-refinement-risk-response.md`.
- Dữ liệu ước lượng, tải người và lịch nguồn tại `docs/02-planning/activity-network-gantt/`. `schedule-S4.csv` lưu lịch tham chiếu dùng để tính mức thay đổi ở A28–A30.
- [Project Baseline V3.0](Project-Baseline-V3.0.md) ghi điều chỉnh hạn sang 29/11.
