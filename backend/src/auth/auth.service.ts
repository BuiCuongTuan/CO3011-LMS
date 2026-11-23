import { Inject, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import { authSecret, createOtp, hashOtp, isAllowedEmail, matchesOtp, positiveLimit } from './otp.util';
import { AuthenticatedRequest, AuthUser, Role } from './auth.types';
import { canUseDemo, describeDemo, isDemoProfile, provisionDemo, resolveDemoUser } from './demo-session';
import { MailService } from './mail.service';
import { ApiError } from '../common/api-error';

const userFields = 'id, email, full_name AS "fullName", student_code AS "studentCode", role, status';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(MailService) private readonly mail: MailService,
    @Inject(JwtService) private readonly jwt: JwtService,
  ) {}

  async requestOtp(email: string): Promise<void> {
    if (!isAllowedEmail(email) || isDemoProfile(email)) return;
    const secret = authSecret('OTP_SECRET');
    const client = await this.db.connect();
    let otpId: string | undefined;
    let code: string | undefined;
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [email]);
      const user = await client.query('SELECT status FROM users WHERE email = $1', [email]);
      if (user.rows.length && user.rows[0].status !== 'DISABLED') {
        const count = await client.query(
          "SELECT COUNT(*)::int AS count FROM otp_codes WHERE email = $1 AND created_at > NOW() - INTERVAL '1 hour'",
          [email],
        );
        if (count.rows[0].count < positiveLimit('OTP_MAX_REQUESTS_PER_HOUR', 5)) {
          code = createOtp();
          await client.query('UPDATE otp_codes SET used_at = NOW() WHERE email = $1 AND used_at IS NULL', [email]);
          const inserted = await client.query(
            "INSERT INTO otp_codes (email, code_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL '5 minutes') RETURNING id",
            [email, hashOtp(email, code, secret)],
          );
          otpId = inserted.rows[0].id;
        }
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    if (code && otpId) {
      try {
        await this.mail.sendOtp(email, code);
      } catch (error) {
        try {
          await this.db.query('UPDATE otp_codes SET used_at = NOW() WHERE id = $1 AND used_at IS NULL', [otpId]);
        } catch (revokeError) {
          this.logger.error('Failed to revoke undelivered OTP', revokeError);
        }
        this.logger.error('OTP delivery failed', error);
      }
    }
  }

  async verifyOtp(email: string, code: string): Promise<{ user: AuthUser; token: string }> {
    if (!isAllowedEmail(email) || isDemoProfile(email)) throw this.invalidOtp();
    const secret = authSecret('OTP_SECRET');
    const client = await this.db.connect();
    let authenticatedUser: AuthUser | undefined;
    try {
      await client.query('BEGIN');
      const otp = await client.query(
        'SELECT id, code_hash, attempts, expires_at, used_at FROM otp_codes WHERE email = $1 ORDER BY id DESC LIMIT 1 FOR UPDATE',
        [email],
      );
      const record = otp.rows[0];
      const maxAttempts = positiveLimit('OTP_MAX_ATTEMPTS', 5);
      if (record && !record.used_at && new Date(record.expires_at).getTime() > Date.now() && record.attempts < maxAttempts) {
        if (!matchesOtp(email, code, record.code_hash, secret)) {
          await client.query(
            'UPDATE otp_codes SET attempts = attempts + 1, used_at = CASE WHEN attempts + 1 >= $2 THEN NOW() ELSE used_at END WHERE id = $1',
            [record.id, maxAttempts],
          );
        } else {
          const user = await client.query(
            `UPDATE users SET status = 'ACTIVE', last_login_at = NOW()
             WHERE email = $1 AND status IN ('ACTIVE', 'INVITED') RETURNING ${userFields}`,
            [email],
          );
          if (user.rows.length) {
            authenticatedUser = { ...user.rows[0], id: Number(user.rows[0].id) } as AuthUser;
            await client.query('UPDATE otp_codes SET used_at = NOW() WHERE id = $1', [record.id]);
          }
        }
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    if (!authenticatedUser) throw this.invalidOtp();
    const token = await this.jwt.signAsync({ userId: authenticatedUser.id });
    return { user: describeDemo(authenticatedUser, authenticatedUser), token };
  }

  async switchDemoRole(request: AuthenticatedRequest, role: Role | 'ACCOUNT') {
    const account = request.authAccount;
    if (!account || !canUseDemo(account)) throw new ApiError(403, 'FORBIDDEN', 'Tài khoản không được phép chuyển vai trò demo.');
    let user = describeDemo(account, account);
    if (role !== 'ACCOUNT') {
      await provisionDemo(this.db, account);
      user = await resolveDemoUser(this.db, account, role);
    }
    const issuedAt = Math.floor(Date.now() / 1000);
    const remaining = (request.sessionExpiresAt || 0) - issuedAt;
    if (remaining <= 0) throw new ApiError(401, 'UNAUTHORIZED', 'Phiên đăng nhập đã hết hạn.');
    // Preserve the original absolute expiry even if provisioning takes several seconds.
    const token = await this.jwt.signAsync({ userId: account.id, iat: issuedAt,
      ...(role !== 'ACCOUNT' ? { demoRole: role } : {}) }, { expiresIn: remaining });
    return { user, token, maxAge: remaining * 1000 };
  }

  private invalidOtp(): ApiError {
    return new ApiError(401, 'UNAUTHORIZED', 'Email hoặc mã xác thực không hợp lệ.');
  }
}
