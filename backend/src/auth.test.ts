import 'reflect-metadata';
import assert from 'node:assert/strict';
import { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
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
  const previousDemoEmails = process.env.DEMO_ACCOUNT_EMAILS;
  delete process.env.DEMO_ACCOUNT_EMAILS;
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
  const secondOwner = { ...user, id: '2', email: `teacher@${domain}`, role: 'LECTURER', studentCode: null, status: 'ACTIVE' };
  const profiles: typeof secondOwner[] = [];
  const memberships = new Set<string>();

  async function fakeQuery(sql: string, params: unknown[] = []): Promise<{ rows: any[] }> {
    if (/^(BEGIN|COMMIT|ROLLBACK|SELECT pg_advisory)/.test(sql)) return { rows: [] };
    if (sql === 'SELECT 1') return { rows: [{ '?column?': 1 }] };
    if (sql.startsWith('INSERT INTO courses')) return { rows: [{ id: '100' }] };
    if (sql.startsWith('INSERT INTO users')) {
      if (!profiles.some((profile) => profile.email === params[0])) profiles.push({
        id: String(100 + profiles.length), email: String(params[0]), fullName: String(params[1]),
        studentCode: params[2] as null, role: String(params[3]), status: 'ACTIVE',
      });
      return { rows: [] };
    }
    if (sql.startsWith('INSERT INTO course_members')) {
      memberships.add(`${params[0]}:${params[1]}:${params[2]}`);
      return { rows: [] };
    }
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
      const allUsers = [user, secondOwner, ...profiles];
      const found = allUsers.find((item) => sql.includes('WHERE email') ? item.email === params[0] : Number(item.id) === params[0]);
      return { rows: found ? [{ ...found }] : [] };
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

    // Demo uses the original authenticated identity and never accepts a target user ID.
    assert.equal((await post('demo-role', { role: 'ADMIN' }, cookie)).status, 403);
    process.env.DEMO_ACCOUNT_EMAILS = ` ${user.email.toUpperCase()}, ${secondOwner.email}`;
    const jwt = moduleRef.get(JwtService);
    const originalExpiry = jwt.decode(token).exp;
    assert.equal((await post('demo-role', { role: 'SUPERADMIN' }, cookie)).status, 400);
    assert.equal((await post('demo-role', { role: 'ADMIN', userId: 2 }, cookie)).status, 400);
    assert.equal((await post('demo-role', { role: 'ADMIN' })).status, 401);
    let demoCookie = cookie;
    const profileIds = new Map<string, number>();
    for (const role of ['ADMIN', 'LECTURER', 'STUDENT']) {
      const changed = await post('demo-role', { role }, demoCookie);
      assert.equal(changed.status, 200);
      demoCookie = changed.headers.get('set-cookie')!;
      assert.match(demoCookie, /HttpOnly.*SameSite=Lax/i);
      const demoUser = (await changed.json()).user;
      profileIds.set(role, demoUser.id);
      assert.notEqual(demoUser.id, Number(user.id));
      assert.equal(demoUser.role, role);
      assert.equal(demoUser.demo.accountEmail, user.email);
      assert.equal(demoUser.demo.activeRole, role);
      assert.deepEqual(demoUser.demo.roles, ['ADMIN', 'LECTURER', 'STUDENT']);
      const claims = jwt.decode(demoCookie.match(/lms_token=([^;]+)/)![1]);
      assert.equal(claims.userId, 1);
      assert.equal(claims.demoRole, role);
      assert.equal(claims.exp, originalExpiry);
      const restored = await fetch(`${base}/me`, { headers: { Cookie: demoCookie } });
      assert.equal(restored.status, 200);
      assert.equal((await restored.json()).user.id, demoUser.id);
    }
    assert.equal(new Set(profileIds.values()).size, 3);
    assert.equal(profiles.length, 3);
    assert.equal(memberships.size, 2);
    const studentProfile = profiles.find((profile) => profile.role === 'STUDENT')!;
    studentProfile.status = 'DISABLED';
    assert.equal((await fetch(`${base}/me`, { headers: { Cookie: demoCookie } })).status, 403);
    const backToAccount = await post('demo-role', { role: 'ACCOUNT' }, demoCookie);
    assert.equal(backToAccount.status, 200);
    assert.equal((await backToAccount.json()).user.id, 1);
    assert.equal((await post('demo-role', { role: 'STUDENT' }, cookie)).status, 403);
    assert.equal(studentProfile.status, 'DISABLED');
    studentProfile.status = 'ACTIVE';
    studentProfile.role = 'LECTURER';
    assert.equal((await fetch(`${base}/me`, { headers: { Cookie: demoCookie } })).status, 403);
    studentProfile.role = 'STUDENT';
    const directToken = await jwt.signAsync({ userId: Number(studentProfile.id) });
    assert.equal((await fetch(`${base}/me`, { headers: { Authorization: `Bearer ${directToken}` } })).status, 401);
    const sentBeforeProfileOtp = sentCodes.length;
    await post('request-otp', { email: studentProfile.email });
    assert.equal(sentCodes.length, sentBeforeProfileOtp);
    // Another allowlisted owner receives different profiles in the same course.
    const teacherToken = await jwt.signAsync({ userId: 2 });
    const teacherSwitch = await post('demo-role', { role: 'STUDENT' }, `lms_token=${teacherToken}`);
    assert.equal(teacherSwitch.status, 200);
    const teacherUser = (await teacherSwitch.json()).user;
    assert.notEqual(teacherUser.id, Number(studentProfile.id));
    assert.equal(teacherUser.demo.accountEmail, secondOwner.email);
    assert.equal(profiles.length, 6);
    assert.equal(memberships.size, 4);
    user.status = 'DISABLED';
    assert.equal((await fetch(`${base}/me`, { headers: { Cookie: demoCookie } })).status, 401);
    user.status = 'ACTIVE';
    delete process.env.DEMO_ACCOUNT_EMAILS;
    assert.equal((await fetch(`${base}/me`, { headers: { Cookie: demoCookie } })).status, 403);
    assert.equal((await post('demo-role', { role: 'ADMIN' }, demoCookie)).status, 403);
    assert.equal((await post('logout', undefined, demoCookie)).status, 204);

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
    if (previousDemoEmails === undefined) delete process.env.DEMO_ACCOUNT_EMAILS;
    else process.env.DEMO_ACCOUNT_EMAILS = previousDemoEmails;
    await app.close();
  }
});

}
