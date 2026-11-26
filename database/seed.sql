-- Xóa sạch dữ liệu cũ
TRUNCATE TABLE notifications, quiz_answers, submissions, quiz_options, quiz_questions, 
               assignment_attachments, assignments, materials, files, course_members, 
               courses, otp_codes, users RESTART IDENTITY CASCADE;

-- 1. Seed Users (1 Admin, 2 Lecturers, 6 Students)
INSERT INTO users (email, full_name, student_code, role, status) VALUES
('admin@hcmut.edu.vn', 'Quản Trị Viên', NULL, 'ADMIN', 'ACTIVE'),
('gv.tam@hcmut.edu.vn', 'Nguyễn Minh Tâm', NULL, 'LECTURER', 'ACTIVE'),
('gv.anh@hcmut.edu.vn', 'Trần Thị Lan Anh', NULL, 'LECTURER', 'ACTIVE'),
('cuong.bui@hcmut.edu.vn', 'Bùi Tuấn Cường', '2210001', 'STUDENT', 'ACTIVE'),
('khanh.nguyen@hcmut.edu.vn', 'Nguyễn Gia Khánh', '2210002', 'STUDENT', 'ACTIVE'),
('khoa.nguyen@hcmut.edu.vn', 'Nguyễn Trần Đức Duy Khoa', '2210003', 'STUDENT', 'ACTIVE'),
('quan.dang@hcmut.edu.vn', 'Đặng Minh Quân', '2210004', 'STUDENT', 'ACTIVE'),
('si.le@hcmut.edu.vn', 'Lê Nguyễn Văn Sĩ', '2210005', 'STUDENT', 'ACTIVE'),
('sv.test@hcmut.edu.vn', 'Trần Văn Demo', '2210006', 'STUDENT', 'ACTIVE');

-- 2. Seed Courses
INSERT INTO courses (code, name, semester, description) VALUES
('CO3011', 'Quản lý Dự án Phần mềm', 'HK261', 'Môn học Quản lý Dự án Phần mềm học kỳ 1 năm học 2026-2027'),
('CO2003', 'Hệ thống Máy tính', 'HK261', 'Kiến trúc máy tính và hợp ngữ');

-- 3. Seed Course Members
INSERT INTO course_members (course_id, user_id, member_role) VALUES
(1, 2, 'LECTURER'), -- Thầy Tâm dạy CO3011
(1, 4, 'STUDENT'),
(1, 5, 'STUDENT'),
(1, 6, 'STUDENT'),
(1, 7, 'STUDENT'),
(1, 8, 'STUDENT'),
(1, 9, 'STUDENT'), -- sv.test học CO3011 cùng lớp thầy Tâm
(2, 3, 'LECTURER'), -- Cô Lan Anh dạy CO2003
(2, 4, 'STUDENT'),
(2, 9, 'STUDENT');

-- 4. Seed Files
INSERT INTO files (original_name, file_path, mime_type, size_bytes, uploaded_by) VALUES
('de_bai_milestone_1.pdf', 'uploads/de_bai_m1.pdf', 'application/pdf', 1048576, 2);

-- 5. Materials: không seed (file thật được giảng viên đăng qua API, seed không có file trên đĩa)

-- 6. Seed Assignments (1 File, 1 Quiz)
INSERT INTO assignments (course_id, title, description, type, deadline_at, allow_late, max_score, published_at) VALUES
(1, 'Milestone 1 - Khởi tạo dự án', 'Nộp báo cáo định nghĩa dự án và kế hoạch baseline', 'FILE', CURRENT_TIMESTAMP + INTERVAL '7 days', TRUE, 10.00, CURRENT_TIMESTAMP),
(1, 'Quiz 1 - Khái niệm Bước Step Wise', 'Kiểm tra trắc nghiệm nhanh kiến thức Chương 3', 'QUIZ', CURRENT_TIMESTAMP + INTERVAL '3 days', FALSE, 10.00, CURRENT_TIMESTAMP);

INSERT INTO assignment_attachments (assignment_id, file_id) VALUES (1, 1);

-- 7. Seed Quiz Questions & Options
INSERT INTO quiz_questions (assignment_id, content, points, position) VALUES
(2, 'Bước đầu tiên trong quy trình Step Wise là gì?', 5.00, 1),
(2, 'Trong mô hình Incremental, phân đoạn nào được hoàn thành trước?', 5.00, 2);

INSERT INTO quiz_options (question_id, content, is_correct, position) VALUES
(1, 'Step 0: Select project', TRUE, 1),
(1, 'Step 1: Estimate effort', FALSE, 2),
(1, 'Step 2: Activity network', FALSE, 3),
(2, 'Phân đoạn có rủi ro cao và luồng giá trị cốt lõi (MVP)', TRUE, 1),
(2, 'Phân đoạn có giao diện đẹp nhất', FALSE, 2);

-- 8. Seed Submissions
-- Milestone 1 (FILE, assignment 1): chờ chấm / đã chấm / nộp trễ (không đính kèm file thật vì seed không có file trên đĩa)
INSERT INTO submissions (assignment_id, student_id, attempt_no, status, is_late, note, score, feedback, graded_by, graded_at, submitted_at) VALUES
(1, 4, 1, 'SUBMITTED', FALSE, 'Em nộp báo cáo Milestone 1.', NULL, NULL, NULL, NULL, CURRENT_TIMESTAMP - INTERVAL '2 hours'),
(1, 5, 1, 'GRADED', FALSE, 'Báo cáo nhóm 2.', 8.50, 'Kế hoạch baseline rõ ràng, cần bổ sung phần rủi ro.', 2, CURRENT_TIMESTAMP - INTERVAL '1 hour', CURRENT_TIMESTAMP - INTERVAL '1 day'),
(1, 6, 1, 'SUBMITTED', TRUE, 'Nộp trễ do trùng lịch thi.', NULL, NULL, NULL, NULL, CURRENT_TIMESTAMP - INTERVAL '30 minutes');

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
