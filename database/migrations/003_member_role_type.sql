-- Composite FK columns must use the same enum type as users.role.
BEGIN;
DROP VIEW IF EXISTS v_assignment_student_status;
ALTER TABLE course_members DROP CONSTRAINT IF EXISTS fk_course_member_user_role;
ALTER TABLE course_members ALTER COLUMN member_role TYPE user_role USING member_role::text::user_role;
ALTER TABLE course_members ADD CONSTRAINT fk_course_member_user_role
  FOREIGN KEY (user_id, member_role) REFERENCES users(id, role) ON DELETE CASCADE;
ALTER TABLE course_members DROP CONSTRAINT IF EXISTS chk_course_member_role;
ALTER TABLE course_members DROP CONSTRAINT IF EXISTS course_members_member_role_check;
ALTER TABLE course_members ADD CONSTRAINT course_members_member_role_check CHECK (member_role IN ('LECTURER', 'STUDENT'));
CREATE OR REPLACE VIEW v_assignment_student_status AS
SELECT cm.course_id, cm.user_id AS student_id, u.full_name, u.email, u.student_code,
  a.id AS assignment_id, a.title AS assignment_title, a.deadline_at,
  CASE WHEN ls.id IS NULL THEN 'NOT_SUBMITTED' ELSE ls.status::text END AS status,
  COALESCE(ls.is_late, false) AS is_late, ls.score, ls.submitted_at
FROM course_members cm
JOIN users u ON cm.user_id = u.id AND cm.member_role = 'STUDENT'
JOIN assignments a ON a.course_id = cm.course_id AND a.published_at IS NOT NULL
LEFT JOIN v_latest_submissions ls ON ls.assignment_id = a.id AND ls.student_id = u.id;
COMMIT;
