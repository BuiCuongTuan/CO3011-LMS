# A8b và A9b: backend và kết nối frontend

> **Phiên bản hiện hành (29/11/2026).** Phần mô tả ban đầu và kết quả test bên dưới được ghi theo mốc triển khai A8b/A9b. Schema SQL hiện đã có ràng buộc quiz và kiểu role/membership đồng nhất. QUIZ cùng chạy với FILE, thông báo khi công bố/chấm tự động, báo cáo/bảng điểm và màn hình giảng viên xem đáp án từng lần nộp. DB mới dùng `database/schema.sql`; DB cũ áp dụng migrations phù hợp. Xem [kiến trúc](architecture.md) và [OpenAPI](openapi.yaml) cho triển khai hiện hành.

Cập nhật: 02/11/2026. Tài liệu chung cho yêu cầu, thiết kế, trạng thái triển khai, kiểm thử backend và kết nối frontend A8b/A9b. Đã triển khai và đăng ký API A8b đọc/thay bộ câu hỏi và API A9b nộp quiz, chấm tự động và lịch sử cá nhân; A9a và A9b dùng chung API nộp bài và lịch sử cá nhân. Đã có kiểm thử HTTP với fixture và PostgreSQL 16 trong Docker. Đã bổ sung schema và migration riêng cho tính toàn vẹn quiz. Schema hiện tại dùng cùng kiểu enum cho khóa ngoại membership. Bộ fixture nâng cấp vẫn giữ snapshot cũ để kiểm tra migration.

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

Mỗi questionId chỉ xuất hiện một lần; mọi ID phải là số nguyên dương trong miền số nguyên an toàn của JavaScript. Backend từ chối câu ngoài đề, option ngoài câu, nhiều lựa chọn, ID trùng và dữ liệu sai kiểu; không tự bỏ qua dữ liệu sai. JSON chỉ dành cho QUIZ. SubmissionsController dùng DTO quiz cho JSON và interceptor upload cho multipart.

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

QuizModule đã được import vào AppModule, có GET và PUT `/api/v1/assignments/:assignmentId/questions`. GET kiểm tra quyền và loại đáp án đúng khỏi dữ liệu sinh viên; PUT khóa bản ghi bài tập, kiểm tra chưa có bài nộp rồi thay toàn bộ đề trong transaction. Đã có POST `/api/v1/assignments/:assignmentId/submissions` và GET `/api/v1/assignments/:assignmentId/submissions/me` cho QUIZ. Đã cập nhật phần quiz trong schema.sql và thêm migration `003_quiz_integrity`. Lỗi enum membership ngoài quiz sau đó được sửa riêng bằng `003_member_role_type.sql`. Hai endpoint nộp bài và lịch sử thuộc `SubmissionsController`, dùng chung với FILE.

```text
backend/src/quiz/
  quiz.module.ts
  quiz.controller.ts
  quiz.service.ts
  quiz.repository.ts
  quiz.types.ts
  quiz-auth.guard.ts
  quiz-assignment-id.pipe.ts
  quiz-grading.ts
  quiz-grading.test.ts
  dto/
    replace-quiz-questions.dto.ts
    submit-quiz.dto.ts
  quiz-dto.test.ts
  quiz-repository.test.ts
  quiz-http.test.ts
  quiz-postgres.test.ts
  quiz-schema.test.ts
  quiz-upgrade-e2e.test.ts
  testing/
    compose.yaml
    run-postgres-tests.mjs
    run-postgres-tests.ps1
    legacy-quiz-schema.sql
    legacy-full-schema.sql
```

| Thành phần | Đã triển khai | Phần còn lại |
| --- | --- | --- |
| QuizModule | Import AuthModule/DatabaseModule; đăng ký controller, service, repository; export QuizService | Đã đăng ký vào AppModule để bật A8b/A9b |
| QuizController | Chỉ có GET/PUT `/assignments/:assignmentId/questions`, guard theo vai trò. Nộp quiz và xem lịch sử nằm ở `SubmissionsController` (xem mục bên dưới), controller này gọi QuizService | Đã tích hợp với A9a trên cùng handler nộp bài, không có handler trùng |
| QuizService | Quyền theo môn, loại bài/công bố, deadline, chặn thay đề khi có bài nộp, kiểm tra đáp án và lịch sử A9b | Điểm phối hợp A9a/A11; không tự thay module ngoài quiz |
| QuizRepository | Transaction trên một PoolClient; FOR SHARE khi đọc, FOR UPDATE khi PUT/POST; đồng hồ CSDL, lưu kết quả/đáp án và đọc lịch sử | Đã có migration `003_quiz_integrity` và schema mới. Kiểu enum membership đã sửa trong `schema.sql` và `003_member_role_type` |
| DTO | Validation cấu trúc đề và answers, không tự chuyển chuỗi số/boolean sang số/boolean | Kiểm tra quan hệ trong CSDL tiếp tục thuộc service |
| Kiểu phản hồi | Kiểu lựa chọn sinh viên không khai báo isCorrect; kiểu giảng viên có isCorrect; kết quả riêng của A9b | Mapper A8b bỏ isCorrect ở runtime; A9b trả điểm và metadata lần nộp, không trả đáp án đúng |

