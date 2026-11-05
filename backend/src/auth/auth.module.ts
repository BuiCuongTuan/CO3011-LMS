import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthRateLimitGuard } from './rate-limit.guard';
import { AuthService } from './auth.service';
import { MailService } from './mail.service';
import { RolesGuard } from './roles.guard';
import { authSecret } from './otp.util';

@Module({
  imports: [JwtModule.registerAsync({
    useFactory: () => ({ secret: authSecret('JWT_SECRET'), signOptions: { expiresIn: '8h' } }),
  })],
  controllers: [AuthController],
  providers: [AuthService, MailService, AuthGuard, AuthRateLimitGuard, RolesGuard],
  exports: [AuthGuard, RolesGuard, JwtModule],
})
export class AuthModule {}
