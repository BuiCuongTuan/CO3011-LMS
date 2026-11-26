import { Inject, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { AuthUser } from '../auth/auth.types';
import { ApiError } from '../common/api-error';
import { NotificationsService } from '../notifications/notifications.service';
import { GradeSubmissionDto } from './grading.dto';

const submissionFields = `s.id::int AS id, s.assignment_id::int AS "assignmentId", s.student_id::int AS "studentId",
  s.attempt_no AS "attemptNo", s.status, s.is_late AS "isLate", s.note, s.score::float8 AS score, s.feedback,
  s.graded_by::int AS "gradedBy", s.graded_at AS "gradedAt", s.submitted_at AS "submittedAt",
  a.title AS "assignmentTitle", a.type, a.max_score::float8 AS "maxScore", a.course_id::int AS "courseId",
  c.code AS "courseCode", c.name AS "courseName", u.full_name AS "studentName", u.student_code AS "studentCode",
  f.id::int AS "fileId", f.original_name AS "fileName"`;
const submissionJoins = `JOIN assignments a ON a.id = s.assignment_id JOIN courses c ON c.id = a.course_id
  JOIN users u ON u.id = s.student_id LEFT JOIN files f ON f.id = s.file_id`;

@Injectable()
export class GradingService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  async assignments(actor: AuthUser) {
    const { rows } = await this.db.query(`SELECT a.id::int AS id, a.title, a.type, a.max_score::float8 AS "maxScore",
      a.deadline_at AS "deadlineAt", a.allow_late AS "allowLate", c.id::int AS "courseId", c.code AS "courseCode", c.name AS "courseName"
      FROM assignments a JOIN courses c ON c.id = a.course_id
      WHERE ($1 = 'ADMIN' OR EXISTS (SELECT 1 FROM course_members cm WHERE cm.course_id = a.course_id
        AND cm.user_id = $2 AND cm.member_role = 'LECTURER')) ORDER BY a.id DESC`, [actor.role, actor.id]);
    return { items: rows };
  }

  async submissions(assignmentId: number, actor: AuthUser, classId?: string) {
    if (classId !== undefined && !/^\d+$/.test(classId)) throw new ApiError(400, 'VALIDATION_ERROR', 'classId không hợp lệ.');
    const assignment = await this.db.query('SELECT course_id FROM assignments WHERE id = $1', [assignmentId]);
    if (!assignment.rows.length) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài tập.');
    await this.requireLecturer(assignment.rows[0].course_id, actor);
    // Giảng viên chỉ chấm sinh viên thuộc các lớp mình phụ trách; admin xem tất cả.
    // Môn đã chia lớp mà giảng viên chưa được gán lớp nào thì danh sách trống. Môn chưa có lớp nào thì không có gì để phân.
    let classIds: string[] | null = classId === undefined ? null : [classId];
    if (actor.role === 'LECTURER') {
      const classes = await this.db.query<{ id: string; mine: boolean }>(`SELECT c.id::text AS id,
        EXISTS (SELECT 1 FROM class_members cm WHERE cm.class_id = c.id AND cm.user_id = $2) AS mine
        FROM course_classes c WHERE c.course_id = $1`, [assignment.rows[0].course_id, actor.id]);
      if (classes.rows.length) {
        const own = classes.rows.filter((r) => r.mine).map((r) => r.id);
        if (classId !== undefined && !own.includes(classId)) throw new ApiError(403, 'FORBIDDEN', 'Bạn không phụ trách lớp này.');
        classIds = classId === undefined ? own : [classId];
      }
    }
    const { rows } = await this.db.query(`SELECT ${submissionFields} FROM v_latest_submissions s ${submissionJoins}
      WHERE s.assignment_id = $1
        AND ($2::bigint[] IS NULL OR EXISTS (SELECT 1 FROM class_members cm
          WHERE cm.class_id = ANY($2::bigint[]) AND cm.course_id = a.course_id AND cm.user_id = s.student_id))
      ORDER BY u.full_name, s.student_id`, [assignmentId, classIds]);
    return { items: rows };
  }

  async mine(actor: AuthUser) {
    const { rows } = await this.db.query(`SELECT ${submissionFields} FROM v_latest_submissions s ${submissionJoins}
      WHERE s.student_id = $1 AND a.published_at IS NOT NULL ORDER BY s.submitted_at DESC`, [actor.id]);
    return { items: rows };
  }

  async get(id: number, actor: AuthUser) {
    const { rows } = await this.db.query(`SELECT ${submissionFields} FROM submissions s ${submissionJoins} WHERE s.id = $1`, [id]);
    const submission = rows[0];
    if (!submission) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài nộp.');
    if (actor.role === 'STUDENT') {
      if (submission.studentId !== actor.id) throw new ApiError(403, 'FORBIDDEN', 'Bạn chỉ được xem bài nộp của mình.');
    } else { await this.requireLecturer(submission.courseId, actor); }
    return submission;
  }

  /** Chi tiết bài làm trắc nghiệm của một lần nộp (giảng viên/admin của môn): từng câu, đáp án đã chọn và đáp án đúng. */
  async quizAnswers(id: number, actor: AuthUser) {
    const sub = await this.db.query(
      `SELECT s.id, s.assignment_id, a.course_id, a.type FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.id = $1`, [id]);
    if (!sub.rows.length) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài nộp.');
    const row = sub.rows[0];
    await this.requireLecturer(row.course_id, actor);
    if (row.type !== 'QUIZ') throw new ApiError(400, 'VALIDATION_ERROR', 'Chỉ bài trắc nghiệm mới có chi tiết đáp án.');
    const { rows } = await this.db.query(`SELECT q.id::int AS "questionId", q.position, q.content, q.points::float8 AS points,
        so.id::int AS "selectedOptionId", so.content AS "selectedContent",
        co.id::int AS "correctOptionId", co.content AS "correctContent",
        COALESCE(so.id = co.id, FALSE) AS "isCorrect"
      FROM quiz_questions q
      LEFT JOIN quiz_answers qa ON qa.question_id = q.id AND qa.submission_id = $1
      LEFT JOIN quiz_options so ON so.id = qa.selected_option_id
      LEFT JOIN quiz_options co ON co.question_id = q.id AND co.is_correct
      WHERE q.assignment_id = $2 ORDER BY q.position`, [id, row.assignment_id]);
    return { submissionId: id, items: rows };
  }

  private async requireLecturer(courseId: number, actor: AuthUser) {
    if (actor.role === 'ADMIN') return;
    const { rows } = await this.db.query("SELECT 1 FROM course_members WHERE course_id = $1 AND user_id = $2 AND member_role = 'LECTURER'", [courseId, actor.id]);
    if (actor.role !== 'LECTURER' || !rows.length) throw new ApiError(403, 'FORBIDDEN', 'Bạn không phụ trách môn học này.');
  }

  async grade(id: number, input: GradeSubmissionDto, actor: AuthUser) {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(`SELECT s.id, s.student_id, s.assignment_id, a.course_id, a.type, a.title, a.max_score::float8 AS "maxScore"
        FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.id = $1 FOR UPDATE OF s, a`, [id]);
      const submission = rows[0];
      if (!submission) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài nộp.');
      if (actor.role !== 'ADMIN') {
        const membership = await client.query("SELECT 1 FROM course_members WHERE course_id = $1 AND user_id = $2 AND member_role = 'LECTURER' FOR SHARE", [submission.course_id, actor.id]);
        if (actor.role !== 'LECTURER' || !membership.rows.length) throw new ApiError(403, 'FORBIDDEN', 'Bạn không phụ trách môn học này.');
      }
      if (submission.type !== 'FILE') throw new ApiError(400, 'VALIDATION_ERROR', 'A10 chỉ chấm thủ công bài tập nộp file.');
      if (input.score > submission.maxScore) throw new ApiError(400, 'VALIDATION_ERROR', `Điểm phải nằm trong khoảng 0–${submission.maxScore}.`);
      await client.query(`UPDATE submissions SET score = $2, feedback = $3, status = 'GRADED', graded_by = $4, graded_at = NOW() WHERE id = $1`,
      [id, input.score, input.feedback?.trim() || null, actor.id]);
      await this.notifications.createForUser(client, {
        userId: submission.student_id,
        type: 'SUBMISSION_GRADED',
        title: `Đã có điểm: ${submission.title}`,
        message: `Điểm: ${input.score}/${submission.maxScore}${input.feedback?.trim() ? '. ' + input.feedback.trim() : ''}`,
        courseId: submission.course_id,
        assignmentId: submission.assignment_id,
      });
      const result = await client.query(`SELECT ${submissionFields} FROM submissions s ${submissionJoins} WHERE s.id = $1`, [id]);
      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  }

  async file(id: number, actor: AuthUser) {
    await this.get(id, actor);
    const { rows } = await this.db.query(`SELECT f.file_path AS path, f.original_name AS name FROM submissions s JOIN files f ON f.id = s.file_id WHERE s.id = $1`, [id]);
    if (!rows.length) throw new ApiError(404, 'NOT_FOUND', 'Bài nộp không có tệp.');
    return rows[0] as { path: string; name: string };
  }
}
