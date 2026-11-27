import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { AddressInfo } from 'node:net';
import { resolve } from 'node:path';
import { test } from 'node:test';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Pool } from 'pg';

const testUrl = process.env.QUIZ_TEST_DATABASE_URL;

test('quiz HTTP E2E after upgrading a full legacy database', { skip: !testUrl, timeout: 60000 }, async (t) => {
  const url = new URL(testUrl!);
  assert.ok(['postgres:', 'postgresql:'].includes(url.protocol));
  assert.ok(['127.0.0.1', 'localhost'].includes(url.hostname));
  assert.equal(url.port, '55432');
  assert.equal(url.pathname, '/lms_quiz_test');
  const schema = `quiz_upgrade_${randomUUID().replaceAll('-', '')}`;
  const admin = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
  const keys = ['DATABASE_URL', 'JWT_SECRET', 'OTP_SECRET', 'MAIL_DRIVER', 'ALLOWED_EMAIL_DOMAINS'] as const;
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  let schemaCreated = false;
  let pool: Pool | undefined;
  let app: INestApplication | undefined;
  try {
    await admin.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public');
    await admin.query(`CREATE SCHEMA "${schema}"`);
    schemaCreated = true;
    url.searchParams.set('options', `-c search_path=${schema},public -c statement_timeout=10000`);
    pool = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
    const legacy = readFileSync(resolve(__dirname, '../../src/quiz/testing/legacy-full-schema.sql'), 'utf8');
    try {
      await pool.query(legacy);
    } catch (error) {
      const failure = error as { code?: string; message?: string };
      if (failure.code !== '42804' || !failure.message?.includes('fk_course_member_user_role') ||
          process.env.QUIZ_TEST_ALLOW_SCHEMA_COMPATIBILITY !== '1') throw error;
      assert.equal(legacy.split('member_role member_role NOT NULL,').length, 2);
      await pool.query(legacy.replace('member_role member_role NOT NULL,',
        "member_role user_role NOT NULL CHECK (member_role IN ('LECTURER','STUDENT')),"));
      t.diagnostic('Full legacy schema requires explicit membership enum compatibility in this disposable schema; shared membership DDL remains unresolved.');
    }
    assert.equal((await pool.query('SELECT current_schema() AS name')).rows[0].name, schema);
    await pool.query(readFileSync(resolve(__dirname, '../../../database/seed.sql'), 'utf8'));
    const { rows: legacySubmissions } = await pool.query(`
      INSERT INTO submissions (assignment_id,student_id,attempt_no,status,score,feedback,graded_at)
      VALUES (2,4,1,'GRADED',5,'Legacy quiz feedback',clock_timestamp()) RETURNING id`);
    const legacyId = legacySubmissions[0].id;
    await pool.query('INSERT INTO quiz_answers(submission_id,question_id,selected_option_id) VALUES ($1,1,1)', [legacyId]);
    await pool.query(`INSERT INTO submissions (assignment_id,student_id,attempt_no,file_id,note)
      VALUES (1,4,1,1,'Legacy FILE note')`);
    const oldSubmissions = (await pool.query('SELECT * FROM submissions ORDER BY id')).rows;
    const oldChoices = (await pool.query('SELECT id,submission_id,question_id,selected_option_id FROM quiz_answers ORDER BY id')).rows;
    const connection = await pool.connect();
    try {
      await connection.query(readFileSync(resolve(__dirname, '../../../database/migrations/003_quiz_integrity.sql'), 'utf8'));
    } catch (error) {
      await connection.query('ROLLBACK');
      throw error;
    } finally {
      connection.release();
    }

    await t.test('migration preserves existing quiz/FILE history and backfills the answer assignment', async () => {
      assert.deepEqual((await pool!.query('SELECT * FROM submissions ORDER BY id')).rows, oldSubmissions);
      assert.deepEqual((await pool!.query('SELECT id,submission_id,question_id,selected_option_id FROM quiz_answers ORDER BY id')).rows, oldChoices);
      assert.deepEqual((await pool!.query('SELECT assignment_id FROM quiz_answers')).rows, [{ assignment_id: '2' }]);
    });

    await pool.query(readFileSync(resolve(__dirname, '../../../database/migrations/006_file_submission_request_id.sql'), 'utf8'));

    process.env.DATABASE_URL = url.toString();
    process.env.JWT_SECRET = 'j'.repeat(32);
    process.env.OTP_SECRET = 'o'.repeat(32);
    process.env.MAIL_DRIVER = 'console';
    process.env.ALLOWED_EMAIL_DOMAINS = 'hcmut.edu.vn';
    const { AppModule } = await import('../app.module');
    const { configureApp } = await import('../configure-app');
    const { MailService } = await import('../auth/mail.service');
    const codes = new Map<string, string>();
    let base = '';
    const startApp = async () => {
      // Only external email delivery is captured. Database, OTP, JWT and guards stay real.
      const module = await Test.createTestingModule({ imports: [AppModule] })
        .overrideProvider(MailService).useValue({
          async sendOtp(email: string, code: string) { codes.set(email, code); },
        }).compile();
      const instance = module.createNestApplication({ logger: false });
      app = instance;
      configureApp(instance);
      await instance.listen(0, '127.0.0.1');
      base = `http://127.0.0.1:${(instance.getHttpServer().address() as AddressInfo).port}/api/v1`;
    };
    await startApp();
    const call = (path: string, cookie?: string, body?: unknown, method = body === undefined ? 'GET' : 'POST') => fetch(`${base}${path}`, {
      method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(15000),
    });
    const login = async (email: string) => {
      const requested = await call('/auth/request-otp', undefined, { email });
      assert.equal(requested.status, 202);
      const code = codes.get(email);
      assert.ok(code, 'Mail capture must receive the OTP');
      const verified = await call('/auth/verify-otp', undefined, { email, code });
      assert.equal(verified.status, 200);
      const cookie = verified.headers.get('set-cookie')?.match(/lms_token=[^;]+/)?.[0];
      assert.ok(cookie);
      return cookie;
    };
    let lecturerCookie = '';
    let studentCookie = '';
    let quizId = 0;
    let questions: { id: number; options: { id: number; isCorrect?: boolean }[] }[] = [];
    const payload = { questions: [1, 2, 3].map((points) => ({
      content: `Upgrade question ${points}`, points,
      options: [{ content: 'Right', isCorrect: true }, { content: 'Wrong', isCorrect: false }],
    })) };

    await t.test('lecturer and student log in through OTP backed by the upgraded database', async () => {
      lecturerCookie = await login('gv.tam@hcmut.edu.vn');
      studentCookie = await login('cuong.bui@hcmut.edu.vn');
      assert.equal((await (await call('/auth/me', lecturerCookie)).json()).user.role, 'LECTURER');
      assert.equal((await (await call('/auth/me', studentCookie)).json()).user.role, 'STUDENT');
      assert.equal((await pool!.query('SELECT COUNT(*)::int AS count FROM otp_codes WHERE used_at IS NOT NULL')).rows[0].count, 2);
    });

    await t.test('lecturer authors a new quiz and student receives questions without keys', async () => {
      // Assignment creation is A8a; seed only its metadata to exercise A8b/A9b.
      const { rows } = await pool!.query(`INSERT INTO assignments
        (course_id,title,type,deadline_at,published_at) VALUES
        (1,'Post-migration quiz','QUIZ',clock_timestamp()+INTERVAL '1 day',clock_timestamp()) RETURNING id`);
      quizId = Number(rows[0].id);
      const saved = await call(`/assignments/${quizId}/questions`, lecturerCookie, payload, 'PUT');
      assert.equal(saved.status, 200);
      questions = (await saved.json()).items;
      const response = await call(`/assignments/${quizId}/questions`, studentCookie);
      assert.equal(response.status, 200);
      const studentView = await response.json();
      assert.equal(studentView.items.length, 3);
      assert.equal(JSON.stringify(studentView).includes('isCorrect'), false);
      assert.equal((await call(`/assignments/${quizId}/questions`, studentCookie, payload, 'PUT')).status, 403);
    });

    let newSubmissionId = 0;
    await t.test('student submits, receives 3.33 points and persists the new composite answer keys', async () => {
      const response = await call(`/assignments/${quizId}/submissions`, studentCookie, {
        answers: [
          { questionId: questions[0].id, selectedOptionIds: [] },
          { questionId: questions[1].id, selectedOptionIds: [questions[1].options[0].id] },
        ],
      });
      assert.equal(response.status, 201);
      const result = await response.json();
      newSubmissionId = result.id;
      assert.equal(result.score, 3.33);
      assert.equal(result.status, 'GRADED');
      assert.equal(result.attemptNo, 1);
      assert.equal(result.gradedBy, null);
      const { rows } = await pool!.query('SELECT assignment_id,question_id,selected_option_id FROM quiz_answers WHERE submission_id=$1', [newSubmissionId]);
      assert.deepEqual(rows, [{ assignment_id: String(quizId), question_id: String(questions[1].id), selected_option_id: String(questions[1].options[0].id) }]);
    });

    await t.test('history and cookies survive restarting the application, and submitted quiz cannot be edited', async () => {
      await app!.close();
      app = undefined;
      await startApp();
      const response = await call(`/assignments/${quizId}/submissions/me`, studentCookie);
      assert.equal(response.status, 200);
      const { items } = await response.json();
      assert.equal(items.length, 1);
      assert.equal(items[0].id, newSubmissionId);
      assert.equal(items[0].score, 3.33);
      assert.equal((await call(`/assignments/${quizId}/questions`, lecturerCookie, payload, 'PUT')).status, 409);
      const prior = await (await call('/assignments/2/submissions/me', studentCookie)).json();
      assert.equal(prior.items[0].id, Number(legacyId));
      assert.equal(prior.items[0].score, 5);
      assert.equal(prior.items[0].feedback, 'Legacy quiz feedback');
      assert.deepEqual(
        (await pool!.query('SELECT * FROM submissions WHERE assignment_id=1 ORDER BY id')).rows,
        oldSubmissions
          .filter((row) => row.assignment_id === '1')
          .map((row) => ({ ...row, request_id: null }))
      );
    });
  } finally {
    try {
      if (app) await app.close();
    } finally {
      if (pool) await pool.end();
      for (const key of keys) {
        if (previous[key] === undefined) delete process.env[key];
        else process.env[key] = previous[key];
      }
      try {
        if (schemaCreated) await admin.query(`DROP SCHEMA "${schema}" CASCADE`);
      } finally {
        await admin.end();
      }
    }
  }
});
