import { Inject, Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { AuthUser } from '../auth/auth.types';
import { ApiError } from '../common/api-error';
@Injectable()
export class ReportsService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  private async snapshot<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.db.connect(); let discard = false;
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      const result = await work(client);
      await client.query('COMMIT'); return result;
    } catch (error) {
      try { await client.query('ROLLBACK'); } catch { discard = true; }
      throw error;
    } finally { client.release(discard); }
  }
  private async access(client: PoolClient, courseId: number, user: AuthUser, staffOnly = false) {
    const course = await client.query('SELECT id, code, name FROM courses WHERE id=$1', [courseId]);
    if (!course.rows.length) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy môn học.');
    if (user.role !== 'ADMIN') {
      const member = await client.query(`SELECT 1 FROM course_members WHERE course_id=$1 AND user_id=$2 AND member_role::text=$3`, [courseId, user.id, user.role]);
      if (!member.rowCount || (staffOnly && user.role !== 'LECTURER')) throw new ApiError(403, 'FORBIDDEN', 'Bạn không có quyền xem báo cáo môn học này.');
    }
    return course.rows[0];
  }
  status(assignmentId: number, user: AuthUser) {
    return this.snapshot(async (client) => {
      const found = await client.query('SELECT course_id FROM assignments WHERE id=$1', [assignmentId]);
      if (!found.rows.length) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài tập.');
      await this.access(client, Number(found.rows[0].course_id), user, true);
      const { rows } = await client.query(`SELECT u.id::int AS "studentId", u.full_name AS "fullName", u.email, u.student_code AS "studentCode",
        (s.id IS NOT NULL) AS "hasSubmitted",
        CASE WHEN s.id IS NOT NULL THEN json_build_object(
          'id',s.id::int,'assignmentId',s.assignment_id::int,'studentId',s.student_id::int,
          'attemptNo',s.attempt_no,'status',s.status,'isLate',s.is_late,'submittedAt',s.submitted_at,
          'note',s.note,'score',s.score::float8,'feedback',s.feedback,'gradedAt',s.graded_at
        ) ELSE NULL END AS "latestSubmission"
        FROM course_members cm JOIN users u ON u.id=cm.user_id
        LEFT JOIN v_latest_submissions s ON s.assignment_id=$1 AND s.student_id=cm.user_id
        WHERE cm.course_id=$2 AND cm.member_role='STUDENT' ORDER BY u.full_name,u.id`, [assignmentId, found.rows[0].course_id]);
      return { assignmentId, totalStudents: rows.length, submittedCount: rows.filter((r) => r.hasSubmitted).length,
        lateCount: rows.filter((r) => r.latestSubmission?.isLate).length,
        gradedCount: rows.filter((r) => r.latestSubmission?.status === 'GRADED').length, items: rows };
    });
  }
  gradebook(courseId: number, user: AuthUser) {
    return this.snapshot(async (client) => {
      const course = await this.access(client, courseId, user);
      const assignments = await client.query(`SELECT id::int AS id,title,type,max_score::float8 AS "maxScore",deadline_at AS "deadlineAt"
        FROM assignments WHERE course_id=$1 AND published_at IS NOT NULL ORDER BY deadline_at,id`, [courseId]);
      const { rows } = await client.query(`SELECT u.id::int AS "studentId",u.full_name AS "fullName",u.email,u.student_code AS "studentCode",
        COALESCE(json_agg(json_build_object('assignmentId',a.id::int,'status',COALESCE(s.status::text,'NOT_SUBMITTED'),
          'score',CASE WHEN s.status='GRADED' THEN s.score::float8 ELSE NULL END,'isLate',s.is_late,
          'attemptNo',s.attempt_no,'submissionId',s.id::int,'submittedAt',s.submitted_at)
          ORDER BY a.deadline_at,a.id) FILTER (WHERE a.id IS NOT NULL),'[]'::json) AS grades,
        ROUND(AVG(CASE WHEN s.status='GRADED' AND a.max_score>0 THEN s.score/a.max_score*10 END),2)::float8 AS "average10"
        FROM course_members cm JOIN users u ON u.id=cm.user_id
        LEFT JOIN assignments a ON a.course_id=cm.course_id AND a.published_at IS NOT NULL
        LEFT JOIN v_latest_submissions s ON s.assignment_id=a.id AND s.student_id=cm.user_id
        WHERE cm.course_id=$1 AND cm.member_role='STUDENT' AND ($2::int IS NULL OR cm.user_id=$2)
        GROUP BY u.id ORDER BY u.full_name,u.id`, [courseId, user.role === 'STUDENT' ? user.id : null]);
      // Student responses never expose classmates' activity or aggregates.
      const weeks = user.role === 'STUDENT' ? { rows: [] } : await client.query(`
        WITH weeks AS (SELECT generate_series(date_trunc('week',CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh')-INTERVAL '5 weeks',
          date_trunc('week',CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Ho_Chi_Minh'),INTERVAL '1 week') AS start)
        SELECT to_char(w.start,'YYYY-MM-DD') AS "weekStart",COUNT(s.id)::int AS count FROM weeks w
        LEFT JOIN (submissions s JOIN assignments a ON a.id=s.assignment_id AND a.course_id=$1 AND a.published_at IS NOT NULL
          JOIN course_members cm ON cm.course_id=a.course_id AND cm.user_id=s.student_id AND cm.member_role='STUDENT')
          ON (s.submitted_at AT TIME ZONE 'Asia/Ho_Chi_Minh')>=w.start AND (s.submitted_at AT TIME ZONE 'Asia/Ho_Chi_Minh')<w.start+INTERVAL '1 week'
        GROUP BY w.start ORDER BY w.start`, [courseId]);
      return { courseId, course: { code: course.code, name: course.name }, assignments: assignments.rows, rows, weeks: weeks.rows,
        averageRule: 'Trung bình các điểm đã chấm của lần nộp mới nhất, chuẩn hóa về thang 10; không thay điểm học phần có trọng số.' };
    });
  }
}
