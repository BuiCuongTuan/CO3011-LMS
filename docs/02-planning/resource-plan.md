# Task 2.10 — Kế hoạch nguồn lực

> Cơ sở: [PBS/PFD](pbs-pfd.md), [mạng hoạt động, checkpoint và ước lượng](activity-network-checkpoints-effort.md), [tinh chỉnh hoạt động và ứng phó rủi ro](activity-refinement-risk-response.md), `docs/LMS_Milestone1_v5.docx` mục 7.3. Bản phân công này là **đề xuất để nhóm xác nhận**, không phải bảng giờ rảnh đã được 5 thành viên cam kết.

## 1. Quy mô và nguyên tắc

- 51 hoạt động triển khai sau tinh chỉnh: **214 ĐCN**; 11 hoạt động ứng phó `AR01–AR11`: **23 ĐCN**. Tổng 62 hoạt động có chủ trì: **237 ĐCN**. Dự phòng rủi ro **9 ĐCN** quản lý ở cấp dự án, không phân trước cho người hoặc hoạt động. Tổng hạn mức **246 ĐCN**.
- ĐCN là điểm công sức tương đối, **không phải giờ công hoặc ngày lịch**. Chỉ đổi sang thời lượng khi từng người ước lượng số giờ thực tế cho việc mình nhận, hoặc nhóm có dữ liệu năng suất đủ tin cậy.
- Mỗi hoạt động có một người chủ trì chịu trách nhiệm theo dõi và bàn giao; review chéo, cộng tác FE/BE/QA và quyết định của Sponsor không bị thay thế bởi cột chủ trì.
- `G02` là chu kỳ họp, Weekly Log, rà rủi ro và checkpoint lặp hằng tuần, không cộng thêm ĐCN trong mạng 62 hoạt động. Khi chốt lịch, phải **trừ số giờ G02 khỏi giờ rảnh thực tế** của từng người liên quan trước khi xếp việc khác.

## 2. Phân bổ theo người

| Người / vai trò theo Milestone 1 v5 | Hoạt động chủ trì | Số hoạt động | ĐCN | Tỷ trọng 237 ĐCN |
|---|---|---:|---:|---:|
| Bùi Tuấn Cường — PM | `G01`, `A03.1–A03.3`, `A04–A06`, `A26–A30`, `AR03`, `AR10` | 14 | 66 | 27,8% |
| Đặng Minh Quân — BE-1, CSDL và luồng FILE | `A07.1–A07.3`, `A08.1–A08.3`, `A12.1–A12.2`, `A13.1`, `A16`, `A21.1`, `A22.1–A22.2`, `AR04`, `AR08` | 15 | 49 | 20,7% |
| Nguyễn Trần Đức Duy Khoa — BE-2, OTP và quiz | `A10.1–A10.2`, `A11`, `A14.1`, `A15`, `A18.1–A18.2`, `A19.1`, `A20`, `AR01–AR02`, `AR05`, `AR07` | 13 | 48 | 20,3% |
| Nguyễn Gia Khánh — FE | `A09`, `A10.3`, `A12.3`, `A13.2`, `A14.2`, `A18.3`, `A19.2`, `A21.2` | 8 | 32 | 13,5% |
| Lê Nguyễn Văn Sĩ — QA | `A17`, `A22.3`, `A23.1–A23.3`, `A24`, `A25.1–A25.3`, `AR06`, `AR09`, `AR11` | 12 | 42 | 17,7% |
| **Tổng** | **51 hoạt động gốc + 11 AR; mỗi ID xuất hiện một lần** | **62** | **237** | **100%** |

Đây là phân bổ theo **tổng điểm**, chưa chứng minh tính khả thi theo tuần. PM có 66 ĐCN nhưng phần `A26` phụ thuộc quyết định Sponsor và `A28` cần cả nhóm cùng diễn tập/demo. `A10.3` do FE chủ trì nhưng QA phải review bảo mật/kiểm thử tại CP-04; `A22.1` do BE-1 chủ trì nhưng BE-2 và FE hỗ trợ ghép module. `A06` cần BE-1/BE-2 review kỹ thuật. `AR08` thuộc BE-1 để thống nhất tích hợp. Nếu khả năng thực tế khác, thay đổi người chủ trì bằng Change Log, không tự đổi ĐCN nguồn.