Các file rỗng trong `controllers/models/routes` của backend đã được xóa ở commit `1379a6e` (26/11); module bài tập và nộp FILE nằm trong `backend/src/assignments` và `backend/src/submissions`.

### Validation đầu vào

ReplaceQuizQuestionsDto nhận đúng `{ questions: [...] }`. Nội dung được trim và không rỗng; ít nhất một câu, mỗi câu ít nhất hai lựa chọn và đúng một lựa chọn đúng. Points là số từ 0.1 đến 999.99, tối đa hai chữ số thập phân. Không nhận ID hoặc position từ client.

SubmitQuizDto nhận đúng `{ answers: [...] }`. QuestionId/lựa chọn là số nguyên dương an toàn trong JavaScript; mỗi câu xuất hiện tối đa một lần và chọn tối đa một lựa chọn. Mảng answers/lựa chọn rỗng hợp lệ. Từ chối object thừa trường, phần tử null, mảng lồng thay object, ID dạng chuỗi và kết quả giả mạo từ client.

DTO được thiết kế cho ValidationPipe hiện có với `transform`, `whitelist`, `forbidNonWhitelisted`. Khi nối route phải khai báo đúng lớp DTO để pipeline chạy. Không dùng DTO quiz cho nhánh FILE.

Các kiểm tra chưa thể làm bằng DTO: người dùng thuộc môn, bài đã công bố, deadline, questionId thuộc bài, optionId thuộc câu, cấu hình maxScore, đề đã có bài nộp. A8b đã xử lý membership, công bố, loại bài và bài nộp trong service. A9b đã xử lý deadline, cấu hình maxScore, câu hỏi/lựa chọn thuộc đề trong transaction. Các quan hệ đáp án còn được bảo vệ bằng UNIQUE/CHECK/FK ghép trong schema mới và migration 003.

## 10. Schema và migration

Nguồn: [database/schema.sql](../database/schema.sql) và [003_quiz_integrity.sql](../database/migrations/003_quiz_integrity.sql), đã kiểm thử bằng PostgreSQL 16 trong Docker.

### Ràng buộc thuộc quiz

| Bảng | Bảo vệ trong CSDL | Phần tiếp tục kiểm tra tại backend |
| --- | --- | --- |
| assignments | CHECK max_score trong [1,100] chỉ khi type=QUIZ; FILE không chịu giới hạn mới này | Quyền tạo/sửa thuộc A8a; A9b vẫn kiểm tra maxScore trước chấm |
| quiz_questions | FK ghép chỉ cho phép QUIZ; nội dung có ký tự không phải khoảng trắng; points trong [0.1,999.99]; position > 0; UNIQUE(assignment_id,position) và UNIQUE(id,assignment_id) | Đề có ít nhất một câu trước nộp; sinh position theo thứ tự mảng |
| quiz_options | Nội dung không trắng; position > 0; UNIQUE(question_id,position), UNIQUE(id,question_id); partial unique index chặn nhiều hơn một lựa chọn đúng | Đúng một đáp án đúng và ít nhất hai lựa chọn được DTO/service kiểm tra; DB vẫn cho phép trạng thái chưa đủ lựa chọn khi dựng đề |
| submissions | Thêm UNIQUE(id,assignment_id) để FK đáp án tham chiếu cùng bài; giữ nguyên UNIQUE số lần nộp và CHECK score có sẵn | Vai trò, membership, deadline, attemptNo, trạng thái GRADED/score/gradedAt trong transaction A9b |
| quiz_answers | Thêm assignment_id NOT NULL; UNIQUE(submission_id,question_id); ba FK ghép liên kết submission-bài, câu hỏi-bài và lựa chọn-câu hỏi, đều ON DELETE CASCADE | Chỉ lưu lựa chọn đã chọn; trường assignment_id lấy từ bài đã kiểm tra, không lấy từ client |

Các unique index theo vị trí hỗ trợ đọc câu hỏi/lựa chọn theo bài/câu. Thêm index `(question_id,assignment_id)` và `(selected_option_id,question_id)` trên quiz_answers để hỗ trợ FK/cascade. Unique theo submission/question hỗ trợ truy vấn đáp án của lần nộp.

