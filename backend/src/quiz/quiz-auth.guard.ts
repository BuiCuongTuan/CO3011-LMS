import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';

// Delegate to the instance exported by AuthModule, where JwtService is available.
// Using AuthGuard directly as an enhancer here would re-instantiate it in QuizModule.
@Injectable()
export class QuizAuthGuard implements CanActivate {
  constructor(@Inject(AuthGuard) private readonly auth: AuthGuard) {}

  canActivate(context: ExecutionContext): Promise<boolean> {
    return this.auth.canActivate(context);
  }
}
