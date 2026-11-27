import { Inject, Injectable } from '@nestjs/common';
import { PoolClient } from 'pg';
import { AuthUser } from '../auth/auth.types';
import { isAllowedEmail } from '../auth/otp.util';
import { ApiError } from '../common/api-error';
import { DatabaseService } from '../database/database.service';
import { CoursesService } from './courses.service';
import { ImportCoursesDto, ImportLecturerDto, ImportStudentDto } from './dto/course.dto';

@Injectable()
export class CourseImportService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(CoursesService) private readonly courses: CoursesService) {}

  async import(input: ImportCoursesDto) {
    const total = input.courses.reduce((n, course) => n + course.classes.reduce(
      (sum, item) => sum + item.students.length + item.lecturers.length, 0), 0);
    if (total > 5000) throw new ApiError(400, 'VALIDATION_ERROR', 'Tối đa 5000 lượt thành viên mỗi lần import.');
    const client = await this.db.connect();
    const result = { createdCourseCount: 0, createdClassCount: 0, createdUserCount: 0,
      addedCourseMemberCount: 0, addedClassMemberCount: 0, skippedClassMemberCount: 0,
      items: [] as { courseId: string; classId: string; code: string; lecturerCount: number; studentCount: number }[] };
    try {
      await client.query('BEGIN');
      // Serialize imports, including accounts shared across multiple courses/classes.
      await client.query('SELECT pg_advisory_xact_lock(60611)');
      for (const course of input.courses) {
        const created = await client.query(`INSERT INTO courses(code, name, semester) VALUES ($1, $2, $3)
          ON CONFLICT (code, semester) DO NOTHING RETURNING id::text`, [course.code, course.name, course.semester]);
        result.createdCourseCount += created.rowCount ?? 0;
        const found = await client.query('SELECT id::text, name FROM courses WHERE code = $1 AND semester = $2 FOR UPDATE',
          [course.code, course.semester]);
        const courseId = found.rows[0].id;
        if (found.rows[0].name !== course.name) {
          throw new ApiError(409, 'CONFLICT', `Tên môn ${course.code} không khớp dữ liệu hiện có.`);
        }
        for (const item of course.classes) {
          const createdClass = await client.query(`INSERT INTO course_classes(course_id, code) VALUES ($1, $2)
            ON CONFLICT (course_id, code) DO NOTHING RETURNING id::text`, [courseId, item.code]);
          result.createdClassCount += createdClass.rowCount ?? 0;
          const classRow = await client.query('SELECT id::text FROM course_classes WHERE course_id = $1 AND code = $2', [courseId, item.code]);
          const classId = classRow.rows[0].id;
          for (const [role, people] of [['LECTURER', item.lecturers], ['STUDENT', item.students]] as const) {
            for (const person of people) {
              const user = await this.resolveUser(client, person, role);
              result.createdUserCount += user.created ? 1 : 0;
              const member = await client.query(`INSERT INTO course_members(course_id, user_id, member_role)
                VALUES ($1, $2, $3) ON CONFLICT (course_id, user_id) DO NOTHING`, [courseId, user.id, role]);
              result.addedCourseMemberCount += member.rowCount ?? 0;
              const classMember = await client.query(`INSERT INTO class_members(class_id, course_id, user_id)
                VALUES ($1, $2, $3) ON CONFLICT (class_id, user_id) DO NOTHING`, [classId, courseId, user.id]);
              result.addedClassMemberCount += classMember.rowCount ?? 0;
              result.skippedClassMemberCount += classMember.rowCount ? 0 : 1;
            }
          }
          const counts = await client.query(`SELECT COUNT(*) FILTER (WHERE m.member_role = 'LECTURER')::int AS "lecturerCount",
            COUNT(*) FILTER (WHERE m.member_role = 'STUDENT')::int AS "studentCount"
            FROM class_members cm JOIN course_members m USING(course_id, user_id) WHERE cm.class_id = $1`, [classId]);
          result.items.push({ courseId, classId, code: item.code, ...counts.rows[0] });
        }
      }
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      if (['23505', '23503'].includes((error as { code?: string }).code ?? '')) {
        throw new ApiError(409, 'CONFLICT', 'Email, MSSV hoặc liên kết thành viên xung đột dữ liệu hiện có.');
      }
      throw error;
    } finally { client.release(); }
  }

  private async resolveUser(client: PoolClient, person: ImportLecturerDto | ImportStudentDto, role: 'LECTURER' | 'STUDENT') {
    if (!isAllowedEmail(person.email)) throw new ApiError(400, 'VALIDATION_ERROR', `Email ${person.email} không thuộc tên miền được phép.`);
    const studentCode = role === 'STUDENT' ? (person as ImportStudentDto).studentCode : null;
    const inserted = await client.query(`INSERT INTO users(email, full_name, student_code, role, status)
      VALUES ($1, $2, $3, $4, 'INVITED') ON CONFLICT DO NOTHING RETURNING id::text`,
      [person.email, person.fullName, studentCode, role]);
    const found = await client.query('SELECT id::text, role, student_code, status, full_name FROM users WHERE email = $1 FOR UPDATE', [person.email]);
    const user = found.rows[0];
    if (!user || user.role !== role || user.student_code !== studentCode || user.full_name !== person.fullName) {
      throw new ApiError(409, 'CONFLICT', `Thông tin tài khoản ${person.email} không khớp (email, MSSV, họ tên hoặc vai trò).`);
    }
    if (user.status === 'DISABLED') throw new ApiError(409, 'CONFLICT', `Tài khoản ${person.email} đã bị khóa.`);
    return { id: user.id as string, created: Boolean(inserted.rowCount) };
  }

  async listClasses(user: AuthUser, courseId: string) {
    await this.courses.get(user, courseId);
    const { rows } = await this.db.query(`SELECT c.id::text, c.course_id::text AS "courseId", c.code,
      (SELECT COUNT(*)::int FROM class_members cm JOIN course_members m USING(course_id, user_id)
        WHERE cm.class_id = c.id AND m.member_role = 'STUDENT') AS "studentCount",
      COALESCE((SELECT json_agg(json_build_object('id', u.id::text, 'name', u.full_name, 'email', u.email) ORDER BY u.id)
        FROM class_members cm JOIN users u ON u.id = cm.user_id
        WHERE cm.class_id = c.id AND u.role = 'LECTURER'), '[]'::json) AS lecturers
      FROM course_classes c WHERE c.course_id = $1
        -- Giảng viên chỉ thấy các lớp mình thuộc về; admin và sinh viên thấy tất cả lớp của môn
        AND ($2 <> 'LECTURER' OR EXISTS (SELECT 1 FROM class_members me WHERE me.class_id = c.id AND me.user_id = $3))
      ORDER BY c.code`, [courseId, user.role, user.id]);
    return rows;
  }
}
