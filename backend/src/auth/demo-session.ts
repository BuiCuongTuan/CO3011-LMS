import { ApiError } from '../common/api-error';
import { DatabaseService } from '../database/database.service';
import { AuthUser, Role } from './auth.types';

export const DEMO_ROLES: Role[] = ['ADMIN', 'LECTURER', 'STUDENT'];
export const DEMO_USER_FIELDS = 'id, email, full_name AS "fullName", student_code AS "studentCode", role, status';
export const isDemoProfile = (email: string) => email.toLowerCase().endsWith('@demo.invalid');
export const demoProfileEmail = (id: number, role: Role) => `demo.${id}.${role.toLowerCase()}@demo.invalid`;

export function canUseDemo(account: AuthUser): boolean {
  return !isDemoProfile(account.email) && (process.env.DEMO_ACCOUNT_EMAILS || '')
    .split(',').map((email) => email.trim().toLowerCase()).filter(Boolean).includes(account.email.toLowerCase());
}

export function describeDemo(user: AuthUser, account: AuthUser, activeRole: Role | 'ACCOUNT' = 'ACCOUNT'): AuthUser {
  return canUseDemo(account)
    ? { ...user, demo: { accountEmail: account.email, activeRole, roles: [...DEMO_ROLES] } }
    : user;
}

export async function resolveDemoUser(db: DatabaseService, account: AuthUser, role: unknown): Promise<AuthUser> {
  if (!canUseDemo(account) || !DEMO_ROLES.includes(role as Role)) {
    throw new ApiError(403, 'FORBIDDEN', 'Tài khoản không được phép chuyển vai trò demo.');
  }
  const { rows } = await db.query<AuthUser>(`SELECT ${DEMO_USER_FIELDS} FROM users WHERE email = $1`,
    [demoProfileEmail(account.id, role as Role)]);
  if (!rows.length || rows[0].status !== 'ACTIVE' || rows[0].role !== role) {
    throw new ApiError(403, 'FORBIDDEN', 'Hồ sơ demo đang bị khóa hoặc đã đổi vai trò.');
  }
  return describeDemo({ ...rows[0], id: Number(rows[0].id) }, account, role as Role);
}

// Separate identities preserve course membership FKs and submission ownership.
// Provision lazily, only after an allowlisted account has authenticated via OTP.
export async function provisionDemo(db: DatabaseService, account: AuthUser): Promise<void> {
  if (!canUseDemo(account)) throw new ApiError(403, 'FORBIDDEN', 'Tài khoản không được phép sử dụng demo.');
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(60610)');
    await client.query('SELECT pg_advisory_xact_lock(60611)');
    const course = await client.query(`INSERT INTO courses (code, name, semester, description)
      VALUES ('LMS-DEMO', 'Môn học demo LMS', 'DEMO', 'Tạo bài → nộp bài → chấm điểm với các hồ sơ demo.')
      ON CONFLICT (code, semester) DO UPDATE SET code = EXCLUDED.code RETURNING id`);
    for (const role of DEMO_ROLES) {
      const email = demoProfileEmail(account.id, role);
      await client.query(`INSERT INTO users (email, full_name, student_code, role, status)
        VALUES ($1, $2, $3, $4, 'ACTIVE') ON CONFLICT (email) DO NOTHING`,
      [email, `${account.fullName.slice(0, 210)} (Demo ${role})`, role === 'STUDENT' ? `DEMO-${account.id}` : null, role]);
      if (role !== 'ADMIN') {
        await client.query(`INSERT INTO course_members (course_id, user_id, member_role)
          SELECT $1, id, role FROM users WHERE email = $2 AND role = $3 AND status = 'ACTIVE'
          ON CONFLICT (course_id, user_id) DO NOTHING`, [course.rows[0].id, email, role]);
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
