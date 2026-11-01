# Đặc tả backend A8b và A9b

Ngày lập: 01/11/2026. Trạng thái: đặc tả để triển khai; chưa phải chức năng đã hoàn thành hoặc bằng chứng kiểm thử.

Tài liệu xác định hợp đồng API và quy tắc backend cho A8b (bài tập trắc nghiệm và chấm tự động) và A9b (sinh viên làm bài trắc nghiệm). Kết quả cần đạt là giảng viên lưu được đề, sinh viên nộp được đáp án và backend chấm, lưu, trả điểm cùng lịch sử. Có thể nghiệm thu bằng HTTP API và PostgreSQL, không phụ thuộc giao diện.

## 1. Căn cứ và quyết định bổ sung

Nguồn yêu cầu:

- [LMS_Milestone1_v5.docx](LMS_Milestone1_v5.docx): CIL-02; SCOPE-05, 06, 12–15; OBJ-02, OBJ-03; mục R-02 giới hạn câu hỏi một đáp án đúng, không cần đếm ngược phức tạp. Trắc nghiệm thuộc Increment 2.
- [BTL_Kien_truc_backend.docx](BTL_Kien_truc_backend.docx) và [architecture.md](architecture.md): NestJS, PostgreSQL, phân quyền theo môn, giờ máy chủ và transaction khi nộp/chấm bài.
- [Tai_lieu_giai_thich_BTL_CSDL.docx](Tai_lieu_giai_thich_BTL_CSDL.docx): lưu từng lần nộp, câu trả lời và kết quả; chấm tự động cho phép `graded_by = NULL`.
- [openapi.yaml](openapi.yaml): đường dẫn, kiểu dữ liệu và cấu trúc phản hồi API.
- [schema.sql](../database/schema.sql): lược đồ SQL thực tế. `database/schema.prisma` hiện trống; chưa coi đây là lược đồ có thể sử dụng.

Các quy tắc sau là **quyết định bổ sung cho riêng A8b/A9b**, không phải trích nguyên văn từ Milestone 1: cách quy đổi/làm tròn điểm, biểu diễn câu bỏ trống, không giới hạn số lần nộp trong phạm vi này, thứ tự lịch sử quiz, quy tắc lỗi chi tiết và khóa giao dịch giữa hai luồng quiz. Chúng được dùng làm cơ sở triển khai và kiểm thử A8b/A9b; nếu thay đổi phải cập nhật phần quiz trong tài liệu này và OpenAPI.

Tài liệu không đặt thêm yêu cầu bắt buộc cho module của thành viên khác. Các phụ thuộc ngoài A8b/A9b chỉ là điểm cần trao đổi khi tích hợp, không phải quyền sửa A8a, A9a, A10, A11 hoặc A12.

## 2. Phạm vi và phần dùng chung

| Phần | Trách nhiệm |
| --- | --- |
| A8b | Đọc/thay bộ câu hỏi; kiểm tra một đáp án đúng; bảo vệ đáp án; cung cấp logic chấm tự động |
| A9b | Nhận đáp án JSON, kiểm tra điều kiện nộp, gọi logic chấm, lưu lần nộp và đọc lịch sử của chính sinh viên |
| A8a | Tạo/sửa/xóa bài tập, thông tin chung, công bố bài; A8b dùng bản ghi `assignments` có `type = QUIZ` |
| A9a | Nộp file qua multipart; A9b chỉ bổ sung nhánh JSON cho QUIZ trên endpoint dùng chung, không sửa nhánh FILE |
| A10/A11/A12 | Module bên ngoài; A8b/A9b lưu kết quả theo schema hiện có để các phần này có thể sử dụng, không thay đổi chính sách của chúng |

Không bổ sung endpoint bắt đầu phiên thi, đồng hồ đếm ngược, tự lưu nháp, ngân hàng câu hỏi tái sử dụng, đảo đề, nhiều đáp án đúng hoặc chống gian lận trong phạm vi này. Điểm và danh sách đáp án đúng không được nhận từ client để làm kết quả chấm.

## 3. Quy tắc câu hỏi và điểm

