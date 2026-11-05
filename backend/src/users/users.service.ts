import { Inject, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { ApiError } from '../common/api-error';
import { CreateUserDto, ImportUsersDto, ListUsersDto, UpdateUserDto } from './users.dto';
import { isAllowedEmail } from '../auth/otp.util';

const fields = 'id::int AS id, email, full_name AS "fullName", student_code AS "studentCode", role, status, created_at AS "createdAt", last_login_at AS "lastLoginAt"';

@Injectable()
export class UsersService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  async list(filter: ListUsersDto) {
    const params: unknown[] = [];
    const conditions: string[] = [];
    for (const key of ['role', 'status'] as const) {
      if (filter[key]) { params.push(filter[key]); conditions.push(`${key} = $${params.length}`); }
    }
    if (filter.search?.trim()) {
      params.push(`%${filter.search.trim().replace(/[\\%_]/g, '\\$&')}%`);
      conditions.push(`(full_name ILIKE $${params.length} OR email ILIKE $${params.length} OR student_code ILIKE $${params.length})`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await this.db.query(`SELECT (SELECT COUNT(*)::int FROM users ${where}) AS total,
      COALESCE((SELECT json_agg(u) FROM (SELECT ${fields} FROM users ${where} ORDER BY id
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}) u), '[]'::json) AS items`,
    [...params, filter.pageSize, (filter.page - 1) * filter.pageSize]);
    return { ...result.rows[0], page: filter.page, pageSize: filter.pageSize };
  }

  async get(id: number) {
    const { rows } = await this.db.query(`SELECT ${fields} FROM users WHERE id = $1`, [id]);
    if (!rows.length) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy tài khoản.');
    return rows[0];
  }

  private validateAccount(input: CreateUserDto) {
    if (!isAllowedEmail(input.email)) throw new ApiError(400, 'VALIDATION_ERROR', 'Email phải thuộc tên miền trường được cho phép.');
    if (input.role === 'STUDENT' ? !input.studentCode : input.studentCode != null) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Sinh viên phải có MSSV; các vai trò khác không có MSSV.');
    }
  }

  async create(input: CreateUserDto) {
    this.validateAccount(input);
    try {
      const { rows } = await this.db.query(`INSERT INTO users (email, full_name, student_code, role, status)
        VALUES ($1, $2, $3, $4, 'INVITED') RETURNING ${fields}`,
      [input.email, input.fullName, input.studentCode ?? null, input.role]);
      return rows[0];
    } catch (error) { throw this.mapError(error); }
  }

  async import(input: ImportUsersDto) {
    input.users.forEach((user) => this.validateAccount(user));
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      const items = [];
      for (const user of input.users) {
        const { rows } = await client.query(`INSERT INTO users (email, full_name, student_code, role, status)
          VALUES ($1, $2, $3, $4, 'INVITED') ON CONFLICT DO NOTHING RETURNING ${fields}`,
        [user.email, user.fullName, user.studentCode ?? null, user.role]);
        items.push(...rows);
      }
      await client.query('COMMIT');
      return { createdCount: items.length, skippedCount: input.users.length - items.length, items };
    } catch (error) {
      await client.query('ROLLBACK');
      throw this.mapError(error);
    } finally { client.release(); }
  }

  async update(id: number, input: UpdateUserDto, actorId: number) {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      // Serialize account changes so concurrent admins cannot remove the last active admin.
      await client.query('SELECT pg_advisory_xact_lock(60610)');
      const { rows } = await client.query(`SELECT ${fields} FROM users WHERE id = $1 FOR UPDATE`, [id]);
      const user = rows[0];
      if (!user) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy tài khoản.');
      const role = input.role ?? user.role;
      const status = input.status ?? user.status;
      const studentCode = input.studentCode !== undefined ? input.studentCode : role === 'STUDENT' ? user.studentCode : null;
      this.validateAccount({ email: user.email, fullName: input.fullName ?? user.fullName, role, studentCode });
      if (id === actorId && (role !== 'ADMIN' || status !== 'ACTIVE')) {
        throw new ApiError(409, 'CONFLICT', 'Bạn không thể tự khóa hoặc hạ quyền tài khoản đang sử dụng.');
      }
      if (user.role === 'ADMIN' && user.status === 'ACTIVE' && (role !== 'ADMIN' || status !== 'ACTIVE')) {
        const count = await client.query("SELECT COUNT(*)::int AS count FROM users WHERE role = 'ADMIN' AND status = 'ACTIVE'");
        if (count.rows[0].count <= 1) throw new ApiError(409, 'CONFLICT', 'Phải giữ ít nhất một quản trị viên hoạt động.');
      }
      const updated = await client.query(`UPDATE users SET full_name = $2, student_code = $3, role = $4, status = $5
        WHERE id = $1 RETURNING ${fields}`, [id, input.fullName ?? user.fullName, studentCode, role, status]);
      await client.query('COMMIT');
      return updated.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw this.mapError(error);
    } finally { client.release(); }
  }

  private mapError(error: unknown): unknown {
    const code = (error as { code?: string })?.code;
    if (code === '23505') return new ApiError(409, 'CONFLICT', 'Email hoặc MSSV đã tồn tại.');
    if (code === '23503') return new ApiError(409, 'CONFLICT', 'Không thể đổi vai trò khi tài khoản còn là thành viên môn học.');
    return error;
  }
}
