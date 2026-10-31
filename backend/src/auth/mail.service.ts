import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  async sendOtp(email: string, code: string): Promise<void> {
    const driver = process.env.MAIL_DRIVER || 'console';
    if (driver === 'console') {
      if (process.env.NODE_ENV === 'production') throw new Error('MAIL_DRIVER=console is unavailable in production');
      console.info(`[DEV OTP] ${email}: ${code}`);
      return;
    }

    const from = process.env.MAIL_FROM;
    if (!from) throw new Error('MAIL_FROM is required');
    const subject = 'Ma dang nhap LMS';
    const text = `Ma dang nhap LMS cua ban la ${code}. Ma co hieu luc trong 5 phut.`;

    if (driver === 'smtp') {
      const host = process.env.SMTP_HOST;
      const port = Number(process.env.SMTP_PORT || '587');
      if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('SMTP_HOST and a valid SMTP_PORT are required');
      }
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: process.env.SMTP_USER
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD || '' }
          : undefined,
      });
      await transporter.sendMail({ from, to: email, subject, text });
      return;
    }

    if (driver === 'http') {
      const url = process.env.MAIL_API_URL;
      const key = process.env.MAIL_API_KEY;
      if (!url || !key) throw new Error('MAIL_API_URL and MAIL_API_KEY are required');
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({ from, to: email, subject, text }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error(`Mail API returned HTTP ${response.status}`);
      return;
    }

    throw new Error(`Unsupported MAIL_DRIVER: ${driver}`);
  }
}
