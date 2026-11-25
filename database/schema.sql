-- Kích hoạt extension nếu cần
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ENUM TYPES
CREATE TYPE user_role AS ENUM ('ADMIN', 'LECTURER', 'STUDENT');
CREATE TYPE user_status AS ENUM ('INVITED', 'ACTIVE', 'DISABLED');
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
    member_role user_role NOT NULL,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (course_id, user_id),
    CONSTRAINT course_members_member_role_check CHECK (member_role IN ('LECTURER', 'STUDENT')),
    CONSTRAINT fk_course_member_user_role
        FOREIGN KEY (user_id, member_role) 
        REFERENCES users(id, role) ON DELETE CASCADE
);

-- Classes within a course/semester. Course membership remains the access boundary.
CREATE TABLE IF NOT EXISTS course_classes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (course_id, code),
    UNIQUE (id, course_id)
);

CREATE TABLE IF NOT EXISTS class_members (
    class_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    PRIMARY KEY (class_id, user_id),
    FOREIGN KEY (class_id, course_id) REFERENCES course_classes(id, course_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id, user_id) REFERENCES course_members(course_id, user_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS class_members_course_user_idx ON class_members(course_id, user_id);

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
    CONSTRAINT uq_assignment_id_type UNIQUE (id, type),
    CONSTRAINT chk_quiz_max_score CHECK (type <> 'QUIZ' OR max_score BETWEEN 1 AND 100)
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
    CONSTRAINT chk_quiz_assignment_type CHECK (assignment_type = 'QUIZ'),
    CONSTRAINT chk_quiz_question_content CHECK (content ~ '[^[:space:]]'),
    CONSTRAINT chk_quiz_question_points CHECK (points BETWEEN 0.1 AND 999.99),
    CONSTRAINT chk_quiz_question_position CHECK (position > 0),
    CONSTRAINT uq_quiz_question_position UNIQUE (assignment_id, position),
    CONSTRAINT uq_quiz_question_assignment UNIQUE (id, assignment_id)
);

CREATE TABLE quiz_options (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    question_id BIGINT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    position INT NOT NULL DEFAULT 1,
    CONSTRAINT chk_quiz_option_content CHECK (content ~ '[^[:space:]]'),
    CONSTRAINT chk_quiz_option_position CHECK (position > 0),
    CONSTRAINT uq_quiz_option_position UNIQUE (question_id, position),
    CONSTRAINT uq_quiz_option_question UNIQUE (id, question_id)
);

-- At most one correct option; DTO/service require exactly one and at least two options.
CREATE UNIQUE INDEX uq_quiz_option_correct ON quiz_options (question_id) WHERE is_correct;

-- 7. SUBMISSIONS & ANSWERS
CREATE TABLE submissions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    assignment_id BIGINT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    attempt_no INT NOT NULL DEFAULT 1,
    request_id UUID,
    status submission_status NOT NULL DEFAULT 'SUBMITTED',
    is_late BOOLEAN NOT NULL DEFAULT FALSE,
    file_id BIGINT REFERENCES files(id) ON DELETE SET NULL,
    note TEXT,
    score NUMERIC(5, 2),
    feedback TEXT,
    graded_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    graded_at TIMESTAMPTZ,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_submission_request UNIQUE (assignment_id, student_id, request_id),
    CONSTRAINT uq_student_assignment_attempt UNIQUE (assignment_id, student_id, attempt_no),
    CONSTRAINT uq_quiz_submission_assignment UNIQUE (id, assignment_id),
    CONSTRAINT chk_score_valid CHECK (score IS NULL OR (score >= 0 AND score <= 100))
);

CREATE TABLE quiz_answers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    submission_id BIGINT NOT NULL,
    assignment_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    selected_option_id BIGINT NOT NULL,
    CONSTRAINT uq_quiz_answer_question UNIQUE (submission_id, question_id),
    CONSTRAINT fk_quiz_answer_submission FOREIGN KEY (submission_id, assignment_id)
        REFERENCES submissions(id, assignment_id) ON DELETE CASCADE,
    CONSTRAINT fk_quiz_answer_question FOREIGN KEY (question_id, assignment_id)
        REFERENCES quiz_questions(id, assignment_id) ON DELETE CASCADE,
    CONSTRAINT fk_quiz_answer_option FOREIGN KEY (selected_option_id, question_id)
        REFERENCES quiz_options(id, question_id) ON DELETE CASCADE
);

CREATE INDEX idx_quiz_answers_question_assignment ON quiz_answers (question_id, assignment_id);
CREATE INDEX idx_quiz_answers_option_question ON quiz_answers (selected_option_id, question_id);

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

CREATE INDEX idx_notifications_user_read_created
    ON notifications (user_id, is_read, created_at DESC, id DESC);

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
