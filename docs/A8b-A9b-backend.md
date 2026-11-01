# Đặc tả backend A8b và A9b

Cập nhật: 01/11/2026. Tài liệu chung cho yêu cầu, thiết kế, trạng thái triển khai và kiểm thử backend A8b/A9b. Đã triển khai và đăng ký API A8b đọc/thay bộ câu hỏi; Đã có API A9b nộp quiz, chấm tự động và lịch sử cá nhân; nhánh nộp FILE của A9a chưa được tích hợp. Đã có kiểm thử HTTP với fixture và PostgreSQL 16 trong Docker. Schema chung có lỗi enum; kết quả PostgreSQL được xác minh với điều chỉnh riêng cho schema test, không phải xác nhận schema gốc triển khai được.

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

Mỗi questionId chỉ xuất hiện một lần; mọi ID phải là số nguyên dương trong miền số nguyên an toàn của JavaScript. Backend từ chối câu ngoài đề, option ngoài câu, nhiều lựa chọn, ID trùng và dữ liệu sai kiểu; không tự bỏ qua dữ liệu sai. JSON chỉ dành cho QUIZ. Hợp đồng A9a dành cho multipart giữ nguyên, nhưng A9a chưa có handler hoạt động trong ứng dụng hiện tại. QuizController đang sở hữu route nộp bài, trả 415 nếu không phải application/json; cần phối hợp chuyển thành dispatcher khi tích hợp FILE.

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
4. Chấm theo Q-07/Q-08 bằng BigInt quy đổi phần trăm điểm, làm tròn half-up ở cuối; lưu submissions với GRADED và quiz_answers cho các câu có lựa chọn. Câu bỏ trống không tạo dòng quiz_answers.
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

## 8. Điều kiện nghiệm thu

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

## 9. Cấu trúc và trạng thái triển khai

QuizModule đã được import vào AppModule, có GET và PUT `/api/v1/assignments/:assignmentId/questions`. GET kiểm tra quyền và loại đáp án đúng khỏi dữ liệu sinh viên; PUT khóa bản ghi bài tập, kiểm tra chưa có bài nộp rồi thay toàn bộ đề trong transaction. Đã có POST `/api/v1/assignments/:assignmentId/submissions` và GET `/api/v1/assignments/:assignmentId/submissions/me` cho QUIZ. Không thay đổi schema/migration chung.

```text
backend/src/quiz/
  quiz.module.ts
  quiz.controller.ts
  quiz.service.ts
  quiz.repository.ts
  quiz.types.ts
  quiz-auth.guard.ts
  quiz-assignment-id.pipe.ts
  quiz-json.guard.ts
  quiz-grading.ts
  quiz-grading.test.ts
  dto/
    replace-quiz-questions.dto.ts
    submit-quiz.dto.ts
  quiz-dto.test.ts
  quiz-repository.test.ts
  quiz-http.test.ts
  quiz-postgres.test.ts
  testing/
    compose.yaml
    run-postgres-tests.ps1
```

| Thành phần | Đã triển khai | Phần còn lại |
| --- | --- | --- |
| QuizModule | Import AuthModule/DatabaseModule; đăng ký controller, service, repository; export QuizService | Đã đăng ký vào AppModule để bật A8b/A9b |
| QuizController | GET/PUT câu hỏi, POST nộp quiz và GET lịch sử; guard theo vai trò và JSON | Khi A9a tích hợp, chuyển thành một dispatcher chung, không tạo handler trùng |
| QuizService | Quyền theo môn, loại bài/công bố, deadline, chặn thay đề khi có bài nộp, kiểm tra đáp án và lịch sử A9b | Điểm phối hợp A9a/A11; không tự thay module ngoài quiz |
| QuizRepository | Transaction trên một PoolClient; FOR SHARE khi đọc, FOR UPDATE khi PUT/POST; đồng hồ CSDL, lưu kết quả/đáp án và đọc lịch sử | Migration thuộc quiz chưa được bổ sung; schema chung còn lỗi enum |
| DTO | Validation cấu trúc đề và answers, không tự chuyển chuỗi số/boolean sang số/boolean | Kiểm tra quan hệ trong CSDL tiếp tục thuộc service |
| Kiểu phản hồi | Kiểu lựa chọn sinh viên không khai báo isCorrect; kiểu giảng viên có isCorrect; kết quả riêng của A9b | Mapper A8b bỏ isCorrect ở runtime; A9b trả điểm và metadata lần nộp, không trả đáp án đúng |

Không sửa các file trống trong controllers/models/routes để tránh nhận triển khai toàn bộ module bài tập hoặc nộp file của thành viên khác.

### Validation đầu vào