| Mã | Quy tắc |
| --- | --- |
| Q-01 | Bộ câu hỏi được lưu bằng PUT phải có ít nhất một câu; mỗi câu có ít nhất hai lựa chọn và đúng một `isCorrect = true`. |
| Q-02 | Nội dung câu hỏi/lựa chọn được trim và không được rỗng. `points` từ 0.1 đến 999.99, tối đa hai chữ số thập phân, phù hợp `NUMERIC(5,2)`. |
| Q-03 | Thứ tự mảng đầu vào quyết định `position`, bắt đầu từ 1 cho câu hỏi và cho lựa chọn trong mỗi câu. Client không tự gán ID hoặc position khi PUT. |
| Q-04 | PUT thay toàn bộ đề trong một transaction và có thể sinh ID mới. Chỉ cho phép khi bài là QUIZ và chưa có bất kỳ bài nộp nào; đã công bố nhưng chưa có bài nộp vẫn được thay đề. |
| Q-05 | GET sắp xếp câu và lựa chọn theo position tăng dần, ID tăng dần khi bằng position. Đề chưa có câu hỏi trả `{ "items": [] }`; A9b không nhận bài nộp với đề rỗng/không hợp lệ. Không sửa logic công bố bài của A8a. |
| Q-06 | A9b đọc maxScore có sẵn từ assignments; miền hỗ trợ để chấm là 1 đến 100, tối đa hai chữ số thập phân, phù hợp giới hạn điểm hiện có trong SQL. Nếu cấu hình ngoài miền này, A9b trả 409 do cấu hình bài không được hỗ trợ, không tự sửa dữ liệu hoặc API A8a. Tổng points không bắt buộc bằng maxScore. |
| Q-07 | Câu đúng nhận toàn bộ points của câu; câu sai hoặc bỏ trống nhận 0; không trừ điểm. |
| Q-08 | `score = roundHalfUp(maxScore × tổng points câu đúng / tổng points toàn đề, 2)`. Không làm tròn từng câu hoặc bước trung gian; dùng phép tính thập phân chính xác hoặc số nguyên quy đổi, tránh sai số số thực. |

Ví dụ: maxScore = 10; ba câu có points là 1, 2, 3. Chỉ đúng câu thứ hai được `10 × 2 / 6 = 3.33` điểm; đúng hết được 10; bỏ trống hết được 0. Tại điểm giữa, 3.125 làm tròn thành 3.13.

## 4. Quyền truy cập và bảo vệ đáp án

Mọi API yêu cầu tài khoản ACTIVE qua AuthGuard hiện có. RolesGuard kiểm tra vai trò, còn service kiểm tra `course_members` theo môn chứa bài tập.

| Người dùng | GET câu hỏi | PUT câu hỏi | POST nộp quiz | GET lịch sử `/me` |
| --- | --- | --- | --- | --- |
| ADMIN | Mọi đề, có isCorrect | Mọi đề, theo Q-04 | Không | Không |
| LECTURER | Đề môn có membership LECTURER, có isCorrect | Đề môn có membership LECTURER, theo Q-04 | Không | Không |
| STUDENT | Đề đã công bố của môn có membership STUDENT, không có isCorrect | Không | Bài đã công bố của môn có membership STUDENT | Các lần nộp của chính mình trong môn có membership STUDENT |

Không trả `isCorrect`, bảng đáp án đúng hoặc dấu đúng/sai từng câu cho sinh viên trong các API thuộc đặc tả này, kể cả sau khi nộp. GET câu hỏi vẫn cho phép sau deadline để xem đề; quyền đọc không đồng nghĩa được nộp.

Quy ước lỗi trong nhánh quiz: token thiếu/sai hoặc tài khoản không ACTIVE trả 401; sai vai trò trên thao tác trả 403; bài không tồn tại, ngoài môn hoặc bài nháp đối với sinh viên trả 404 để không lộ tài nguyên. Sau khi kiểm tra quyền, thao tác câu hỏi trên bài FILE trả 409. Hành vi GET lịch sử cho FILE tiếp tục thuộc A9a, không thay đổi theo tài liệu này.

## 5. Hợp đồng API

Tiền tố `/api/v1`; JSON dùng camelCase; thời gian ISO 8601 UTC. Lỗi có dạng `{ "error": { "code", "message", "details?" } }`; details là mảng `{ "field", "message" }`.

### 5.1. A8b đọc và thay bộ câu hỏi

`GET /assignments/{assignmentId}/questions` trả 200 với `{ "items": [...] }`, mỗi câu có id, content, points, position, options. Mỗi lựa chọn có id, content, position; chỉ ADMIN/LECTURER có thêm isCorrect.

`PUT /assignments/{assignmentId}/questions` nhận:

```json
{
  "questions": [
    {
      "content": "HTTP status nào biểu thị tạo tài nguyên thành công?",
      "points": 1,
      "options": [
        { "content": "201", "isCorrect": true },
        { "content": "404", "isCorrect": false }
      ]
    }
  ]
}
```

Thành công trả 200 với `{ "items": [...] }` chứa ID mới và đáp án đúng. Dữ liệu không hợp lệ trả 400; đã có bài nộp hoặc bài không phải QUIZ trả 409. Không chấp nhận trường ngoài hợp đồng trong payload quiz.

### 5.2. A9b nộp bài và nhận điểm

`POST /assignments/{assignmentId}/submissions`, `Content-Type: application/json`:

