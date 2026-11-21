import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private createSmtpTransport() {
    const host = process.env.SMTP_HOST?.trim();
    const port = Number(process.env.SMTP_PORT || '587');
    const user = process.env.SMTP_USER?.trim();
    // Google displays app passwords in groups separated by spaces.
    const password = host?.toLowerCase() === 'smtp.gmail.com'
      ? process.env.SMTP_PASSWORD?.replace(/\s/g, '')
      : process.env.SMTP_PASSWORD;
    if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('SMTP_HOST and a valid SMTP_PORT are required');
    }
    if ((user && !password) || (!user && password) || (host.toLowerCase() === 'smtp.gmail.com' && !user)) {
      throw new Error('SMTP_USER and SMTP_PASSWORD must both be configured for authenticated SMTP');
    }
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: host.toLowerCase() === 'smtp.gmail.com' && port !== 465,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: user ? { user, pass: password! } : undefined,
    });
  }

  async verifySmtp(): Promise<void> {
    if (process.env.MAIL_DRIVER !== 'smtp') throw new Error('MAIL_DRIVER must be smtp');
    if (!process.env.MAIL_FROM?.trim()) throw new Error('MAIL_FROM is required');
    const transporter = this.createSmtpTransport();
    try {
      await transporter.verify();
    } finally {
      transporter.close();
    }
  }

  async sendOtp(email: string, code: string): Promise<void> {
    const driver = process.env.MAIL_DRIVER || 'console';
    if (driver === 'console') {
      if (process.env.NODE_ENV === 'production') throw new Error('MAIL_DRIVER=console is unavailable in production');
      console.info(`[DEV OTP] ${email}: ${code}`);
      return;
    }

    const from = process.env.MAIL_FROM?.trim();
    if (!from) throw new Error('MAIL_FROM is required');
    const subject = 'Mã đăng nhập HCMUT LMS';
    const text = `Mã đăng nhập LMS của bạn là ${code}. Mã có hiệu lực trong 5 phút và chỉ dùng một lần. Không chia sẻ mã này với người khác. Nếu bạn không yêu cầu đăng nhập, hãy bỏ qua email này.`;

    if (driver === 'smtp') {
      const transporter = this.createSmtpTransport();
      try {
        const result = await transporter.sendMail({ from, to: email, subject, text });
        if (!result.accepted?.length || result.rejected?.length) {
          throw new Error('SMTP server did not accept the OTP recipient');
        }
      } finally {
        transporter.close();
      }
      return;
    }

    if (driver === 'brevo') {
      const key = process.env.BREVO_API_KEY;
      // MAIL_FROM is a plain verified address for Brevo; display name is separate.
      if (!key || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(from)) {
        throw new Error('Configure BREVO_API_KEY and MAIL_FROM as a verified email address');
      }
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'api-key': key, accept: 'application/json' },
        body: JSON.stringify({
          sender: { email: from, name: process.env.MAIL_FROM_NAME || 'HCMUT LMS' },
          to: [{ email }], subject, textContent: text,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error(`Brevo delivery failed (HTTP ${response.status})`);
      await response.body?.cancel();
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
