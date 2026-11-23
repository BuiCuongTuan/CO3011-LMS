import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { ApiError } from './common/api-error';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1');
  const frontendUrl = process.env.FRONTEND_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173';
  app.enableCors({ origin: frontendUrl, credentials: true });
  // One controlled reverse proxy on Render. Do not trust arbitrary forwarded IPs locally.
  if (process.env.RENDER === 'true') app.getHttpAdapter().getInstance().set('trust proxy', 1);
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
