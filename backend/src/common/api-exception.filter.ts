import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';
import { ApiError } from './api-error';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    let status = 500;
    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'Đã xảy ra lỗi hệ thống, vui lòng thử lại sau.';
    let details: ApiError['details'];

    if (exception instanceof ApiError) {
      status = exception.getStatus();
      code = exception.code;
      message = exception.message;
      details = exception.details;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      code = status === 404 ? 'NOT_FOUND' : status === 429 ? 'TOO_MANY_REQUESTS' :
        status === 401 ? 'UNAUTHORIZED' : status === 403 ? 'FORBIDDEN' :
        status === 413 ? 'FILE_TOO_LARGE' : 'BAD_REQUEST';
      message = status === 404 ? 'Không tìm thấy tài nguyên yêu cầu.' :
        status === 413 ? 'File vượt quá dung lượng cho phép (tối đa 50MB).' : exception.message;
    } else {
      this.logger.error(exception);
    }

    response.status(status).json({ error: { code, message, ...(details ? { details } : {}) } });
  }
}
