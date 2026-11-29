# Task 2.12(a) - Review chất lượng kế hoạch

Ngày **09/11/2026**, theo Assignment trang 4–7, team đã duyệt. [Đối chiếu đủ 12 mục](../task-2-compliance.md).

| ID   | Nội dung            | Kết quả / evidence                                                                                                                                                                                               | Owner / hạn đề xuất                  |
| ---- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Q-01 | Nguồn lực           | PM xác nhận Khoa FE, 15h/người/tuần; bỏ giảm công suất cố định. Còn giả định chia đều ngày và 1h G02, phù hợp họp/log M1 mục 7.4                                                                                 | PM/cả nhóm, 10/11                    |
| Q-02 | Effort/lịch         | Có 62 ID, O/M/P, remaining, CPM và tải tuần. S4 có 109h trực tiếp còn lại, demo 07/12 và closure/hồ sơ 09/12; buffer kỹ thuật 03–04/12, cần bảo vệ các cổng                                                      | PM/owners, 10/11                     |
| Q-03 | Truy vết            | Đã điền [15 SCOPE và sản phẩm quản lý](../../traceability-matrix.md). Đã có [bộ ca UAT dự kiến](uat-plan.md); cần QA cụ thể hóa dữ liệu và review bao phủ                                                        | QA, trước CP-03/09 tương ứng         |
| Q-04 | Vai trò             | Đã đồng bộ kiến trúc và kế hoạch sang Khoa FE; M1 giữ lịch sử. BE1 Minh Quân/BE2 Gia Khánh cần owners review                                                                                                     | PM/BE owners, 10/11                  |
| Q-05 | Cost                | Theo CON-03/M1 mục 3.3: 134h công việc còn lại gồm G02; dự phòng 18h riêng; mua dịch vụ dự kiến 0 VND theo phương án local/free-tier. Không áp đơn giá giờ hoặc ngân sách thương mại; actual trước 09/11 chưa có | PM/Sponsor, trước phát hành baseline |
| Q-06 | Agreement           | Có mẫu ghi quyết định, chưa có đồng ý thật của team/client. Không được đổi sang approved                                                                                                                         | PM/Sponsor, sau Q-01/02/05           |
| Q-07 | Implementation/test | Ở mốc 09/11, report/notification còn stub. Source hiện có ReportsModule, NotificationsModule và kiểm thử cạnh mã nguồn. CP-07/08 cần log của phiên bản bàn giao                                                  | BE1/BE2/QA, trước CP-07/08           |
| Q-08 | Lịch sử             | Snapshot tài liệu trước sửa kèm SHA-256 đã lưu; estimate 09/11 không coi là plan từ tháng 10                                                                                                                     | PM, trước nộp                        |

## Quality arrangements

Tiêu chí chi tiết: [CP-01–CP-12](../activity-network-checkpoints-effort.md). Peer review khác owner và đã có giờ trong lịch; owner không thay approver.

| Cổng     | Bằng chứng                                                     | Review / quyết định                                   | FAIL thì xử lý                                        |
| -------- | -------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------- |
| CP-01    | CIL, SCOPE/OBJ, báo cáo M1                                     | PM/QA review, Sponsor chấp thuận                      | Làm rõ phạm vi, sửa hồ sơ                             |
| CP-02    | PBS/PFD, mạng, effort, risk, resource, schedule/cost, giả định | Nhóm/PM review nội bộ; agreement baseline ghi riêng   | Mở issue, sửa/review lại; không khóa lịch vi phạm mốc |
| CP-03    | ADR/schema/seed/API/UI và ma trận                              | Technical reviewers, PM sau review                    | Sửa hợp đồng/thiết kế, kiểm lại mapping               |
| CP-04/05 | Auth/RBAC và luồng FILE; test log đúng version                 | BE/FE/QA review chéo, PM cổng nội bộ                  | Sửa và chạy lại test liên quan                        |
| CP-06    | MVP chạy, báo cáo I1, AR02/AR06                                | QA/nhóm tích hợp, PM; Sponsor đánh giá Progress Check | Ghi FAIL/Pending thật và báo tác động mốc             |
| CP-07/08 | Quiz/report/notification, smoke/hồi quy, đủ API/code           | Owners/reviewer độc lập/QA, PM                        | Chặn UAT khi còn lỗi Critical/High                    |
| CP-09    | UAT-01..15, OBJ, dữ liệu, người tham gia và lịch               | QA/PM, Sponsor thống nhất kế hoạch                    | Bổ sung ca/dữ liệu/người hoặc dời phiên               |
| CP-10    | PASS/FAIL từng ca, defect/retest, số đo OBJ                    | QA/PM review, Sponsor quyết định                      | Ghi từ chối, sửa và nghiệm thu lại                    |
| CP-11/12 | Máy sạch, release/demo, docs/log/closure                       | PM/QA/cả nhóm, Sponsor nhận bàn giao                  | Sửa gói/báo cáo, review lại                           |

## Evidence và điều kiện nghiệm thu

Mỗi lần chạy test ghi ngày, người chạy, commit, command, môi trường, pass/fail/skip và log. Skip do thiếu PostgreSQL không phải PASS. CP ghi reviewer/approver thực, ngày, quyết định và evidence. Không dùng mẫu quy trình thay cho kết quả.

UAT dự kiến 10 SV/2 GV, chờ Sponsor thống nhất tại CP-09. Bộ ca kiểm hành vi đúng, quyền trái phép, ca biên FILE/QUIZ/allowLate và phép đo OBJ-01..03. Không suy mục tiêu hiệu quả đạt từ số unit test chạy thành công. Task 2 chưa cần UAT tương lai đã chạy, nhưng cần phương pháp, trách nhiệm và điều kiện nghiệm thu rõ.

**Kết luận:** đã bổ sung cấu phần để review Task 2; chưa đủ điều kiện tuyên bố đã hoàn tất thực tế khi chưa có evidence nghiệm thu, estimate/điều kiện đầu vào và agreement còn mở. Thực thi phần mềm/UAT thuộc Task 3; khoảng trống implementation phải phản ánh vào kế hoạch.

Căn cứ kỹ thuật đã được đối chiếu theo [source alignment](../source-alignment.md): 13 bảng lõi và 2 bảng lớp hiện hành, 2 views; backend REST/pipeline và cơ chế file/OTP; phạm vi 15 SCOPE và hai increment giữ nguyên. Phạm vi M1 là căn cứ đánh giá code và kết quả kiểm thử.

Review lịch nộp 09/12: S4 giữ đủ effort/reviewer độc lập, không xếp UAT trước hồi quy và A26 vẫn sau kết quả UAT. A30 phải bao gồm checklist PDF báo cáo cuối, logs/evidence, repo/run instructions, contribution/reflection và khai báo AI; xem [checklist bộ nộp](../activity-network-gantt/gantt-alignment.md). Chỉ ghi CP-12 PASS khi có bộ hồ sơ thật.

## Cập nhật để review ngày 24/11

Q-07 cập nhật theo [ma trận truy vết](../../traceability-matrix.md). Notification và report đã có triển khai. FILE có ca kiểm thử và giao diện. Tra kết quả từng phiên trong [chỉ mục kiểm thử](../../../tests/test-evidence.md) và [bộ ca UAT](../../03-monitoring/uat/README.md).
