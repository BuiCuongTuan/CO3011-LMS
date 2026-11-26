-- Dữ liệu DEMO đầy đủ các trường hợp (chạy SAU database/seed.sql, chỉ THÊM dữ liệu, không xóa gì).
-- docker-compose nạp tự động theo thứ tự: schema.sql -> seed.sql -> seed-demo.sql.
-- Nạp tay:  psql -d lms_db -v ON_ERROR_STOP=1 -f database/seed.sql -f database/seed-demo.sql
--
-- Bổ sung so với seed.sql:
--   * 2 tài khoản SV: bị khóa (DISABLED) và mới mời (INVITED); cô Lan Anh đồng giảng viên CO3011
--   * 3 lớp học phần L01/L02/L03 của CO3011, mỗi lớp có sinh viên và giảng viên riêng
--   * Bài tập: quá hạn (FILE), quiz quá hạn không cho nộp trễ, quiz quá hạn CHO nộp trễ, bài NHÁP, bài của CO2003
--   * Bài nộp: chờ chấm / đã chấm / nộp trễ / nhiều lần nộp / điểm 0 / chưa nộp / có file thật
--   * Quiz: bài làm chi tiết, có câu đúng, sai và BỎ TRỐNG
--   * Thông báo đã đọc / chưa đọc
-- Tách riêng khỏi seed.sql vì các integration test (backend) nạp seed.sql và giả định dữ liệu nền tối giản.

-- 0. Tài khoản, giảng viên, file mẫu
INSERT INTO users (email, full_name, student_code, role, status) VALUES
('sv.khoa@hcmut.edu.vn', 'Phạm Thu Hiền', '2210007', 'STUDENT', 'DISABLED'), -- tài khoản bị khóa
('sv.moi@hcmut.edu.vn', 'Hoàng Anh Tuấn', '2210008', 'STUDENT', 'INVITED');  -- mới được mời, chưa kích hoạt

INSERT INTO course_members (course_id, user_id, member_role)
SELECT 1, id, 'LECTURER' FROM users WHERE email = 'gv.anh@hcmut.edu.vn'; -- môn có nhiều giảng viên

-- file thật có sẵn trong backend/uploads, dùng để thử nút "Tải bài nộp"
INSERT INTO files (original_name, file_path, mime_type, size_bytes, uploaded_by)
SELECT 'demo-submission.txt', 'uploads/demo-submission.txt', 'text/plain', 136, id FROM users WHERE student_code = '2210001';

-- 8. Seed Submissions
-- Milestone 1 (FILE, assignment 1): chờ chấm / đã chấm / nộp trễ (SV 2210001, 2210002 có đính kèm file thật)
INSERT INTO submissions (assignment_id, student_id, attempt_no, status, is_late, file_id, note, score, feedback, graded_by, graded_at, submitted_at) VALUES
(1, 4, 1, 'SUBMITTED', FALSE, (SELECT id FROM files WHERE file_path = 'uploads/demo-submission.txt'), 'Em nộp báo cáo Milestone 1.', NULL, NULL, NULL, NULL, CURRENT_TIMESTAMP - INTERVAL '2 hours'),
(1, 5, 1, 'GRADED', FALSE, (SELECT id FROM files WHERE file_path = 'uploads/demo-submission.txt'), 'Báo cáo nhóm 2.', 8.50, 'Kế hoạch baseline rõ ràng, cần bổ sung phần rủi ro.', 2, CURRENT_TIMESTAMP - INTERVAL '1 hour', CURRENT_TIMESTAMP - INTERVAL '1 day'),
(1, 6, 1, 'SUBMITTED', TRUE, NULL, 'Nộp trễ do trùng lịch thi.', NULL, NULL, NULL, NULL, CURRENT_TIMESTAMP - INTERVAL '30 minutes');

-- Quiz 1 (QUIZ, assignment 2): tự chấm khi nộp. Câu 1 = 5đ (đúng: option 1), câu 2 = 5đ (đúng: option 4)
INSERT INTO submissions (assignment_id, student_id, attempt_no, status, is_late, score, graded_at, submitted_at) VALUES
(2, 4, 1, 'GRADED', FALSE, 10.00, CURRENT_TIMESTAMP - INTERVAL '3 hours', CURRENT_TIMESTAMP - INTERVAL '3 hours'),
(2, 5, 1, 'GRADED', FALSE, 5.00, CURRENT_TIMESTAMP - INTERVAL '5 hours', CURRENT_TIMESTAMP - INTERVAL '5 hours'),
(2, 6, 1, 'GRADED', FALSE, 0.00, CURRENT_TIMESTAMP - INTERVAL '4 hours', CURRENT_TIMESTAMP - INTERVAL '4 hours'),
(2, 7, 1, 'GRADED', FALSE, 10.00, CURRENT_TIMESTAMP - INTERVAL '1 hour', CURRENT_TIMESTAMP - INTERVAL '1 hour');

