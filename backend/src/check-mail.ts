import 'reflect-metadata';
import 'dotenv/config';
import { MailService } from './auth/mail.service';

// Authenticates to SMTP without sending mail or printing credentials/OTP.
async function main(): Promise<void> {
  try {
    await new MailService().verifySmtp();
    console.log('SMTP OK: kết nối và xác thực thành công. Chưa gửi email.');
  } catch (error) {
    const failure = error as { code?: string; responseCode?: number };
    const code = failure.code || 'CONFIG_ERROR';
    console.error(`SMTP FAILED: ${code}${failure.responseCode ? ` (${failure.responseCode})` : ''}`);
    console.error('Kiểm tra MAIL_DRIVER, MAIL_FROM, SMTP_HOST/PORT/USER/PASSWORD và kết nối mạng.');
    process.exitCode = 1;
  }
}

void main();
