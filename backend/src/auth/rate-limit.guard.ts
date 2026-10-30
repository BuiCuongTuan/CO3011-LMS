import { CanActivate, ExecutionContext, Inject, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiError } from '../common/api-error';

type RateLimitPolicy = { max: number; durationMs: number };
const RATE_LIMIT_KEY = 'authRateLimit';

export const AuthRateLimit = (max: number, durationMs: number) =>
  SetMetadata(RATE_LIMIT_KEY, { max, durationMs } satisfies RateLimitPolicy);

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  private readonly windows = new Map<string, { count: number; expires: number }>();

  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const policy = this.reflector.get<RateLimitPolicy | undefined>(RATE_LIMIT_KEY, context.getHandler());
    if (!policy) return true;
    const request = context.switchToHttp().getRequest<{ ip?: string }>();
    const key = `${context.getHandler().name}:${request.ip || 'unknown'}`;
    const now = Date.now();
    if (this.windows.size > 10_000) {
      for (const [candidate, window] of this.windows) {
        if (window.expires <= now) this.windows.delete(candidate);
      }
      if (this.windows.size > 10_000 && !this.windows.has(key)) throw this.tooManyRequests();
    }
    const window = this.windows.get(key);
    if (!window || window.expires <= now) {
      this.windows.set(key, { count: 1, expires: now + policy.durationMs });
      return true;
    }
    if (window.count >= policy.max) throw this.tooManyRequests();
    window.count++;
    return true;
  }

  private tooManyRequests(): ApiError {
    return new ApiError(429, 'TOO_MANY_REQUESTS', 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.');
  }
}
