import { Inject, Injectable } from '@nestjs/common';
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
}