Không bổ sung chính sách chấm tay A10 hoặc sửa view, thông báo, tài khoản/membership. CHECK maxScore chỉ áp dụng cho QUIZ; khóa bổ sung trên submissions không thay đổi định dạng hoặc quy tắc của lần nộp FILE. Đã có test xác nhận FILE metadata và lịch sử cũ vẫn được giữ nguyên.

### Áp dụng cho database mới hoặc đã tồn tại

- Database mới: dùng schema.sql đã có các ràng buộc quiz. Chỉ dùng migration quiz khi nâng cấp database cũ.
- Database có schema cũ: chạy `003_member_role_type.sql` trước, rồi chạy đúng một lần `003_quiz_integrity.sql`, bằng công cụ SQL hoặc psql có `ON_ERROR_STOP=1`. Thứ tự đầy đủ của mọi migration (002 → 006) nằm trong [bảng migration của backend](../backend/README.md#51-migration-cho-database-đã-có). Migration yêu cầu các bảng và tên FK cơ sở tương ứng schema cũ của repo; 001_init_schema.sql hiện trống, không phải bootstrap hoàn chỉnh.

Ví dụ từ thư mục gốc repo, với DATABASE_URL đã cấu hình cho database cần nâng cấp:

```powershell
psql "$env:DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/003_quiz_integrity.sql
```

Migration dùng một transaction, khóa các bảng liên quan để kiểm tra dữ liệu ổn định; lock_timeout=5s và statement_timeout=60s. Việc giữ khóa có thể tạm chặn thao tác khác trên assignments/submissions. Không tự thực thi migration khi ứng dụng khởi động.

Trước khi thay đổi cấu trúc, migration kiểm tra nội dung/điểm/vị trí sai, vị trí trùng, nhiều đáp án đúng, câu trả lời trùng và liên kết đáp án sai. Nếu vi phạm, báo lỗi 23514 với nguyên nhân và dừng; không tự xóa, đổi lựa chọn hoặc sửa điểm cũ. Nếu dữ liệu hợp lệ, chỉ điền cột mới quiz_answers.assignment_id từ submissions, rồi thêm ràng buộc/index. Lịch sử, lựa chọn, điểm và metadata FILE được giữ nguyên. File không thiết kế để chạy lặp lại; khi lỗi, kết thúc/rollback transaction và xử lý nguyên nhân trước khi chạy lại.

Backend hiện ghi assignment_id khi lưu đáp án. Phải áp dụng migration và chuyển sang phiên bản backend này trong cùng đợt triển khai quiz: backend cũ không truyền cột mới NOT NULL, còn backend mới không chạy với bảng quiz_answers thiếu cột đó. Tạm dừng nhận bài quiz trong khoảng chuyển đổi; chưa có cơ chế rolling upgrade cho hai phiên bản cùng chạy. Chưa áp dụng migration vào database nào ngoài môi trường test Docker.

Bộ test migration dùng fixture nhỏ cho các bảng liên quan quiz để kiểm tra dữ liệu và ràng buộc. Ngoài ra, E2E dùng snapshot toàn bộ schema cũ (trước migration 003, nguồn a0367ff), nạp seed và lịch sử cũ rồi chạy migration thật trước khi khởi động ứng dụng; không dựng database nâng cấp bằng cách gỡ ràng buộc từ schema mới.

### Tương thích với snapshot membership cũ

Schema hiện tại dùng user_role cho cả course_members.member_role và users.role. Với database cũ cần cập nhật membership, áp dụng database/migrations/003_member_role_type.sql. Cờ --allow-schema-compatibility chỉ dùng để nạp fixture legacy vào schema test.

## 11. Điểm nối kỹ thuật

- AppModule: đã thêm import QuizModule để bật API A8b/A9b; không thêm module nghiệp vụ khác.
- QuizAuthGuard: ủy quyền cho instance AuthGuard do AuthModule export; tránh khởi tạo AuthGuard trong QuizModule nơi JwtService không được export. Không sửa AuthModule hoặc đăng ký một cấu hình JWT riêng.
- POST `/assignments/:assignmentId/submissions`: SubmissionsController xử lý multipart qua SubmissionsService và JSON qua QuizService.
- GET `/assignments/:assignmentId/submissions/me`: SubmissionsService kiểm tra quyền truy cập rồi trả lịch sử FILE hoặc gọi QuizService cho QUIZ.
- AuthModule, RolesGuard, DatabaseService, ApiError: chỉ sử dụng lại, không sửa cấu hình, cách xác thực hoặc lỗi của các module hiện có.
- A8a/A10/A11/A12: ghi nhận các phụ thuộc ở mục 6; không thêm điều kiện công bố, khóa maxScore, cấm chấm tay, thông báo hoặc thay view trong phần việc A8b/A9b.

## 12. Chạy và kiểm thử

### Kiểm tra nhanh

Chạy trong thư mục backend sau khi cài dependency từ package-lock:

```powershell
npm.cmd test
```

Kiểm thử nhanh gồm validation DTO, chấm điểm chính xác/làm tròn, vòng đời transaction, HTTP A8b và hồi quy A5. Test HTTP dùng fixture chỉ thay DatabaseService; JWT/guard, ValidationPipe, controller, service và repository là mã thật. Kết quả: 23 test/subtest qua. npm test tự build rồi chạy các test nhanh A5 và quiz; không khởi động Docker, không kết nối PostgreSQL thật và không chạy các file integration.

### PostgreSQL 16 trong Docker

Chạy trong thư mục backend:

```powershell
npm.cmd run test:integration
```

Script tạo project Compose riêng `lms-quiz-test`, PostgreSQL 16 tại `127.0.0.1:55432`, database `lms_quiz_test`. Mật khẩu trong compose chỉ dành cho CSDL test localhost. Dữ liệu dùng tmpfs, không dùng volume CSDL ứng dụng. Mỗi lần chạy tạo schema có tên ngẫu nhiên, nạp DDL và dữ liệu test riêng rồi dọn schema; runner dọn container/network ở finally, kể cả khi test thất bại; lỗi test hoặc lỗi cleanup đều làm lệnh trả mã khác 0. Seed.sql chỉ được nạp trong schema test tạm ở ca xác minh seed, không nạp vào CSDL ứng dụng. Không sửa backend/.env; DATABASE_URL của phiên làm việc được giữ nguyên.

> **Cập nhật 29/11:** `schema.sql` đã nạp được, không còn lỗi 42804. Chạy mặc định (không cờ) còn đúng 1 ca lỗi: `quiz HTTP E2E after upgrading a full legacy database`. Nguyên nhân là fixture `testing/legacy-full-schema.sql` vẫn dùng enum `member_role` cũ (BUG-02, lỗi của fixture; xem [RERUN 29/11](qa/RERUN-2026-11-29.md)). Lượt 29/11 không cờ: 32 PASS, 1 FAIL; có cờ: 38/38 PASS.

Cho tới khi fixture được sửa, bật tùy chọn rõ ràng để chạy đủ bộ:

```powershell
npm.cmd run test:integration -- --allow-schema-compatibility
```

Trong phiên xác minh, Docker Hub/ECR gặp lỗi DNS ở endpoint tải layer. Đã tải được cùng dòng image PostgreSQL 16 qua [cache Docker Hub do Google vận hành](https://docs.cloud.google.com/artifact-registry/docs/pull-cached-dockerhub-images); không thay cấu hình Docker toàn máy. Lệnh đã chạy thành công:

```powershell
npm.cmd run test:integration -- --image mirror.gcr.io/library/postgres:16-alpine --allow-schema-compatibility
```

Lệnh integration tự build rồi chỉ chạy ba file PostgreSQL, migration và E2E sau nâng cấp (38 test/subtest), không chạy lặp các test nhanh. Kết hợp với npm test (23 test/subtest) cho tổng cộng 61 test/subtest. Các file test chạy tuần tự để tránh tranh chấp extension chung của DB test; các ca HTTP bên trong vẫn chủ động tạo request đồng thời. File quiz-postgres.test.ts chỉ chạy khi có QUIZ_TEST_DATABASE_URL, nếu chạy riêng không có biến này thì được đánh dấu skip. Bộ test giới hạn URL vào localhost:55432/lms_quiz_test để tránh nạp DDL vào database khác. Ứng dụng dùng DatabaseService thật. Các ca HTTP PostgreSQL không override provider; riêng E2E nâng cấp chỉ thay MailService bằng nơi nhận OTP nội bộ, không gửi email ra ngoài. OTP/JWT, guard và truy vấn CSDL vẫn là mã thật. Runner Node chỉ truyền biến môi trường riêng cho tiến trình con, không sửa môi trường của terminal. Không yêu cầu PowerShell cho npm scripts. File run-postgres-tests.ps1 được giữ làm wrapper tương thích cho cách gọi cũ, nay cũng chỉ chạy bộ integration.

### Kết quả và giới hạn

Kết quả ngày 01/11/2026: build thành công; 61 test/subtest qua, không skip, khi bật fixture tương thích. Các tình huống PostgreSQL thật bao gồm:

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
11. Từ chối đề rỗng/không có đáp án đúng; DB chặn maxScore QUIZ ngoài miền hỗ trợ, service vẫn có kiểm tra cấu hình.
12. Ghi quiz_answers lỗi làm rollback cả submission và điểm; lần thử sau vẫn bắt đầu từ attemptNo=1.
13. Hai POST thật cùng chờ khóa tạo attemptNo khác nhau, không ghi đè kết quả.
14. Deadline được kiểm tra sau khi lấy khóa, không lấy thời gian bắt đầu transaction trước khi chờ.
15. PUT A8b đua với POST A9b: chỉ có hai kết quả hợp lệ, hoặc POST thành công và PUT bị chặn, hoặc PUT thành công và POST bị từ chối do ID câu hỏi cũ.
16. CHECK/UNIQUE/partial index chặn nội dung, điểm, vị trí sai và nhiều lựa chọn đúng.
17. FK ghép/UNIQUE chặn đáp án sai câu/bài và câu trả lời trùng; cascade vẫn hoạt động.
18. Seed.sql hiện có nạp được với schema quiz mới trong schema test tạm.

Bộ test migration có 12 ca con: nâng cấp dữ liệu hợp lệ không đổi điểm/lựa chọn/lịch sử FILE; kiểm tra FK sau nâng cấp; chặn chín dạng dữ liệu cũ sai và giữ nguyên dữ liệu/cấu trúc cũ; đối chiếu ràng buộc/index giữa schema mới và schema được nâng cấp.

Bộ E2E database đầy đủ sau nâng cấp có năm ca con:

1. Giữ nguyên submissions/đáp án cũ, cả quiz và FILE, đồng thời backfill assignment_id đúng.
2. Giảng viên và sinh viên đăng nhập qua request-otp/verify-otp; OTP được lưu và đánh dấu đã dùng trong PostgreSQL thật, cookie JWT được API phát hành.
3. Giảng viên lưu đề mới, sinh viên chỉ đọc đề không có đáp án; sinh viên sửa đề bị từ chối.
4. Sinh viên trả lời đúng câu trọng số 2 trên tổng 6, nhận 3.33 điểm; các khóa ghép đáp án được lưu đúng trên database đã migration.
5. Đóng và khởi động lại ứng dụng, cookie còn hiệu lực, lịch sử mới và lịch sử cũ còn nguyên; sửa đề đã có bài nộp trả 409. Bản ghi FILE cũ không đổi.

Có thể xác nhận nghiệp vụ/transaction A8b và A9b trong các ca trên. Chấm điểm dùng số nguyên BigInt để tránh sai số thập phân; submittedAt giữ độ chính xác timestamp CSDL khi ghi, phản hồi JSON dùng ISO UTC. Tại mốc đó schema gốc chưa triển khai được (61 test qua với fixture tương thích). **Hiện hành (29/11):** enum membership đã sửa trong `schema.sql:54` và migration `003_member_role_type.sql`; A9a/A11 đã tích hợp. Lỗi 42804 còn lại chỉ nằm ở fixture legacy của test (BUG-02). Không sửa mã/test backend A5 hoặc seed.sql; schema.sql chỉ đổi phần ràng buộc phục vụ quiz. Container/network test đã được dọn; image đã tải được giữ lại để tái sử dụng.

## 13. Demo API thủ công

Dùng backend đang chạy trên môi trường demo riêng, đã có schema quiz mới hoặc đã áp dụng migration 003. Nếu database được tạo từ schema cũ, áp dụng `003_member_role_type.sql` trước (xem [bảng migration](../backend/README.md#51-migration-cho-database-đã-có)); tùy chọn tương thích Docker chỉ dành cho test, không tự sửa database ứng dụng.

Cần một bài QUIZ đã công bố, maxScore=10, chưa có bài nộp, giảng viên và sinh viên cùng thuộc môn. Với database demo mới nạp seed.sql, quizId=2, giảng viên gv.tam@hcmut.edu.vn và sinh viên cuong.bui@hcmut.edu.vn đáp ứng điều kiện. Không nạp lại seed vào database cần giữ lịch sử vì seed có TRUNCATE. Nếu dùng đề khác, đổi quizId và email tương ứng. Thiết lập ứng dụng theo README; chế độ MAIL_DRIVER=console in OTP tại terminal backend trong môi trường phát triển.

### Đăng nhập bằng hai phiên riêng

Chạy trong PowerShell, nhập OTP của từng tài khoản khi được hỏi:

```powershell
$api = 'http://localhost:3000/api/v1'
$quizId = 2

function Login-LmsQuizDemo {
    param([string]$Email)
    $session = [Microsoft.PowerShell.Commands.WebRequestSession]::new()
    $body = @{ email = $Email } | ConvertTo-Json
    Invoke-RestMethod -Method Post -Uri "$api/auth/request-otp" `
        -WebSession $session -ContentType 'application/json' -Body $body | Out-Null
    $otp = Read-Host "OTP cho $Email"
    $body = @{ email = $Email; code = $otp } | ConvertTo-Json
    Invoke-RestMethod -Method Post -Uri "$api/auth/verify-otp" `
        -WebSession $session -ContentType 'application/json' -Body $body | Out-Null
    return $session
}

$lecturerSession = Login-LmsQuizDemo 'gv.tam@hcmut.edu.vn'
$studentSession = Login-LmsQuizDemo 'cuong.bui@hcmut.edu.vn'
```

### Giảng viên lưu đề và sinh viên đọc đề

```powershell
$questionBody = @{
    questions = @(1, 2, 3 | ForEach-Object {
        @{
            content = "Câu $_"
            points = $_
            options = @(
                @{ content = 'Đáp án A'; isCorrect = $true },
                @{ content = 'Đáp án B'; isCorrect = $false }
            )
        }
    })
} | ConvertTo-Json -Depth 8

$teacherView = Invoke-RestMethod -Method Put -Uri "$api/assignments/$quizId/questions" `
    -WebSession $lecturerSession -ContentType 'application/json' -Body $questionBody
$studentView = Invoke-RestMethod -Uri "$api/assignments/$quizId/questions" -WebSession $studentSession
$studentView | ConvertTo-Json -Depth 8
```

Kỳ vọng PUT/GET trả 200, ba câu có trọng số 1, 2, 3. teacherView có isCorrect; studentView không có trường này.

### Sinh viên nộp bài và xem lịch sử

Chỉ chọn đúng câu thứ hai; câu một và ba được bỏ trống:

```powershell
$answerBody = @{
    answers = @(
        @{
            questionId = $studentView.items[1].id
            selectedOptionIds = @($studentView.items[1].options[0].id)
        }
    )
} | ConvertTo-Json -Depth 6

$attempt = Invoke-RestMethod -Method Post -Uri "$api/assignments/$quizId/submissions" `
    -WebSession $studentSession -ContentType 'application/json' -Body $answerBody
$attempt | Select-Object id, attemptNo, status, score, isLate, submittedAt, gradedAt
$history = Invoke-RestMethod -Uri "$api/assignments/$quizId/submissions/me" -WebSession $studentSession
$history.items | Select-Object id, attemptNo, status, score
```

Kỳ vọng POST trả 201, status=GRADED, score=3.33, attemptNo=1; lịch sử trả đúng lần nộp đó. isLate phụ thuộc deadline/allowLate của đề; nếu đã hết hạn và không cho nộp trễ thì POST trả 409 thay vì tạo lần nộp.

### Xác nhận đề đã bị khóa sửa

```powershell
try {
    Invoke-RestMethod -Method Put -Uri "$api/assignments/$quizId/questions" `
        -WebSession $lecturerSession -ContentType 'application/json' -Body $questionBody | Out-Null
    throw 'Không đạt: đề vẫn sửa được sau khi có bài nộp.'
}
catch {
    if ([int]$_.Exception.Response.StatusCode -ne 409) { throw }
    'Đã chặn sửa đề: HTTP 409.'
}
```

Nếu chạy lại demo, dùng bài quiz mới chưa có bài nộp thay vì xóa lịch sử của bài cũ. Đăng nhập, lưu đề, nộp và đọc lịch sử đều dùng API thật; phần tạo thông tin bài tập/công bố thuộc A8a, không được thêm vào module quiz chỉ để phục vụ demo.

## 14. Frontend và kiểm thử độc lập

### Phạm vi tích hợp

Menu **Trắc nghiệm** chỉ có cho STUDENT và LECTURER. Sinh viên làm bài, nhận điểm và xem lịch sử; giảng viên tạo quiz nháp, soạn/lưu câu hỏi và công bố quiz. Không bổ sung màn hình/menu quiz cho ADMIN; quyền ADMIN ở API vẫn theo đặc tả gốc. Trang vào mặc định của ứng dụng vẫn là tổng quan. Login, AuthContext, ProtectedRoute, auth.service và apiClient dùng chung giữ nguyên để người phụ trách A5 tích hợp; module quiz đọc vai trò từ lớp bảo vệ route và dùng phiên đăng nhập của client chung. Backend tiếp tục tự xác thực, kiểm tra role và membership cho từng request, không tin vai trò của UI.

Frontend gọi đúng các API đã đặc tả: tạo nháp bằng `POST /courses/{courseId}/assignments` với `type=QUIZ`, công bố bằng `POST /assignments/{assignmentId}/publish`, và `GET /courses` (A7), `GET /courses/{courseId}/assignments` rồi lọc `type=QUIZ`, `GET /assignments/{assignmentId}` (A8a), cùng bốn thao tác A8b/A9b. Đường dẫn `/student/quizzes`, `/lecturer/quizzes` là route React, không phải API bổ sung. Tại mốc A8b/A9b OpenAPI có 41 thao tác; hiện [OpenAPI](openapi.yaml) có **52 thao tác** sau khi bổ sung lớp học phần, thông báo, báo cáo và chi tiết đáp án.

A7/A8a/A5 thật chưa hoàn thiện không ngăn việc test riêng quiz. Ở chế độ thông thường, module dùng các API và phiên đăng nhập do người phụ trách module đó cung cấp. Ở chế độ `dev:quiz`, dùng fixture riêng dưới đây; không cần sửa hay triển khai module của người khác để kiểm thử A8b/A9b.

### Phân biệt phần giả lập và phần chạy thật

| Thành phần | Chế độ test riêng |
| --- | --- |
| Đăng nhập A5 | Chọn tài khoản test; fixture phát JWT ngắn hạn cho user đã seed, không gửi OTP/email |
| Danh sách môn/bài và metadata A7/A8a | Fixture đọc schema seed tạm và trả đúng cấu trúc các API có sẵn; có giả lập tạo nháp QUIZ và công bố qua các endpoint A8a có sẵn; không triển khai sửa/xóa bài, FILE hay thông báo A11 |
| Guard, role và membership của quiz | Mã backend thật, xác minh JWT và kiểm tra user/membership trong PostgreSQL |
| GET/PUT câu hỏi, POST bài nộp, GET lịch sử | Controller/service/repository/DTO thật; không mock câu trả lời hoặc điểm |
| PostgreSQL | PostgreSQL 16 Docker thật, schema `quiz_demo_*` riêng, dữ liệu bỏ sau phiên test |

Tạo/công bố là phần thông tin bài tập dùng chung A8a: giao diện quiz gọi đúng hợp đồng gốc, còn môi trường test mô phỏng nhánh QUIZ để không phải chờ module đó. Câu hỏi, chấm điểm và bài nộp không được giả lập. Công bố fixture chỉ cập nhật trạng thái bài, không phát thông báo A11. Đây không phải xác nhận backend A8a production đã được triển khai.

Fixture nằm trong `backend/src/quiz/testing/demo-fixtures.mjs`, chỉ được nạp bởi `serve-browser-demo.mjs`, không được import vào AppModule. Không thêm route production. Header `X-Quiz-Test-Fixture` đánh dấu phản hồi A5/A7/A8a; phản hồi quiz thật không có header này. Cookie demo riêng `quiz_demo_session`, không ghi localStorage hay thay cookie `lms_token` của ứng dụng chính. Server chỉ nghe loopback (mặc định `127.0.0.1:3001`) và từ chối khởi chạy nếu `NODE_ENV=production`.

Chế độ demo dùng cùng màn hình đăng nhập và router với chế độ thường. Khi chạy dev:quiz, API xác thực và quiz trỏ tới backend demo trên loopback. Thanh Test quiz đổi tài khoản qua phiên OTP fixture. Build production dùng API chính.

### Chạy test riêng trên trình duyệt

Terminal tại gốc repo, Docker Engine đang hoạt động:

```powershell
docker compose -f backend/src/quiz/testing/compose.demo.yaml up -d --wait
cd backend
npm.cmd run demo:quiz -- --allow-schema-compatibility
```

Terminal thứ hai, trong `frontend`:

```powershell
npm.cmd run dev:quiz
```

Mở `http://127.0.0.1:5174`. Giao diện đăng nhập giống frontend ban đầu: nhập email fixture (gv.tam@hcmut.edu.vn, cuong.bui@hcmut.edu.vn hoặc outsider@hcmut.edu.vn) và mã OTP mẫu 123456. Sau đăng nhập, chọn Trắc nghiệm ở thanh bên. Thanh Test quiz cho phép đổi giữa các tài khoản fixture. Chọn môn CO3011, bấm **Tạo quiz mới** và nhập tên, mô tả, hạn nộp, điểm tối đa, tùy chọn nộp trễ. Bấm **Tạo bản nháp & soạn câu hỏi** để sang trình soạn. Nhập câu hỏi/lựa chọn, đánh dấu đáp án đúng rồi **Lưu bộ câu hỏi**. Nút **Công bố quiz** chỉ bật khi đã lưu đề hợp lệ và không có thay đổi chưa lưu. Sau công bố, chuyển sang sinh viên, mở menu Trắc nghiệm để làm bài và xem lịch sử. Sinh viên không thấy bản nháp. Chuyển lại giảng viên rồi lưu đề sau khi đã có bài nộp phải nhận 409; UI thông báo chưa lưu và chuyển sang chỉ xem. API hiện không có `hasSubmissions` trong metadata A8a, nên UI không tự đoán trạng thái khóa trước phản hồi backend.

Nếu cổng mặc định đang có phiên demo khác, có thể chạy song song bằng biến môi trường riêng cho tiến trình: backend `QUIZ_DEMO_PORT=3002`, `QUIZ_DEMO_FRONTEND_PORT=5175`; frontend `VITE_QUIZ_TEST_API_PORT=3002` và chạy Vite `--mode quiz --host 127.0.0.1 --port 5175 --strictPort`. Mọi địa chỉ API test vẫn bị cố định ở loopback, không lấy URL production. Sau khi sửa fixture `.mjs`, cần khởi động lại backend demo để nạp mã mới.

Cổng PostgreSQL demo là `127.0.0.1:15432`, database `lms_quiz_test`, project Docker `lms-quiz-demo`. Demo độc lập với project/cổng 55432 của `test:integration`. Mỗi lần chạy server tạo schema ngẫu nhiên mới và seed riêng. Cờ tương thích chỉ điều chỉnh lỗi enum 42804 của fixture legacy trong DDL schema test; không sửa schema chung hoặc dữ liệu ngoài demo.

Dừng hai tiến trình bằng Ctrl+C; helper dọn schema. Tại gốc repo dọn Docker:

```powershell
docker compose -f backend/src/quiz/testing/compose.demo.yaml down --volumes --remove-orphans
```

### Kiểm tra HTTP tự động cho chế độ demo

Khi container demo đang chạy và server demo chưa chiếm cổng 3001, trong `backend`:

```powershell
npm.cmd run demo:quiz -- --allow-schema-compatibility --smoke
```

Smoke test tự tạo schema, mô phỏng phiên A5, tạo một QUIZ nháp mới qua fixture A8a, lưu câu hỏi qua API thật, công bố qua fixture rồi sinh viên nộp: từ chối chưa đăng nhập, sai role, ngoài môn; ADMIN đọc đề ở API; sinh viên không thấy bản nháp, không được tạo/công bố và không thấy đáp án đúng; đề trọng số 1–2–3, chỉ đúng câu hai được 3.33; lưu lịch sử; chặn sửa sau nộp. Sau đó tự dọn schema và thoát. Đây là kiểm tra bổ sung; bộ test cũ vẫn gồm 23 test/subtest nhanh và 38 test/subtest integration.

Đã kiểm tra ngày 02/11/2026: tạo quiz mới từ form trong frontend gốc, soạn/lưu câu hỏi, xác nhận nút công bố bị khóa trước khi lưu hoặc khi còn thay đổi chưa lưu, công bố thành công, đổi sang sinh viên mở đúng quiz vừa tạo rồi nộp nhận 10/10 và có lịch sử. Smoke HTTP qua trọn luồng với quiz mới, trường hợp bản nháp không hiện cho sinh viên, sai role, ngoài môn, chấm 3.33 và khóa sửa đề sau nộp. `npm test` qua 23 test/subtest; build frontend/backend thành công. Build production không chứa bridge hoặc thanh công cụ test.

Chế độ demo dùng fixture để nghiệm thu module độc lập. Ở chế độ thường, ứng dụng dùng API xác thực, môn học, bài tập và nộp bài của hệ thống.

## 15. Công việc còn lại

- ~~Gửi phát hiện enum 42804 cho người phụ trách CSDL.~~ Đã sửa trong `schema.sql` và `003_member_role_type.sql`. Còn lại: sửa fixture `testing/legacy-full-schema.sql` sang `user_role` (BUG-02), rồi chạy lại test Docker không bật `--allow-schema-compatibility`.
- Đã bổ sung E2E sau migration và hướng dẫn demo tại mục 13. Còn đối chiếu schema thực tế của môi trường đích trước khi triển khai; hiện chưa áp dụng ngoài Docker test.
- Phối hợp A9a để tích hợp FILE trên cùng handler; phối hợp A11 về thông báo nếu thuộc phạm vi bàn giao.
- Kiểm thử tích hợp toàn hệ thống với A5/A7/A8a thật khi các module đó sẵn sàng; test riêng quiz dùng mục 14, không bị phụ thuộc tiến độ các module đó.
- Tiếp tục cập nhật tài liệu này theo chức năng, không tạo tài liệu riêng cho từng bước.
