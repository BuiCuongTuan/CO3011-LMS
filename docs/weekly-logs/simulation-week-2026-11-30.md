# Weekly log mô phỏng tuần 2026-11-30

**MÔ PHỎNG / KHÔNG PHẢI ACTUAL THẬT.** Ngày lập 24/11/2026. Dữ liệu sau cutoff là forecast giả định; các tổng tuần bao gồm cả phần forecast nếu tuần chưa kết thúc.

| Vai trò | Plan h | Kịch bản h | Lệch h |
|---|---:|---:|---:|
| BE1 | 1.0 | 1.0 | +0.0 |
| BE2 | 1.0 | 1.0 | +0.0 |
| FE | 1.0 | 1.0 | +0.0 |
| PM | 5.0 | 5.0 | +0.0 |
| QA | 5.0 | 5.6 | +0.6 |

## Công việc trong kịch bản

- PM: A26, A27, AR11, G02.
- BE1: G02.
- BE2: G02.
- FE: G02.
- QA: A26, A27, AR11, G02, SIM-CR-01-REWORK.

## Issue risk và hành động quản lý giả định

SIM-DEF-01: roster/latest-grade sai trong ví dụ. PM điều phối rework theo SIM-CR-01, QA giữ FAIL/retest, dùng công suất trống và quỹ dự phòng; không giảm scope hoặc tự dời mốc.

Kỳ tới kiểm remaining theo activity, cập nhật risk trigger, lưu test/version và xin review cổng phù hợp. Giờ thật/owner xác nhận: **PENDING**. Nguồn số liệu: `../03-monitoring/simulation/effort-simulated.csv`; giữ nguyên baseline S4.
