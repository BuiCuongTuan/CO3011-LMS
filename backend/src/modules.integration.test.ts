import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { Test } from '@nestjs/testing';

test('A6/A10 HTTP integration with isolated PostgreSQL schema', { skip: !process.env.TEST_DATABASE_URL }, async (t) => {
  process.env.OTP_SECRET = 'o'.repeat(32); process.env.JWT_SECRET = 'j'.repeat(32);
  process.env.ALLOWED_EMAIL_DOMAINS = 'hcmut.edu.vn';
  const schema = `test_a6_a10_${process.pid}_${Date.now()}`;
  const adminPool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  await adminPool.query(`CREATE SCHEMA ${schema}`);
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL, options: `-c search_path=${schema},public` });
  let app: import('@nestjs/common').INestApplication | undefined;
  try {
    const sql = (await readFile('../database/schema.sql', 'utf8')).replace('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";', '');
    await pool.query(sql);
    await pool.query(await readFile('../database/seed.sql', 'utf8'));
    await pool.query(await readFile('../database/migrations/003_member_role_type.sql', 'utf8'));
    await pool.query(await readFile('../database/migrations/005_notifications_index.sql', 'utf8'));
    await pool.query(await readFile('../database/fixtures/a10-demo.sql', 'utf8'));
    await pool.query(await readFile('../database/fixtures/a10-demo.sql', 'utf8')); // fixture is idempotent
    const { AppModule } = await import('./app.module');
    const { DatabaseService } = await import('./database/database.service');
    const { MailService } = await import('./auth/mail.service');
    const { configureApp } = await import('./configure-app');
    const codes = new Map<string, string>();
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService).useValue({ query: (sql: string, values?: unknown[]) => pool.query(sql, values), connect: () => pool.connect() })
      .overrideProvider(MailService).useValue({ sendOtp: async (email: string, code: string) => { codes.set(email, code); } }).compile();
    app = moduleRef.createNestApplication(); configureApp(app); await app.listen(0, '127.0.0.1');
    const base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api/v1`;
    const call = (path: string, method = 'GET', body?: unknown, cookie?: string) => fetch(`${base}${path}`, {
      method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const login = async (email: string) => {
      assert.equal((await call('/auth/request-otp', 'POST', { email })).status, 202);
      const response = await call('/auth/verify-otp', 'POST', { email, code: codes.get(email) });
      assert.equal(response.status, 200); return response.headers.get('set-cookie')!.split(';')[0];
    };
    const admin = await login('admin@hcmut.edu.vn');
    const lecturer = await login('gv.tam@hcmut.edu.vn');
    const outsider = await login('gv.anh@hcmut.edu.vn');
    const student = await login('cuong.bui@hcmut.edu.vn');
    const otherStudent = await login('khanh.nguyen@hcmut.edu.vn');
    const newUser = { email: 'new@hcmut.edu.vn', fullName: 'New Student', role: 'STUDENT', studentCode: '2299999' };

    await t.test('A6 authentication, RBAC, validation, pagination and SQL search', async () => {
      assert.equal((await call('/users')).status, 401);
      for (const cookie of [lecturer, student]) assert.equal((await call('/users', 'GET', undefined, cookie)).status, 403);
      assert.equal((await call('/users?pageSize=0', 'GET', undefined, admin)).status, 400);
      assert.equal((await call('/users/-1', 'GET', undefined, admin)).status, 400);
      assert.equal((await call('/users/999999', 'GET', undefined, admin)).status, 404);
      const list = await (await call('/users?role=STUDENT&pageSize=2', 'GET', undefined, admin)).json();
      assert.equal(list.total, 6); assert.equal(list.items.length, 2); assert.equal(list.pageSize, 2);
      const noMatch = await (await call('/users?search=%27%20OR%201%3D1--', 'GET', undefined, admin)).json();
      assert.equal(noMatch.total, 0);
      assert.equal((await call('/users', 'POST', { ...newUser, fullName: ' ' }, admin)).status, 400);
      assert.equal((await call('/users', 'POST', { ...newUser, studentCode: null }, admin)).status, 400);
      assert.equal((await call('/users', 'POST', { ...newUser, role: null }, admin)).status, 400);
      assert.equal((await call('/users', 'POST', { ...newUser, email: 'new@example.com' }, admin)).status, 400);
    });
    let id: number;
    await t.test('A6 create, edit, duplicate conflicts, role constraints and self-protection', async () => {
      const created = await call('/users', 'POST', newUser, admin); assert.equal(created.status, 201);
      const user = await created.json(); id = user.id; assert.equal(user.status, 'INVITED');
      assert.equal((await call('/users', 'POST', newUser, admin)).status, 409);
      assert.equal((await call(`/users/${id}`, 'PATCH', { fullName: 'Updated Student' }, admin)).status, 200);
      const changed = await call(`/users/${id}`, 'PATCH', { role: 'LECTURER', studentCode: null }, admin);
      assert.equal(changed.status, 200); assert.equal((await changed.json()).studentCode, null);
      assert.equal((await call('/users/4', 'PATCH', { role: 'LECTURER' }, admin)).status, 409);
      assert.equal((await call('/users/1', 'PATCH', { status: 'DISABLED' }, admin)).status, 409);
      assert.equal((await call('/users/1', 'PATCH', { role: 'LECTURER' }, admin)).status, 409);
      assert.equal((await call(`/users/${id}`, 'PATCH', { status: null }, admin)).status, 400);
    });
    await t.test('A6 bulk JSON import is validated and skips duplicates', async () => {
      const res = await call('/users/import', 'POST', { users: [newUser, { ...newUser, email: 'second@hcmut.edu.vn', studentCode: '2288888' }] }, admin);
      assert.equal(res.status, 200); const result = await res.json();
      assert.equal(result.createdCount, 1); assert.equal(result.skippedCount, 1);
      assert.equal((await call('/users/import', 'POST', { users: [] }, admin)).status, 400);
      assert.equal((await call('/users/import', 'POST', { users: [{ ...newUser, email: 'valid@hcmut.edu.vn', studentCode: '2277777' }, { email: 'bad' }] }, admin)).status, 400);
      const notCreated = await (await call('/users?search=valid%40hcmut.edu.vn', 'GET', undefined, admin)).json(); assert.equal(notCreated.total, 0);
    });
    await t.test('A6 locking immediately invalidates existing sessions', async () => {
      await call('/users/4', 'PATCH', { status: 'DISABLED' }, admin);
      assert.equal((await call('/auth/me', 'GET', undefined, student)).status, 401);
      await call('/users/4', 'PATCH', { status: 'ACTIVE' }, admin);
      assert.equal((await call('/auth/me', 'GET', undefined, student)).status, 200);
    });
    await t.test('A10 scopes reads, protects submissions and serves real files', async () => {
      const list = await (await call('/grading/assignments', 'GET', undefined, lecturer)).json(); assert.equal(list.items.length, 2);
      const outside = await (await call('/grading/assignments', 'GET', undefined, outsider)).json(); assert.equal(outside.items.length, 0);
      assert.equal((await call('/grading/assignments/1/submissions', 'GET', undefined, outsider)).status, 403);
      assert.equal((await call('/grading/assignments', 'GET', undefined, student)).status, 403);
      assert.equal((await call('/submissions/1', 'GET', undefined, otherStudent)).status, 403);
      assert.equal((await call('/submissions/1', 'GET', undefined, student)).status, 200);
      assert.equal((await call('/submissions/1/file', 'GET', undefined, outsider)).status, 403);
      const download = await call('/submissions/1/file', 'GET', undefined, lecturer);
      assert.equal(download.status, 200); assert.match(await download.text(), /Milestone 1/);
    });
    await t.test('A10 validates scores and authorization without changing data', async () => {
      assert.equal((await call('/submissions/1/grade', 'PUT', { score: 8 }, student)).status, 403);
      assert.equal((await call('/submissions/1/grade', 'PUT', { score: 8 }, outsider)).status, 403);
      for (const body of [{ score: -1 }, { score: 10.01 }, { score: '8' }, { score: 8.123 }, { score: 8, feedback: 123 }]) {
        assert.equal((await call('/submissions/1/grade', 'PUT', body, lecturer)).status, 400);
      }
      assert.equal((await call('/submissions/99999/grade', 'PUT', { score: 8 }, lecturer)).status, 404);
      assert.equal((await pool.query('SELECT COUNT(*)::int AS count FROM notifications')).rows[0].count, 0);
      assert.equal((await pool.query('SELECT score FROM submissions WHERE id=1')).rows[0].score, null);
    });
    await t.test('A10 saves grades, feedback, audit fields and notification; student reads persisted result', async () => {
      const res = await call('/submissions/1/grade', 'PUT', { score: 8.5, feedback: 'Bài làm rõ ràng.' }, lecturer);
      assert.equal(res.status, 200); const graded = await res.json();
      assert.equal(graded.score, 8.5); assert.equal(graded.status, 'GRADED'); assert.equal(graded.gradedBy, 2); assert.ok(graded.gradedAt);
      const mine = await (await call('/grades/me', 'GET', undefined, student)).json(); assert.equal(mine.items[0].feedback, 'Bài làm rõ ràng.');
      assert.equal((await (await call('/grades/me', 'GET', undefined, otherStudent)).json()).items.length, 0);
      assert.equal((await pool.query('SELECT user_id::int, type FROM notifications')).rows[0].user_id, 4);
      assert.equal((await call('/submissions/1/grade', 'PUT', { score: 0, feedback: '' }, lecturer)).status, 200);
      assert.equal((await (await call('/submissions/1', 'GET', undefined, student)).json()).feedback, null);
    });
    await t.test('A10 rolls back grade if notification insert fails', async () => {
      await pool.query("ALTER TABLE notifications ADD CONSTRAINT test_notification_failure CHECK (message = 'blocked') NOT VALID");
      assert.equal((await call('/submissions/1/grade', 'PUT', { score: 9 }, lecturer)).status, 500);
      assert.equal(Number((await pool.query('SELECT score FROM submissions WHERE id = 1')).rows[0].score), 0);
      await pool.query('ALTER TABLE notifications DROP CONSTRAINT test_notification_failure');
    });
    await t.test('A10 latest attempt wins, quiz cannot be graded manually and files cannot escape uploads', async () => {
      const quiz = await pool.query("INSERT INTO submissions (assignment_id, student_id) VALUES (2, 4) RETURNING id");
      assert.equal((await call(`/submissions/${quiz.rows[0].id}/grade`, 'PUT', { score: 8 }, lecturer)).status, 400);
      await pool.query("INSERT INTO submissions (assignment_id, student_id, attempt_no, note) VALUES (1, 4, 2, 'Resubmitted')");
      const mine = await (await call('/grades/me', 'GET', undefined, student)).json();
      const latest = mine.items.find((item: { assignmentId: number }) => item.assignmentId === 1);
      assert.equal(latest.attemptNo, 2); assert.equal(latest.score, null);
      const list = await (await call('/grading/assignments/1/submissions', 'GET', undefined, lecturer)).json();
      assert.equal(list.items.length, 1); assert.equal(list.items[0].attemptNo, 2);
      await pool.query("UPDATE files SET file_path = '../backend/package.json' WHERE file_path = 'uploads/demo-submission.txt'");
      assert.equal((await call('/submissions/1/file', 'GET', undefined, lecturer)).status, 404);
    });
    await t.test('A11 lists, isolates, marks read, and emits notifications on assignment publish', async () => {
      const before = await (await call('/notifications/unread-count', 'GET', undefined, student)).json();
      assert.equal(before.unreadCount, 2);
      const list = await (await call('/notifications?unreadOnly=true', 'GET', undefined, student)).json();
      assert.equal(list.total, 2);
      assert.equal(list.items[0].type, 'SUBMISSION_GRADED');
      assert.equal((await call(`/notifications/${list.items[0].id}/read`, 'PATCH', undefined, otherStudent)).status, 404);
      const draft = await pool.query(
        "INSERT INTO assignments (course_id, title, type, deadline_at, allow_late) VALUES (1, 'Draft FILE A11', 'FILE', NOW() + INTERVAL '2 days', TRUE) RETURNING id",
      );
      const draftId = draft.rows[0].id;
      assert.ok([200, 201].includes((await call(`/assignments/${draftId}/publish`, 'POST', undefined, lecturer)).status));
      assert.ok([200, 201].includes((await call(`/assignments/${draftId}/publish`, 'POST', undefined, lecturer)).status));
      assert.equal((await (await call('/notifications/unread-count', 'GET', undefined, student)).json()).unreadCount, 3);
      assert.equal((await (await call('/notifications/unread-count', 'GET', undefined, otherStudent)).json()).unreadCount, 1);
      const readAll = await call('/notifications/read-all', 'POST', undefined, student);
      assert.equal(readAll.status, 200);
      assert.equal((await readAll.json()).updatedCount, 3);
      assert.equal((await (await call('/notifications/unread-count', 'GET', undefined, student)).json()).unreadCount, 0);
    });
  } finally {
    if (app) await app.close();
    await pool.end();
    await adminPool.query(`DROP SCHEMA ${schema} CASCADE`); await adminPool.end();
  }
});
