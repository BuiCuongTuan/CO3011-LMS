# Bộ hồ sơ nộp CO3011 LMS

Chuẩn bị 24/11/2026. Đây là bộ tổng hợp để review, **chưa có approval baseline/UAT/sign-off thật**. PM yêu cầu tạo dữ liệu giả ngày 24/11; dữ liệu đó luôn có nhãn MÔ PHỎNG và không thay bằng chứng thật.

| Thành phần | Nơi xem | Trạng thái |
|---|---|---|
| Báo cáo quản lý PDF | [PDF](../../output/pdf/CO3011-LMS-project-report.pdf) | Bản review 24/11, trước lần đồng bộ tài liệu/source ngày 29/11 |
| M1 / CIL | [M1](../LMS_Milestone1_v5.docx), [CIL trích nguồn](../01-initiation/client-interaction-log.md) | Nguồn đã có; cần evidence trao đổi gốc nếu người chấm yêu cầu |
| Baseline V1 và toàn bộ kế hoạch | [V1](../02-planning/baseline-v1.0/README.md), [Gantt](../02-planning/activity-network-gantt/gantt.html) | DRAFT, có CSV và validator, chưa agreement thật |
| Current traceability | [15 SCOPE](../traceability-matrix.md) | Implementation/test source đã cập nhật; UAT thật chờ |
| Actual và đối chiếu | [Snapshot Git](../03-monitoring/planned-vs-actual.md), [mẫu actual thật](../03-monitoring/actuals-template.csv) | Không có giờ thật; mô phỏng tách riêng |
| Bộ số liệu minh họa | [Simulation](../03-monitoring/simulation/README.md) | SIMULATED, gồm giờ, lịch, UAT, đo OBJ |
| Change/event và revision | [Impact mô phỏng](../03-monitoring/change-impact-simulated.md), [V2 proposed](../03-monitoring/baseline-v2.0-proposed.md) | Chờ event và quyết định thật của thầy |
| Quality evidence | [Test index](../../tests/test-evidence.md), [log backend](evidence/backend.log), [log frontend](evidence/frontend.log) | Log thật; UAT giả định không tính PASS thực tế |
| Closure và reflection | [Closure](../04-closure/closure-plan.md), [lessons](../04-closure/lessons-learned.md), thư mục `../04-closure/contributions/` | Có nội dung để review; contribution là mẫu mô phỏng |
| Chạy/demo | [Runbook](runbook.md), [README](../../README.md) | Có kịch bản và checklist máy sạch; cần rehearsal thật |
| AI declaration | [Khai báo](ai-declaration.md) | Bao gồm các công cụ trong M1 và Codex của các phiên hoàn thiện |
| Gói review | [ZIP](../../output/submission/CO3011-LMS-review-package.zip) | Snapshot review 24/11. Tạo lại gói khi chốt phiên bản bàn giao |

Trước nộp chính thức: nhóm xác nhận contribution/actual, chạy UAT và đo OBJ thật; thầy/đại diện quyết định baseline/acceptance; chốt release và quyền repo; áp dụng migration 006 trên database demo; kiểm giờ/kênh nộp LMS. Không thay nhãn simulation thành evidence thật. Mốc 09/12 theo kế hoạch PM, PDF đề gốc để deadline TBD.


Repo: [BuiCuongTuan/CO3011-LMS](https://github.com/BuiCuongTuan/CO3011-LMS). Kết nối GitHub ngày 24/11 trả 404; chưa xác minh được người chấm có quyền truy cập. Kiểm bằng tài khoản người nhận trước nộp. [Nguồn tham chiếu đã đóng gói](../reference/README.md) giữ nguyên đề/Gantt/PBS và SHA-256.


Rà cuối: [đối chiếu đủ 34 tiểu mục](document-audit.md), [phân loại phạm vi bàn giao](scope-delivery-status.md), [dataset và 30 ca UAT](../03-monitoring/simulation/uat-execution-guide.md).
