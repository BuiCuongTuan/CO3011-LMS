import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { Test } from '@nestjs/testing';

test('QA final integration: account, import, late quiz, grading and retry', { timeout: 90000 }, async (t) => {
  const testUrl = process.env.TEST_DATABASE_URL;
  assert.ok(testUrl, 'Set TEST_DATABASE_URL to a local disposable database first');
  const url = new URL(testUrl);
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname));
  assert.equal(url.pathname, '/lms_test', 'Use the dedicated lms_test database');
  const schema = `qa_final_${randomUUID().replaceAll('-', '')}`;
  const root = await mkdtemp(join(tmpdir(), 'lms-qa-'));
  const env = { UPLOAD_DIR: root, UPLOAD_ROOT: root, STORAGE_DRIVER: 'local', OTP_SECRET: 'o'.repeat(32), JWT_SECRET: 'j'.repeat(32), ALLOWED_EMAIL_DOMAINS: 'hcmut.edu.vn', OTP_MAX_REQUESTS_PER_HOUR: '5', OTP_MAX_ATTEMPTS: '5' };
  const previous = Object.fromEntries(Object.keys(env).map(k => [k, process.env[k]]));
  Object.assign(process.env, env);
  const adminPool = new Pool({ connectionString: testUrl, connectionTimeoutMillis: 5000 });
  let pool: Pool | undefined;
  let app: import('@nestjs/common').INestApplication | undefined;
  let created = false;
  try {
    await adminPool.query(`CREATE SCHEMA "${schema}"`); created = true;
    pool = new Pool({ connectionString: testUrl, options: `-c search_path=${schema},public -c statement_timeout=10000` });
    const db = pool;
    await db.query((await readFile('../database/schema.sql', 'utf8')).replace('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";', ''));
    await db.query(`INSERT INTO users(email,full_name,student_code,role) VALUES
      ('qa.admin@hcmut.edu.vn','QA Admin',NULL,'ADMIN'),
      ('qa.teacher@hcmut.edu.vn','QA Teacher',NULL,'LECTURER'),
      ('qa.outteacher@hcmut.edu.vn','QA Outside Teacher',NULL,'LECTURER'),
      ('qa.student@hcmut.edu.vn','QA Student','QAS1','STUDENT'),
      ('qa.outstudent@hcmut.edu.vn','QA Outside Student','QAS2','STUDENT');
      INSERT INTO courses(code,name,semester) VALUES ('QA1','QA Course 1','2026'),('QA2','QA Course 2','2026');
      INSERT INTO course_members(course_id,user_id,member_role) VALUES (1,2,'LECTURER'),(1,4,'STUDENT'),(2,3,'LECTURER'),(2,5,'STUDENT');`);
    const { AppModule } = await import('./app.module');
    const { DatabaseService } = await import('./database/database.service');
    const { MailService } = await import('./auth/mail.service');
    const { configureApp } = await import('./configure-app');
    const codes = new Map<string, string>();
    // Override only the clock expression in the two submission-clock queries.
    // All other SQL, access checks, transactions and writes run against PostgreSQL.
    let fixedClock: string | undefined;
    let clockCalls = 0;
    const connect = async () => {
      const client = await db.connect();
      return {
        query: (sql: string, values?: any[]) => {
          if (fixedClock && (sql.trim() === 'SELECT clock_timestamp() AS now' || sql.includes('WITH server_time AS MATERIALIZED'))) {
            clockCalls++;
            const literal = new Date(fixedClock).toISOString();
            sql = sql.replace('clock_timestamp()', `TIMESTAMPTZ '${literal}'`);
          }
          return client.query(sql, values);
        },
        release: (discard?: boolean) => client.release(discard),
      };
    };
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService).useValue({ query: (sql: string, values?: unknown[]) => db.query(sql, values), connect })
      .overrideProvider(MailService).useValue({ sendOtp: async (email: string, code: string) => { codes.set(email, code); } }).compile();
    app = moduleRef.createNestApplication({ logger: false }); configureApp(app); await app.listen(0, '127.0.0.1');
    const base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api/v1`;
    const call = (path: string, method = 'GET', body?: unknown, cookie?: string) => fetch(base + path, {
      method, headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(cookie ? { Cookie: cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const expectStatus = async (response: Response, status: number) => {
      assert.equal(response.status, status, response.status === status ? undefined : await response.clone().text());
      return response;
    };
    const requestCode = async (email: string) => {
      codes.delete(email);
      await expectStatus(await call('/auth/request-otp', 'POST', { email }), 202);
      const code = codes.get(email); assert.ok(code && /^\d{6}$/.test(code)); return code;
    };
    const verify = (email: string, code: string) => call('/auth/verify-otp', 'POST', { email, code });
    const cookieFrom = (r: Response) => { const value = r.headers.get('set-cookie'); assert.ok(value?.startsWith('lms_token=')); return value!.split(';')[0]; };
    const login = async (email: string) => cookieFrom(await expectStatus(await verify(email, await requestCode(email)), 200));
    const email = 'qa.student@hcmut.edu.vn';
    const admin = await login('qa.admin@hcmut.edu.vn');
    const teacher = await login('qa.teacher@hcmut.edu.vn');
    const outsider = await login('qa.outteacher@hcmut.edu.vn');
    const otherStudent = await login('qa.outstudent@hcmut.edu.vn');
    const student = await login(email);

    const json = async (path: string, who: string, method = 'GET', data?: unknown, status = 200) =>
      (await expectStatus(await call(path, method, data, who), status)).json();
    const future = () => new Date(Date.now() + 86400000).toISOString();
    const newAssignment = (type: 'FILE' | 'QUIZ', title: string, deadlineAt = future(), allowLate = false, course = 1) =>
      json(`/courses/${course}/assignments`, teacher, 'POST', { title, type, deadlineAt, allowLate, maxScore: 10 }, 201);
    const publish = async (id: string) => { await expectStatus(await call(`/assignments/${id}/publish`, 'POST', undefined, teacher), 201); };
    const makeQuiz = async (title: string, deadlineAt = future(), allowLate = false): Promise<any> => {
      const a = await newAssignment('QUIZ', title, deadlineAt, allowLate);
      const questions = [1, 2].map(n => ({ content: `Question ${n}`, points: 5, options: [{ content: 'Right', isCorrect: true }, { content: 'Wrong', isCorrect: false }] }));
      const result = await json(`/assignments/${a.id}/questions`, teacher, 'PUT', { questions });
      await publish(a.id);
      const answers = result.items.map((q: any) => ({ questionId: q.id, selectedOptionIds: [q.options.find((o: any) => o.isCorrect).id] }));
      return { ...a, answers };
    };
    const upload = (id: string, who = student, requestId = randomUUID()) => {
      const data = new FormData();
      data.append('file', new Blob(['%PDF-1.4\nQA workflow fixture\n%%EOF'], { type: 'application/pdf' }), 'qa.pdf');
      data.append('requestId', requestId);
      return fetch(`${base}/assignments/${id}/submissions`, { method: 'POST', headers: { Cookie: who }, body: data });
    };
    const submitQuiz = (id: string, answers: unknown, who = student) => call(`/assignments/${id}/submissions`, 'POST', { answers }, who);
    const history = (id: string, who = student) => json(`/assignments/${id}/submissions/me`, who);
    const attemptCount = async (id: string) => (await db.query('SELECT count(*)::int AS n FROM submissions WHERE assignment_id=$1', [id])).rows[0].n;
    const unread = async (who: string) => (await json('/notifications/unread-count', who)).unreadCount as number;
    const notices = async (who: string) => (await json('/notifications?pageSize=100', who)).items as any[];
    const atTime = async <T>(timestamp: string, action: () => Promise<T>) => {
      const before = clockCalls; fixedClock = timestamp;
      try { const result = await action(); assert.equal(clockCalls, before + 1, 'Submission must consult the database clock exactly once'); return result; }
      finally { fixedClock = undefined; }
    };
    await t.test('TC-07 create user and confirm persisted list', async () => {
      const input = { email: 'qa.new@hcmut.edu.vn', fullName: 'QA New', role: 'STUDENT', studentCode: 'QANEW' };
      const created = await json('/users', admin, 'POST', input, 201);
      assert.equal(created.status, 'INVITED');
      const listed = await json('/users?search=' + encodeURIComponent(input.email), admin);
      assert.equal(listed.total, 1);
      for (const [key, value] of Object.entries(input)) assert.equal(listed.items[0][key], value);
      assert.equal(listed.items[0].id, created.id);
    });
    await t.test('TC-08 disabled account loses access to protected APIs', async () => {
      await expectStatus(await call('/auth/me', 'GET', undefined, otherStudent), 200);
      await json('/users/5', admin, 'PATCH', { status: 'DISABLED' });
      await expectStatus(await call('/auth/me', 'GET', undefined, otherStudent), 401);
      await expectStatus(await call('/courses', 'GET', undefined, otherStudent), 401);
    });
    await t.test('TC-10 duplicate class codes and lecturer emails are rejected without writes', async () => {
      const lecturer = { email: 'qa.importteacher@hcmut.edu.vn', fullName: 'QA Import Lecturer' };
      const cls = { code: 'L01', lecturers: [lecturer], students: [] };
      const course = { code: 'QA-DUP', name: 'QA Duplicate', semester: '261' };
      const snapshot = async () => (await db.query(`SELECT
        (SELECT count(*)::int FROM users) AS users,
        (SELECT count(*)::int FROM courses) AS courses,
        (SELECT count(*)::int FROM course_classes) AS classes,
        (SELECT count(*)::int FROM course_members) AS members,
        (SELECT count(*)::int FROM class_members) AS class_members`)).rows[0];
      const before = await snapshot();
      for (const classes of [[cls, {...cls}], [{...cls, lecturers: [lecturer, {...lecturer}]}]]) {
        const response = await expectStatus(await call('/courses/import', 'POST', { courses: [{...course, classes}] }, admin), 400);
        assert.ok((await response.text()).length > 0);
        assert.deepEqual(await snapshot(), before);
      }
    });
    await t.test('TC-41 late QUIZ allowed or denied according to allowLate, with persisted history', async () => {
      const deadlineAt = future();
      const clock = new Date(Date.parse(deadlineAt) + 1000).toISOString();
      const allowed = await makeQuiz('Late allowed', deadlineAt, true);
      const denied = await makeQuiz('Late denied', deadlineAt, false);
      const accepted = await atTime(clock, () => submitQuiz(allowed.id, allowed.answers));
      const row = await (await expectStatus(accepted, 201)).json();
      assert.equal(row.isLate, true); assert.equal(row.score, 10);
      assert.equal(await attemptCount(allowed.id), 1);
      const saved = await history(allowed.id);
      assert.equal(saved.items.length, 1); assert.equal(saved.items[0].isLate, true); assert.equal(saved.items[0].score, 10);
      await expectStatus(await atTime(clock, () => submitQuiz(denied.id, denied.answers)), 409);
      assert.equal(await attemptCount(denied.id), 0);
      assert.deepEqual((await history(denied.id)).items, []);
    });
    await t.test('TC-28 TC-29 invalid grade leaves existing grade and feedback unchanged', async () => {
      const a = await newAssignment('FILE', 'Grade boundary'); await publish(a.id);
      const sub = await (await expectStatus(await upload(a.id), 201)).json();
      const path = `/submissions/${sub.id}/grade`;
      const graded = await json(path, teacher, 'PUT', { score: 8, feedback: 'Tốt' });
      assert.equal(graded.score, 8); assert.equal(graded.status, 'GRADED');
      await expectStatus(await call(path, 'PUT', { score: 11, feedback: 'Invalid' }, teacher), 400);
      const saved = await json(`/submissions/${sub.id}`, student);
      assert.equal(saved.score, 8); assert.equal(saved.feedback, 'Tốt'); assert.equal(saved.status, 'GRADED');
    });
    await t.test('TC-49 same request ID retains original attempt and exact stored file', async () => {
      const a = await newAssignment('FILE', 'Retry same request'); await publish(a.id);
      const key = randomUUID();
      const before = await attemptCount(a.id);
      const first = await (await expectStatus(await upload(a.id, student, key), 201)).json();
      const replay = await (await expectStatus(await upload(a.id, student, key), 201)).json();
      assert.equal(replay.id, first.id); assert.equal(replay.attemptNo, first.attemptNo);
      assert.equal(await attemptCount(a.id), before + 1);
      const saved = await history(a.id);
      assert.equal(saved.items.length, 1); assert.equal(saved.items[0].id, first.id);
      const downloaded = await expectStatus(await call(`/submissions/${first.id}/file`, 'GET', undefined, student), 200);
      assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()), Buffer.from('%PDF-1.4\nQA workflow fixture\n%%EOF'));
    });
  } finally {
    try { await app?.close(); } finally {
      try { await pool?.end(); if (created) await adminPool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`); }
      finally { await adminPool.end(); await rm(root, { recursive: true, force: true }); for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } }
    }
  }
});
