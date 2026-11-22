import { Inject, Injectable } from '@nestjs/common';
import { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { QuizQuestionInputDto } from './dto/replace-quiz-questions.dto';
import type { SelectedQuizAnswer } from './quiz-grading';

export interface QuizAssignmentRow {
  id: string;
  courseId: string;
  title?: string;
  type: 'FILE' | 'QUIZ';
  publishedAt: Date | null;
  allowLate: boolean;
  maxScore: string;
}

export interface QuizSubmissionRow {
  id: string;
  assignmentId: string;
  studentId: string;
  attemptNo: number;
  status: 'SUBMITTED' | 'GRADED';
  isLate: boolean;
  submittedAt: Date;
  score: string | null;
  feedback: string | null;
  note: string | null;
  gradedBy: string | null;
  gradedAt: Date | null;
}

const submissionFields = `id, assignment_id AS "assignmentId", student_id AS "studentId",
  attempt_no AS "attemptNo", status, is_late AS "isLate", submitted_at AS "submittedAt",
  score, feedback, note, graded_by AS "gradedBy", graded_at AS "gradedAt"`;

export interface QuizQuestionRow {
  questionId: string;
  content: string;
  points: string;
  position: number;
  optionId: string | null;
  optionContent: string | null;
  optionPosition: number | null;
  isCorrect: boolean | null;
}

@Injectable()
export class QuizRepository {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  async findAssignment(client: PoolClient, assignmentId: number, write: boolean): Promise<QuizAssignmentRow | undefined> {
    const { rows } = await client.query<QuizAssignmentRow>(
      `SELECT id, course_id AS "courseId", title, type, published_at AS "publishedAt",
              allow_late AS "allowLate", max_score AS "maxScore"
       FROM assignments WHERE id = $1 ${write ? 'FOR UPDATE' : 'FOR SHARE'}`,
      [assignmentId],
    );
    return rows[0];
  }

  async isMember(client: PoolClient, courseId: string, userId: number, role: 'LECTURER' | 'STUDENT'): Promise<boolean> {
    const { rows } = await client.query(
      'SELECT 1 FROM course_members WHERE course_id = $1 AND user_id = $2 AND member_role = $3',
      [courseId, userId, role],
    );
    return rows.length > 0;
  }

  async hasSubmissions(client: PoolClient, assignmentId: number): Promise<boolean> {
    const { rows } = await client.query(
      'SELECT 1 FROM submissions WHERE assignment_id = $1 LIMIT 1', [assignmentId],
    );
    return rows.length > 0;
  }

  async submissionClock(client: PoolClient, assignmentId: number): Promise<{ submittedAt: string; isLate: boolean }> {
    const { rows } = await client.query<{ submittedAt: string; isLate: boolean }>(
      `WITH server_time AS MATERIALIZED (SELECT clock_timestamp() AS submitted_at)
       SELECT server_time.submitted_at::text AS "submittedAt",
              server_time.submitted_at > a.deadline_at AS "isLate"
       FROM assignments a CROSS JOIN server_time WHERE a.id = $1`, [assignmentId],
    );
    return rows[0];
  }

  async createSubmission(client: PoolClient, assignmentId: number, studentId: number,
    score: number, submittedAt: string, isLate: boolean): Promise<QuizSubmissionRow> {
    const { rows } = await client.query<QuizSubmissionRow>(
      `INSERT INTO submissions
         (assignment_id, student_id, attempt_no, status, is_late, score, submitted_at, graded_at)
       SELECT $1, $2, COALESCE(MAX(attempt_no), 0) + 1, 'GRADED', $3, $4, $5::timestamptz, clock_timestamp()
       FROM submissions WHERE assignment_id = $1 AND student_id = $2
       RETURNING ${submissionFields}`, [assignmentId, studentId, isLate, score, submittedAt],
    );
    return rows[0];
  }

  async saveAnswers(client: PoolClient, submissionId: string, assignmentId: number, answers: SelectedQuizAnswer[]): Promise<void> {
    for (const answer of answers) {
      await client.query(
        `INSERT INTO quiz_answers (submission_id, assignment_id, question_id, selected_option_id) VALUES ($1, $2, $3, $4)`,
        [submissionId, assignmentId, answer.questionId, answer.selectedOptionId],
      );
    }
  }

  async listMySubmissions(client: PoolClient, assignmentId: number, studentId: number): Promise<QuizSubmissionRow[]> {
    const { rows } = await client.query<QuizSubmissionRow>(
      `SELECT ${submissionFields} FROM submissions
       WHERE assignment_id = $1 AND student_id = $2 ORDER BY attempt_no DESC`, [assignmentId, studentId],
    );
    return rows;
  }

  async readQuestions(client: PoolClient, assignmentId: number): Promise<QuizQuestionRow[]> {
    const { rows } = await client.query<QuizQuestionRow>(
      `SELECT q.id AS "questionId", q.content, q.points, q.position,
              o.id AS "optionId", o.content AS "optionContent", o.position AS "optionPosition",
              o.is_correct AS "isCorrect"
       FROM quiz_questions q LEFT JOIN quiz_options o ON o.question_id = q.id
       WHERE q.assignment_id = $1 ORDER BY q.position, q.id, o.position, o.id`,
      [assignmentId],
    );
    return rows;
  }

  async replaceQuestions(client: PoolClient, assignmentId: number, questions: QuizQuestionInputDto[]): Promise<void> {
    await client.query('DELETE FROM quiz_questions WHERE assignment_id = $1', [assignmentId]);
    for (const [index, question] of questions.entries()) {
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO quiz_questions (assignment_id, content, points, position)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [assignmentId, question.content, question.points, index + 1],
      );
      for (const [optionIndex, option] of question.options.entries()) {
        await client.query(
          `INSERT INTO quiz_options (question_id, content, is_correct, position) VALUES ($1, $2, $3, $4)`,
          [rows[0].id, option.content, option.isCorrect, optionIndex + 1],
        );
      }
    }
  }

  // All queries in an operation must use this client, not the pool, to share the transaction.
  async transaction<T>(operation: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.db.connect();
    let discardConnection = false;
    try {
      await client.query('BEGIN');
      const result = await operation(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // Preserve the original failure and remove this connection from the pool.
        discardConnection = true;
      }
      throw error;
    } finally {
      client.release(discardConnection);
    }
  }
}
