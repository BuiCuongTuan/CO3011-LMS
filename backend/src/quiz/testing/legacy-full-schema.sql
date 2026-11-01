-- Frozen full schema before quiz migration 003 (source: a0367ff).
-- For isolated upgrade E2E only; retains the known membership enum mismatch.
-- Test-only compatibility still requires explicit opt-in.
-- Kích hoạt extension nếu cần
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ENUM TYPES
CREATE TYPE user_role AS ENUM ('ADMIN', 'LECTURER', 'STUDENT');
CREATE TYPE user_status AS ENUM ('INVITED', 'ACTIVE', 'DISABLED');
CREATE TYPE member_role AS ENUM ('LECTURER', 'STUDENT');
CREATE TYPE assignment_type AS ENUM ('FILE', 'QUIZ');
CREATE TYPE submission_status AS ENUM ('SUBMITTED', 'GRADED');
CREATE TYPE notification_type AS ENUM ('ASSIGNMENT_PUBLISHED', 'SUBMISSION_GRADED');

-- 2. USERS & OTP
CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    student_code VARCHAR(50) UNIQUE,
    role user_role NOT NULL,
    status user_status NOT NULL DEFAULT 'ACTIVE',
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_student_code CHECK (
        (role = 'STUDENT' AND student_code IS NOT NULL) OR
        (role <> 'STUDENT' AND student_code IS NULL)
    ),
    CONSTRAINT uq_user_id_role UNIQUE (id, role)
);

CREATE TABLE otp_codes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    code_hash VARCHAR(255) NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS otp_codes_email_created_idx ON otp_codes (email, created_at DESC);

-- 3. COURSES & MEMBERS
CREATE TABLE courses (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    semester VARCHAR(50) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_course_code_semester UNIQUE (code, semester)
);

CREATE TABLE course_members (
    course_id BIGINT REFERENCES courses(id) ON DELETE CASCADE,
    user_id BIGINT,
    member_role member_role NOT NULL,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (course_id, user_id),
    CONSTRAINT fk_course_member_user_role
        FOREIGN KEY (user_id, member_role)
        REFERENCES users(id, role) ON DELETE CASCADE
);

-- 4. FILES & MATERIALS
CREATE TABLE files (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    original_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT NOT NULL,
    uploaded_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE materials (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    file_id BIGINT NOT NULL REFERENCES files(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    chapter VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. ASSIGNMENTS & ATTACHMENTS
CREATE TABLE assignments (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    type assignment_type NOT NULL,
    deadline_at TIMESTAMPTZ NOT NULL,
    allow_late BOOLEAN NOT NULL DEFAULT FALSE,
    max_score NUMERIC(5, 2) NOT NULL DEFAULT 10.00,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_assignment_id_type UNIQUE (id, type)
);

CREATE TABLE assignment_attachments (
    assignment_id BIGINT REFERENCES assignments(id) ON DELETE CASCADE,
    file_id BIGINT REFERENCES files(id) ON DELETE CASCADE,
    PRIMARY KEY (assignment_id, file_id)
);

-- 6. QUIZ QUESTIONS & OPTIONS
CREATE TABLE quiz_questions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    assignment_id BIGINT NOT NULL,
    assignment_type assignment_type NOT NULL DEFAULT 'QUIZ',
    content TEXT NOT NULL,
    points NUMERIC(5, 2) NOT NULL DEFAULT 1.00,
    position INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_quiz_assignment
        FOREIGN KEY (assignment_id, assignment_type)
        REFERENCES assignments(id, type) ON DELETE CASCADE,
    CONSTRAINT chk_quiz_assignment_type CHECK (assignment_type = 'QUIZ')
);

CREATE TABLE quiz_options (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    question_id BIGINT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    position INT NOT NULL DEFAULT 1
);

-- 7. SUBMISSIONS & ANSWERS
CREATE TABLE submissions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    assignment_id BIGINT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    attempt_no INT NOT NULL DEFAULT 1,
    status submission_status NOT NULL DEFAULT 'SUBMITTED',
    is_late BOOLEAN NOT NULL DEFAULT FALSE,
    file_id BIGINT REFERENCES files(id) ON DELETE SET NULL,
    note TEXT,
    score NUMERIC(5, 2),
    feedback TEXT,
    graded_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    graded_at TIMESTAMPTZ,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_student_assignment_attempt UNIQUE (assignment_id, student_id, attempt_no),
    CONSTRAINT chk_score_valid CHECK (score IS NULL OR (score >= 0 AND score <= 100))
);

CREATE TABLE quiz_answers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    submission_id BIGINT NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
    question_id BIGINT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
    selected_option_id BIGINT NOT NULL REFERENCES quiz_options(id) ON DELETE CASCADE
);

-- 8. NOTIFICATIONS
CREATE TABLE notifications (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    course_id BIGINT REFERENCES courses(id) ON DELETE CASCADE,
    assignment_id BIGINT REFERENCES assignments(id) ON DELETE CASCADE,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. VIEWS CHO THỐNG KÊ & BẢNG ĐIỂM
CREATE OR REPLACE VIEW v_latest_submissions AS
SELECT s.*
FROM submissions s
INNER JOIN (
    SELECT assignment_id, student_id, MAX(attempt_no) AS max_attempt
    FROM submissions
    GROUP BY assignment_id, student_id
) latest ON s.assignment_id = latest.assignment_id
        AND s.student_id = latest.student_id
        AND s.attempt_no = latest.max_attempt;

CREATE OR REPLACE VIEW v_assignment_student_status AS
SELECT
    cm.course_id,
    cm.user_id AS student_id,
    u.full_name,
    u.email,
    u.student_code,
    a.id AS assignment_id,
    a.title AS assignment_title,
    a.deadline_at,
    CASE
        WHEN ls.id IS NULL THEN 'NOT_SUBMITTED'
        ELSE ls.status::text
    END AS status,
    COALESCE(ls.is_late, false) AS is_late,
    ls.score,
    ls.submitted_at
FROM course_members cm
JOIN users u ON cm.user_id = u.id AND cm.member_role = 'STUDENT'
JOIN assignments a ON a.course_id = cm.course_id AND a.published_at IS NOT NULL
LEFT JOIN v_latest_submissions ls ON ls.assignment_id = a.id AND ls.student_id = u.id;