INSERT INTO quiz_answers (submission_id, assignment_id, question_id, selected_option_id)
SELECT s.id, 2, v.question_id, v.option_id
FROM (VALUES
  (4, 1, 1), (4, 2, 4),
  (5, 1, 1), (5, 2, 5),
  (6, 1, 2), (6, 2, 5),
  (7, 1, 1), (7, 2, 4)
) AS v(student_id, question_id, option_id)
JOIN submissions s ON s.assignment_id = 2 AND s.student_id = v.student_id AND s.attempt_no = 1;

-- 9. Lớp học phần của CO3011: L01, L02, L03, mỗi lớp có sinh viên và giảng viên phụ trách riêng
--   L01: 2210001-2210003, GV Tâm   |   L02: 2210004-2210005, GV Lan Anh   |   L03: Demo 2210006, cả hai GV
-- (2210007 bị khóa và 2210008 mới mời không thuộc môn nên không thuộc lớp nào)
INSERT INTO course_classes (course_id, code) VALUES (1, 'L01'), (1, 'L02'), (1, 'L03');
INSERT INTO class_members (class_id, course_id, user_id)
SELECT c.id, 1, u.id
FROM (VALUES
  ('L01', '2210001'), ('L01', '2210002'), ('L01', '2210003'),
  ('L02', '2210004'), ('L02', '2210005'),
  ('L03', '2210006')
) AS t(class_code, student_code)
JOIN course_classes c ON c.course_id = 1 AND c.code = t.class_code
JOIN users u ON u.student_code = t.student_code;
INSERT INTO class_members (class_id, course_id, user_id)
SELECT c.id, 1, u.id
FROM (VALUES
  ('L01', 'gv.tam@hcmut.edu.vn'),
  ('L02', 'gv.anh@hcmut.edu.vn'),
  ('L03', 'gv.tam@hcmut.edu.vn'), ('L03', 'gv.anh@hcmut.edu.vn')
) AS t(class_code, email)
JOIN course_classes c ON c.course_id = 1 AND c.code = t.class_code
JOIN users u ON u.email = t.email;

-- 10. Thêm bài tập: quá hạn, nháp, trắc nghiệm cho nộp trễ, và bài của môn CO2003
INSERT INTO assignments (course_id, title, description, type, deadline_at, allow_late, max_score, published_at) VALUES
(1, 'Milestone 0 - Đề xuất đề tài', 'Đã quá hạn 3 ngày, cho phép nộp trễ', 'FILE', CURRENT_TIMESTAMP - INTERVAL '3 days', TRUE, 10.00, CURRENT_TIMESTAMP - INTERVAL '10 days'),
(1, 'Quiz 2 - Ước lượng nỗ lực', 'Đã quá hạn 2 ngày, không cho nộp trễ', 'QUIZ', CURRENT_TIMESTAMP - INTERVAL '2 days', FALSE, 10.00, CURRENT_TIMESTAMP - INTERVAL '10 days'),
(1, 'Quiz 3 - Quản lý rủi ro', 'Đã quá hạn 1 ngày nhưng vẫn cho nộp trễ', 'QUIZ', CURRENT_TIMESTAMP - INTERVAL '1 day', TRUE, 10.00, CURRENT_TIMESTAMP - INTERVAL '8 days'),
(1, 'Milestone 2 - Báo cáo tiến độ', 'BÀI NHÁP: chưa công bố, sinh viên chưa thấy', 'FILE', CURRENT_TIMESTAMP + INTERVAL '14 days', TRUE, 10.00, NULL),
(2, 'Bài tập 1 - Lập trình hợp ngữ MIPS', 'Viết chương trình hợp ngữ tính giai thừa', 'FILE', CURRENT_TIMESTAMP + INTERVAL '4 days', TRUE, 10.00, CURRENT_TIMESTAMP - INTERVAL '1 day'),
(2, 'Quiz 1 - Biểu diễn số trong máy tính', 'Đã quá hạn 1 ngày', 'QUIZ', CURRENT_TIMESTAMP - INTERVAL '1 day', FALSE, 10.00, CURRENT_TIMESTAMP - INTERVAL '6 days');

-- 11. Câu hỏi + bài làm trắc nghiệm cho các quiz mới (mỗi câu 3 đáp án, đáp án 1 đúng)
-- Bài làm: (MSSV, quiz, lần nộp, số câu đúng, số câu sai, nộp trễ?, nộp cách đây). Phần còn lại là câu BỎ TRỐNG.
DO $seed$
DECLARE
  r RECORD;
  q_id BIGINT;
  a_id BIGINT;
  s_id BIGINT;
  i INT;
