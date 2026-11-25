-- Run before deploying the assignment/submission update to an existing database.
-- NULL preserves compatibility with older clients and QUIZ submissions.
BEGIN;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS request_id UUID;
CREATE UNIQUE INDEX IF NOT EXISTS uq_submission_request
  ON submissions (assignment_id, student_id, request_id);
COMMIT;
