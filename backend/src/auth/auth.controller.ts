import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { AuthRateLimit, AuthRateLimitGuard } from './rate-limit.guard';
import { AuthenticatedRequest } from './auth.types';
import { RequestOtpDto } from './dto/request-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { SESSION_LIFETIME_MS } from './otp.util';

@Controller('auth')
@UseGuards(AuthRateLimitGuard)
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('request-otp')
  @HttpCode(202)
  @AuthRateLimit(20, 60 * 60 * 1000)
  async requestOtp(@Body() body: RequestOtpDto): Promise<{ message: string }> {
    await this.auth.requestOtp(body.email);
    return { message: 'Nếu email hợp lệ, mã đã được gửi.' };
  }

  @Post('verify-otp')
  @HttpCode(200)
  @AuthRateLimit(30, 15 * 60 * 1000)
  async verifyOtp(@Body() body: VerifyOtpDto, @Res({ passthrough: true }) res: Response) {
    const { user, token } = await this.auth.verifyOtp(body.email, body.code);
    res.cookie('lms_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: SESSION_LIFETIME_MS,
      path: '/',
    });
    return { user };
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie('lms_token', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@Req() request: AuthenticatedRequest) {
    return { user: request.user };
  }
}