BEGIN
  -- Quiz, số câu, điểm mỗi câu
  FOR r IN SELECT * FROM (VALUES
    ('Quiz 2 - Ước lượng nỗ lực', 5, 2.00),
    ('Quiz 3 - Quản lý rủi ro', 4, 2.50),
    ('Quiz 1 - Biểu diễn số trong máy tính', 5, 2.00)
  ) AS t(title, n, pts) LOOP
    SELECT id INTO STRICT a_id FROM assignments WHERE title = r.title;
    FOR i IN 1..r.n LOOP
      INSERT INTO quiz_questions (assignment_id, content, points, position)
        VALUES (a_id, 'Câu ' || i || ' của "' || r.title || '": phát biểu nào sau đây đúng?', r.pts, i) RETURNING id INTO q_id;
      INSERT INTO quiz_options (question_id, content, is_correct, position) VALUES
        (q_id, 'Đáp án đúng của câu ' || i, TRUE, 1),
        (q_id, 'Đáp án sai A của câu ' || i, FALSE, 2),
        (q_id, 'Đáp án sai B của câu ' || i, FALSE, 3);
    END LOOP;
  END LOOP;

  FOR r IN SELECT * FROM (VALUES
    ('2210001', 'Quiz 2 - Ước lượng nỗ lực', 1, 5, 0, FALSE, INTERVAL '4 days'),   -- 10/10
    ('2210002', 'Quiz 2 - Ước lượng nỗ lực', 1, 2, 3, FALSE, INTERVAL '4 days'),   -- 4/10: làm sai nhiều
    ('2210002', 'Quiz 2 - Ước lượng nỗ lực', 2, 4, 1, FALSE, INTERVAL '3 days'),   -- nộp lại lần 2: 8/10 (mới nhất)
    ('2210003', 'Quiz 2 - Ước lượng nỗ lực', 1, 0, 5, FALSE, INTERVAL '4 days'),   -- 0 điểm
    ('2210004', 'Quiz 2 - Ước lượng nỗ lực', 1, 3, 0, FALSE, INTERVAL '3 days'),   -- 6/10: 2 câu bỏ trống
    ('2210001', 'Quiz 3 - Quản lý rủi ro', 1, 4, 0, FALSE, INTERVAL '2 days'),     -- đúng hạn
    ('2210005', 'Quiz 3 - Quản lý rủi ro', 1, 2, 2, TRUE,  INTERVAL '12 hours'),   -- NỘP TRỄ
    ('2210004', 'Quiz 1 - Biểu diễn số trong máy tính', 1, 5, 0, FALSE, INTERVAL '2 days'),
    ('2210006', 'Quiz 1 - Biểu diễn số trong máy tính', 1, 2, 1, FALSE, INTERVAL '2 days')  -- 4/10: 2 câu bỏ trống
  ) AS t(student_code, title, attempt_no, n_correct, n_wrong, is_late, ago) LOOP
    SELECT id INTO STRICT a_id FROM assignments WHERE title = r.title;
    INSERT INTO submissions (assignment_id, student_id, attempt_no, status, is_late, score, graded_at, submitted_at)
    SELECT a_id, u.id, r.attempt_no, 'GRADED', r.is_late,
           r.n_correct * (SELECT MIN(points) FROM quiz_questions WHERE assignment_id = a_id),
           CURRENT_TIMESTAMP - r.ago, CURRENT_TIMESTAMP - r.ago
    FROM users u WHERE u.student_code = r.student_code RETURNING id INTO s_id;
    -- Câu 1..n_correct chọn đúng; tiếp n_wrong câu chọn sai; còn lại bỏ trống (không có dòng quiz_answers)
    INSERT INTO quiz_answers (submission_id, assignment_id, question_id, selected_option_id)
    SELECT s_id, a_id, q.id, o.id
    FROM quiz_questions q
    JOIN quiz_options o ON o.question_id = q.id AND o.position = CASE WHEN q.position <= r.n_correct THEN 1 ELSE 2 END
    WHERE q.assignment_id = a_id AND q.position <= r.n_correct + r.n_wrong;
  END LOOP;
END
$seed$;

-- 12. Bài nộp file bổ sung (CO3011: Milestone 0 quá hạn; CO2003: Bài tập 1). Có nhiều lần nộp, điểm 0, nộp trễ nhiều lần
INSERT INTO submissions (assignment_id, student_id, attempt_no, status, is_late, file_id, note, score, feedback, graded_by, graded_at, submitted_at)
SELECT a.id, u.id, t.attempt_no, t.status::submission_status, t.is_late, (SELECT id FROM files WHERE file_path = 'uploads/demo-submission.txt'), t.note, t.score, t.feedback,
       CASE WHEN t.status = 'GRADED' THEN (SELECT id FROM users WHERE email = t.grader) END,
       CASE WHEN t.status = 'GRADED' THEN CURRENT_TIMESTAMP - INTERVAL '1 day' END,
       CURRENT_TIMESTAMP - t.ago
