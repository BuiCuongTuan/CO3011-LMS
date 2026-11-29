# Planned vs Actual — CO3011-LMS

**Progress Check** 09/11/2026 · **Cập nhật cuối kỳ** 29/11/2026 · **Hạn nộp V3.0** 29/11/2026

## 1. Tổng hợp kết quả

- Các luồng cốt lõi của MVP đã có code trên `main` chậm nhất ngày 06/11. Ngày tích hợp OTP, môn học/tài liệu, tạo bài và nộp FILE muộn hơn các mốc tương ứng trong Gantt gốc. Code chấm điểm/phản hồi tối thiểu tích hợp sớm hơn một ngày.
- Đến 29/11, hồ sơ ghi nhận 15 SCOPE đã triển khai, 30/30 ca UAT đạt theo báo cáo của nhóm và kết quả đo cho cả ba mục tiêu. [Phạm vi bản nộp](../submission/scope-delivery-status.md) · [Kết quả UAT và OBJ](uat/README.md)
- Tổng giờ hoạt động thực tế do năm thành viên tự ước tính và cung cấp là **308 giờ-người**. Mục 5 ghi từng người và phạm vi đối chiếu được.
- Ngày 16/11, giảng viên thông báo trên lớp đổi hạn nộp từ 06/12 sang 29/11, sớm hơn 7 ngày lịch. Mốc A30 của V3.0 sớm hơn lịch nội bộ V2.0 (07/12) 8 ngày lịch. Nhóm nộp trên website của trường. Ngày nộp thực tế được cập nhật sau khi hệ thống ghi nhận bài nộp. [CR-29-11](change-requests/CR-29-11-deadline.md)

## 2. Nguồn và cách đối chiếu

