# Dữ liệu mô phỏng quản lý dự án

**MÔ PHỎNG theo yêu cầu PM ngày 24/11/2026. Không dùng làm actual, kết quả UAT hoặc xác nhận của thầy/nhóm.**

Tái tạo: `python scripts/build_simulated_evidence.py`. Nguồn: CSV S4 đã kiểm tra, nhân sự/resource plan, UAT-01..15 và OBJ-01..03.

Effort trước/đến 24/11 là tình huống thực thi giả định; sau ngày này luôn là forecast mô phỏng. Cột real_evidence/real_result/real_acceptance giữ NONE/NOT_RUN/PENDING. Các ngày S4 được giữ nguyên, không ghi đè baseline. Rework giả định 1,8h được xếp vào công suất trống, không vượt 15h/người/tuần. Tổng 135,8h so với 134h dự thảo, lấy 1,8h từ quỹ 18h; đây không phải chi phí đã phát sinh.

UAT giả định diễn ra 26–27/11, một ca FAIL rồi retest PASS. Các kết quả này đều nằm sau ngày lập và không thể được hiểu là đã thực hiện. Bộ đo OBJ dùng mã người tham gia giả SV-SIM/GV-SIM; không có người thật hoặc chữ ký.

Khi có dữ liệu thật, tạo file evidence riêng có ngày/người/commit/log; không chỉ bỏ nhãn SIMULATED khỏi các file này.


Bổ sung rà tài liệu: [hướng dẫn dataset và 30 ca UAT chi tiết](uat-execution-guide.md), [fixture import](uat-import-fixture.json), [steps/expected/actual mô phỏng](uat-detailed-simulated.csv) và [defect/retest giả định](uat-defects-simulated.json). Tái tạo phần này bằng `python scripts/build_detailed_uat.py`.
