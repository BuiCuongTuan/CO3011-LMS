-- Optional fixture for a database initialized using schema.sql + seed.sql.
-- Does not clear or overwrite existing submissions. Run from any SQL client.
BEGIN;
INSERT INTO files (original_name, file_path, mime_type, size_bytes, uploaded_by)
SELECT 'demo-submission.txt', 'uploads/demo-submission.txt', 'text/plain', 136, u.id
FROM users u WHERE email = 'cuong.bui@hcmut.edu.vn'
AND NOT EXISTS (SELECT 1 FROM files WHERE file_path = 'uploads/demo-submission.txt');
INSERT INTO submissions (assignment_id, student_id, file_id, note, is_late)
SELECT a.id, u.id, f.id, 'Bài nộp mẫu để kiểm thử A10.', NOW() > a.deadline_at
FROM assignments a JOIN courses c ON c.id = a.course_id
JOIN users u ON u.email = 'cuong.bui@hcmut.edu.vn'
JOIN files f ON f.file_path = 'uploads/demo-submission.txt'
WHERE c.code = 'CO3011' AND a.type = 'FILE'
AND NOT EXISTS (SELECT 1 FROM submissions s WHERE s.assignment_id = a.id AND s.student_id = u.id);
COMMIT;
