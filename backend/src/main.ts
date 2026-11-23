import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';
import { authSecret } from './auth/otp.util';
import { configureFrontend } from './frontend';
import { validateDeployment } from './deployment';
import { verifySupabaseStorage } from './storage/file-storage';

async function bootstrap(): Promise<void> {
  authSecret('OTP_SECRET');
  authSecret('JWT_SECRET');
  validateDeployment();
  await verifySupabaseStorage();

  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  configureApp(app);
  configureFrontend(app);
  const port = Number(process.env.PORT || 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`[LMS] http://localhost:${port}/api/v1/health`);
}

void bootstrap();
