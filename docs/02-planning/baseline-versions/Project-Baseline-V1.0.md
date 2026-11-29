# Đường cơ sở dự án CO3011-LMS V1.0

**Môn học** CO3011 – Quản lý Dự án Phần mềm  
**Dự án** Hệ thống Quản lý Học tập (LMS), Nhóm 1  
**Phụ trách hồ sơ** Bùi Tuấn Cường (PM)  
**Căn cứ** Milestone 1 v5 và Gantt tham chiếu ban đầu. Các mốc dưới đây thuộc năm 2026.

## 1. Mục tiêu và phạm vi

Increment 1 cung cấp luồng MVP từ đăng nhập OTP đến chấm điểm: Admin chuẩn bị tài khoản và phân quyền, giảng viên truy cập môn và tài liệu để giao bài FILE, sinh viên nộp bài, giảng viên chấm và trả phản hồi. Mục tiêu của đợt này là có một luồng xuyên suốt để trình bày tại Progress Check ngày **09/11/2026**.

Milestone 1 chia phần còn lại sang increment đầy đủ. QUIZ, thông báo trong hệ thống, thống kê và các bước kiểm thử, UAT, triển khai nằm trong mục tiêu cuối dự án. Milestone 1 ghi **07/12/2026** là mốc demo cuối. Việc tổng kết và bàn giao hồ sơ được theo dõi riêng vì Gantt nguồn kết thúc ở khâu chuẩn bị demo.

## 2. Mạng công việc và lịch gốc

Gantt gốc giữ 18 dòng công việc, gồm các mã A1–A15 với nhánh FILE A8a/A9a, nhánh QUIZ A8b/A9b và công việc hoàn thiện A10b. A8a và A9a là phần FILE của A8 và A9. Các chỉ số ES/EF, LS/LF và Float dùng ngày làm việc theo mạng nguồn.

| Mã gốc | Công việc | Lịch 2026 | Tiền đề | Ngày làm việc | ES/EF | LS/LF | Float |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | Thiết lập môi trường & kiến trúc hệ thống | 05/10–07/10 | – | 3 | 0/3 | 0/3 | 0 |
| A2 | Thiết kế cơ sở dữ liệu (CSDL) | 08/10–13/10 | A1 | 4 | 3/7 | 3/7 | 0 |
| A3 | Thiết kế API & kiến trúc backend | 08/10–12/10 | A1 | 3 | 3/6 | 4/7 | 1 |
| A4 | Thiết kế giao diện (UI/UX) | 08/10–13/10 | A1 | 4 | 3/7 | 8/12 | 5 |
| A5 | Module xác thực (email trường + OTP) | 14/10–20/10 | A2, A3 | 5 | 7/12 | 7/12 | 0 |
| A6 | Module Admin (tài khoản & phân quyền) | 21/10–26/10 | A5 | 4 | 12/16 | 24/28 | 12 |
| A7 | Module quản lý môn học & tài liệu | 21/10–26/10 | A5, A4 | 4 | 12/16 | 12/16 | 0 |
| A8a | Bài tập dạng nộp file (tối thiểu) | 27/10–29/10 | A7 | 3 | 16/19 | 16/19 | 0 |
| A9a | Nộp bài file (SV, tối thiểu) | 30/10–03/11 | A8a | 3 | 19/22 | 19/22 | 0 |
| A10 | Chấm điểm và phản hồi tối thiểu | 04/11–06/11 | A9a | 3 | 22/25 | 22/25 | 0 |
| A8b | Bài tập trắc nghiệm + chấm tự động | 30/10–03/11 | A8a | 3 | 19/22 | 20/23 | 1 |
| A9b | Làm bài trắc nghiệm (SV) | 04/11–06/11 | A8b, A9a | 3 | 22/25 | 23/26 | 1 |
| A10b | Hoàn thiện chấm điểm (nộp trễ, phản hồi, tích hợp điểm quiz) | 09/11–10/11 | A9b, A10 | 2 | 25/27 | 26/28 | 1 |
| A11 | Module thông báo in-app | 30/10–03/11 | A8a | 3 | 19/22 | 25/28 | 6 |
| A12 | Module thống kê báo cáo | 09/11–11/11 | A9a, A10 | 3 | 25/28 | 25/28 | 0 |
| A13 | Kiểm thử tích hợp toàn hệ thống | 12/11–18/11 | A6, A10b, A11, A12, A9b | 5 | 28/33 | 28/33 | 0 |
| A14 | UAT với giảng viên & hoàn thiện | 19/11–24/11 | A13 | 4 | 33/37 | 33/37 | 0 |
| A15 | Triển khai & chuẩn bị demo | 25/11–26/11 | A14 | 2 | 37/39 | 37/39 | 0 |

**Đường găng phát triển theo Gantt gốc** A1 → A2 → A5 → A7 → A8a → A9a → A10 → A12 → A13 → A14 → A15, tổng 39 ngày làm việc. Demo 07/12 là mốc Milestone 1 ngoài bảng CPM này.

## 3. Công việc quản lý và bàn giao ngoài mạng phát triển

