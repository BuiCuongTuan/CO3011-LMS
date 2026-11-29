# Rà soát hồ sơ CO3011-LMS ngày 29/11/2026

Đối chiếu 34 tiểu mục Task 1–4 và yêu cầu nộp của đề CO3011. Cập nhật đường dẫn, phiên bản và trạng thái hồ sơ theo hạn nộp 29/11/2026 của V3.0.

Các bảng dưới ghi tài liệu và điều kiện còn mở theo từng yêu cầu.

| Mục đề | Yêu cầu | Hồ sơ đã kiểm | Kết luận |
|---|---|---|---|
| 1.1 | Brief và consultation/CIL | M1 mục 1; [CIL-00 đến CIL-13](../01-initiation/client-interaction-log.md) | Có brief, làm rõ phạm vi, góp ý hồ sơ và phản hồi sau khi giảng viên trải nghiệm demo |
| 1.2 | Bối cảnh, vấn đề, giả định, constraints | M1 mục 2 | Có nội dung nguồn |
| 1.3 | Benefit/disbenefit/cost/go-no-go | M1 mục 3; báo cáo PDF mục 1 | Có; không bắt buộc NPV/IRR khi thiếu cơ sở phù hợp |
| 1.4 | Scope/exclusions/OBJ/measure | M1 mục 4; 15 SCOPE/3 OBJ/5 EX | Có ngưỡng và kết quả đo do nhóm cung cấp |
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
| 2.12 | Agreement và Baseline V1.0 | V1.0, V2.0, V3.0 và agreement | Lưu lịch từng phiên bản. Nhóm đã chốt nội bộ V1.0 qua Zalo theo agreement. |
| 3.1 | Working core coherent workflows | Source, build; [test 29/11](../../tests/test-evidence.md): backend 113, frontend 58, quiz 38, tổng 209 PASS sau khi sửa BUG-01 | Có triển khai và kiểm thử, nhóm báo cáo 30/30 ca UAT đạt. Chờ chốt phiên bản nộp. |
| 3.2 | Weekly planned/actual/work/issues/actions | Nhật ký tích hợp và sổ giờ | Có nhật ký theo tuần, giờ kế hoạch V3.0 cho ba tuần cuối và phân bổ hồi cứu đề xuất đủ 308 giờ-người. Giờ kế hoạch trước 09/11 chưa có căn cứ theo tuần. |
| 3.3 | Monitor actual against V1 | Planned vs actual và log Git | Có mốc thực hiện quan sát được, ngày tích hợp riêng và phân bổ hồi cứu theo hoạt động chính. Đã đối chiếu tổng 308 giờ-người theo hồ sơ đóng góp, chờ thành viên rà phân bổ chi tiết và xác nhận các mốc còn thiếu. |
| 3.4 | Updated risk and issues | risk-issue-updates.md | Có bằng chứng, trạng thái và người theo dõi |
| 3.5 | Quality verification evidence | test-evidence và backend/frontend logs | Có log kiểm thử kỹ thuật và [kết quả UAT do nhóm báo cáo](../03-monitoring/uat/README.md#kết-quả-chạy-thử-do-nhóm-báo-cáo). |
| 3.6 | Lecturer-issued change/event impact | CR-29-11 | Giảng viên thông báo trên lớp ngày 16/11, đổi hạn từ 06/12 sang 29/11. CR-29-11 ghi phương án, tác động và các việc đã áp dụng. |
| 3.7 | Revised baseline if approved change requires it | Baseline V1.0, V2.0, V3.0 | Có lịch phiên bản, ghi quyết định phê duyệt theo bằng chứng |
| 3.8 | Lower-level plan khi rõ chi tiết | CR-29-11 và V3.0 | Có chi tiết lịch, người và cổng kiểm soát |
| 4.1 | Product/demo và scope completed/partial/deferred/removed | scope-delivery-status; runbook; PDF | Có phân loại phạm vi và phản hồi demo ngày 23/11 theo CIL-13. Chờ chốt phiên bản nộp và nộp qua website của trường |
| 4.2 | Planned vs actual performance | Planned vs actual, log Git và sổ giờ | Có mốc tích hợp và 308 giờ-người theo thành viên. Ngày nộp cập nhật sau khi nộp. |
| 4.3 | Achievement of original OBJ | Sổ đo OBJ và quy trình UAT | Đã ghi các kết quả hiện có. Thời gian tổng hợp trạng thái nộp bài giảm khoảng 90%, đạt ngưỡng ≥50% của Baseline. |
| 4.4 | Closure/handover/outstanding/resource release | closure-plan.md; runbook; checklist | Có kế hoạch, chưa đóng dự án |
| 4.5 | Lessons learned | lessons-learned.md | Có bài học từ quan sát; nhóm cần review |
| 4.6 | Individual contribution/reflection/viva | 5 bản contribution và câu hỏi viva | Có vai trò, commit, tổng giờ do thành viên cung cấp và nội dung phản tư. |

## Quy cách bộ nộp

- PDF: chốt dữ liệu và kiểm lại phiên bản xuất cuối trước khi nộp.
- Repository: URL đúng theo git remote. GitHub connector trả 404 ở lần kiểm này; chưa xác minh được truy cập của người chấm, không kết luận repo bị xóa hoặc public/private từ kết quả đó.
- Run/demo: có README và runbook. Migration DB demo/máy sạch/email thật/rehearsal chưa xác minh; test scratch database không thay cho bước đó.
- Baseline: giữ ba phiên bản V1.0–V3.0 để đối chiếu.
- CIL và nhật ký tuần: có trao đổi trích từ M1 và mốc Git. Tổng giờ toàn dự án lưu theo thành viên trong sổ giờ.
- Khả năng đọc và truy vết: rà PBS/PFD, CSV/Gantt/CPM, risk/resource/quality và ma trận 15 SCOPE.
- AI: có khai báo Codex cùng các công cụ M1 đã nêu; nhóm vẫn cần review và hiểu nội dung để viva.
- Packaging: kiểm manifest và danh mục file khi khóa gói nộp. Loại .env đang dùng, uploads, node_modules và .git.

## Lỗi đã phát hiện và chỉnh trong lượt rà này

1. Thêm URL repo rõ và clickable vào PDF cùng runbook/index; ghi trạng thái truy cập chưa xác minh.
2. Chuyển 257 code links trên máy cá nhân thành relative links; sao lưu Gantt nguồn để bỏ phụ thuộc Downloads. Tổng 258 liên kết phụ thuộc máy được xử lý.
3. Bổ sung 30 ca UAT với điều kiện, thao tác, kết quả mong đợi và các trường ghi kết quả, lỗi, kiểm lại.
4. Thêm phân loại scope bàn giao để tránh nhầm implementation/test với nghiệm thu hoàn tất.

Đối chiếu các đầu mục theo [checklist nộp](ready-checklist.md) và lưu ngày, nguồn kiểm tra cho từng lần cập nhật.

Còn cần xác minh quyền truy cập repo, phiên bản release, diễn tập và thông tin nộp trên LMS.
