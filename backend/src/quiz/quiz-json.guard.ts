import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthenticatedRequest } from '../auth/auth.types';
import { ApiError } from '../common/api-error';

@Injectable()
export class QuizJsonGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.is('application/json')) {
      throw new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'API quiz chỉ nhận application/json; nhánh FILE chưa được tích hợp.');
    }
    return true;
  }
}
