import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';
import { authSecret } from './auth/otp.util';

async function bootstrap(): Promise<void> {
  authSecret('OTP_SECRET');
  authSecret('JWT_SECRET');
  if (process.env.NODE_ENV === 'production' && (!process.env.MAIL_DRIVER || process.env.MAIL_DRIVER === 'console')) {
    throw new Error('Configure MAIL_DRIVER=smtp or http in production');
  }

  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  configureApp(app);
  const port = Number(process.env.PORT || 3000);
  await app.listen(port);
  console.log(`[LMS] http://localhost:${port}/api/v1/health`);
}

void bootstrap();