| Công việc | Thời điểm hoặc điều kiện theo kế hoạch | Đầu ra và người phụ trách |
| --- | --- | --- |
| Trao đổi, chốt mục tiêu và phạm vi | Từ khởi tạo, đối chiếu trước khi trình Milestone 1 | PM lưu CIL, yêu cầu, tiêu chí và quyết định |
| Lập và rà hồ sơ Milestone 1 | Trong giai đoạn khởi tạo, theo hồ sơ M1 v5 | PM tổng hợp, nhóm rà và trình bên có thẩm quyền |
| Kiểm soát lịch, nguồn lực, công sức và chất lượng | Lập từ đầu dự án, cập nhật định kỳ | PM giữ Gantt, phân công, estimates và số liệu kế hoạch/thực tế |
| Rà rủi ro và yêu cầu thay đổi | Hằng tuần và khi có dấu hiệu kích hoạt | PM cùng owner cập nhật risk register, issue và change log |
| Kiểm tra MVP và lấy phản hồi | 06/11 chuẩn bị, 09/11 Progress Check | Nhóm và QA kiểm tra luồng FILE, PM ghi biên bản |
| Chuẩn bị ca kiểm thử, dữ liệu và lịch UAT | Trước A13/A14, chốt đủ điều kiện trước khi chạy | QA phối hợp PM và giảng viên |
| UAT, sửa lỗi và kiểm thử lại | 19–24/11 theo A14 | QA thu kết quả, đo OBJ, chuẩn bị quyết định nghiệm thu |
| Phát hành và diễn tập | 25–26/11 theo A15 | Nhóm chuẩn bị SHA, dữ liệu, hướng dẫn chạy và đường lui demo |
| Final Demo và bàn giao sản phẩm | 07/12 theo Milestone 1 | Nhóm trình diễn bản release, PM lưu phản hồi và quyết định |
| Tổng kết và nộp bộ hồ sơ | Sau khi có kết quả demo/nghiệm thu, ngày riêng chưa có trong Gantt gốc | PM tổng hợp PDF, repository, baseline, nhật ký, bằng chứng và bài học |

## 4. Điểm kiểm và kiểm soát

| Điểm kiểm | Ngày kế hoạch | Điều kiện kiểm tra |
|---|---|---|
| Hạ tầng và thiết kế cơ sở | 13/10 | Khung dự án, dữ liệu, API và UI đủ để phát triển các luồng lõi |
| Hoàn tất công việc MVP FILE | 06/11 | Có bản tích hợp và dữ liệu mẫu để chạy luồng OTP → tài liệu → giao/nộp FILE → chấm điểm |
| Progress Check | **09/11** | Trình diễn luồng MVP, lưu kết quả kiểm tra và phản hồi |
| Demo cuối theo Milestone 1 | **07/12** | Trình diễn increment đầy đủ theo phạm vi Milestone 1 |

- Theo dõi rủi ro trọng yếu về gửi OTP, phân quyền, upload sát hạn, tích hợp API/UI và thiếu thời gian kiểm thử trước Progress Check.
- Dùng lịch Gantt gốc làm số liệu kế hoạch và lịch sử Git, log, kết quả test, biên bản làm bằng chứng tiến độ. Ghi riêng ngày tích hợp và ngày chấp nhận đầu ra.
- Nguồn hiện có xác định cửa sổ ngày của từng công việc gốc. Gantt ghi thời lượng theo ngày làm việc. Công sức theo giờ và phân công từng mã gốc lấy từ hồ sơ cùng thời điểm nếu có. Ước lượng của V2.0 thuộc hệ phân rã và kỳ lập lịch khác.

## 5. Phạm vi, loại trừ và tiêu chí nghiệm thu

