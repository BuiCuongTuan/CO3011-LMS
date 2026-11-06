-- Focused fixture: quiz-related tables before migration 003, not an application schema.
-- Columns/constraints relevant to migration match the legacy schema.sql.
CREATE TYPE assignment_type AS ENUM ('FILE', 'QUIZ');

CREATE TABLE assignments (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type assignment_type NOT NULL,
    max_score NUMERIC(5,2) NOT NULL DEFAULT 10,
    CONSTRAINT uq_assignment_id_type UNIQUE (id,type)
);
CREATE TABLE quiz_questions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    assignment_id BIGINT NOT NULL,
    assignment_type assignment_type NOT NULL DEFAULT 'QUIZ',
    content TEXT NOT NULL,
    points NUMERIC(5,2) NOT NULL DEFAULT 1,
    position INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_quiz_assignment FOREIGN KEY (assignment_id,assignment_type)
        REFERENCES assignments(id,type) ON DELETE CASCADE,
    CONSTRAINT chk_quiz_assignment_type CHECK (assignment_type='QUIZ')
);
CREATE TABLE quiz_options (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    question_id BIGINT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    position INT NOT NULL DEFAULT 1
);
CREATE TABLE submissions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    assignment_id BIGINT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL,
    attempt_no INT NOT NULL DEFAULT 1,
    score NUMERIC(5,2),
    note TEXT,
    CONSTRAINT uq_student_assignment_attempt UNIQUE (assignment_id,student_id,attempt_no),
    CONSTRAINT chk_score_valid CHECK (score IS NULL OR (score>=0 AND score<=100))
);
CREATE TABLE quiz_answers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    submission_id BIGINT NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
    question_id BIGINT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
    selected_option_id BIGINT NOT NULL REFERENCES quiz_options(id) ON DELETE CASCADE
);

INSERT INTO assignments (type,max_score) VALUES ('QUIZ',10),('QUIZ',20),('FILE',200);
INSERT INTO quiz_questions (assignment_id,content,points,position)
    VALUES (1,'Legacy Q1',1,1),(1,'Legacy Q2',2,2),(2,'Other quiz',2,1);
INSERT INTO quiz_options (question_id,content,is_correct,position)
    VALUES (1,'A',true,1),(1,'B',false,2),(2,'C',true,1),(2,'D',false,2),(3,'E',true,1),(3,'F',false,2);
INSERT INTO submissions (assignment_id,student_id,score,note)
    VALUES (1,101,5,'Preserve quiz history'),(2,101,10,'Other quiz'),(3,101,NULL,'Preserve FILE history');
INSERT INTO quiz_answers (submission_id,question_id,selected_option_id) VALUES (1,1,1);