```json
{
  "answers": [
    { "questionId": 101, "selectedOptionIds": [202] },
    { "questionId": 102, "selectedOptionIds": [] }
  ]
}
```

ID minh họa phải được thay bằng ID lấy từ GET đề hiện tại. Giữ tên `selectedOptionIds` để tương thích hợp đồng chung, nhưng mảng chỉ được chứa 0 hoặc 1 ID. Câu bỏ trống được biểu diễn bằng mảng rỗng hoặc không xuất hiện trong answers; `answers: []` hợp lệ và được 0 điểm nếu đề hợp lệ.

Mỗi questionId chỉ xuất hiện một lần; mọi ID phải là số nguyên dương trong miền số nguyên an toàn của JavaScript. Backend từ chối câu ngoài đề, option ngoài câu, nhiều lựa chọn, ID trùng và dữ liệu sai kiểu; không tự bỏ qua dữ liệu sai. JSON chỉ dành cho QUIZ; nhánh FILE tiếp tục dùng multipart theo A9a.

Thành công trả 201 với schema Submission hiện có. Ví dụ kết quả chấm tự động:

```json
{
  "id": 501,
  "assignmentId": 10,
  "studentId": 7,
  "attemptNo": 1,
  "status": "GRADED",
  "isLate": false,
  "submittedAt": "2026-11-01T08:00:00.000Z",
  "file": null,
  "note": null,
  "score": 3.33,
  "feedback": null,
  "gradedBy": null,
  "gradedAt": "2026-11-01T08:00:00.000Z"
}
```

Không nhận studentId, attemptNo, score, status hoặc submittedAt từ client. Backend lấy sinh viên từ phiên đăng nhập và tự sinh các trường kết quả.

### 5.3. A9b đọc lịch sử

Với bài QUIZ, `GET /assignments/{assignmentId}/submissions/me` trả 200 với `{ "items": [Submission, ...] }`, chỉ chứa bài của người đang đăng nhập, sắp xếp attemptNo giảm dần. Chưa nộp trả `{ "items": [] }`. Lịch sử không kèm đáp án đúng. Không thêm API lịch sử riêng cho quiz và không đổi hành vi của nhánh FILE.

## 6. Deadline, nộp lại và giao dịch

- Chọn một thời điểm `submittedAt` từ đồng hồ máy chủ CSDL sau khi lấy khóa bài tập trong transaction; dùng nhất quán để so deadline và lưu lần nộp. Không dùng giờ client hoặc thời điểm bắt đầu transaction trước khi chờ khóa.
- `submittedAt <= deadlineAt` là đúng hạn. Lớn hơn deadline: allowLate=false trả 409; allowLate=true nhận bài và lưu isLate=true. Không tự động trừ điểm bài nộp trễ.
- Không giới hạn số lần nộp trong phạm vi này; mỗi request nộp thành công tạo một bản ghi mới. Nộp lại vẫn kiểm tra deadline. Chưa có idempotency key: gửi lại request có thể tạo thêm một lần nộp.
- A9b giữ nguyên các lần nộp quiz cũ. View hiện có `v_latest_submissions` chọn attemptNo lớn nhất; đây là thông tin tham khảo để tích hợp, không đặt thêm chính sách bảng điểm A12.

Trình tự giao dịch dự kiến cho POST:

1. Lấy một kết nối qua DatabaseService.connect(), BEGIN và khóa bản ghi assignments bằng `SELECT ... FOR UPDATE`.
2. Kiểm tra quyền theo môn, công bố, loại bài, giờ nộp và tính hợp lệ của đề/answers trên dữ liệu đã khóa.
3. Sinh attemptNo = số lớn nhất hiện có của sinh viên trong bài + 1. Khóa bài tập tuần tự hóa các lần nộp cùng bài; vẫn giữ UNIQUE hiện có làm lớp bảo vệ cuối.
4. Chấm theo Q-07/Q-08; lưu submissions với GRADED và quiz_answers cho các câu có lựa chọn. Câu bỏ trống không tạo dòng quiz_answers.
5. COMMIT rồi trả 201. Nếu bất kỳ thao tác ghi bài nộp/đáp án nào lỗi, ROLLBACK toàn bộ và giải phóng kết nối trong finally. Việc phát thông báo thuộc điểm phối hợp A11, không triển khai hoặc quy định transaction của A11 trong phần việc này.

PUT câu hỏi của A8b phải khóa cùng bản ghi assignments với POST quiz của A9b trước khi kiểm tra có bài nộp và thay đề. Khi PUT xảy ra trước POST quiz, request mang ID câu hỏi cũ trả 400 và client phải tải lại đề; khi POST quiz thành công trước, PUT trả 409. Cam kết xử lý đồng thời ở đây chỉ bao gồm hai luồng A8b/A9b.

### Điểm cần phối hợp khi tích hợp, ngoài phạm vi triển khai

