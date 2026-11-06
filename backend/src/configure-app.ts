import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { ApiError } from './common/api-error';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1');
  app.enableCors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true });
  app.use(cookieParser());
  app.useGlobalPipes(createValidationPipe());
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) => new ApiError(
      400,
      'VALIDATION_ERROR',
      'Dữ liệu không hợp lệ.',
      errors.map((error) => ({
        field: error.property,
        message: Object.values(error.constraints || {})[0] || 'Giá trị không hợp lệ.',
      })),
    ),
  });
}
