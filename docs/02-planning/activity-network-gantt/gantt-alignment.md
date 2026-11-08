# Kế hoạch hoàn tất toàn bộ dự án ngày 09/12

**Phương án hiện hành: S4. Demo 07/12/2026; toàn bộ hồ sơ và đóng dự án xong 09/12/2026 để nộp.** Hạn nộp 09/12 do PM xác nhận; giữ mốc demo 07/12 của Milestone 1. Không tăng 15h/người/tuần và không giảm phạm vi 15 SCOPE.

## Đường Gantt và các điểm hội tụ

Nguồn đối chiếu là `LMS - Gantt chart & AON PERT (resequenced).html` trong folder QLDAPM: nhóm tính năng → tích hợp/kiểm thử → UAT/hoàn thiện → triển khai/chuẩn bị demo → demo. Mã A1–A15 của Gantt nguồn khác mã A01–A30 của Task 2; phải dùng crosswalk, không nối chỉ vì trùng số.

| Nhóm trên Gantt nguồn | Activity Task 2 | Cửa sổ S4 hiện hành | Đầu ra / điểm kiểm |
|---|---|---|---|
| A1–A10, FILE/MVP | A06–A17 và thiết kế tương ứng | Đầu vào cần xác nhận tại 09/11 | CP-03–CP-06, MVP độc lập quiz |
| A8b/A9b/A10b, QUIZ và chấm | AR07, A18/A19; hồi quy A15 | 09–12/11 | Soạn/làm quiz, engine, attempt và feedback đúng hợp đồng |
| A11/A12, in-app và thống kê | A20/A21, FE/BE integration | 12–18/11 | CP-07; report/gradebook/in-app đủ scope |
| A13, tích hợp và kiểm thử | AR08, A22/A23 | 18–25/11 | Merge/migration, smoke, hồi quy và CP-08 |
| A14, UAT và hoàn thiện | A24/AR09/A25/A26 | Chuẩn bị 10–12/11; chạy/retest 25–27/11; sign-off 30/11 | CP-09 trước chạy; CP-10 sau kết quả, không bỏ nghiệm thu |
| A15, triển khai và chuẩn bị demo | A27/AR11 | 30/11–02/12 | Release package, máy sạch, checklist/demo dự phòng |
| Dự phòng trước demo | Quỹ dự phòng/issue theo trigger | 03–04/12 | Khoảng trống kỹ thuật; không tự coi mọi contingency đã được hấp thụ |
| Final Demo | A28 | **07/12** | CP-11; cả nhóm tham gia 2h cùng ngày |
| Tổng hợp log | A29 | 07–08/12 | Planned/actual, risk/change và evidence đủ nguồn |
| Báo cáo/closure/bộ nộp | A30 | **08–09/12** | CP-12; toàn bộ dự án/hồ sơ sẵn sàng nộp ngày 09/12 |

Ngày cũ trong Gantt nguồn là kế hoạch tham chiếu, không được dùng làm actual. S4 cập nhật remaining từ 09/11 và đẩy các bước về trước hạn nộp theo cùng chuỗi dependency; không tuyên bố các mốc cũ đã đạt khi chưa có evidence. Các nhánh chuẩn bị test/UAT và UI/API được làm song song theo thiết kế, nhưng các cổng thực thi vẫn đợi đủ predecessor.

## Cách rút ngắn lịch, giữ nguyên công sức

S0–S3 trước đây xếp cả phần kiểm chứng của owner rồi thêm một khoảng chờ review riêng. S4 bố trí reviewer độc lập trong **giờ cuối của pha V**: owner chạy kiểm chứng, giải thích kết quả, phản hồi và sửa; reviewer đọc/test phần đã sẵn sàng. Cả hai vẫn có giờ riêng trong bảng tải. Chỉ đóng activity khi cả owner và reviewer hoàn tất và sửa được lỗi chặn.

Không dùng cách này nếu chưa có code/bản nháp đủ kiểm. Khi cần rework thêm phải cập nhật remaining và dùng buffer có kiểm soát. A26 vẫn là bước quyết định riêng sau UAT; không tổ chức nghiệm thu trước khi có kết quả. Review song song không biến một ca FAIL thành PASS.

## Checklist hồ sơ nộp ngày 09/12

- Báo cáo quản lý dự án cuối cùng dạng PDF: kết quả/phạm vi hoàn thành, đối chiếu baseline với actual, chi phí/công sức, sai lệch, rủi ro, thay đổi và lessons learned.
- PBS/PD/PFD, mạng hoạt động, estimates, risk/resource/schedule/cost/quality và bản baseline đã thống nhất; giữ bản cũ/revision để so sánh.
- Client Interaction Log, Weekly Logs, ma trận truy vết, test/UAT evidence, defect/retest và biên bản chấp thuận thật.
- Link repository, version/commit release, hướng dẫn chạy và dữ liệu demo; danh sách vấn đề còn tồn tại, bàn giao và closure.
- Contribution/reflection ngắn của từng thành viên và khai báo công cụ AI được dùng, theo yêu cầu Assignment.

G02 tuần 07/12 vẫn có 1h/người đã tính trong cost: ưu tiên 0,6h hoàn thiện contribution/actual và 0,4h phối hợp/log cuối, thay buổi họp thường lệ; gửi cho PM trước khi chốt A30. PM tổng hợp trong 3h A30, QA review trong pha V. Không tính thêm giờ ngoài 15h/tuần. Chưa tạo file PDF cuối dự án hoặc ghi nhận nộp thật ở giai đoạn kế hoạch này.

**Điểm kiểm điều hành:** 18/11 đủ tính năng; 25/11 xong hồi quy; 30/11 quyết định UAT; 02/12 release/rehearsal; 07/12 demo; 09/12 bộ nộp hoàn chỉnh. Mỗi điểm phải cập nhật remaining/evidence; nếu lệch, PM xử lý trong buffer/cân bằng tải và báo tác động ngay, không tự chuyển hạn 09/12 sang ngày khác.

Chi tiết có thể tái tạo: [lịch S4](schedule-S4.csv), [tải tuần](weekly-load-S4.csv), [CPM](cpm-remaining-S4.csv), [Gantt](gantt.html#S4). Kế hoạch đáp ứng hạn theo estimate M và điều kiện đầu vào đã nêu; không phải cam kết actual hoặc chữ ký Sponsor được tạo sẵn.
