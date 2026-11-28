# Weekly Log - phiên rà soát ngày 09/11/2026

Bản ghi này chỉ ghi hoạt động lập/rà tài liệu đã quan sát, không tái dựng tuần 1 từ tháng 9 hoặc actual phát triển trước đây. PM cần đổi tên/số tuần theo lịch môn học khi nhập dữ liệu thật.

| Nội dung | Kế hoạch / công việc đã quan sát | Actual giờ | Evidence / trạng thái |
|---|---|---|---|
| Rà soát đề Task 2 | Đọc Assignment trang 4–7, đối chiếu 12 mục | Chưa được người thực hiện ghi nhận | Checklist Task 2 được cập nhật 09/11 bởi Codex theo yêu cầu PM |
| Resource | PM xác nhận Khoa FE, mỗi người 15h/tuần | Không phải actual giờ làm | Resource plan ghi riêng xác nhận và giả định |
| Hồ sơ kế hoạch | Điền traceability; thêm estimate/lịch/tải/CPM/Gantt/cost/quality/agreement | Chưa ghi nhận | Thay đổi trong working tree; chưa approved |
| Implementation gaps | Phát hiện backend report/notification còn rỗng và thiếu module đăng ký | Chưa ghi nhận | ISSUE-T2-03; không tự ghi đã triển khai |
| Deadline | S4 demo 07/12, toàn bộ log/closure/hồ sơ xong 09/12 | Không phải actual finish | PM theo dõi các cổng và bảo vệ buffer 03–04/12 |

## Mẫu cập nhật tiếp theo của từng người

| Activity | Người | Planned giờ / ngày | Actual start/finish | Actual giờ | Remaining giờ | Evidence/issue/action |
|---|---|---|---|---|---|---|
| Chọn ID từ schedule-S4.csv | Owner thực tế | Theo plan được nhóm review | Chưa ghi | Chưa ghi | Owner ước lượng | Log/commit/PR/test/biên bản thật |

Không dùng 0 để thay dữ liệu chưa ghi; không dùng ngày kế hoạch làm actual. Chênh lệch so với baseline approved phải có phân tích và quyết định, giữ original baseline để so sánh.

Cập nhật cùng ngày theo PM: bỏ giảm công suất cố định; rà lại nguồn Milestone 1/kiến trúc/backend/CSDL; cost chính tính bằng giờ, phương án local/free-tier không đặt ngân sách mua hoặc đơn giá lương. Ngày forecast được tính lại, không đổi mốc nguồn 07/12.

PM xác nhận hạn nộp toàn bộ dự án 09/12; đã lập S4 với review độc lập trong pha V, đủ effort và không trùng công suất. Lịch/CPM/Gantt/cost được cập nhật; đây là planned, chưa phải actual hoàn thành/nộp.


## Phiên hoàn thiện ngày 24/11/2026

Quan sát thật: bổ sung FILE UI/API và kiểm thử, ReportsModule/Gradebook/dữ liệu dashboard thật, tái tạo CSV và chạy validator; nguồn bằng chứng ở [test-evidence](../../tests/test-evidence.md). Không có timesheet thật do thành viên cung cấp. [Log mô phỏng theo ngày và vai trò](../03-monitoring/simulation/effort-simulated.csv) được tạo theo yêu cầu PM; dữ liệu thật nhập riêng qua [actuals template](../03-monitoring/actuals-template.csv). Không dùng các giờ giả định để điền cột Actual ở bảng lịch sử phía trên.
