# Kết quả rà soát đầy đủ tài liệu ngày 24 tháng 11

Đối chiếu 34 tiểu mục Task 1–4 và Submission Requirements của [đề gốc đã đóng gói](../reference/CO3011-assignment-2026.pdf). Đây là rà tài liệu thực tế, không phải nghiệm thu của giảng viên.

**Kết luận: đủ cấu phần cho một bộ review có minh họa; chưa đủ bằng chứng thật để gọi là bộ final đã nghiệm thu.** Số liệu giả vẫn được giữ nhãn theo yêu cầu PM.

| Mục đề | Yêu cầu | Hồ sơ đã kiểm | Kết luận |
|---|---|---|---|
| 1.1 | Brief và consultation/CIL | M1 mục 1; CIL-00..10 đã trích | Có nguồn; trao đổi mới chưa được cung cấp |
| 1.2 | Bối cảnh, vấn đề, giả định, constraints | M1 mục 2 | Có nội dung nguồn |
| 1.3 | Benefit/disbenefit/cost/go-no-go | M1 mục 3; báo cáo PDF mục 1 | Có; không bắt buộc NPV/IRR khi thiếu cơ sở phù hợp |
| 1.4 | Scope/exclusions/OBJ/measure | M1 mục 4; 15 SCOPE/3 OBJ/5 EX | Có; số đo đạt thật chưa có |
| 1.5 | Authority và escalation | M1 mục 5 | Có quy định; không tạo quyết định mới |
| 1.6 | Stakeholder analysis | M1 mục 6 | Có |
| 1.7 | Standards/roles/communication | M1 mục 7; resource-plan | Có phân công; contribution cần cá nhân review |
| 1.8 | Characteristics/risk/lifecycle | M1 mục 8; Incremental Delivery | Có |
| 2.1 | PBS và deliverable/intermediate | 02-planning/pbs-pfd.md; reference/pbs-tree-source.png | Có |
| 2.2 | Ít nhất 5 PD đủ trường | 5 PD trong pbs-pfd.md | Có |
| 2.3 | PFD và product instances | docs/PFD.html; pbs-pfd.md | Có SVG offline |
| 2.4 | Ideal activity network | activity-network-checkpoints-effort.md; cpm-logical.csv | Có; phân biệt mạng lý tưởng với S4 đã ràng buộc nguồn lực |
| 2.5 | Checkpoints/reviewer/FAIL response | CP-01..12; quality-review.md | Có kế hoạch; không phải CP thực tế đã PASS |
| 2.6 | Bottom-up estimate; effort/duration | activity-estimates.csv; estimate-scenario.md | Có O/M/P, source/basis và ĐCN/giờ riêng |
| 2.7 | Refine dài/gộp ngắn | activity-refinement-risk-response.md | Có |
| 2.8 | Quantified activity risks/owner/reduction/contingency | RA-01..12; risk-register | Có kế hoạch; risk update thật chỉ theo quan sát có nguồn |
| 2.9 | Risk-response activities/effort | AR và CSV 62 ID | Có |
| 2.10 | Feasible resource allocation | resource-plan; reservations/weekly-load S4 | Validator đạt; inputs vẫn cần owners review |
| 2.11 | Schedule/cost/Gantt/CPM | 5 lịch, cost-phasing, CPM và Gantt | Đủ file, liên kết và phép tính kiểm tra được |
| 2.12 | Agreement và Baseline V1.0 | baseline-v1.0 README/agreement/archive | DRAFT; chưa có agreement thật |
| 3.1 | Working core coherent workflows | Source, build, backend 73/frontend 47 tests | Có code/test; release/UAT thật còn chờ |
| 3.2 | Weekly planned/actual/work/issues/actions | 5 weekly logs simulation; actuals-template | Có mẫu mô phỏng; chưa có giờ thật |
| 3.3 | Monitor actual against V1 | planned-vs-actual snapshot; simulation comparisons | Có Git facts và ví dụ; chưa có actual effort thật |
| 3.4 | Updated risk and issues | risk-issue-updates.md | Có quan sát thật và ví dụ tách nhãn |
| 3.5 | Quality verification evidence | test-evidence và backend/frontend logs | Có log công cụ thật; UAT chưa thực hiện |
| 3.6 | Lecturer-issued change/event impact | change-impact-simulated.md | Có ví dụ tác động/alternatives; event thầy giao chưa có |
| 3.7 | Revised baseline if approved change requires it | baseline-v2.0-proposed.md; giữ V1 | V2 giả định PROPOSED; chỉ cần approved revision nếu thay đổi thật được duyệt |
| 3.8 | Lower-level plan khi rõ chi tiết | change-impact mô tả checks integration | Có minh họa, cần đối chiếu execution thật |
| 4.1 | Product/demo và scope completed/partial/deferred/removed | scope-delivery-status; runbook; PDF | Có phân loại review; chưa có final demo/acceptance thật |
| 4.2 | Planned vs actual performance | PDF; planned-vs-actual; simulation CSV | Có phân tích minh họa; actual thật còn thiếu |
| 4.3 | Achievement of original OBJ | OBJ measurement CSV; PDF mục 8 | Có phép tính giả; chưa chứng minh đạt OBJ thật |
| 4.4 | Closure/handover/outstanding/resource release | closure-plan.md; runbook; checklist | Có kế hoạch, chưa đóng dự án |
| 4.5 | Lessons learned | lessons-learned.md | Có bài học từ quan sát; nhóm cần review |
| 4.6 | Individual contribution/reflection/viva | 5 bản contribution và câu hỏi viva | Đủ 5 mẫu; cần cá nhân xác nhận |

