import { Inject, Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { AuthUser } from '../auth/auth.types';
import { ApiError } from '../common/api-error';
import { CoursesService } from '../courses/courses.service';
import { DatabaseService } from '../database/database.service';

// The class filter only narrows the student roster. Assignments belong to the course.
const roster = `SELECT u.id, u.full_name, u.student_code
  FROM course_members cm JOIN users u ON u.id = cm.user_id
  WHERE cm.course_id = $1 AND cm.member_role = 'STUDENT'
    AND ($2::bigint IS NULL OR EXISTS (
      SELECT 1 FROM class_members cl WHERE cl.course_id = cm.course_id
        AND cl.user_id = cm.user_id AND cl.class_id = $2::bigint))`;

const assignmentFields = `a.id::text AS id, a.title, a.type, a.deadline_at AS "deadlineAt",
  a.max_score::float8 AS "maxScore"`;

@Injectable()
export class ReportsService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(CoursesService) private readonly courses: CoursesService,
  ) {}

  private async scope(user: AuthUser, courseId: number, classId?: string) {
    const course = await this.db.query('SELECT id::text, code, name, semester FROM courses WHERE id = $1', [courseId]);
    if (!course.rowCount) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy môn học.');
    await this.courses.assertCanManage(user, String(courseId));
    if (classId !== undefined) {
      if (!/^[1-9]\d{0,18}$/.test(classId) || BigInt(classId) > 9223372036854775807n) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'classId không hợp lệ.');
      }
      const found = await this.db.query('SELECT id::text, code FROM course_classes WHERE id = $1 AND course_id = $2', [classId, courseId]);
      if (!found.rowCount) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy lớp học phần trong môn này.');
      return { course: course.rows[0], classInfo: found.rows[0], classId };
    }
    return { course: course.rows[0], classInfo: null, classId: null };
  }

  private async publishedAssignments(courseId: number) {
    const { rows } = await this.db.query(`SELECT ${assignmentFields} FROM assignments a
      WHERE a.course_id = $1 AND a.published_at IS NOT NULL ORDER BY a.deadline_at, a.id`, [courseId]);
    return rows;
  }

  async overview(user: AuthUser, courseId: number, classId?: string) {
    const scope = await this.scope(user, courseId, classId);
    const [assignments, counts] = await Promise.all([
      this.publishedAssignments(courseId),
      this.db.query(`WITH students AS (${roster}), latest AS (
          SELECT DISTINCT ON (s.assignment_id, s.student_id) s.*
          FROM submissions s JOIN assignments a ON a.id = s.assignment_id
          JOIN students st ON st.id = s.student_id
          WHERE a.course_id = $1 AND a.published_at IS NOT NULL
          ORDER BY s.assignment_id, s.student_id, s.attempt_no DESC
        )
        SELECT (SELECT COUNT(*)::int FROM students) AS "studentCount",
          (SELECT COUNT(*)::int FROM submissions s JOIN assignments a ON a.id = s.assignment_id
             JOIN students st ON st.id = s.student_id
             WHERE a.course_id = $1 AND a.published_at IS NOT NULL) AS "submissionCount",
          (SELECT COUNT(*)::int FROM submissions s JOIN assignments a ON a.id = s.assignment_id
             JOIN students st ON st.id = s.student_id
             WHERE a.course_id = $1 AND a.published_at IS NOT NULL AND s.is_late) AS "lateCount",
          (SELECT COUNT(*)::int FROM latest WHERE status = 'SUBMITTED') AS "pendingCount"`,
        [courseId, scope.classId]),
    ]);
    return { course: scope.course, classInfo: scope.classInfo, assignments,
      ...counts.rows[0], publishedAssignmentCount: assignments.length };
  }

  async assignmentStatus(user: AuthUser, courseId: number, assignmentId: number, classId?: string) {
    const scope = await this.scope(user, courseId, classId);
    const assignment = (await this.db.query(`SELECT ${assignmentFields} FROM assignments a
      WHERE a.id = $1 AND a.course_id = $2 AND a.published_at IS NOT NULL`, [assignmentId, courseId])).rows[0];
    if (!assignment) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy bài tập đã công bố trong môn này.');
    const { rows } = await this.db.query(`WITH students AS (${roster})
      SELECT st.id::text AS "studentId", st.full_name AS "studentName", st.student_code AS "studentCode",
        s.id::text AS "submissionId", s.attempt_no AS "attemptNo", s.submitted_at AS "submittedAt",
        s.is_late AS "isLate", s.status AS "gradingStatus", s.score::float8 AS score,
        CASE WHEN s.id IS NULL THEN 'MISSING' WHEN s.is_late THEN 'LATE' ELSE 'ON_TIME' END AS "submissionStatus"
      FROM students st LEFT JOIN LATERAL (
        SELECT s.id, s.attempt_no, s.submitted_at, s.is_late, s.status, s.score
        FROM submissions s WHERE s.assignment_id = $3 AND s.student_id = st.id
        ORDER BY s.attempt_no DESC LIMIT 1
      ) s ON TRUE ORDER BY st.full_name, st.student_code, st.id`, [courseId, scope.classId, assignmentId]);
    return { course: scope.course, classInfo: scope.classInfo, assignment, items: rows };
  }

  async gradebook(user: AuthUser, courseId: number, classId?: string) {
    const scope = await this.scope(user, courseId, classId);
    const assignments = await this.publishedAssignments(courseId);
    const { rows } = await this.db.query(`WITH students AS (${roster})
      SELECT st.id::text AS "studentId", st.full_name AS "studentName", st.student_code AS "studentCode",
        a.id::text AS "assignmentId", s.id::text AS "submissionId", s.status AS "gradingStatus",
        s.is_late AS "isLate", s.score::float8 AS score
      FROM students st LEFT JOIN assignments a ON a.course_id = $1 AND a.published_at IS NOT NULL
      LEFT JOIN LATERAL (
        SELECT s.id, s.status, s.is_late, s.score FROM submissions s
        WHERE s.assignment_id = a.id AND s.student_id = st.id ORDER BY s.attempt_no DESC LIMIT 1
      ) s ON TRUE ORDER BY st.full_name, st.student_code, st.id, a.id`, [courseId, scope.classId]);
    const students = new Map<string, { studentId: string; studentName: string; studentCode: string; results: Record<string, unknown> }>();
    for (const row of rows) {
      if (!students.has(row.studentId)) students.set(row.studentId, {
        studentId: row.studentId, studentName: row.studentName, studentCode: row.studentCode, results: {},
      });
      if (row.assignmentId) students.get(row.studentId)!.results[row.assignmentId] = {
        submissionId: row.submissionId, gradingStatus: row.gradingStatus,
        isLate: row.isLate, score: row.score,
      };
    }
    return { course: scope.course, classInfo: scope.classInfo, assignments, students: [...students.values()] };
  }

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
  gradebookSummary(courseId: number, user: AuthUser) {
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

  /** Lượt nộp theo tuần (tuần bắt đầu từ thứ Hai, giờ VN) của N tuần gần nhất, tuần hiện tại ở cuối. */
  async weeklySubmissions(user: AuthUser, courseId: number, weeksParam?: string) {
    let weeks = 6;
    if (weeksParam !== undefined) {
      if (!/^\d{1,2}$/.test(weeksParam) || Number(weeksParam) < 1 || Number(weeksParam) > 26) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'weeks phải là số nguyên từ 1 đến 26.');
      }
      weeks = Number(weeksParam);
    }
    const scope = await this.scope(user, courseId);
    const { rows } = await this.db.query(`WITH wk AS (
        SELECT generate_series(
          date_trunc('week', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - (($2::int - 1) * interval '1 week'),
          date_trunc('week', now() AT TIME ZONE 'Asia/Ho_Chi_Minh'),
          interval '1 week') AS start_at
      )
      SELECT to_char(wk.start_at, 'YYYY-MM-DD') AS "weekStart",
        (SELECT COUNT(*)::int FROM submissions s
           JOIN assignments a ON a.id = s.assignment_id
           JOIN course_members cm ON cm.course_id = a.course_id AND cm.user_id = s.student_id AND cm.member_role = 'STUDENT'
          WHERE a.course_id = $1 AND a.published_at IS NOT NULL
            AND (s.submitted_at AT TIME ZONE 'Asia/Ho_Chi_Minh') >= wk.start_at
            AND (s.submitted_at AT TIME ZONE 'Asia/Ho_Chi_Minh') < wk.start_at + interval '1 week') AS "count"
      FROM wk ORDER BY wk.start_at`, [courseId, weeks]);
    return { course: scope.course, weeks: rows };
  }

  /** Hoạt động gần đây của môn: sinh viên nộp bài và giảng viên chấm bài, mới nhất trước. */
  async recentActivity(user: AuthUser, courseId: number, limitParam?: string) {
    let limit = 5;
    if (limitParam !== undefined) {
      if (!/^\d{1,2}$/.test(limitParam) || Number(limitParam) < 1 || Number(limitParam) > 20) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'limit phải là số nguyên từ 1 đến 20.');
      }
      limit = Number(limitParam);
    }
    const scope = await this.scope(user, courseId);
    const { rows } = await this.db.query(`SELECT * FROM (
        SELECT 'SUBMITTED' AS kind, s.id::text AS "submissionId", u.full_name AS "studentName",
          a.id::text AS "assignmentId", a.title AS "assignmentTitle", a.type AS "assignmentType",
          s.is_late AS "isLate", s.submitted_at AS "occurredAt"
        FROM submissions s JOIN assignments a ON a.id = s.assignment_id
          JOIN users u ON u.id = s.student_id
          JOIN course_members cm ON cm.course_id = a.course_id AND cm.user_id = s.student_id AND cm.member_role = 'STUDENT'
        WHERE a.course_id = $1 AND a.published_at IS NOT NULL
        UNION ALL
        SELECT 'GRADED', s.id::text, u.full_name, a.id::text, a.title, a.type, s.is_late, s.graded_at
        FROM submissions s JOIN assignments a ON a.id = s.assignment_id
          JOIN users u ON u.id = s.student_id
          JOIN course_members cm ON cm.course_id = a.course_id AND cm.user_id = s.student_id AND cm.member_role = 'STUDENT'
        WHERE a.course_id = $1 AND a.published_at IS NOT NULL AND s.graded_by IS NOT NULL AND s.graded_at IS NOT NULL
      ) e ORDER BY "occurredAt" DESC LIMIT $2`, [courseId, limit]);
    return { course: scope.course, items: rows };
  }
}
