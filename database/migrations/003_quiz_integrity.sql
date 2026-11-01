-- A8b/A9b only. Apply once to an existing pre-quiz-integrity database.
-- Fresh databases use schema.sql instead. Run with psql -v ON_ERROR_STOP=1.
-- Requires an operational base schema; does not repair the course_members enum mismatch.
-- This transaction fails on invalid legacy data; it never deletes or rewrites answers.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

LOCK TABLE assignments, submissions, quiz_questions, quiz_options, quiz_answers IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM assignments WHERE type = 'QUIZ' AND NOT (max_score BETWEEN 1 AND 100)) THEN
        RAISE EXCEPTION 'Quiz migration blocked: QUIZ max_score must be between 1 and 100' USING ERRCODE = '23514';
    END IF;
    IF EXISTS (SELECT 1 FROM quiz_questions WHERE NOT (content ~ '[^[:space:]]')
               OR NOT (points BETWEEN 0.1 AND 999.99) OR position <= 0) THEN
        RAISE EXCEPTION 'Quiz migration blocked: invalid question content, points or position' USING ERRCODE = '23514';
    END IF;
    IF EXISTS (SELECT 1 FROM quiz_questions GROUP BY assignment_id, position HAVING COUNT(*) > 1) THEN
        RAISE EXCEPTION 'Quiz migration blocked: duplicate question positions' USING ERRCODE = '23514';
    END IF;
    IF EXISTS (SELECT 1 FROM quiz_options WHERE NOT (content ~ '[^[:space:]]') OR position <= 0) THEN
        RAISE EXCEPTION 'Quiz migration blocked: invalid option content or position' USING ERRCODE = '23514';
    END IF;
    IF EXISTS (SELECT 1 FROM quiz_options GROUP BY question_id, position HAVING COUNT(*) > 1) THEN
        RAISE EXCEPTION 'Quiz migration blocked: duplicate option positions' USING ERRCODE = '23514';
    END IF;
    IF EXISTS (SELECT 1 FROM quiz_options WHERE is_correct GROUP BY question_id HAVING COUNT(*) > 1) THEN
        RAISE EXCEPTION 'Quiz migration blocked: multiple correct options in one question' USING ERRCODE = '23514';
    END IF;
    IF EXISTS (SELECT 1 FROM quiz_answers GROUP BY submission_id, question_id HAVING COUNT(*) > 1) THEN
        RAISE EXCEPTION 'Quiz migration blocked: duplicate answers for one submission/question' USING ERRCODE = '23514';
    END IF;
    IF EXISTS (
        SELECT 1 FROM quiz_answers a
        LEFT JOIN submissions s ON s.id = a.submission_id
        LEFT JOIN quiz_questions q ON q.id = a.question_id
        LEFT JOIN quiz_options o ON o.id = a.selected_option_id
        WHERE s.id IS NULL OR q.id IS NULL OR o.id IS NULL
           OR s.assignment_id IS DISTINCT FROM q.assignment_id
           OR o.question_id IS DISTINCT FROM a.question_id
    ) THEN
        RAISE EXCEPTION 'Quiz migration blocked: answers reference a different question or assignment' USING ERRCODE = '23514';
    END IF;
END $$;

ALTER TABLE assignments ADD CONSTRAINT chk_quiz_max_score CHECK (type <> 'QUIZ' OR max_score BETWEEN 1 AND 100);

ALTER TABLE quiz_questions
    ADD CONSTRAINT chk_quiz_question_content CHECK (content ~ '[^[:space:]]'),
    ADD CONSTRAINT chk_quiz_question_points CHECK (points BETWEEN 0.1 AND 999.99),
    ADD CONSTRAINT chk_quiz_question_position CHECK (position > 0),
    ADD CONSTRAINT uq_quiz_question_position UNIQUE (assignment_id, position),
    ADD CONSTRAINT uq_quiz_question_assignment UNIQUE (id, assignment_id);

ALTER TABLE quiz_options
    ADD CONSTRAINT chk_quiz_option_content CHECK (content ~ '[^[:space:]]'),
    ADD CONSTRAINT chk_quiz_option_position CHECK (position > 0),
    ADD CONSTRAINT uq_quiz_option_position UNIQUE (question_id, position),
    ADD CONSTRAINT uq_quiz_option_question UNIQUE (id, question_id);

CREATE UNIQUE INDEX uq_quiz_option_correct ON quiz_options (question_id) WHERE is_correct;
ALTER TABLE submissions ADD CONSTRAINT uq_quiz_submission_assignment UNIQUE (id, assignment_id);

ALTER TABLE quiz_answers ADD COLUMN assignment_id BIGINT;
-- Validated above; only derive the new key. Existing answer choices and scores stay unchanged.
UPDATE quiz_answers a SET assignment_id = s.assignment_id FROM submissions s WHERE s.id = a.submission_id;
ALTER TABLE quiz_answers ALTER COLUMN assignment_id SET NOT NULL;
ALTER TABLE quiz_answers
    ADD CONSTRAINT uq_quiz_answer_question UNIQUE (submission_id, question_id),
    ADD CONSTRAINT fk_quiz_answer_submission FOREIGN KEY (submission_id, assignment_id)
        REFERENCES submissions(id, assignment_id) ON DELETE CASCADE,
    ADD CONSTRAINT fk_quiz_answer_question FOREIGN KEY (question_id, assignment_id)
        REFERENCES quiz_questions(id, assignment_id) ON DELETE CASCADE,
    ADD CONSTRAINT fk_quiz_answer_option FOREIGN KEY (selected_option_id, question_id)
        REFERENCES quiz_options(id, question_id) ON DELETE CASCADE;
ALTER TABLE quiz_answers
    DROP CONSTRAINT quiz_answers_submission_id_fkey,
    DROP CONSTRAINT quiz_answers_question_id_fkey,
    DROP CONSTRAINT quiz_answers_selected_option_id_fkey;

CREATE INDEX idx_quiz_answers_question_assignment ON quiz_answers (question_id, assignment_id);
CREATE INDEX idx_quiz_answers_option_question ON quiz_answers (selected_option_id, question_id);
COMMIT;