ReplaceQuizQuestionsDto nhận đúng `{ questions: [...] }`. Nội dung được trim và không rỗng; ít nhất một câu, mỗi câu ít nhất hai lựa chọn và đúng một lựa chọn đúng. Points là số từ 0.1 đến 999.99, tối đa hai chữ số thập phân. Không nhận ID hoặc position từ client.

SubmitQuizDto nhận đúng `{ answers: [...] }`. QuestionId/lựa chọn là số nguyên dương an toàn trong JavaScript; mỗi câu xuất hiện tối đa một lần và chọn tối đa một lựa chọn. Mảng answers/lựa chọn rỗng hợp lệ. Từ chối object thừa trường, phần tử null, mảng lồng thay object, ID dạng chuỗi và kết quả giả mạo từ client.

DTO được thiết kế cho ValidationPipe hiện có với `transform`, `whitelist`, `forbidNonWhitelisted`. Khi nối route phải khai báo đúng lớp DTO để pipeline chạy. Không dùng DTO quiz cho nhánh FILE.

Các kiểm tra chưa thể làm bằng DTO: người dùng thuộc môn, bài đã công bố, deadline, questionId thuộc bài, optionId thuộc câu, cấu hình maxScore, đề đã có bài nộp. A8b đã xử lý membership, công bố, loại bài và bài nộp trong service. A9b đã xử lý deadline, cấu hình maxScore, câu hỏi/lựa chọn thuộc đề trong transaction. Các ràng buộc SQL bổ sung cho quiz vẫn chưa được tạo migration.

## 10. Rà soát SQL thực tế

