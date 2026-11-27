import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { readFile, mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { Test } from '@nestjs/testing';

test('QA functional integration: auth, users, courses, materials and assignments', { timeout: 60000 }, async (t) => {
  const testUrl = process.env.TEST_DATABASE_URL;
  assert.ok(testUrl, 'Set TEST_DATABASE_URL to a local disposable database first');
  const url = new URL(testUrl);
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname));
  assert.equal(url.pathname, '/lms_test', 'Use the dedicated lms_test database');
  const schema = `qa_functional_${randomUUID().replaceAll('-', '')}`;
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
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService).useValue({ query: (sql: string, values?: unknown[]) => db.query(sql, values), connect: () => db.connect() })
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
    const teacher = await login('qa.teacher@hcmut.edu.vn');
    const outsider = await login('qa.outteacher@hcmut.edu.vn');
    const otherStudent = await login('qa.outstudent@hcmut.edu.vn');
    const admin = await login('qa.admin@hcmut.edu.vn');
    let student = '';
    await t.test('TC-01 valid OTP returns correct identity and session', async () => {
      student = await login(email);
      const me = await (await expectStatus(await call('/auth/me', 'GET', undefined, student), 200)).json();
      assert.equal(me.user.email, email); assert.equal(me.user.role, 'STUDENT');
    });
    await t.test('TC-02 malformed email is rejected without creating OTP', async () => {
      const before = (await db.query('SELECT count(*)::int AS n FROM otp_codes')).rows[0].n;
      for (const bad of ['abc', 'sv.test@']) {
        const r = await expectStatus(await call('/auth/request-otp', 'POST', { email: bad }), 400);
        assert.equal(r.headers.get('set-cookie'), null);
      }
      assert.equal((await db.query('SELECT count(*)::int AS n FROM otp_codes')).rows[0].n, before);
    });
    await t.test('TC-03 and TC-04 wrong and reused OTP cannot create sessions', async () => {
      const code = await requestCode(email); const wrong = code === '000000' ? '111111' : '000000';
      const bad = await expectStatus(await verify(email, wrong), 401); assert.equal(bad.headers.get('set-cookie'), null);
      await expectStatus(await verify(email, code), 200);
      const replay = await expectStatus(await verify(email, code), 401); assert.equal(replay.headers.get('set-cookie'), null);
    });
    await t.test('TC-34 expired OTP is rejected; newly issued OTP works', async () => {
      const code = await requestCode(email);
      await db.query("UPDATE otp_codes SET expires_at=NOW()-INTERVAL '1 second' WHERE email=$1 AND used_at IS NULL", [email]);
      const expired = await expectStatus(await verify(email, code), 401); assert.equal(expired.headers.get('set-cookie'), null);
      student = await login(email);
      await expectStatus(await call('/auth/me', 'GET', undefined, student), 200);
    });
    await t.test('TC-05 logout clears cookie; sessionless request is unauthorized', async () => {
      const r = await expectStatus(await call('/auth/logout', 'POST', undefined, student), 204);
      assert.match(r.headers.get('set-cookie') ?? '', /lms_token=;/);
      assert.match(r.headers.get('set-cookie') ?? '', /Expires=/i);
      await expectStatus(await call('/auth/me'), 401);
      // Logout is cookie removal, not server-side JWT revocation.
      student = await login(email);
    });
    await t.test('TC-06 student cannot list admin users', async () => {
      await expectStatus(await call('/users', 'GET', undefined, student), 403);
    });
    await t.test('TC-35 imports two new accounts and persists their roles', async () => {
      const users = [{ email: 'qa.import1@hcmut.edu.vn', fullName: 'QA Import 1', role: 'STUDENT', studentCode: 'QAI1' }, { email: 'qa.import2@hcmut.edu.vn', fullName: 'QA Import 2', role: 'LECTURER' }];
      const result = await (await expectStatus(await call('/users/import', 'POST', { users }, admin), 200)).json();
      assert.equal(result.createdCount, 2);
      for (const user of users) {
        const list = await (await expectStatus(await call('/users?search=' + encodeURIComponent(user.email), 'GET', undefined, admin), 200)).json();
        assert.equal(list.total, 1); assert.equal(list.items[0].email, user.email); assert.equal(list.items[0].role, user.role); assert.equal(list.items[0].fullName, user.fullName);
      }
    });
    await t.test('TC-11 course list and detail enforce lecturer membership', async () => {
      const own = await (await expectStatus(await call('/courses', 'GET', undefined, teacher), 200)).json();
      assert.deepEqual(own.map((c: { id: string }) => c.id), ['1']);
      await expectStatus(await call('/courses/1', 'GET', undefined, teacher), 200);
      await expectStatus(await call('/courses/1', 'GET', undefined, outsider), 403);
    });
    const bytes = new TextEncoder().encode('%PDF-1.4\nQA fixture\n%%EOF');
    const upload = (path: string, cookie: string, name = 'qa.pdf', size?: number, material = false) => {
      const data = new FormData();
      if (material) { data.append('title', 'Tài liệu QA'); data.append('chapter', 'Chương 1'); }
      data.append('file', new Blob([size === undefined ? bytes : new Uint8Array(size)], { type: 'application/pdf' }), name);
      return fetch(base + path, { method: 'POST', headers: { Cookie: cookie }, body: data });
    };
    const materialPath = '/courses/1/materials';
    const material = async () => (await expectStatus(await upload(materialPath, teacher, 'qa.pdf', undefined, true), 201)).json();
    const count = async (table: 'files' | 'materials' | 'assignments' | 'assignment_attachments') => (await db.query(`SELECT count(*)::int AS n FROM ${table}`)).rows[0].n as number;
    await t.test('TC-12 and TC-14 upload, list and download exact material bytes', async () => {
      const m = await material();
      const list = await (await expectStatus(await call(materialPath, 'GET', undefined, student), 200)).json();
      assert.ok(list.some((x: any) => x.id === m.id && x.title === 'Tài liệu QA' && x.file.originalName === 'qa.pdf'));
      for (const who of [teacher, student]) {
        const r = await expectStatus(await call(`/files/${m.fileId}/download`, 'GET', undefined, who), 200);
        assert.deepEqual(new Uint8Array(await r.arrayBuffer()), bytes);
        assert.match(r.headers.get('content-disposition') ?? '', /qa\.pdf/);
      }
    });
    await t.test('TC-13 invalid material extension creates no file or metadata', async () => {
      const before = [await count('files'), await count('materials'), (await readdir(root)).length];
      await expectStatus(await upload(materialPath, teacher, 'qa.exe', undefined, true), 400);
      assert.deepEqual([await count('files'), await count('materials'), (await readdir(root)).length], before);
    });
    await t.test('TC-15 outsider cannot download material', async () => {
      const m = await material(); await expectStatus(await call(`/files/${m.fileId}/download`, 'GET', undefined, otherStudent), 403);
    });
    await t.test('TC-37 material edit persists and deletion removes it', async () => {
      const m = await material();
      await expectStatus(await call(`/materials/${m.id}`, 'PATCH', { title: 'QA Chương 2', chapter: 'Chương 2' }, teacher), 200);
      const list = await (await expectStatus(await call(materialPath, 'GET', undefined, teacher), 200)).json();
      const updated = list.find((x: any) => x.id === m.id); assert.equal(updated.title, 'QA Chương 2'); assert.equal(updated.chapter, 'Chương 2');
      const downloaded = await expectStatus(await call(`/files/${m.fileId}/download`, 'GET', undefined, teacher), 200);
      assert.deepEqual(new Uint8Array(await downloaded.arrayBuffer()), bytes);
      await expectStatus(await call(`/materials/${m.id}`, 'DELETE', undefined, teacher), 200);
      const after = await (await expectStatus(await call(materialPath, 'GET', undefined, teacher), 200)).json();
      assert.ok(!after.some((x: any) => x.id === m.id));
      await expectStatus(await call(`/files/${m.fileId}/download`, 'GET', undefined, teacher), 404);
    });
    await t.test('TC-38 outsider lecturer and student cannot mutate materials', async () => {
      const m = await material(); const before = [await count('files'), await count('materials'), (await readdir(root)).length];
      for (const who of [outsider, student]) {
        await expectStatus(await upload(materialPath, who, 'qa.pdf', undefined, true), 403);
        await expectStatus(await call(`/materials/${m.id}`, 'PATCH', { title: 'Unauthorized' }, who), 403);
        await expectStatus(await call(`/materials/${m.id}`, 'DELETE', undefined, who), 403);
      }
      assert.deepEqual([await count('files'), await count('materials'), (await readdir(root)).length], before);
      const list = await (await expectStatus(await call(materialPath, 'GET', undefined, teacher), 200)).json();
      assert.equal(list.find((x: any) => x.id === m.id).title, m.title);
    });
    const assignmentData = () => ({ title: 'QA FILE', type: 'FILE', deadlineAt: new Date(Date.now() + 86400000).toISOString(), allowLate: false, maxScore: 10 });
    const createAssignment = async (course: number, who: string) => (await expectStatus(await call(`/courses/${course}/assignments`, 'POST', assignmentData(), who), 201)).json();
    await t.test('TC-16 and TC-17 create draft then publish for student', async () => {
      const input = assignmentData(); const a = await (await expectStatus(await call('/courses/1/assignments', 'POST', input, teacher), 201)).json();
      assert.equal(a.courseId, '1'); assert.equal(a.title, input.title); assert.equal(a.type, 'FILE'); assert.equal(a.deadlineAt, input.deadlineAt); assert.equal(a.allowLate, false); assert.equal(a.publishedAt, null);
      await expectStatus(await call(`/assignments/${a.id}`, 'GET', undefined, student), 404);
      const before = await (await expectStatus(await call('/courses/1/assignments', 'GET', undefined, student), 200)).json(); assert.ok(!before.items.some((x: any) => x.id === a.id));
      await expectStatus(await call(`/assignments/${a.id}/publish`, 'POST', undefined, teacher), 201);
      const after = await (await expectStatus(await call(`/assignments/${a.id}`, 'GET', undefined, student), 200)).json(); assert.ok(after.publishedAt);
    });
    await t.test('TC-18 empty assignment title rejected without new row', async () => {
      const before = await count('assignments'); await expectStatus(await call('/courses/1/assignments', 'POST', { ...assignmentData(), title: '' }, teacher), 400); assert.equal(await count('assignments'), before);
    });
    await t.test('TC-19 invalid and oversized assignment attachments create no records', async () => {
      const a = await createAssignment(1, teacher); const path = `/assignments/${a.id}/attachments`;
      const before = [await count('files'), await count('assignment_attachments'), (await readdir(root)).length];
      await expectStatus(await upload(path, teacher, 'qa.exe'), 400);
      await expectStatus(await upload(path, teacher, 'large.pdf', 10 * 1024 * 1024 + 1), 413);
      assert.deepEqual([await count('files'), await count('assignment_attachments'), (await readdir(root)).length], before);
    });
    await t.test('TC-36 lecturer edits own assignment but not another course assignment', async () => {
      const own = await createAssignment(1, teacher); const other = await createAssignment(2, outsider);
      const edited = await (await expectStatus(await call(`/assignments/${own.id}`, 'PATCH', { title: 'QA Edited' }, teacher), 200)).json(); assert.equal(edited.title, 'QA Edited');
      await expectStatus(await call(`/assignments/${other.id}`, 'GET', undefined, teacher), 404);
      await expectStatus(await call(`/assignments/${other.id}`, 'PATCH', { title: 'Unauthorized' }, teacher), 403);
      const original = await (await expectStatus(await call(`/assignments/${other.id}`, 'GET', undefined, outsider), 200)).json(); assert.equal(original.title, other.title);
    });
  } finally {
    try { await app?.close(); } finally {
      try { await pool?.end(); if (created) await adminPool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`); }
      finally { await adminPool.end(); await rm(root, { recursive: true, force: true }); for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } }
    }
  }
});