| Mã | Vai trò | Đầu ra bắt buộc | Hoạt động | Căn cứ |
| --- | --- | --- | --- | --- |
| SCOPE-01 | Admin | Quản lý tài khoản người dùng (tạo mới, cập nhật trạng thái, khóa/mở khóa) và phân quyền 3 cấp (Admin, Giảng viên, Sinh viên). | A6 | CIL-01, Task 1.6 |
| SCOPE-02 | Admin | Khởi tạo sẵn hoặc nhập dữ liệu môn học, danh sách giảng viên phụ trách và danh sách sinh viên thuộc từng lớp/môn học. | A6/A7 | CIL-06 |
| SCOPE-03 | Giảng viên | Quản lý thông tin môn học/lớp học được phân công phụ trách. | A7 | CIL-00, CIL-05 |
| SCOPE-04 | Giảng viên | Đăng tải, cập nhật, phân loại và quản lý tài liệu học tập riêng theo từng môn học/lớp. | A7 | CIL-05 |
| SCOPE-05 | Giảng viên | Tạo và quản lý bài tập thuộc hai hình thức: (a) bài tập nộp file đính kèm và (b) bài tập trắc nghiệm chấm điểm tự động. | A8a/A8b | CIL-02 |
| SCOPE-06 | Giảng viên | Cấu hình hạn nộp và tùy chọn cho phép hoặc không cho phép nộp bài trễ hạn ở mức từng bài tập. | A8a/A10b | CIL-10 |
| SCOPE-07 | Giảng viên | Theo dõi danh sách và trạng thái nộp bài của sinh viên theo từng bài tập (Đã nộp đúng hạn / Nộp trễ / Chưa nộp). | A12 | CIL-03, CIL-10 |
| SCOPE-08 | Giảng viên | Chấm điểm, điều chỉnh điểm (đối với bài nộp trễ nếu cần) và ghi nhận phản hồi/nhận xét cho từng bài nộp của sinh viên. | A10/A10b | CIL-00, CIL-10 |
| SCOPE-09 | Giảng viên | Xem bảng điểm tổng hợp của toàn bộ sinh viên trong lớp/môn học trực tiếp trên hệ thống. | A12 | CIL-03 |
| SCOPE-10 | Sinh viên | Đăng nhập hệ thống bằng địa chỉ email trường kết hợp xác thực qua mã OTP gửi về email (áp dụng chung cho người dùng hệ thống). | A5 | CIL-04 |
| SCOPE-11 | Sinh viên | Xem danh sách các môn học đã tham gia và truy cập/tải xuống tài liệu học tập của từng môn học. | A7 | CIL-00, CIL-05 |
| SCOPE-12 | Sinh viên | Xem chi tiết yêu cầu bài tập, thời hạn nộp và thực hiện nộp bài (tải file đính kèm hoặc làm bài trắc nghiệm trực tuyến). | A9a/A9b | CIL-02 |
| SCOPE-13 | Sinh viên | Thực hiện nộp bài sau thời hạn nếu bài tập được giảng viên cấu hình cho phép nộp trễ; hệ thống tự động ghi nhận và hiển thị nhãn 'Nộp trễ'. | A9a/A10b | CIL-10 |
| SCOPE-14 | Sinh viên | Xem lịch sử nộp bài, trạng thái bài làm, điểm số đạt được và phản hồi chi tiết từ giảng viên. | A9a/A9b/A10 | CIL-00, CIL-03 |
| SCOPE-15 | Sinh viên | Nhận thông báo ngay trong ứng dụng khi giảng viên đăng bài tập mới hoặc khi bài làm đã có điểm/phản hồi. | A11 | CIL-09 |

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

## 6. Rủi ro và nguồn lực

| Mã M1 | Rủi ro | Ứng phó theo kế hoạch |
| --- | --- | --- |
| R-01 | SMTP/OTP bị nghẽn | Thử email trường, cooldown, chuẩn bị nhà cung cấp hoặc hộp OTP cho staging/demo |
| R-02 | Vượt công sức QUIZ và quy tắc nộp trễ | Giữ FILE ở Increment 1, phân rã QUIZ và bổ sung người hỗ trợ khi cần |
| R-03 | Thiếu giờ do trùng lịch học/thi | Rà khả dụng, review chéo, cân bằng tải và bố trí quỹ thời gian |
| R-04 | Phát sinh yêu cầu hoặc hiểu sai đặc tả | Rà CIL, lấy phản hồi sớm, lập yêu cầu thay đổi với tác động và người quyết định |
| R-05 | Lỗi upload và nhãn nộp sát hạn | Thử file và ca sát hạn, kiểm timestamp và trạng thái nộp, ghi lỗi và retest |

Nhóm 5 người theo Milestone 1. PM điều phối và báo cáo, Backend xây dữ liệu/API, Frontend triển khai giao diện, QA kiểm thử và quản lý bằng chứng. Chi phí chủ yếu là công sức với công cụ học thuật, mã nguồn mở và free-tier theo M1. Bộ hồ sơ giữ ngày kế hoạch, bằng chứng thực tế, tổng giờ và quyết định phê duyệt ở các trường riêng.

## 7. Kiểm soát phiên bản bàn giao

PM chốt phạm vi dựa trên CIL, cập nhật Weekly Log và risk register theo tuần, lưu lại thay đổi cùng căn cứ. Sau UAT, lưu kết quả và retest gắn với phiên bản chạy. Bộ bàn giao gồm source và hướng dẫn chạy, báo cáo quản lý dự án, các bản baseline, nhật ký và bằng chứng. Khi có kết quả thật, liên kết biên bản thay cho ký hiệu chờ xác nhận.

## 8. Xác nhận phiên bản

| Người xác nhận | Quyết định | Ngày hiệu lực | Bằng chứng |
|---|---|---|---|
| Đại diện nhóm và bên có thẩm quyền | Chưa có bản ghi đối chiếu | — | — |

## 9. Hồ sơ tham chiếu

- Milestone 1 v5 và Gantt/CPM gốc `LMS - Gantt chart & AON PERT (resequenced).html`.
- `docs/03-monitoring/planned-vs-actual.md`, mục 3 lưu lịch tham chiếu A1–A10 và bằng chứng Git tại Progress Check.
- [Project Baseline V2.0](Project-Baseline-V2.0.md) lưu mạng hoạt động đã phân rã và lịch đến 07/12/2026.
