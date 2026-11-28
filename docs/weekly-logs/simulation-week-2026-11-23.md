# Weekly log mô phỏng tuần 2026-11-23

**MÔ PHỎNG / KHÔNG PHẢI ACTUAL THẬT.** Ngày lập 24/11/2026. Dữ liệu sau cutoff là forecast giả định; các tổng tuần bao gồm cả phần forecast nếu tuần chưa kết thúc.

| Vai trò | Plan h | Kịch bản h | Lệch h |
|---|---:|---:|---:|
| BE1 | 2.0 | 2.6 | +0.6 |
| BE2 | 2.0 | 2.0 | +0.0 |
| FE | 2.0 | 2.4 | +0.4 |
| PM | 6.0 | 6.2 | +0.2 |
| QA | 15.0 | 15.0 | +0.0 |

## Công việc trong kịch bản

- PM: A22.3, A23.2, A23.3, A25.2, A25.3, G02, SIM-CR-01-REWORK.
- BE1: A25.2, G02, SIM-CR-01-REWORK.
- BE2: A25.2, G02.
- FE: A25.2, G02, SIM-CR-01-REWORK.
- QA: A22.3, A23.2, A23.3, A25.2, A25.3, G02.

## Issue risk và hành động quản lý giả định

SIM-DEF-01: roster/latest-grade sai trong ví dụ. PM điều phối rework theo SIM-CR-01, QA giữ FAIL/retest, dùng công suất trống và quỹ dự phòng; không giảm scope hoặc tự dời mốc.

Kỳ tới kiểm remaining theo activity, cập nhật risk trigger, lưu test/version và xin review cổng phù hợp. Giờ thật/owner xác nhận: **PENDING**. Nguồn số liệu: `../03-monitoring/simulation/effort-simulated.csv`; giữ nguyên baseline S4.
