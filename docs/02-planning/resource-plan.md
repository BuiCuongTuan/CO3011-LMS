# Task 2.10 - Kế hoạch nguồn lực và cân bằng tải

Cập nhật **09/11/2026** theo xác nhận mới nhất của PM và [cơ sở Milestone 1/thiết kế](source-alignment.md); trạng thái **để nhóm review**. Yêu cầu gốc: Assignment trang 4, Task 2.10. Mã sản phẩm/hoạt động/ĐCN giữ từ Task 2.1–2.9. Không coi bản phân công là nghiệm thu sản phẩm.

## 1. Nguồn dữ liệu và lịch công suất

- **Đã được người dùng xác nhận 09/11:** Khoa phụ trách FE; **mỗi thành viên khoảng 15 giờ/tuần**.
- **Phân công từ V2.0:** Văn Sĩ đảm nhiệm BE1 (CSDL, API môn học/tài liệu và tích hợp backend). Minh Quân đảm nhiệm QA (kiểm thử chức năng, hồi quy, UAT và bằng chứng). Gia Khánh tiếp tục BE2, Duy Khoa FE và Tuấn Cường PM. Xem [CR-V2-ROLE](../change-request-log.md#cr-v2-role).
- **Giả định A-RES-01:** 15h là tổng giờ dự án, đã nằm ngoài giờ học, việc môn khác và sinh hoạt; trừ **1h/người/tuần G02** (họp 45 phút + log/risk 15 phút) còn **14h** cho hoạt động, peer review và hỗ trợ. Không trừ việc ngoài dự án hai lần.
- **Giả định A-RES-02:** phân bổ đều 14h hoạt động vào thứ hai–thứ sáu, tương đương 2,8h/ngày; không áp dụng giảm công suất cố định ở bất kỳ tuần nào. Không mặc nhiên làm cuối tuần.
- 15h là mức gần đúng, không phải cam kết thời khóa biểu. Lịch dùng ô 0,2h chung cho nhóm; thời gian trong ngày cần chốt trước UAT/demo. Không mặc định một người làm hai việc trùng ô.

| Vai trò | Người | Tổng/tuần | G02 | Ròng/tuần | Ròng/ngày | Trạng thái |
|---|---|---:|---:|---:|---:|---|
| PM | Bùi Tuấn Cường | 15h | 1h | 14h | 2,8h | 15h được xác nhận; phân bố giờ trong ngày là giả định |
| BE1 | Lê Nguyễn Văn Sĩ | 15h | 1h | 14h | 2,8h | Tiếp nhận từ V2.0. |
| BE2 | Nguyễn Gia Khánh | 15h | 1h | 14h | 2,8h | Như trên; cần xác nhận nhận nhánh BE2 |
| FE | Nguyễn Trần Đức Duy Khoa | 15h | 1h | 14h | 2,8h | Vai trò FE đã được PM xác nhận |
| QA | Đặng Minh Quân | 15h | 1h | 14h | 2,8h | Tiếp nhận từ V2.0. Có bằng chứng QA chức năng/hồi quy qua PR #22. |

Minh Quân trực tiếp viết kiểm thử QA backend/frontend và tài liệu truy vết testcase. Xem [hồ sơ đóng góp của Quân](../04-closure/contributions/02-quan.md) để đối chiếu phạm vi và bằng chứng.

## 2. Phân bổ từng hoạt động và reviewer

[activity-estimates.csv](activity-network-gantt/activity-estimates.csv) gán đủ **62 ID**, mỗi ID một owner và một reviewer khác người. Không gán lại hoạt động cha đã phân rã. Tổng **237 ĐCN**, quỹ **9 ĐCN** tách riêng. ĐCN đo quy mô; giờ là ước lượng độc lập theo đầu ra, không có hệ số ĐCN → giờ.

| Vai trò | Số ID | ĐCN chủ trì | Giờ chủ trì toàn phạm vi | Giờ peer review | Giờ còn lại S4, gồm hỗ trợ |
|---|---:|---:|---:|---:|---:|
| PM | 14 | 66 | 53 | 12 | 21 |
| BE1 | 15 | 49 | 67 | 21 | 23 |
| BE2 | 13 | 48 | 71 | 15 | 20 |
| FE | 8 | 32 | 40 | 0 | 13 |
| QA | 12 | 42 | 50 | 14 | 32 |
| **Tổng** | **62** | **237** | **281h** | **62h** | **109h** |

10h hỗ trợ thêm ngoài owner/reviewer được tính riêng: ba developers cùng tham gia 1h UAT và 2h demo (9h), QA tham dự thêm 1h demo ngoài 1h peer-review (1h). Toàn phạm vi có **353h trực tiếp** = 281 + 62 + 10; S4 có **109h còn lại** = 71 + 28 + 10. Đây là hai phạm vi tính khác nhau, không cộng chúng với nhau. G02 nằm ngoài các tổng này và đã bị trừ khỏi công suất tuần.

## 3. Ràng buộc kỹ năng và nguồn lực chung

- BE1 review API/DB của BE2 và hợp đồng API mà FE tích hợp; BE2 review thay đổi BE1. QA review tài liệu PM; PM review bằng chứng QA. Reviewer kiểm phần đủ chuyên môn; nếu không đủ, dừng cổng và đổi reviewer bằng change log. Một người không tự duyệt việc mình làm.
- BE1, BE2, FE hỗ trợ UAT trong một phiên chung 1h; toàn nhóm dành 2h demo. Các giờ này được giữ trong lịch nguồn lực, không chỉ ghi chú bằng lời.
- Một DB/môi trường staging dùng chung: chỉ một lần merge/migration phá vỡ schema tại A22.2; các prototype dùng schema/test fixtures cô lập. QA chỉ nhận release candidate đã được smoke test. Máy demo/SMTP và tài khoản thử phải được kiểm tại AR11.
- Sponsor và người dùng UAT là nguồn lực ngoài nhóm, chưa có lịch được cam kết. A25.2 dự kiến ít nhất 10 sinh viên và 2 giảng viên, 1h phiên chung; PM thống nhất người tham gia/giờ với Sponsor trước CP-09. Nếu cần nhiều phiên hơn, tăng estimate và tính lại lịch.
- A26 chứa 1h PM tổng hợp/quyết định và 1h QA review trong scenario S4; không đồng nghĩa Sponsor đã chấp thuận. Mô hình giả định Sponsor trả lời trong cửa sổ A26, chưa tính thời gian chờ ngoài cửa sổ. Chậm xác nhận làm trễ lịch.

## 4. Cân bằng tải đến hạn 29/11/2026

Lịch điều hành dùng [V3.0](baseline-versions/Project-Baseline-V3.0.md) và [Gantt V3.0](activity-network-gantt/gantt.html#V3). Lịch nguồn để đối chiếu gồm [S4](activity-network-gantt/schedule-S4.csv), [tải từng tuần](activity-network-gantt/weekly-load-S4.csv), [Gantt S0–S4](activity-network-gantt/gantt-history.html). Thuật toán serial schedule generation ưu tiên chuỗi phụ thuộc dài, xếp ô sớm nhất không trùng owner/reviewer/support. Có thể chia một công việc qua nhiều ngày, không kéo theo tăng giờ/ngày. Đây là heuristic, không bảo đảm tối ưu toàn cục.

S4 chuẩn bị bộ hồi quy A23.1 sau MVP và môi trường UAT A25.1 sau A24; **chạy hồi quy A23.2 vẫn đợi A22.3**, **chạy UAT A25.2 vẫn đợi A23.3 và AR09**. Việc chuẩn bị sớm không bỏ kiểm thử hay cổng nghiệm thu. Nhánh UI soạn quiz và API submission được bố trí song song theo hợp đồng API, vẫn giữ điểm hội tụ trước full integration; xem [căn cứ kỹ thuật](source-alignment.md). Các cạnh thay đổi được ghi ở schedule-S4.csv và Change Log; mạng lý tưởng gốc được giữ nguyên.

V3.0 giữ 109 giờ trực tiếp, 15 giờ G02 qua ba tuần từ 09/11, tổng 124 giờ trước dự phòng. Công suất thông thường là 14 giờ trực tiếp và 1 giờ G02/người/tuần. Nếu giữ lịch nguồn đến 27/11, tuần cuối cần 22 giờ trực tiếp cho QA và 16 giờ cho PM. PM cần xác nhận mức vượt tương ứng 8 giờ QA và 2 giờ PM, cùng lịch tham gia ngoài ngày làm việc.

A26–A29 và AR11 dự kiến 28/11 sau khi đủ điều kiện UAT. A30 chốt hồ sơ ngày **29/11/2026**. Thành viên gửi đóng góp và giờ đã xác nhận trước khi khóa hồ sơ. PM kiểm giờ, kênh nộp và lưu dấu vết nộp theo thông báo LMS.

## 5. Chủ sở hữu rủi ro hiện hành

| Rủi ro | Vai trò | Người theo kế hoạch hiện tại |
|---|---|---|
| RA-01, RA-02, RA-05, RA-06, RA-07 | BE2 | Gia Khánh |
| RA-03, RA-09 | BE1 | Văn Sĩ |
| RA-04, RA-11 | PM | Tuấn Cường |
| RA-08 | FE | Duy Khoa, phối hợp BE1 đối chiếu dữ liệu |
| RA-10, RA-12 | QA | Minh Quân |

RA-06 do BE2 chịu trách nhiệm upload/submission; QA chủ trì AR06 đo tải, BE1 phụ trách material storage. Risk owner khác activity owner khi công việc kiểm chứng cần độc lập. Mỗi tuần cập nhật actual giờ, remaining effort, giờ khả dụng và quyết định tại [Weekly Log](../weekly-logs/README.md); thiếu actual không được điền 0.
