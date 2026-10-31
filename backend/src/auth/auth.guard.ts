import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import { ApiError } from '../common/api-error';
import { AuthenticatedRequest, AuthUser } from './auth.types';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(DatabaseService) private readonly db: DatabaseService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const bearer = request.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
    const token = bearer || request.cookies?.lms_token;
    if (!token) throw new ApiError(401, 'UNAUTHORIZED', 'Vui lòng đăng nhập để tiếp tục.');

    let userId: number;
    try {
      const payload = await this.jwt.verifyAsync<{ userId: number }>(token);
      if (!Number.isSafeInteger(payload.userId) || payload.userId <= 0) throw new Error('Invalid token payload');
      userId = payload.userId;
    } catch {
      throw new ApiError(401, 'UNAUTHORIZED', 'Mã xác thực không hợp lệ hoặc đã hết hạn.');
    }

    const { rows } = await this.db.query(
      'SELECT id, email, full_name AS "fullName", student_code AS "studentCode", role, status FROM users WHERE id = $1',
      [userId],
    );
    if (!rows.length || rows[0].status !== 'ACTIVE') {
      throw new ApiError(401, 'UNAUTHORIZED', 'Tài khoản không còn hoạt động.');
    }
    request.user = { ...rows[0], id: Number(rows[0].id) } as AuthUser;
    return true;
  }
}