## Quy cách bộ nộp

- PDF: có báo cáo 15 trang, có link repo bấm được; không có trang rỗng/orphan theo kiểm tự động; đã render kiểm bố cục.
- Repository: URL đúng theo git remote. GitHub connector trả 404 ở lần kiểm này; chưa xác minh được truy cập của người chấm, không kết luận repo bị xóa hoặc public/private từ kết quả đó.
- Run/demo: có README và runbook. Migration DB demo/máy sạch/email thật/rehearsal chưa xác minh; test scratch database không thay cho bước đó.
- Baseline: giữ V1 draft và archive; V2 proposed tách riêng; không có approved revision được tạo giả.
- CIL/weekly logs: có trích M1 và 5 tuần mô phỏng. Chưa có weekly actual thật do thành viên cung cấp.
- Readability/traceability: có PBS/PFD offline, CSV/Gantt/CPM, risk/resource/quality và ma trận 15 SCOPE. Nguồn Gantt/PBS gốc đã được lưu trong gói với hash.
- AI: có khai báo Codex cùng các công cụ M1 đã nêu; nhóm vẫn cần review và hiểu nội dung để viva.
- Packaging: ZIP có source/docs/PDF, manifest SHA-256; loại .env thật, uploads, node_modules và .git. Gói là review snapshot, chưa tự chốt release/push/nộp LMS.

## Lỗi đã phát hiện và chỉnh trong lượt rà này

1. Thêm URL repo rõ và clickable vào PDF cùng runbook/index; ghi trạng thái truy cập chưa xác minh.
2. Chuyển 257 code links trên máy cá nhân thành relative links; sao lưu Gantt nguồn để bỏ phụ thuộc Downloads. Tổng 258 liên kết phụ thuộc máy được xử lý.
3. Bổ sung 30 ca UAT mô phỏng có dataset/preconditions/steps/expected/actual/severity/owner/retest, fixture import và hướng dẫn chuẩn bị; không chỉ có bảng PASS/FAIL nhóm.
4. Thêm phân loại scope bàn giao để tránh nhầm implementation/test với nghiệm thu hoàn tất.

Kiểm tra tái tạo: `python scripts/audit_documentation.py`, `python scripts/validate_task2_plan.py`, `python scripts/validate_submission.py`. [Kết quả audit máy đọc](evidence/document-audit.json) ghi số links/file và các kiểm tra thực tế.

Còn chờ thật: agreement baseline; actual giờ; UAT/OBJ và chữ ký/quyết định acceptance; event thầy giao; contribution cá nhân; quyền repo/release; rehearsal demo và giờ/kênh nộp LMS. Không cần thêm tính năng ngoài scope hoặc tự tạo approval để lấp các mục này.