FROM (VALUES
  -- Milestone 0 (hạn = hôm nay - 3 ngày)
  ('2210001', 'Milestone 0 - Đề xuất đề tài', 1, 'GRADED',    FALSE, 8.50::numeric, 'Đề xuất đúng hạn.',          'Đề tài rõ ràng, phạm vi hợp lý.', 'gv.tam@hcmut.edu.vn', INTERVAL '4 days'),
  ('2210002', 'Milestone 0 - Đề xuất đề tài', 1, 'GRADED',    FALSE, 7.00,          'Bản đầu.',                    'Cần làm rõ mục tiêu đo lường được.', 'gv.tam@hcmut.edu.vn', INTERVAL '4 days'),
  ('2210002', 'Milestone 0 - Đề xuất đề tài', 2, 'SUBMITTED', TRUE,  NULL,          'Nộp lại sau khi chỉnh sửa.',  NULL, NULL, INTERVAL '1 day'),
  ('2210003', 'Milestone 0 - Đề xuất đề tài', 1, 'GRADED',    TRUE,  0.00,          'Nộp trễ, thiếu nội dung.',    'Bài nộp thiếu phần lớn nội dung yêu cầu.', 'gv.tam@hcmut.edu.vn', INTERVAL '2 days'),
  ('2210004', 'Milestone 0 - Đề xuất đề tài', 1, 'SUBMITTED', TRUE,  NULL,          'Nộp lần 1.',                  NULL, NULL, INTERVAL '2 days'),
  ('2210004', 'Milestone 0 - Đề xuất đề tài', 2, 'SUBMITTED', TRUE,  NULL,          'Nộp lần 2.',                  NULL, NULL, INTERVAL '1 day'),
  ('2210004', 'Milestone 0 - Đề xuất đề tài', 3, 'SUBMITTED', TRUE,  NULL,          'Nộp lần 3 (cuối).',           NULL, NULL, INTERVAL '12 hours'),
  -- (2210005, 2210006 không nộp Milestone 0 -> "chưa nộp")
  -- CO2003 - Bài tập 1 (cô Lan Anh)
  ('2210001', 'Bài tập 1 - Lập trình hợp ngữ MIPS', 1, 'GRADED',    FALSE, 9.00::numeric, 'Chương trình tính giai thừa.', 'Chạy đúng, nên thêm chú thích.', 'gv.anh@hcmut.edu.vn', INTERVAL '1 day'),
  ('2210006', 'Bài tập 1 - Lập trình hợp ngữ MIPS', 1, 'SUBMITTED', FALSE, NULL,         'Nộp bài.',                    NULL, NULL, INTERVAL '3 hours')
) AS t(student_code, title, attempt_no, status, is_late, score, note, feedback, grader, ago)
JOIN users u ON u.student_code = t.student_code
JOIN assignments a ON a.title = t.title;

-- 13. Thông báo (một số đã đọc, một số chưa)
INSERT INTO notifications (user_id, type, title, message, course_id, assignment_id, is_read, created_at)
SELECT u.id, 'ASSIGNMENT_PUBLISHED', 'Bài tập mới: ' || a.title, 'Giảng viên vừa công bố bài tập "' || a.title || '".',
       a.course_id, a.id, (u.student_code IN ('2210001', '2210002')), CURRENT_TIMESTAMP - INTERVAL '2 days'
FROM assignments a
JOIN course_members m ON m.course_id = a.course_id AND m.member_role = 'STUDENT'
JOIN users u ON u.id = m.user_id
WHERE a.published_at IS NOT NULL AND a.title IN ('Milestone 1 - Khởi tạo dự án', 'Quiz 1 - Khái niệm Bước Step Wise', 'Bài tập 1 - Lập trình hợp ngữ MIPS');

INSERT INTO notifications (user_id, type, title, message, course_id, assignment_id, is_read, created_at)
SELECT s.student_id, 'SUBMISSION_GRADED', 'Bài nộp đã được chấm: ' || a.title,
       'Bài nộp của bạn cho "' || a.title || '" đã được chấm: ' || s.score || '/' || a.max_score || '.',
       a.course_id, a.id, FALSE, CURRENT_TIMESTAMP - INTERVAL '1 day'
FROM submissions s JOIN assignments a ON a.id = s.assignment_id
WHERE a.type = 'FILE' AND s.status = 'GRADED';
