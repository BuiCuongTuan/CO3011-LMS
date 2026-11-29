# Phiếu thay đổi phạm vi: xuất Excel bảng điểm

| Trường | Nội dung |
|---|---|
| Mã | CR-26-11-EXCEL |
| Ngày phát sinh | 26/11/2026. Mã nguồn vào dòng tích hợp qua [db119ab](https://github.com/BuiCuongTuan/CO3011-LMS/commit/db119ab2c883d57dd3da9eea070c451e7ff8d2f6) |
| Ngày ghi nhận | 29/11/2026. Phiếu được lập hồi cứu, sau khi chức năng đã được tích hợp |
| Người đề xuất và thực hiện | Bùi Tuấn Cường (PM) |
| Loại thay đổi | Bổ sung chức năng nằm trong phạm vi loại trừ EX-05 |
| Căn cứ phạm vi gốc | [CIL-03](../../01-initiation/client-interaction-log.md): giảng viên chấp thuận "trước mắt chỉ cần theo dõi tình trạng nộp bài và bảng điểm tổng hợp trên hệ thống, **chưa bắt buộc** xuất Excel/PDF". EX-05 loại xuất Excel/PDF khỏi phạm vi bắt buộc |

## Nội dung thay đổi

- Thêm nút **Xuất Excel** ở màn hình **Bảng điểm tổng hợp** của giảng viên (`/lecturer/gradebook`). Tệp `.xlsx` chứa toàn bộ sinh viên của lớp đang chọn, kể cả khi đang lọc tìm kiếm.
- Chỉ sửa frontend: `frontend/src/pages/lecturer/gradebookExcel.ts`, `Gradebook.tsx`, `Shell.tsx`. Dữ liệu lấy từ API bảng điểm sẵn có (`getCourseGradebook`). **Không** thêm endpoint, không đổi schema, không đổi quyền truy cập.
- Thêm dependency `exceljs@4.4.0` cho frontend.
- **Không** làm xuất PDF. Phần PDF của EX-05 vẫn bị loại trừ.

## Tác động

| Mặt | Tác động |
|---|---|
| Phạm vi | Vượt EX-05 ở phần Excel. 15 SCOPE bắt buộc không đổi. Đây là phần làm thêm (gold-plating), không thay thế chức năng bắt buộc nào |
| Lịch | Làm ngày 26/11, trong cửa sổ hồi quy A22–A23 của V3.0. Không có hoạt động nào trong mạng A01–A30 bị lùi vì thay đổi này, nhưng phần giờ này lẽ ra có thể dùng cho UAT (A25) |
| Công sức | Chưa tách riêng giờ trong sổ giờ. Tính trong giờ ước tính của PM tại [hồ sơ đóng góp](../../04-closure/contributions/01-cuong.md) |
| Chất lượng | Có kiểm thử: `gradebookExcel.test.tsx` và `Gradebook.test.tsx`, ứng với TC-46 trong [ma trận testcase QA](../../qa/TRACEABILITY.md), đều PASS trong [lượt 29/11](../../qa/evidence/2026-11-29/frontend-after-fix.log) |
| Rủi ro | Thêm dependency mới vào bundle frontend. Có hai commit trùng nội dung (`db119ab`, `eb4583e`) cần lưu ý khi đối chiếu lịch sử |

## Quyết định

| Bước | Trạng thái |
|---|---|
| Nhóm | PM ghi nhận và giữ chức năng trong bản nộp 29/11 |
| Sponsor | **Chưa có xác nhận.** Chức năng được trình bày là phần mở rộng ngoài phạm vi bắt buộc. Nếu Sponsor không chấp nhận, gỡ nút Xuất Excel ở `Gradebook.tsx` và dependency `exceljs`; các chức năng khác không bị ảnh hưởng |

Bài học: thay đổi phạm vi phải lập phiếu **trước** khi tích hợp, theo quy trình kiểm soát thay đổi của Milestone 1 (mục 5 và 7.2). Lần này phiếu được lập sau khi chức năng đã vào dòng chính.
