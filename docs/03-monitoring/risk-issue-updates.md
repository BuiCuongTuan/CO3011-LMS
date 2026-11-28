# Cập nhật risk và issue ngày 24 tháng 11

Các dòng REAL_OBSERVED là quan sát mã nguồn/công cụ. Dòng SIMULATED là tình huống giả theo yêu cầu PM, không phải sự kiện vận hành.

| ID | Loại dữ liệu | Risk / issue | Phản ứng và bằng chứng | Trạng thái |
|---|---|---|---|---|
| ISSUE-REPORT | REAL_OBSERVED | SCOPE-07/09 chưa có API/UI thật ở đầu phiên | Thêm ReportsModule, snapshot read-only, Gradebook/LecturerHome; kiểm regression | Chờ log kiểm thử cuối trong test-evidence |
| ISSUE-PLAN-CSV | REAL_OBSERVED | Link CSV kế hoạch bị thiếu | Tái tạo bằng build_task2_plan.py, validate_task2_plan.py kiểm đủ 62 ID/5 lịch | Đã khôi phục; agreement vẫn chờ |
| ISSUE-DB-LOCAL | REAL_OBSERVED | Local database trả ECONNREFUSED ở phiên trước | Migration 006 có sẵn, chạy trên DB demo trước backend mới | Chưa xác nhận áp dụng DB demo |
| ISSUE-ACCEPTANCE | REAL_OBSERVED | Chưa có actual/UAT/sign-off thật do PM chưa có dữ liệu | Tạo mẫu nhập thật và dữ liệu mô phỏng có nhãn riêng | Mở |
| SIM-DEF-01 / RA-08 | SIMULATED | Roster/điểm tổng hợp sai trong kịch bản | Rework 1,8h từ quỹ dự phòng, test lại | Chỉ là tình huống mô phỏng |

PM cập nhật likelihood/impact/trigger của RA gốc khi có bằng chứng thật. Không suy tổn thất thực tế từ quỹ dự phòng hay các số mô phỏng.
