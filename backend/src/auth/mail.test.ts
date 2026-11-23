import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import nodemailer = require('nodemailer');
import { MailService } from './mail.service';
import { AuthService } from './auth.service';
import { DatabaseService } from '../database/database.service';
import { JwtService } from '@nestjs/jwt';
import { Logger } from '@nestjs/common';

test('SMTP Gmail delivery and failure handling', async (t) => {
  const keys = ['MAIL_DRIVER', 'MAIL_FROM', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD'];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  let options: any;
  let message: any;
  let closed = 0;
  let verified = 0;
  let rejected = false;
  let sendError = false;
  t.mock.method(nodemailer, 'createTransport', (config: any) => {
    options = config;
    return {
      verify: async () => { verified++; return true; },
      sendMail: async (mail: any) => {
        message = mail;
        if (sendError) throw new Error('SMTP unavailable');
        return rejected ? { accepted: [], rejected: [mail.to] } : { accepted: [mail.to], rejected: [] };
      },
      close: () => { closed++; },
    };
  });
  Object.assign(process.env, {
    MAIL_DRIVER: 'smtp', MAIL_FROM: 'LMS <sender@gmail.com>', SMTP_HOST: 'smtp.gmail.com',
    SMTP_PORT: '465', SMTP_USER: 'sender@gmail.com', SMTP_PASSWORD: 'abcd efgh ijkl mnop',
  });
  const service = new MailService();
  try {
    await service.sendOtp('student@gmail.com', '012345');
    assert.equal(options.secure, true);
    assert.equal(options.auth.pass, 'abcdefghijklmnop');
    assert.equal(options.connectionTimeout, 10000);
    assert.equal(message.to, 'student@gmail.com');
    assert.match(message.text, /012345/);
    assert.match(message.text, /5 phút/);
    assert.equal(closed, 1);

    process.env.SMTP_PORT = '587';
    await service.verifySmtp();
    assert.equal(options.secure, false);
    assert.equal(options.requireTLS, true);
    assert.equal(verified, 1);
    assert.equal(closed, 2);

    rejected = true;
    await assert.rejects(service.sendOtp('student@gmail.com', '012345'), /did not accept/);
    assert.equal(closed, 3);
    rejected = false;
    sendError = true;
    await assert.rejects(service.sendOtp('student@gmail.com', '012345'), /SMTP unavailable/);
    assert.equal(closed, 4);

    process.env.SMTP_PASSWORD = '   ';
    await assert.rejects(service.verifySmtp(), /SMTP_USER and SMTP_PASSWORD/);
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASSWORD;
    await assert.rejects(service.verifySmtp(), /SMTP_USER and SMTP_PASSWORD/);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});

test('Failed delivery revokes the OTP without exposing account or SMTP details', async (t) => {
  const previousSecret = process.env.OTP_SECRET;
  const previousDomains = process.env.ALLOWED_EMAIL_DOMAINS;
  process.env.OTP_SECRET = 'o'.repeat(32);
  process.env.ALLOWED_EMAIL_DOMAINS = 'gmail.com';
  let revoked = false;
  let released = false;
  t.mock.method(Logger.prototype, 'error', () => {});
  const client = {
    query: async (sql: string) => {
      if (sql.startsWith('SELECT status')) return { rows: [{ status: 'ACTIVE' }] };
      if (sql.startsWith('SELECT COUNT')) return { rows: [{ count: 0 }] };
      if (sql.startsWith('INSERT INTO otp_codes')) return { rows: [{ id: 'otp-1' }] };
      return { rows: [] };
    },
    release: () => { released = true; },
  };
  const db = {
    connect: async () => client,
    query: async (sql: string, params: unknown[]) => {
      assert.match(sql, /UPDATE otp_codes SET used_at/);
      assert.deepEqual(params, ['otp-1']);
      revoked = true;
      return { rows: [] };
    },
  };
  const mail = { sendOtp: async () => { throw new Error('SMTP unavailable'); } };
  try {
    const auth = new AuthService(db as unknown as DatabaseService, mail as unknown as MailService, {} as JwtService);
    await auth.requestOtp('student@gmail.com');
    assert.equal(revoked, true);
    assert.equal(released, true);
  } finally {
    if (previousSecret === undefined) delete process.env.OTP_SECRET;
    else process.env.OTP_SECRET = previousSecret;
    if (previousDomains === undefined) delete process.env.ALLOWED_EMAIL_DOMAINS;
    else process.env.ALLOWED_EMAIL_DOMAINS = previousDomains;
  }
});

test('Brevo uses its API contract and propagates delivery failure for OTP revocation', async (t) => {
  const keys = ['MAIL_DRIVER', 'MAIL_FROM', 'MAIL_FROM_NAME', 'BREVO_API_KEY'];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, { MAIL_DRIVER: 'brevo', MAIL_FROM: 'sender@gmail.com', MAIL_FROM_NAME: 'LMS', BREVO_API_KEY: 'test-only-key' });
  let status = 201;
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls++;
    assert.equal(url, 'https://api.brevo.com/v3/smtp/email');
    assert.equal((init.headers as Record<string, string>)['api-key'], 'test-only-key');
    const body = JSON.parse(init.body as string);
    assert.deepEqual(body.sender, { email: 'sender@gmail.com', name: 'LMS' });
    assert.deepEqual(body.to, [{ email: 'student@hcmut.edu.vn' }]);
    assert.match(body.textContent, /012345/);
    assert.ok(init.signal);
    return new Response('{}', { status });
  });
  try {
    const mail = new MailService();
    await mail.sendOtp('student@hcmut.edu.vn', '012345');
    status = 429;
    await assert.rejects(mail.sendOtp('student@hcmut.edu.vn', '012345'), /HTTP 429/);
    process.env.MAIL_FROM = 'Display <sender@gmail.com>';
    await assert.rejects(mail.sendOtp('student@hcmut.edu.vn', '012345'), /verified email/);
    assert.equal(calls, 2);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});
