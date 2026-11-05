import { Inject, Injectable } from '@nestjs/common';
import { ApiError } from '../common/api-error';
import { AuthUser } from '../auth/auth.types';
import { DatabaseService } from '../database/database.service';
import { AddMemberDto, CreateCourseDto, UpdateCourseDto } from './dto/course.dto';

const COURSE_SELECT = `
  SELECT c.id::text, c.code, c.name, c.semester, c.description,
    (SELECT json_build_object('id', u.id::text, 'name', u.full_name, 'email', u.email)
       FROM course_members m JOIN users u ON u.id = m.user_id
       WHERE m.course_id = c.id AND m.member_role = 'LECTURER'
       ORDER BY m.joined_at LIMIT 1) AS lecturer,
    (SELECT COUNT(*)::int FROM course_members m
       WHERE m.course_id = c.id AND m.member_role = 'STUDENT') AS "studentCount"
  FROM courses c`;

@Injectable()
export class CoursesService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  async list(user: AuthUser, semester?: string) {
    const { rows } = await this.db.query(
      `${COURSE_SELECT}
       WHERE ($1 = 'ADMIN' OR EXISTS (SELECT 1 FROM course_members m WHERE m.course_id = c.id AND m.user_id = $2))
         AND ($3::text IS NULL OR c.semester = $3)
       ORDER BY c.semester DESC, c.code`,
      [user.role, user.id, semester ?? null],
    );
    return rows;
  }

  async get(user: AuthUser, courseId: string) {
    await this.assertAccess(user, courseId);
    const { rows } = await this.db.query(`${COURSE_SELECT} WHERE c.id = $1`, [courseId]);
    if (!rows.length) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy môn học.');
    return rows[0];
  }

  async create(dto: CreateCourseDto) {
    try {
      const { rows } = await this.db.query(
        'INSERT INTO courses (code, name, semester, description) VALUES ($1, $2, $3, $4) RETURNING id::text',
        [dto.code, dto.name, dto.semester, dto.description ?? null],
      );
      return this.get({ role: 'ADMIN' } as AuthUser, rows[0].id);
    } catch (e: any) {
      if (e.code === '23505') throw new ApiError(409, 'CONFLICT', 'Môn học đã tồn tại trong học kỳ này.');
      throw e;
    }
  }

  async update(courseId: string, dto: UpdateCourseDto) {
    const { rowCount } = await this.db.query(
      `UPDATE courses SET name = COALESCE($2, name), semester = COALESCE($3, semester),
         description = COALESCE($4, description) WHERE id = $1`,
      [courseId, dto.name ?? null, dto.semester ?? null, dto.description ?? null],
    );
    if (!rowCount) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy môn học.');
    return this.get({ role: 'ADMIN' } as AuthUser, courseId);
  }

  async listMembers(user: AuthUser, courseId: string) {
    await this.assertAccess(user, courseId);
    const { rows } = await this.db.query(this.memberSelect('WHERE m.course_id = $1 ORDER BY m.member_role, u.full_name'), [courseId]);
    return rows;
  }

  async addMember(courseId: string, dto: AddMemberDto) {
    const course = await this.db.query('SELECT 1 FROM courses WHERE id = $1', [courseId]);
    if (!course.rowCount) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy môn học.');

    const email = dto.userEmail.trim().toLowerCase();
    const found = await this.db.query('SELECT id, role, status FROM users WHERE email = $1', [email]);
    if (!found.rowCount) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy người dùng với email này.');
    if (found.rows[0].status !== 'ACTIVE') {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Tài khoản chưa kích hoạt hoặc đã bị khóa, không thể thêm vào môn học.');
    }
    if (found.rows[0].role !== dto.role) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Vai trò không khớp với vai trò của người dùng.');
    }
    try {
      await this.db.query(
        'INSERT INTO course_members (course_id, user_id, member_role) VALUES ($1, $2, $3)',
        [courseId, found.rows[0].id, dto.role],
      );
    } catch (e: any) {
      if (e.code === '23505') throw new ApiError(409, 'CONFLICT', 'Người dùng đã là thành viên của môn học.');
      throw e;
    }
    const { rows } = await this.db.query(this.memberSelect('WHERE m.course_id = $1 AND m.user_id = $2'), [courseId, found.rows[0].id]);
    return rows[0];
  }

  /** Admin xem tất cả; người khác phải là thành viên của môn học. */
  async assertAccess(user: AuthUser, courseId: string): Promise<void> {
    if (!/^\d+$/.test(courseId)) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy môn học.');
    if (user.role === 'ADMIN') return;
    const { rowCount } = await this.db.query(
      'SELECT 1 FROM course_members WHERE course_id = $1 AND user_id = $2',
      [courseId, user.id],
    );
    if (!rowCount) throw new ApiError(403, 'FORBIDDEN', 'Bạn không thuộc môn học này.');
  }

  /** Admin hoặc giảng viên của môn học. */
  async assertCanManage(user: AuthUser, courseId: string): Promise<void> {
    if (!/^\d+$/.test(courseId)) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy môn học.');
    if (user.role === 'ADMIN') return;
    const { rowCount } = await this.db.query(
      "SELECT 1 FROM course_members WHERE course_id = $1 AND user_id = $2 AND member_role = 'LECTURER'",
      [courseId, user.id],
    );
    if (!rowCount) throw new ApiError(403, 'FORBIDDEN', 'Bạn không có quyền quản lý môn học này.');
  }

  private memberSelect(tail: string): string {
    return `SELECT m.course_id::text || '-' || m.user_id::text AS id, m.user_id::text AS "userId",
        m.course_id::text AS "courseId", m.member_role AS role,
        json_build_object('id', u.id::text, 'name', u.full_name, 'email', u.email,
                          'code', COALESCE(u.student_code, '')) AS "user"
      FROM course_members m JOIN users u ON u.id = m.user_id ${tail}`;
  }
}