Nguồn rà soát: [database/schema.sql](../database/schema.sql), đối chiếu bằng PostgreSQL 16 trong Docker. Chạy nguyên file gặp lỗi `42804` khi tạo khóa ngoại `fk_course_member_user_role`: cột `course_members.member_role` dùng enum member_role, còn `users.role` dùng enum user_role. Hai enum khác nhau không phải cùng kiểu dữ liệu dù có nhãn trùng nhau; xem [tài liệu PostgreSQL 16](https://www.postgresql.org/docs/16/datatype-enum.html#DATATYPE-ENUM-TYPE-SAFETY).

Không sửa schema chung. Test mặc định giữ nguyên schema và báo lỗi này. Chỉ khi bật rõ `-AllowSchemaCompatibility`, bộ test thay định nghĩa cột membership trong bản DDL được nạp vào schema test tạm thành:

```sql
member_role user_role NOT NULL CHECK (member_role IN ('LECTURER', 'STUDENT')),
```

Điều chỉnh này chỉ có trong bộ nhớ khi dựng CSDL test, giữ kiểm tra vai trò membership và FK ghép; không ghi vào schema.sql, migration, seed hoặc CSDL ứng dụng. Đây là điều kiện để kiểm tra độc lập phần quiz, chưa thay thế quyết định sửa schema của người phụ trách CSDL.

| Hạng mục | SQL thực tế | Cách xử lý trong phạm vi quiz |
| --- | --- | --- |
| FK vai trò thành viên | Khai báo FK ghép có lỗi kiểu enum 42804, schema gốc chưa tạo thành công | Chuyển phát hiện cho người phụ trách CSDL; chỉ điều chỉnh fixture test khi bật tùy chọn rõ ràng |
| Câu hỏi chỉ gắn với QUIZ | Có FK ghép assignment_id/assignment_type và CHECK assignment_type=QUIZ | Dùng lại; service vẫn kiểm tra để trả lỗi nghiệp vụ |
| Lựa chọn thuộc câu hỏi | quiz_options.question_id có FK | Khi nộp, đối chiếu selected_option_id với question_id; FK riêng lẻ hiện chưa đủ |
| Câu trả lời gắn đúng câu và đúng bài nộp | quiz_answers có ba FK độc lập | Service đối chiếu toàn bộ quan hệ trong transaction trước khi ghi |
| Một đáp án đúng, ít nhất hai lựa chọn | Chưa có ràng buộc liên dòng | DTO kiểm tra lúc PUT; service kiểm tra đề đọc từ DB trước chấm |
| Không trùng câu trong một lần nộp | Chưa có UNIQUE(submission_id, question_id) | DTO từ chối câu trùng; service không ghi trùng; chưa thêm UNIQUE vào schema chung |
| Points dương và position hợp lệ | Có kiểu NUMERIC/INT, nhưng chưa có CHECK giá trị dương | DTO/service bảo vệ dữ liệu quiz do module ghi |
| Số lần nộp không trùng | Có UNIQUE(assignment_id, student_id, attempt_no), chưa có CHECK attempt_no > 0 | Sinh từ 1 tại service dưới khóa; giữ UNIQUE làm lớp bảo vệ cuối |
| Điểm và trạng thái GRADED | Có CHECK score trong [0,100], cho phép NULL; chưa có CHECK GRADED bắt buộc score/graded_at | Service ghi đầy đủ score/graded_at/status trong cùng transaction |
| Vai trò người nộp | submissions.student_id chỉ FK users.id, không chặn GV/Admin trực tiếp bằng DB | Dùng guard và kiểm tra membership STUDENT trong service |
| Thời gian nộp | submitted_at/deadline_at là TIMESTAMPTZ; mặc định CURRENT_TIMESTAMP là thời điểm bắt đầu transaction | A9b lấy clock_timestamp() sau khi khóa, lưu và so sánh cùng thời điểm |
| Index hỗ trợ truy vấn quiz | Có PK và UNIQUE nói trên; FK không tự tạo index phía tham chiếu | Khi có truy vấn thật, đo và đề xuất index riêng nếu cần; chưa sửa schema |

Kết luận: SQL nghiệp vụ A8b đã chạy được trên PostgreSQL 16 với fixture tương thích; schema chung nguyên bản vẫn cần xử lý lỗi enum trước khi dựng ứng dụng từ đầu. Chưa sửa schema chung trong phạm vi quiz. Các bảo vệ tại service chỉ áp dụng cho luồng qua module quiz; không bảo đảm dữ liệu do module khác hoặc SQL trực tiếp ghi. Nếu nhóm muốn tăng bảo vệ ở mức DB, cần đề xuất migration riêng và thống nhất với người phụ trách CSDL trước.

## 11. Điểm nối kỹ thuật

- AppModule: đã thêm import QuizModule để bật API A8b/A9b; không thêm module nghiệp vụ khác.
- QuizAuthGuard: ủy quyền cho instance AuthGuard do AuthModule export; tránh khởi tạo AuthGuard trong QuizModule nơi JwtService không được export. Không sửa AuthModule hoặc đăng ký một cấu hình JWT riêng.
- POST `/assignments/:assignmentId/submissions`: hiện chỉ có một handler trong QuizController, nhận JSON cho QUIZ. Các file controller/routes/submission dùng chung trước đó đều trống, nên chưa có handler A9a để điều phối. Khi A9a được tích hợp phải thống nhất một dispatcher, tách validation theo content type; không thêm controller trùng route.
- GET `/assignments/:assignmentId/submissions/me`: hiện QuizController trả lịch sử QUIZ của chính sinh viên; chưa hỗ trợ FILE, cần nối nhánh A9a khi tích hợp. Không sửa mã nộp file của thành viên khác.
- AuthModule, RolesGuard, DatabaseService, ApiError: chỉ sử dụng lại, không sửa cấu hình, cách xác thực hoặc lỗi của các module hiện có.
- A8a/A10/A11/A12: ghi nhận các phụ thuộc ở mục 6; không thêm điều kiện công bố, khóa maxScore, cấm chấm tay, thông báo hoặc thay view trong phần việc A8b/A9b.

## 12. Chạy và kiểm thử

### Kiểm tra nhanh

Chạy trong thư mục backend sau khi cài dependency từ package-lock:

```powershell
npm.cmd run build
node --test dist/quiz/quiz-dto.test.js dist/quiz/quiz-grading.test.js dist/quiz/quiz-repository.test.js dist/quiz/quiz-http.test.js dist/auth.test.js
```

Kiểm thử nhanh gồm validation DTO, chấm điểm chính xác/làm tròn, vòng đời transaction, HTTP A8b và hồi quy A5. Test HTTP dùng fixture chỉ thay DatabaseService; JWT/guard, ValidationPipe, controller, service và repository là mã thật. Kết quả: 23 test/subtest qua. Không sửa script npm test dùng chung; script đó hiện chỉ chạy A5.

### PostgreSQL 16 trong Docker

Chạy từ thư mục gốc repo:

```powershell
& './backend/src/quiz/testing/run-postgres-tests.ps1'
```

Script tạo project Compose riêng `lms-quiz-test`, PostgreSQL 16 tại `127.0.0.1:55432`, database `lms_quiz_test`. Mật khẩu trong compose chỉ dành cho CSDL test localhost. Dữ liệu dùng tmpfs, không dùng volume CSDL ứng dụng. Mỗi lần chạy tạo schema có tên ngẫu nhiên, nạp DDL và dữ liệu test riêng rồi dọn schema; script dọn container/network ở finally, kể cả khi test thất bại. Không nạp seed.sql hoặc sửa backend/.env, DATABASE_URL của phiên làm việc được giữ nguyên.

Mặc định test nạp nguyên schema.sql và hiện thất bại với lỗi 42804 đã nêu ở mục 10. Để chỉ kiểm tra module quiz bằng fixture tương thích, phải bật tùy chọn rõ ràng:

```powershell
& './backend/src/quiz/testing/run-postgres-tests.ps1' -AllowSchemaCompatibility
```

Trong phiên xác minh, Docker Hub/ECR gặp lỗi DNS ở endpoint tải layer. Đã tải được cùng dòng image PostgreSQL 16 qua [cache Docker Hub do Google vận hành](https://docs.cloud.google.com/artifact-registry/docs/pull-cached-dockerhub-images); không thay cấu hình Docker toàn máy. Lệnh đã chạy thành công:

```powershell
& './backend/src/quiz/testing/run-postgres-tests.ps1' `
  -PostgresImage 'mirror.gcr.io/library/postgres:16-alpine' `
  -AllowSchemaCompatibility
```

Script tự build rồi chạy test quiz, PostgreSQL và A5. File quiz-postgres.test.ts chỉ chạy khi có QUIZ_TEST_DATABASE_URL, nếu chạy riêng không có biến này thì được đánh dấu skip. Bộ test giới hạn URL vào localhost:55432/lms_quiz_test để tránh nạp DDL vào database khác. Ứng dụng dùng DatabaseService thật, không override provider. Khi kết thúc, các biến môi trường do runner đặt được khôi phục.

### Kết quả và giới hạn

Kết quả ngày 01/11/2026: build thành công; 39 test/subtest qua, không skip, khi bật fixture tương thích. Các tình huống PostgreSQL thật bao gồm:

1. JWT, membership, bài nháp, bài FILE và quyền sửa đề.
2. Lưu/đọc đúng trọng số, thứ tự, ẩn đáp án và cascade lựa chọn cũ khi thay đề.
3. Trigger gây lỗi ghi giữa chừng trong schema test; toàn bộ thay đề rollback, đề cũ còn nguyên.
4. Hai HTTP PUT cùng chờ khóa assignments trên PostgreSQL, sau đó thực hiện tuần tự và chỉ còn một bộ đề hoàn chỉnh.
5. Mô phỏng transaction nộp bài giữ khóa rồi commit khi PUT đang chờ; PUT trả 409 và giữ nguyên đề. Đây là test mô phỏng bằng SQL; test đua với API A9b thật cũng được bổ sung bên dưới.
6. FK ghép ngăn câu hỏi QUIZ gắn vào bài FILE.
7. POST/GET lịch sử chỉ cho sinh viên đúng môn, đúng bài đã công bố; request không phải JSON bị từ chối.
8. Chấm điểm có trọng số, bỏ trống, lưu lựa chọn đã chọn và từng attempt; lịch sử chỉ trả của chính sinh viên.
9. Từ chối câu ngoài đề, option thuộc câu khác, câu trùng, trường giả mạo điểm/người nộp mà không tạo bài nộp.
10. Chặn quá hạn, cho nộp trễ có isLate=true, giữ nguyên cờ/điểm lịch sử khi cấu hình deadline đổi.
11. Từ chối đề rỗng, không có đáp án đúng hoặc maxScore ngoài miền hỗ trợ.
12. Ghi quiz_answers lỗi làm rollback cả submission và điểm; lần thử sau vẫn bắt đầu từ attemptNo=1.
13. Hai POST thật cùng chờ khóa tạo attemptNo khác nhau, không ghi đè kết quả.
14. Deadline được kiểm tra sau khi lấy khóa, không lấy thời gian bắt đầu transaction trước khi chờ.
15. PUT A8b đua với POST A9b: chỉ có hai kết quả hợp lệ, hoặc POST thành công và PUT bị chặn, hoặc PUT thành công và POST bị từ chối do ID câu hỏi cũ.

Có thể xác nhận nghiệp vụ/transaction A8b và A9b trong các ca trên. Chấm điểm dùng số nguyên BigInt để tránh sai số thập phân; submittedAt giữ độ chính xác timestamp CSDL khi ghi, phản hồi JSON dùng ISO UTC. Schema gốc vẫn chưa triển khai được; 39 test qua với fixture tương thích không xóa bỏ lỗi 42804. Chưa có migration tăng ràng buộc quiz hoặc tích hợp A9a/A11. Không sửa mã/test A5, schema, seed hoặc migration chung. Container/network test đã được dọn; image đã tải được giữ lại để tái sử dụng.

## 13. Công việc còn lại

- Gửi phát hiện enum 42804 cho người phụ trách CSDL; sau khi schema chung được sửa, chạy lại test Docker không bật AllowSchemaCompatibility.
- Hoàn thiện ràng buộc schema/migration thuộc quiz sau khi thống nhất phạm vi; hiện các kiểm tra quan hệ nằm ở service.
- Phối hợp A9a để tích hợp FILE trên cùng handler; phối hợp A11 về thông báo nếu thuộc phạm vi bàn giao.
- Tiếp tục cập nhật tài liệu này theo chức năng, không tạo tài liệu riêng cho từng bước.
