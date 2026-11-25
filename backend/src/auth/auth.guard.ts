import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { DatabaseService } from '../database/database.service';
import { ApiError } from '../common/api-error';
import { AuthenticatedRequest, AuthUser } from './auth.types';
import { describeDemo, isDemoProfile, resolveDemoUser } from './demo-session';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(Reflector) private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const bearer = request.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
    const token = bearer || request.cookies?.lms_token;
    if (!token) throw new ApiError(401, 'UNAUTHORIZED', 'Vui lòng đăng nhập để tiếp tục.');

    let userId: number;
    let demoRole: unknown;
    let expiresAt: number | undefined;
    try {
      const payload = await this.jwt.verifyAsync<{ userId: number; demoRole?: unknown; exp?: number }>(token);
      if (!Number.isSafeInteger(payload.userId) || payload.userId <= 0) throw new Error('Invalid token payload');
      userId = payload.userId;
      demoRole = payload.demoRole;
      expiresAt = payload.exp;
    } catch {
      throw new ApiError(401, 'UNAUTHORIZED', 'Mã xác thực không hợp lệ hoặc đã hết hạn.');
    }

    const { rows } = await this.db.query(
      'SELECT id, email, full_name AS "fullName", student_code AS "studentCode", role, status FROM users WHERE id = $1',
      [userId],
    );
    if (!rows.length || rows[0].status !== 'ACTIVE' || isDemoProfile(rows[0].email)) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Tài khoản không còn hoạt động.');
    }
    const account = { ...rows[0], id: Number(rows[0].id) } as AuthUser;
    request.authAccount = account;
    request.sessionExpiresAt = expiresAt;
    const accountOnly = this.reflector.get<boolean>('accountSessionOnly', context.getHandler());
    request.user = demoRole === undefined || accountOnly ? describeDemo(account, account) : await resolveDemoUser(this.db, account, demoRole);
    return true;
  }
}