| Nguồn | Dữ liệu dùng trong báo cáo |
| --- | --- |
| [Milestone 1 v5](../LMS_Milestone1_v5.docx), [Baseline V1.0](../02-planning/baseline-versions/Project-Baseline-V1.0.md) | Phạm vi và lịch tham chiếu gốc tại Progress Check |
| [Baseline V2.0](../02-planning/baseline-versions/Project-Baseline-V2.0.md), [Baseline V3.0](../02-planning/baseline-versions/Project-Baseline-V3.0.md), [đối chiếu mã lịch](../02-planning/activity-network-gantt/gantt-alignment.md) | Các phiên bản hạn nộp, kế hoạch phần còn lại và ánh xạ mã hoạt động |
| [Git đến 9b3e884](https://github.com/BuiCuongTuan/CO3011-LMS/commit/9b3e88464359f50cbf84ad2d1d27c879310dede0) và các commit tích hợp cuối kỳ | Mốc đưa code vào dòng chính. Mốc Progress Check dùng commit lúc 22:24 ngày 08/11, giờ Việt Nam. |
| [Nhật ký tuần](../weekly-logs/README.md), [nhật ký tương tác](../01-initiation/client-interaction-log.md), [kiểm thử](../../tests/test-evidence.md), [UAT và OBJ](uat/README.md), [sổ giờ](actuals-template.csv) | Kết quả demo, kiểm thử, số đo và tổng giờ theo thành viên |

Sai lệch tích hợp = ngày vào `main` trừ ngày kết thúc kế hoạch, tính theo ngày lịch tại UTC+07. Dấu dương là muộn. Ngày vào `main` lấy theo thời điểm commit tích hợp trên chuỗi first-parent của mốc Git đang xét. Với squash, đối chiếu nội dung commit. Ngày tích hợp phản ánh thời điểm code có mặt trên dòng chính. Ngày kiểm thử, phản hồi demo và ngày nộp được theo dõi riêng.

Mã A1–A15 của Gantt gốc và mã A01–A30/AR của kế hoạch chi tiết được đối chiếu theo tên đầu ra trong tài liệu ánh xạ lịch. Để trống số liệu khi chưa xác định được mốc tương ứng.

## 3. Đối chiếu lịch triển khai tại Progress Check 09/11

Các ngày trong bảng đều thuộc **năm 2026**. Bảng theo dõi mốc tích hợp code đã quan sát; cột đánh giá mô tả hồ sơ tại ngày 09/11. Kết quả cuối kỳ nằm ở mục 6.

| ID Gantt gốc / đầu ra                 | Planned start–finish                | Mốc code quan sát                                                                                            | Vào main / evidence                                                                                          | Lệch ngày lịch | Đánh giá tại 09/11                                                                                      |
| ------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | -------------: | ------------------------------------------------------------------------------------------------------- |
| A1 — môi trường/kiến trúc             | 05–07/10                            | Cấu trúc repo 15/10; foundation 24/10                                                                        | [c5ffdf2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c5ffdf2542fed1754aa0a64a6810d58da72db0cc), 24/10 |          +17\* | Có foundation; chưa có biên bản hoàn thành môi trường                                                   |
| A2 — thiết kế CSDL                    | 08–13/10                            | Foundation/schema 24/10; có các sửa đổi sau đó                                                               | [c5ffdf2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c5ffdf2542fed1754aa0a64a6810d58da72db0cc), 24/10 |          +11\* | Có schema, không coi bản đầu là thiết kế cuối đã duyệt                                                  |
| A3 — API/kiến trúc backend            | 08–12/10                            | Foundation kiến trúc 24/10; backend tiếp tục phát triển                                                      | [c5ffdf2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c5ffdf2542fed1754aa0a64a6810d58da72db0cc), 24/10 |          +12\* | Mốc artifact ban đầu; chưa xác định finish thiết kế                                                     |
| A4 — UI/UX                            | 08–13/10                            | React UI được đưa vào main 31/10                                                                             | [622eb7b](https://github.com/BuiCuongTuan/CO3011-LMS/commit/622eb7b9ddf1fb58ffd7fe3b27f9ea8c3ffb2fa5), 31/10 |              — | Code UI và nghiệm thu thiết kế UI/UX là hai đầu ra khác nhau; không tính lệch finish thiết kế           |
| A5 — OTP/email trường                 | 14–20/10                            | Backend OTP 25/10; chuyển NestJS 30/10                                                                       | [85273d2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/85273d235f2ab1b5b6c0ebf6f1441d22bd85e975), 31/10 |            +11 | Code auth vào main; cần kiểm chứng luồng UI–API–OTP thực tế                                             |
| A6 — Admin/tài khoản/phân quyền       | 21–26/10                            | Triển khai tài khoản 05/11                                                                                   | [c2eedb4](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c2eedb4a4d949892cc7a5d39ba478ec1ecfae28c), 05/11 |            +10 | Code tối thiểu được tích hợp; bổ sung import theo dòng riêng bên dưới                                   |
| A7 — môn học/tài liệu                 | 21–26/10                            | Backend 31/10, FE và sửa upload/download 01/11                                                               | [6ea7de7](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6ea7de76bca1a688857598bfdfb55c8c82f3c1fd), 05/11 |            +10 | Có code end-to-end; cần test quyền và file                                                              |
| A8a — tạo/giao bài FILE               | 27–29/10                            | CRUD/publish API 04/11                                                                                       | [6506fae](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6506fae99f370c022d7a5aafecd2ef19e3139ba5), 06/11 |             +8 | Code FILE được tích hợp; cần kiểm tra publish/quyền/deadline                                            |
| A9a — sinh viên nộp FILE              | 30/10–03/11                         | Attachment/history và nối FE 04/11                                                                           | [6506fae](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6506fae99f370c022d7a5aafecd2ef19e3139ba5), 06/11 |             +3 | Có code upload/lịch sử; cần kiểm chứng file thật và quyền truy cập                                      |
| A10 — chấm điểm/phản hồi tối thiểu    | 04–06/11                            | Triển khai chấm điểm 05/11                                                                                   | [c2eedb4](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c2eedb4a4d949892cc7a5d39ba478ec1ecfae28c), 05/11 |             −1 | Sớm ở mốc tích hợp code; chưa có actual nghiệm thu                                                      |
| A8b — soạn quiz/chấm tự động          | 30/10–03/11                         | Câu hỏi/engine 01/11; draft/publish 02/11                                                                    | [dedee99](https://github.com/BuiCuongTuan/CO3011-LMS/commit/dedee99293e726d7d78a11af4fb459c2079143b1), 06/11 |             +3 | Có code; full increment vẫn cần review và kiểm thử                                                      |
| A9b — làm bài quiz                    | 04–06/11                            | Submit/auto-grade 01/11; bổ sung FE/test 02/11                                                               | [dedee99](https://github.com/BuiCuongTuan/CO3011-LMS/commit/dedee99293e726d7d78a11af4fb459c2079143b1), 06/11 |              0 | Đúng ngày tham chiếu ở mốc tích hợp, chưa khẳng định đủ tiêu chí                                        |
| A10b — hoàn thiện điểm/late/quiz      | 09–10/11                            | Có code liên quan ở grading/quiz                                                                             | Chưa xác định mốc đóng toàn bộ đầu ra                                                                        |              — | Đang trong cửa sổ kế hoạch; cần checklist phạm vi và regression                                         |
| A11 — thông báo in-app                | 30/10–03/11                         | Grading có ghi notification; controller độc lập còn rỗng                                                     | Chưa có evidence hoàn tất                                                                                    |              — | Quá planned finish, còn thiếu luồng in-app đầy đủ; không tính số ngày trễ hoàn thành khi chưa có finish |
| A12 — thống kê/báo cáo                | 09–11/11                            | Có số đếm/roster cục bộ; controller report độc lập còn rỗng                                                  | Chưa có evidence hoàn tất                                                                                    |              — | Đến hạn bắt đầu theo tham chiếu; chưa đủ module report/gradebook                                        |
| A13 — kiểm thử tích hợp toàn hệ thống | 12–18/11                            | Có mã test; chưa có báo cáo run được xác nhận trong hồ sơ rà soát                                            | Chưa ghi nhận actual finish                                                                                  |              — | Planned; chạy và lưu log theo S4, không đổi test source thành PASS                                      |
| A14 — UAT/hoàn thiện                  | 19–24/11                            | Chưa có biên bản UAT thật                                                                                    | Chưa ghi nhận                                                                                                |              — | Planned, cần người tham gia và quyết định chấp nhận                                                     |
| A15 — triển khai/chuẩn bị demo        | 25–26/11                            | Có cấu hình chạy; chưa có release nghiệm thu                                                                 | Chưa ghi nhận                                                                                                |              — | Planned; kiểm tra máy sạch và rehearsal theo S4                                                         |
| Bổ sung import lớp/môn Admin          | Không có dòng riêng trong Gantt gốc | [8bcae96](https://github.com/BuiCuongTuan/CO3011-LMS/commit/8bcae96d7ba9d74550e627d27ce3d9346e4f5cc9), 08/11 | [9b3e884 / PR #14](https://github.com/BuiCuongTuan/CO3011-LMS/pull/14), 08/11                                |              — | Có code import; không tự coi đây là scope change, cần đối chiếu M1/PD                                   |

\* A1–A3 chỉ so ngày artifact foundation có trong Git với ngày kế hoạch; chưa đủ căn cứ xác định actual finish thiết kế/môi trường. Không cộng các số lệch của nhiều dòng thành tổng số ngày trễ dự án. Một merge có thể tích hợp nhiều đầu ra.

## 4. Nhật ký commit, PR và merge đến Progress Check

Ngày trong bảng là ngày tích hợp trên main theo Git local. Link GitHub dùng remote và SHA/PR number có trong lịch sử; khả năng truy cập link phụ thuộc quyền repository.

| Ngày vào main | Commit / PR                                                                                                                                                         | Nội dung quan sát được                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 24/10         | [c5ffdf2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c5ffdf2542fed1754aa0a64a6810d58da72db0cc), subject có `#1`                                              | Foundation/schema/kiến trúc; số PR chỉ được xác nhận từ subject |
| 31/10         | [622eb7b](https://github.com/BuiCuongTuan/CO3011-LMS/commit/622eb7b9ddf1fb58ffd7fe3b27f9ea8c3ffb2fa5), subject có `#3`                                              | React UI; không suy ra review/CI từ squash commit               |
| 31/10         | [85273d2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/85273d235f2ab1b5b6c0ebf6f1441d22bd85e975)                                                               | Tích hợp OTP/NestJS, gồm commit triển khai của Gia Khánh        |
| 05/11         | [6ea7de7](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6ea7de76bca1a688857598bfdfb55c8c82f3c1fd)                                                               | Merge môn học/tài liệu                                          |
| 05/11         | [c2eedb4](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c2eedb4a4d949892cc7a5d39ba478ec1ecfae28c)                                                               | Merge tài khoản/chấm điểm                                       |
| 06/11         | [6506fae](https://github.com/BuiCuongTuan/CO3011-LMS/commit/6506fae99f370c022d7a5aafecd2ef19e3139ba5)                                                               | Merge `feat/a8a-a9a-file`                                       |
| 06/11         | [dedee99](https://github.com/BuiCuongTuan/CO3011-LMS/commit/dedee99293e726d7d78a11af4fb459c2079143b1)                                                               | Merge `feat/a8b-a9b-backend`; subject không chứa số PR          |
| 08/11 13:31   | [PR #10](https://github.com/BuiCuongTuan/CO3011-LMS/pull/10), [c019f94](https://github.com/BuiCuongTuan/CO3011-LMS/commit/c019f9492e5b4c42fb878173dcbb4bf344155696) | Task 2.1–2.3, PBS/PD/PFD                                        |
| 08/11 13:32   | [PR #11](https://github.com/BuiCuongTuan/CO3011-LMS/pull/11), [4f99f77](https://github.com/BuiCuongTuan/CO3011-LMS/commit/4f99f779b0469df9ec9ec8e69b9c81e92b3cbdba) | Task 2.4–2.6, network/checkpoint/effort                         |
| 08/11 13:32   | [PR #12](https://github.com/BuiCuongTuan/CO3011-LMS/pull/12), [0be0ff8](https://github.com/BuiCuongTuan/CO3011-LMS/commit/0be0ff813772e43ae52e7fdd4de2743411f4a68b) | Task 2.7–2.9, refinement/risk/response                          |
| 08/11 22:24   | [PR #13](https://github.com/BuiCuongTuan/CO3011-LMS/pull/13), [338d3f2](https://github.com/BuiCuongTuan/CO3011-LMS/commit/338d3f203cec4f14d6a1a528fe39cac64642d553) | Task 2.10–2.12, resource/schedule/baseline                      |
| 08/11 22:24   | [PR #14](https://github.com/BuiCuongTuan/CO3011-LMS/pull/14), [9b3e884](https://github.com/BuiCuongTuan/CO3011-LMS/commit/9b3e88464359f50cbf84ad2d1d27c879310dede0) | Import lớp/môn ở Admin từ nhánh A6-A10                          |

Các merge branch không có số PR được dẫn bằng commit; báo cáo không gán số PR suy đoán. Lịch sử commit cũng không xác nhận reviewer đã approve hay CI đã pass.

### Dấu vết đóng góp theo tác giả Git

| Tác giả Git        | Ví dụ công việc có bằng chứng                                       | Commit triển khai tiêu biểu                           |
| ------------------ | ------------------------------------------------------------------- | ----------------------------------------------------- |
| `Nguyen Gia Khanh` | OTP, chuyển backend sang NestJS; tài liệu 2.10–2.12                 | `440cfbb`, `2aa2d93`, `3fb1e4b`                       |
| `Khoa`             | FE foundation, quiz engine/authoring/FE/test; tài liệu 2.1–2.3      | `9091357`, `b666bf2`, `a0367ff`, `63b6813`, `555b449` |
| `dangquan1609`     | Assignment FILE, submission history, nối React; tài liệu 2.4–2.6    | `6d2ceb9`, `15931e2`, `e871a1a`, `60c01d0`            |
| `Hades1123`        | Môn học/tài liệu, UI nối API, sửa upload/download; tài liệu 2.7–2.9 | `8962f81`, `1707bbc`, `af99895`, `2457eb1`            |
| `BuiCuongTuan`     | Foundation, tài khoản/chấm điểm, import và tích hợp các nhánh       | `c5ffdf2`, `f44890c`, `8bcae96`, các merge trên main  |

Bảng ghi tác giả theo Git tại mốc 09/11. Đóng góp cả kỳ và giờ công theo người nằm trong các hồ sơ ở mục 5.

## 5. Công sức kế hoạch và giờ hoạt động thực tế

### Giờ hoạt động thực tế theo thành viên

Mỗi thành viên tự ước tính và cung cấp tổng số giờ hoạt động trong dự án. [Sổ giờ](actuals-template.csv) lưu một dòng tổng cho mỗi người.

| Thành viên | Vai trò từ V2.0 | Giờ hoạt động thực tế | Nguồn |
| --- | --- | ---: | --- |
| Bùi Tuấn Cường | PM | 65 | [Hồ sơ đóng góp](../04-closure/contributions/01-cuong.md) |
| Đặng Minh Quân | QA | 62 | [Hồ sơ đóng góp](../04-closure/contributions/02-quan.md) |
| Nguyễn Gia Khánh | BE2 | 59 | [Hồ sơ đóng góp](../04-closure/contributions/03-khanh.md) |
| Nguyễn Trần Đức Duy Khoa | FE | 57 | [Hồ sơ đóng góp](../04-closure/contributions/04-khoa.md) |
| Lê Nguyễn Văn Sĩ | BE1 | 65 | [Hồ sơ đóng góp](../04-closure/contributions/05-si.md) |
| **Tổng** | **5 thành viên** | **308 giờ-người** | |

### Công sức còn lại theo kế hoạch S4 tại 09/11

| Khoản công sức còn lại | Kế hoạch (giờ-người) |
| --- | ---: |
| Owner thực hiện 28 ID còn lại | 71 |
| Peer review độc lập | 28 |
| Hỗ trợ UAT/demo | 10 |
| **Công việc trực tiếp** | **109** |
| G02, 5 tuần × 5 người × 1 giờ | 25 |
| **Còn lại trước dự phòng** | **134** |
| Dự phòng rework đề xuất | 18 |
| **Hạn mức còn lại đề xuất** | **152** |

Kế hoạch S4 dùng công suất 15 giờ/người/tuần, trong đó 1 giờ cho G02 và 14 giờ cho công việc, review và hỗ trợ. Nguồn [Schedule và cost S4](../02-planning/activity-network-gantt/schedule-cost.md).

Số 308 giờ-người bao quát toàn dự án. Hai số 134 và 152 giờ-người bao quát phần công việc còn lại theo phương án S4 tại 09/11. Bảng đối chiếu theo tuần dưới đây dùng kế hoạch V3.0 cho kỳ 09–29/11.

### Công sức theo tuần và hoạt động chính

Các số dưới đây là **phân bổ hồi cứu đề xuất, chờ nhóm rà lại**, dựa trên trọng tâm từng tuần và tổng 308 giờ-người do thành viên cung cấp. Các cột theo người cộng đúng số đã ghi trong hồ sơ đóng góp. Hai bảng nhìn cùng một lượng công sức theo tuần và theo gói hoạt động, nên chỉ tính tổng một lần.

Mỗi thành viên rà cột giờ mang tên mình trong 11 tuần và đối chiếu với hồ sơ đóng góp. Nếu đề xuất chuyển giờ giữa các tuần, cập nhật đồng thời hai tuần và các nhóm hoạt động tương ứng để tổng giờ của người đó và tổng 308 giờ-người khớp. Trạng thái hiện tại là chờ phản hồi về phân bổ chi tiết.

Giờ kế hoạch 42, 30 và 52 lấy từ [Bảng giờ V3.0](../02-planning/activity-network-gantt/schedule-cost.md#1-công-suất-và-cách-sử-dụng-scenario) và đã gồm G02. V1.0 có lịch hoạt động theo ngày nhưng hồ sơ hiện có chưa đủ căn cứ để điền giờ kế hoạch cho từng tuần trước 09/11. Chênh lệch ở ba tuần cuối là chỉ báo từ phân bổ hồi cứu.

| Tuần bắt đầu | Giờ kế hoạch | Cường | Quân | Khánh | Khoa | Sĩ | Giờ thực tế ước tính | Lệch so với kế hoạch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [14/09](../weekly-logs/week-2026-09-14.md) | — | 4 | 2 | 2 | 2 | 2 | 12 | — |
| [21/09](../weekly-logs/week-2026-09-21.md) | — | 4 | 3 | 3 | 3 | 3 | 16 | — |
| [28/09](../weekly-logs/week-2026-09-28.md) | — | 5 | 4 | 3 | 4 | 3 | 19 | — |
| [05/10](../weekly-logs/week-2026-10-05.md) | — | 4 | 3 | 4 | 4 | 5 | 20 | — |
| [12/10](../weekly-logs/week-2026-10-12.md) | — | 4 | 4 | 4 | 4 | 5 | 21 | — |
| [19/10](../weekly-logs/week-2026-10-19.md) | — | 5 | 5 | 6 | 5 | 7 | 28 | — |
| [26/10](../weekly-logs/week-2026-10-26.md) | — | 6 | 7 | 8 | 7 | 9 | 37 | — |
| [02/11](../weekly-logs/week-2026-11-02.md) | — | 7 | 8 | 8 | 8 | 9 | 40 | — |
| [09/11](../weekly-logs/week-2026-11-09.md) | 42 | 7 | 7 | 6 | 5 | 6 | 31 | -11 |
| [16/11](../weekly-logs/week-2026-11-16.md) | 30 | 6 | 6 | 7 | 7 | 9 | 35 | +5 |
| [23/11](../weekly-logs/week-2026-11-23.md) | 52 | 13 | 13 | 8 | 8 | 7 | 49 | -3 |
| **Tổng toàn dự án** | **—** | **65** | **62** | **59** | **57** | **65** | **308** | **—** |
| **Ba tuần 09–29/11** | **124** | **26** | **26** | **21** | **20** | **22** | **115** | **−9** |

#### Hoạt động chính và mốc thực hiện

Bảng ghi mốc đầu và cuối **quan sát được** trong hồ sơ, tách khỏi ngày tích hợp vào dòng chính. Đây là căn cứ để nhóm xác nhận ngày bắt đầu và ngày kết thúc thực tế của từng gói. Ô “—” là mốc chưa có dữ liệu. Ví dụ, ngày 29/11 là ngày ghi nhận kết quả UAT.

| Tuần | Hoạt động chính | Mốc thực hiện đầu | Mốc thực hiện cuối | Ngày tích hợp Git | Giờ thực tế ước tính | Căn cứ |
| --- | --- | --- | --- | --- | ---: | --- |
| [14/09](../weekly-logs/week-2026-09-14.md) | G01 · tiếp nhận đề bài | 19/09 | 19/09 | — | 12 | CIL-00 |
| [21/09](../weekly-logs/week-2026-09-21.md) | G01 · chuẩn bị câu hỏi làm rõ | — | — | — | 16 | Có nội dung kế hoạch tuần. Chưa ghi ngày thực hiện. |
| [28/09](../weekly-logs/week-2026-09-28.md) | G01 · tham vấn và chốt phạm vi | 29/09 | 02/10 | — | 19 | CIL-01 đến CIL-10 |
| [05/10](../weekly-logs/week-2026-10-05.md) | A1–A4 gốc · lập môi trường và thiết kế | — | — | — | 20 | Có cửa sổ kế hoạch 05–11/10. Chưa ghi ngày thực hiện trong tuần. |
| [12/10](../weekly-logs/week-2026-10-12.md) | A1–A4 gốc · khởi tạo repo và hồ sơ thiết kế | 14/10 | 17/10 | 15/10 | 21 | Commit khởi tạo 14/10, cấu trúc repo 15/10 và gửi hồ sơ theo CIL-11 ngày 17/10. |
| [19/10](../weekly-logs/week-2026-10-19.md) | A1–A4 gốc · chỉnh M1 và hoàn thiện nền tảng | 19/10 | 25/10 | 24/10 | 28 | Góp ý CIL-11, commit nền tảng và lượt gửi lại theo CIL-12. |
| [26/10](../weekly-logs/week-2026-10-26.md) | A5 gốc · OTP và kết nối giao diện | 25/10 | 31/10 | 31/10 | 17 | Commit OTP 440cfbb, nối giao diện b41ed0a và tích hợp 85273d2. |
| [26/10](../weekly-logs/week-2026-10-26.md) | A7 và A8b/A9b gốc · chuẩn bị môn, tài liệu và QUIZ | 31/10 | 01/11 | 05–06/11 | 20 | Commit 8962f81, 1707bbc và a0367ff. Ghép môn/tài liệu 05/11, QUIZ 06/11. |
| [02/11](../weekly-logs/week-2026-11-02.md) | A6 và A8a–A10 gốc · tích hợp MVP FILE, tài khoản và chấm điểm | 04/11 | 06/11 | 05–06/11 | 25 | Commit 15931e2, các mốc c2eedb4 và 6506fae. |
| [02/11](../weekly-logs/week-2026-11-02.md) | Task 2 · hoàn thiện hồ sơ lập kế hoạch trước Progress Check | 07/11 | 08/11 | 08/11 | 15 | Commit PBS/PD/PFD `555b449` ngày 07/11. Các PR #10–13 đưa đầu ra vào dòng chính ngày 08/11. |
| [09/11](../weekly-logs/week-2026-11-09.md) | CP-06 và Increment 2 · đối chiếu kế hoạch và chuẩn bị bước tiếp theo | 09/11 | — | — | 31 | Phiên rà soát 09/11. Chưa ghi ngày kết thúc chung. |
| [16/11](../weekly-logs/week-2026-11-16.md) | A20 và A22 · xây thông báo, kiểm tra triển khai | 21/11 | 22/11 | 23/11 | 35 | Commit 3f64eca, f00c60e, 05c3a34 và dde535a. PR #15–16 tích hợp 23/11. |
| [23/11](../weekly-logs/week-2026-11-23.md) | A21 và A22 · báo cáo/bảng điểm, bản demo và tích hợp | 23/11 | 27/11 | 24–27/11 | 14 | CIL-13, PR #17 và các mốc tích hợp trong nhật ký tuần 11. |
| [23/11](../weekly-logs/week-2026-11-23.md) | A23–A25 · hồi quy QA, UAT và đo mục tiêu | 28/11 | 29/11 | 28–29/11 | 18 | PR #22 và #27, log QA 28–29/11. UAT được báo cáo 29/11, ngày chạy từng ca chưa ghi riêng. |
| [23/11](../weekly-logs/week-2026-11-23.md) | A26–A30 · rà hồ sơ và chuẩn bị bản nộp | 28/11 | 29/11 | — | 17 | Commit hồ sơ tổng kết `d3fcaa2` ngày 28/11 và các cập nhật hồ sơ ngày 29/11, gồm `9950a2e` và `81bdfd5`. Chưa ghi ngày nộp thực tế. |
| **Tổng** | | | | | **308** | |


## 6. Kết quả cuối kỳ so với kế hoạch V3.0

| Hoạt động hoặc mốc | Kế hoạch | Kết quả ghi nhận đến 29/11 |
| --- | --- | --- |
| MVP và Progress Check | MVP code ready 06/11, Progress Check 09/11 | Các nhánh core FILE và grading đã vào `main` chậm nhất 06/11. Nội dung trình bày và kết quả tại CP-06 chưa được ghi trong nguồn đối chiếu. |
| A18–A21, QUIZ, thông báo, báo cáo và bảng điểm | 09–18/11 | QUIZ đã có code tích hợp từ 06/11. Thông báo vào dòng chính ngày 23/11, báo cáo/bảng điểm ngày 24/11, tương ứng +5 và +6 ngày lịch so với mốc 18/11. [PR #16](https://github.com/BuiCuongTuan/CO3011-LMS/pull/16) · [PR #17](https://github.com/BuiCuongTuan/CO3011-LMS/pull/17) |
| A22–A23, tích hợp và hồi quy | Đến 25/11 | Có lượt kiểm thử tích hợp ngày 24/11 với 73 backend và 47 frontend đạt. Bộ QA mở rộng vào dòng chính ngày 28/11, hồi quy ghi nhận ngày 29/11. |
| A24–A25, UAT và số đo mục tiêu | Đóng A25.3 trước hết 27/11 | Nhóm báo cáo 30/30 ca đạt, ghi nhận ngày 29/11. Ngày thực hiện từng ca chưa được ghi riêng nên mức sai lệch thời điểm chạy chưa xác định. [Phiếu UAT](uat/uat-cases.csv) |
| A26–A29 và AR11, rà soát, phát hành, diễn tập, demo và hồ sơ | 28/11 | Giảng viên đã trải nghiệm bản demo gửi ngày 23/11 theo CIL-13. Mốc này ghi nhận bản demo đã gửi. SHA bản nộp và lần diễn tập cuối cần được cập nhật khi chốt. [Kế hoạch tổng kết](../04-closure/closure-plan.md) |
| A30, nộp báo cáo và hồ sơ | **29/11** | Nhóm nộp qua website của trường. Hồ sơ hiện chưa ghi ngày nộp thực tế. [Checklist nộp](../submission/ready-checklist.md) |

Lượt QA cuối kỳ ghi nhận 113 ca backend và 38 ca Quiz Integration ở chế độ compatibility đạt. Frontend đạt 57/58 trước khi sửa BUG-01 và 58/58 ở lượt chạy lại sau bản sửa `3e8bb33`. Tổng cộng 209 ca đạt khi lấy kết quả backend, Quiz Integration và lượt frontend sau sửa. Lượt chẩn đoán quiz chạy thiếu compatibility được ghi riêng. [Log và phạm vi các lần chạy](../../tests/test-evidence.md)

| Mục tiêu | Kết quả trong mẫu |
| --- | --- |
| OBJ-01 | 5/5 sinh viên tìm và tải đúng tài liệu dưới 60 giây. 10/10 trường hợp tài liệu hiển thị đúng quyền. |
| OBJ-02 | Excel khoảng 5 phút và LMS 30 giây để xem đủ trạng thái nộp bài, giảm khoảng 90% so với ngưỡng ≥50%. Điểm QUIZ đúng 4/4 lượt. |
| OBJ-03 | Dấu thời gian và nhãn đúng hạn/trễ hạn đúng 6/6 bài. Điểm, phản hồi và thông báo đúng 6/6 lượt chấm. |

Nguồn [Sổ đo OBJ](uat/objective-measurements.csv).

## 7. Sai lệch, vấn đề và hành động

| Phát hiện | Phản ứng và trạng thái |
| --- | --- |
| Một số module đã có code trên nhánh trước ngày vào main. A7 và QUIZ có chênh vài ngày giữa hai mốc. | Dùng ngày tích hợp để đối chiếu Gantt. Lần sau ghi riêng ngày sẵn sàng review, ngày review và ngày merge để phân tích nguyên nhân. |
| Có xử lý xung đột tích hợp ở `faf63e0` (A7) và `b52dff3` (submission). | Hồi quy đã được ghi trong chỉ mục kiểm thử. Giờ xử lý xung đột chưa được tách riêng trong số liệu theo thành viên. |
| Thông báo và báo cáo/bảng điểm vào dòng chính sau mốc kế hoạch 18/11. | Theo dõi kết quả cuối kỳ bằng ma trận truy vết và UAT. Tài liệu Task 2 vào Git sau một số module MVP, nên giữ các phiên bản Baseline để đối chiếu theo từng thời điểm. |
| Giảng viên thông báo ngày 16/11 rằng hạn nộp sớm hơn 7 ngày. | Kế hoạch V3.0 dồn A26–A30 và AR11 về 28–29/11. Theo phương án giữ tải đến 27/11, tuần cuối cần bố trí thêm 8 giờ QA và 2 giờ PM. Đây là bố trí kế hoạch trong CR-29-11. |
| Còn giới hạn kỹ thuật và việc chuẩn bị bản nộp. | Theo dõi giới hạn lệch đồng hồ, fixture quiz và lưu giữ dữ liệu trong [nhật ký rủi ro và vấn đề](risk-issue-updates.md). QA và PM rà bản phát hành, quyền truy cập repo, hướng dẫn chạy và PDF trước khi nộp. |

## 8. Ghi nhận nộp bài

Khi khóa hồ sơ, ghi commit hoặc tag của bản nộp và kiểm tra các liên kết trong PDF. Sau khi nộp trên website của trường, ghi ngày nộp thực tế theo trạng thái hiển thị. [Checklist nộp](../submission/ready-checklist.md) · [Kế hoạch tổng kết](../04-closure/closure-plan.md)
