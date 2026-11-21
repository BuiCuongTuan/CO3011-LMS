import 'reflect-metadata';
import assert from 'node:assert/strict';
import { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { Test } from '@nestjs/testing';
import { createOtp, hashOtp, matchesOtp } from './auth/otp.util';

type OtpRecord = { id: string; email: string; code_hash: string; attempts: number; expires_at: Date; used_at: Date | null; created_at: Date };

test('OTP generation and HMAC binding', () => {
  const secret = 'a'.repeat(32);
  for (let i = 0; i < 100; i++) assert.match(createOtp(), /^\d{6}$/);
  const hash = hashOtp('sv@hcmut.edu.vn', '000123', secret);
  assert.equal(matchesOtp('sv@hcmut.edu.vn', '000123', hash, secret), true);
  assert.equal(matchesOtp('other@hcmut.edu.vn', '000123', hash, secret), false);
  assert.equal(matchesOtp('sv@hcmut.edu.vn', '000124', hash, secret), false);
});

for (const domain of ['hcmut.edu.vn', 'gmail.com']) {
test(`Nest A5 ${domain} HTTP login flow, lockout, replay, and disabled account`, async () => {
  process.env.OTP_SECRET = 'o'.repeat(32);
  process.env.JWT_SECRET = 'j'.repeat(32);
  process.env.MAIL_DRIVER = 'console';
  process.env.ALLOWED_EMAIL_DOMAINS = 'hcmut.edu.vn,gmail.com';

  const { AppModule } = await import('./app.module');
  const { DatabaseService } = await import('./database/database.service');
  const { MailService } = await import('./auth/mail.service');
  const { configureApp } = await import('./configure-app');

  const user = { id: '1', email: `sv@${domain}`, fullName: 'Test Student', studentCode: '123', role: 'STUDENT', status: 'INVITED' };
  const records: OtpRecord[] = [];
  const sentCodes: string[] = [];

  async function fakeQuery(sql: string, params: unknown[] = []): Promise<{ rows: any[] }> {
    if (/^(BEGIN|COMMIT|ROLLBACK|SELECT pg_advisory)/.test(sql)) return { rows: [] };
    if (sql === 'SELECT 1') return { rows: [{ '?column?': 1 }] };
    if (sql.startsWith('SELECT status FROM users')) {
      return { rows: params[0] === user.email ? [{ status: user.status }] : [] };
    }
    if (sql.startsWith('SELECT COUNT(*)')) {
      return { rows: [{ count: records.filter((otp) => otp.email === params[0] && otp.created_at.getTime() > Date.now() - 3600000).length }] };
    }
    if (sql.startsWith('UPDATE otp_codes SET used_at = NOW() WHERE email')) {
      records.filter((otp) => otp.email === params[0] && !otp.used_at).forEach((otp) => { otp.used_at = new Date(); });
      return { rows: [] };
    }
    if (sql.startsWith('INSERT INTO otp_codes')) {
      const otp = { id: String(records.length + 1), email: String(params[0]), code_hash: String(params[1]), attempts: 0,
        expires_at: new Date(Date.now() + 300000), used_at: null, created_at: new Date() };
      records.push(otp);
      return { rows: [{ id: otp.id }] };
    }
    if (sql.startsWith('SELECT id, code_hash, attempts')) {
      return { rows: records.filter((otp) => otp.email === params[0]).slice(-1) };
    }
    if (sql.startsWith('UPDATE otp_codes SET attempts')) {
      const otp = records.find((record) => record.id === params[0])!;
      otp.attempts++;
      if (otp.attempts >= Number(params[1])) otp.used_at = new Date();
      return { rows: [] };
    }
    if (sql.startsWith('UPDATE users SET status')) {
      if (params[0] !== user.email || user.status === 'DISABLED') return { rows: [] };
      user.status = 'ACTIVE';
      return { rows: [{ ...user }] };
    }
    if (sql.startsWith('UPDATE otp_codes SET used_at = NOW() WHERE id')) {
      records.find((record) => record.id === params[0])!.used_at = new Date();
      return { rows: [] };
    }
    if (sql.startsWith('SELECT id, email, full_name')) {
      return { rows: params[0] === 1 ? [{ ...user }] : [] };
    }
    throw new Error(`Unexpected SQL in test: ${sql}`);
  }

  const fakeDb = { query: fakeQuery, connect: async () => ({ query: fakeQuery, release() {} }) };
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(DatabaseService).useValue(fakeDb)
    .overrideProvider(MailService).useValue({ sendOtp: async (_email: string, code: string) => { sentCodes.push(code); } })
    .compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.listen(0);
  const base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api/v1/auth`;
  const post = (path: string, body?: object, cookie?: string) => fetch(`${base}/${path}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });

  try {
    const unknown = await post('request-otp', { email: 'missing@hcmut.edu.vn' });
    const outside = await post('request-otp', { email: 'sv@example.com' });
    const accepted = await post('request-otp', { email: ` SV@${domain.toUpperCase()} ` });
    assert.equal(unknown.status, 202);
    assert.equal(outside.status, 202);
    assert.equal(accepted.status, 202);
    assert.deepEqual(await accepted.json(), await unknown.json());
    assert.equal(sentCodes.length, 1);
    const invalidEmail = await post('request-otp', { email: 'bad' });
    assert.equal(invalidEmail.status, 400);
    assert.equal((await invalidEmail.json()).error.code, 'VALIDATION_ERROR');

    const wrongCode = sentCodes[0] === '999999' ? '999998' : '999999';
    assert.equal((await post('verify-otp', { email: user.email, code: wrongCode })).status, 401);
    const login = await post('verify-otp', { email: user.email, code: sentCodes[0] });
    assert.equal(login.status, 200);
    const cookie = login.headers.get('set-cookie')!;
    assert.match(cookie, /lms_token=.*HttpOnly.*SameSite=Lax/i);
    assert.equal((await login.json()).user.status, 'ACTIVE');
    assert.equal((await post('verify-otp', { email: user.email, code: sentCodes[0] })).status, 401);
    assert.equal((await fetch(`${base}/me`, { headers: { Cookie: cookie } })).status, 200);
    const token = cookie.match(/lms_token=([^;]+)/)![1];
    assert.equal((await fetch(`${base}/me`, { headers: { Authorization: `Bearer ${token}` } })).status, 200);
    const logout = await post('logout', undefined, cookie);
    assert.equal(logout.status, 204);
    assert.match(logout.headers.get('set-cookie')!, /lms_token=;.*Expires=/i);
    user.status = 'DISABLED';
    assert.equal((await fetch(`${base}/me`, { headers: { Cookie: cookie } })).status, 401);
    user.status = 'ACTIVE';

    await post('request-otp', { email: user.email });
    const secondCode = sentCodes.at(-1)!;
    for (let i = 0; i < 5; i++) {
      assert.equal((await post('verify-otp', { email: user.email, code: secondCode === '999999' ? '999998' : '999999' })).status, 401);
    }
    assert.equal((await post('verify-otp', { email: user.email, code: secondCode })).status, 401);
    await post('request-otp', { email: user.email });
    records.at(-1)!.expires_at = new Date(Date.now() - 1);
    assert.equal((await post('verify-otp', { email: user.email, code: sentCodes.at(-1)! })).status, 401);
    await post('request-otp', { email: user.email });
    await post('request-otp', { email: user.email });
    const countAtLimit = sentCodes.length;
    assert.equal((await post('request-otp', { email: user.email })).status, 202);
    assert.equal(sentCodes.length, countAtLimit);
    let limited = false;
    for (let i = 0; i < 20; i++) {
      if ((await post('request-otp', { email: 'missing@hcmut.edu.vn' })).status === 429) { limited = true; break; }
    }
    assert.equal(limited, true);

    const health = await fetch(base.replace('/auth', '/health'));
    assert.equal(health.status, 200);
    const missing = await fetch(base.replace('/auth', '/missing'));
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).error.code, 'NOT_FOUND');
  } finally {
    await app.close();
  }
});

}