- A8a: trao đổi việc kiểm tra đề trước công bố, xử lý thay đổi maxScore và khóa khi sửa/xóa bài đồng thời với nộp quiz. Không tự thêm ràng buộc vào API A8a.
- A9a: thống nhất cách điều phối endpoint dùng chung; giữ nguyên payload, validation và logic nộp FILE. Không áp dụng validation answers lên multipart.
- A10: trao đổi chính sách xử lý điểm quiz đã chấm tự động; chưa quy định cấm chấm tay hoặc thêm lỗi 409 cho API A10.
- A11: trao đổi cách phát thông báo SUBMISSION_GRADED sau khi quiz được chấm; chưa sửa module hoặc hợp đồng thông báo.
- A12: cung cấp dữ liệu submissions theo schema chung; không đổi view hoặc cách chọn điểm.

Các điểm này chưa được coi là đã tích hợp hoặc đã bảo đảm xử lý đồng thời với module bên ngoài. Nếu cần thay đổi module chung, phải thống nhất với người phụ trách trước khi thực hiện.

## 7. Danh mục lỗi nghiệp vụ

Giữ các mã lỗi chung hiện có để tương thích OpenAPI; phân biệt nguyên nhân bằng message và details.field, không kiểm thử bằng cách so nguyên văn message.

| HTTP / error.code | Trường hợp |
| --- | --- |
| 400 / VALIDATION_ERROR | Nội dung rỗng; bộ câu hỏi/đáp án sai cấu trúc; số đáp án đúng khác 1; points sai miền; câu hoặc lựa chọn không thuộc đề; câu trùng; trường ngoài payload |
| 401 / UNAUTHORIZED | Chưa xác thực, token sai/hết hạn, tài khoản không ACTIVE |
| 403 / FORBIDDEN | Vai trò không được thực hiện thao tác |
| 404 / NOT_FOUND | Bài không tồn tại/ngoài môn; sinh viên truy cập bài chưa công bố |
| 409 / CONFLICT | Bài không phải QUIZ ở thao tác quiz; PUT sau khi có bài nộp; hết hạn và không cho nộp trễ; đề rỗng/không hợp lệ hoặc maxScore ngoài miền hỗ trợ khi nộp quiz |

Ví dụ details.field: `questions[0].options`, `answers[1].selectedOptionIds`, `deadlineAt`. Lỗi nội bộ trả lỗi server qua cơ chế chung, không trả chi tiết SQL hoặc đáp án đúng.

## 8. Điều kiện nghiệm thu và đầu ra tiếp theo

| Mã kiểm thử | Kết quả cần chứng minh |
| --- | --- |
| AT-01 | Lưu/đọc đề đúng thứ tự; thay đề thất bại không làm mất đề cũ |
| AT-02 | Từ chối câu hỏi không có hoặc có nhiều đáp án đúng, points sai và nội dung rỗng |
| AT-03 | ADMIN/GV đúng quyền thấy isCorrect; SV không thấy; ngoài môn và bài nháp được bảo vệ |
| AT-04 | Chấm đúng điểm có trọng số, toàn đúng/sai, câu bỏ trống, mảng answers rỗng và làm tròn tại điểm giữa |
| AT-05 | Từ chối ID ngoài đề, option ngoài câu, câu trùng, nhiều lựa chọn và trường giả mạo điểm/người nộp |
| AT-06 | Đúng thời điểm deadline vẫn đúng hạn; quá hạn bị chặn hoặc gắn isLate đúng theo allowLate |
| AT-07 | Nộp lại tạo attemptNo mới, giữ lịch sử; `/me` chỉ trả bài của chính mình, lần mới nhất trước |
| AT-08 | POST và PUT đồng thời giữ nhất quán; hai POST đồng thời không trùng attemptNo |
| AT-09 | Lỗi ghi đáp án làm rollback bài nộp và điểm; transaction không để dữ liệu dang dở |
| AT-10 | A8b chặn thay đề sau khi có bài nộp; A9b không tự sửa bài nộp cũ hoặc cấu hình assignments |

Bước tiếp theo: chuẩn bị thành phần quiz thuộc A8b/A9b theo NestJS hiện có, dùng lại DatabaseService với pg. Rà soát SQL để xác định phụ thuộc; thay đổi schema chung hoặc đăng ký vào module dùng chung cần phối hợp với người phụ trách. Không triển khai toàn bộ AssignmentModule/SubmissionModule thay cho các phần A8a/A9a. Những file controllers/models/routes trống chưa phải module đã được đăng ký trong AppModule.

Đặc tả này chưa thay đổi mã backend, CSDL hoặc kết quả kiểm thử. Khi triển khai, cập nhật script chạy test và ghi bằng chứng thực tế vào [tests/test-evidence.md](../tests/test-evidence.md).