## 3. Rủi ro, giới hạn năng lực và chia sẻ nguồn lực

| Rủi ro | Người theo dõi | Biện pháp/điểm kiểm soát |
|---|---|---|
| `RA-01`, `RA-02`, `RA-05`, `RA-06`, `RA-07` | Duy Khoa | OTP, upload, quiz; `AR01`, `AR02`, `AR05`, `AR07`; CP-04/05/07 |
| `RA-03`, `RA-09` | Minh Quân | Contract API, tích hợp; `AR04`, `AR08`; CP-03/08 |
| `RA-04`, `RA-11` | Tuấn Cường | Giờ rảnh/thi và thay đổi phạm vi; `AR03`, `AR10`; Weekly Log |
| `RA-08` | Gia Khánh | Đối chiếu số liệu báo cáo/bảng điểm tại CP-07 |
| `RA-10`, `RA-12` | Văn Sĩ | Tuyển UAT, đo OBJ và demo; `AR09`, `AR11`; CP-09/10/11 |

**Ràng buộc thực tế cần xác nhận:** lịch học và thi, deadline môn khác, việc ngoài dự án, số giờ G02, giờ có thể dành cho dự án, khả năng hỗ trợ chéo, thời gian Sponsor/giảng viên cho Progress Check và UAT. `AR03` được đặt trước `A03.2` trong tài liệu nguồn chính vì các dữ liệu này chưa có. Không được suy từ chênh lệch tỷ trọng ĐCN rằng một người đang dư hoặc thiếu giờ.

| Người | Giờ rảnh/tuần đã xác nhận | Họp/G02/tuần | Việc ngoài dự án/tuần | Giờ khả dụng ròng/tuần | Tuần thi/vắng |
|---|---:|---:|---:|---:|---|
| Tuấn Cường | Chờ điền | Chờ điền | Chờ điền | Chờ tính | Chờ điền |
| Minh Quân | Chờ điền | Chờ điền | Chờ điền | Chờ tính | Chờ điền |
| Duy Khoa | Chờ điền | Chờ điền | Chờ điền | Chờ tính | Chờ điền |
| Gia Khánh | Chờ điền | Chờ điền | Chờ điền | Chờ tính | Chờ điền |
| Văn Sĩ | Chờ điền | Chờ điền | Chờ điền | Chờ tính | Chờ điền |

**Cách chốt lịch khả thi:** (1) từng người xác nhận giờ rảnh theo tuần và nghỉ/thi; (2) trừ G02, việc ngoài dự án và thời gian review chéo; (3) tự ước lượng **giờ còn lại** cho từng hoạt động được giao; (4) xếp hoạt động theo predecessor, không cho một người làm hai việc đồng thời vượt giờ ròng; (5) rà chỗ nghẽn PM/QA/BE tại CP-06–CP-10; (6) nếu không kịp mốc cố định, chuyển việc cho người đủ kỹ năng, giảm phạm vi bằng Change Request hoặc báo Sponsor. [Bảng lịch](activity-network-gantt/schedule-cost.md) chỉ là khung cửa sổ kế hoạch cho đến khi bước này hoàn tất.

## 4. Quy tắc cập nhật

PM cập nhật bảng trên cùng Weekly Log hằng tuần: ngày xác nhận, công sức thực tế theo giờ, ĐCN đã bàn giao, phần việc còn lại, giờ khả dụng mới, sự kiện `RA-04` và tác động tới mốc 09/11, 07/12. Các phê duyệt CP-02/CP-10 và Baseline V1.0 cần bằng chứng riêng; việc viết tài liệu không được coi là đã phê duyệt.
