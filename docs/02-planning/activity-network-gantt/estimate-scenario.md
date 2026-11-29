# Task 2.6 và 2.11 - Cơ sở ước lượng giờ và dữ liệu scenario

Lập **09/11/2026** để review. Không backdate estimate và không coi giờ này là actual hoặc dữ liệu năng suất đã đo.

Cơ sở nghiệp vụ và kỹ thuật: [Milestone 1 và ba tài liệu thiết kế](../source-alignment.md). Mỗi ID trong CSV có thêm `source_refs` và `estimation_basis`; số giờ là estimate bottom-up cho đầu ra, không phải số liệu được trích từ Milestone 1. Milestone 1 v5 yêu cầu lập PBS/PFD rồi mới ước lượng tại Milestone 2.

## 1. Hai lớp ước lượng

1. **Quy mô ban đầu:** 214 ĐCN từ các gói B/T/V; 23 ĐCN ứng phó; 237 ĐCN công việc, 9 ĐCN dự phòng. Giữ nguyên để truy vết Task 2.6–2.9.
2. **Giờ-người bottom-up:** [activity-estimates.csv](activity-estimates.csv) có 62 ID lá, đầu ra, owner, reviewer, predecessor, O/M/P và giờ review. Ước lượng độc lập từ nội dung từng gói; không đổi 1 ĐCN thành số giờ cố định. Ví dụ A07.1 thiết kế schema cần M=6h, A07.2 seed cần M=3h dù cùng 3 ĐCN. A18.2 engine chấm cần M=6h, A23.3 báo cáo test M=2h.

M là giờ chủ trì có khả năng nhất: phân tích đầu vào, thực hiện, tự kiểm và sửa nhỏ trong phạm vi; peer review độc lập **1h/ID** được ghi riêng. Review này không phải thêm một lần test toàn hệ thống: A17/A23 thực hiện tích hợp/hồi quy, V cấp module kiểm phần module. O=floor(0,75M), tối thiểu 1h; P=ceil(1,5M). Đây là dải nhạy cảm quy ước do người soạn đề xuất, chưa phải ba ước lượng độc lập của owners. E=(O+4M+P)/6 chỉ để tham khảo; lịch dùng M. Không gọi đây là dữ liệu thống kê đã hiệu chuẩn.

Tổng toàn phạm vi: **281h chủ trì + 62h peer review + 10h hỗ trợ = 353h trực tiếp**, chưa gồm G02 và dự phòng giờ. Không cộng 353h với 237 ĐCN. Công việc G02 được tính riêng theo thời gian dự án; không giấu trong 9 ĐCN dự phòng.

## 2. Remaining effort từ mã nguồn hiện có

[remaining-estimates.csv](remaining-estimates.csv) là ước lượng **71h chủ trì + 28h review + 10h hỗ trợ = 109h** cho S2/S4. Cơ sở: repo đã có `backend/src/quiz/`, các bản UI thông báo/báo cáo, FE quiz/gradebook và test thực trong `backend/src/quiz/*.test.ts`, `backend/src/modules.integration.test.ts`, `frontend/src/modules.test.tsx`. Có code giúp giảm lượng công việc xây mới, nhưng không xác nhận code đúng hoặc đã được nghiệm thu.

S2/S4 **giả định** 34 ID tiền đề thuộc lập kế hoạch/MVP đã được chấp nhận khi bắt đầu 09/11. Danh sách chính xác nằm trong `model-summary.json` và các dòng `ASSUMED_ACCEPTED_PRE_START` trong CSV; các dòng này **để trống ngày actual**. Điều kiện này chưa được chứng minh cho mọi ID, đặc biệt agreement baseline. Cần review CP-02/CP-03/CP-06 và evidence đầu vào trước khi dùng làm lịch điều hành; không coi A03.3 đã được phê duyệt chỉ vì tài liệu đã được soạn.

A20/A21.1/A21.2 giữ 6h chủ trì/ID vì backend báo cáo/thông báo còn là file rỗng và thiếu module trong AppModule. Các ID khác dùng remaining để rà code có sẵn, sửa nhỏ, kiểm lại và chuẩn bị nghiệm thu; không phải số giờ xây mới toàn module. Nếu review phát hiện thiếu chức năng/lỗi lớn, chuyển về estimate tương ứng của S1 hoặc owner re-estimate, ghi lý do. Không tự lấy M của toàn phạm vi trừ giờ đã làm khi không có actual. Dải P của remaining tạm bằng 2M để phân tích độ nhạy khi phát sinh thêm công việc.

## 3. Công thức lịch và cách tái tạo

- 15h/người/tuần đã được người dùng xác nhận; trừ G02 1h còn 14h đồng đều mỗi tuần, không có kỳ giảm giờ cố định. Thứ hai–thứ sáu, không cuối tuần.
- Ô công suất = 0,2h; scenario đối chứng S0–S3 xếp owner rồi reviewer. S4 xếp 1h reviewer đồng thời với giờ cuối của pha V của owner; giữ đủ giờ của cả hai người, chỉ giảm elapsed time chờ. Owner phải có bản nháp/code kiểm được trước pha V; nếu chưa sẵn sàng, không cho reviewer ghi PASS. A26 vẫn review/approval riêng sau UAT. Task A28 có 2h liên tục trong cùng một ngày, cả nhóm cùng tham gia, QA review trong buổi demo; không kéo dài demo thành 3h chỉ vì cộng hai loại effort.
- A25.2 có một phiên UAT chung 1h với BE1/BE2/FE; các giờ còn lại là chuẩn bị/ghi nhận của QA và review PM. Chưa có xác nhận giờ người dùng ngoài nhóm.
- Finish-to-start kiểm tại **ô công suất**, không chỉ ngày. Hai việc cùng ngày chỉ hợp lệ khi ô predecessor kết thúc trước ô successor. `finish_slot_exclusive` là cận trên không gồm ô đó; ngày finish lấy ô trước cận trên.
- CPM logic dùng thời lượng công việc theo lịch công suất chung, chưa xét xung đột người. Không dùng tổng giờ-người của cả nhóm làm duration. CPM và heuristic nguồn lực là hai bước khác nhau.

Từ thư mục repo chạy `python scripts/build_task2_plan.py`. Script đọc activity/AR/ĐCN từ tài liệu 2.4–2.9; hours, role assignments và giả định scenario nằm trong script. Muốn đổi giả định phải đổi script rồi sinh lại toàn bộ CSV/JSON/HTML, không sửa riêng ngày trong Gantt. Sau khi owner xác nhận estimates, lưu snapshot phiên bản trước khi cập nhật. JSON/CSV là dữ liệu dẫn xuất, không phải nguồn actual.
