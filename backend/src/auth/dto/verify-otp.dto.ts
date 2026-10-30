import { IsString, Matches } from 'class-validator';
import { RequestOtpDto } from './request-otp.dto';

export class VerifyOtpDto extends RequestOtpDto {
  @IsString()
  @Matches(/^\d{6}$/, { message: 'Mã xác thực phải gồm 6 chữ số.' })
  code!: string;
}
