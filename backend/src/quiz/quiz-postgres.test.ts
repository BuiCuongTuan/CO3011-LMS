import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { AddressInfo } from 'node:net';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { Pool } from 'pg';

const testUrl = process.env.QUIZ_TEST_DATABASE_URL;

test('A8b with real PostgreSQL', { skip: !testUrl, timeout: 60000 }, async (t) => {
  const url = new URL(testUrl!);
  // Never load schema.sql or test fixtures into the normal application database.
  assert.ok(['postgres:', 'postgresql:'].includes(url.protocol));
  assert.ok(['127.0.0.1', 'localhost'].includes(url.hostname));
  assert.equal(url.port, '55432');
  assert.equal(url.pathname, '/lms_quiz_test');
  const schema = `quiz_test_${randomUUID().replaceAll('-', '')}`;
  const admin = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
  const previousDatabaseUrl = process.env.DATABASE_URL;
  let app: import('@nestjs/common').INestApplication | undefined;
  let pool: Pool | undefined;
  let schemaCreated = false;
  try {
    await admin.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public');
    await admin.query(`CREATE SCHEMA "${schema}"`);
    schemaCreated = true;
    url.searchParams.set('options', `-c search_path=${schema},public -c statement_timeout=10000`);
    url.searchParams.set('application_name', 'lms_quiz_a8b_test');
    pool = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
    const sourceSchema = readFileSync(resolve(__dirname, '../../../database/schema.sql'), 'utf8');
    try {
      await pool.query(sourceSchema);
    } catch (error) {
      const failure = error as { code?: string; message?: string };
      const knownEnumMismatch = failure.code === '42804' && failure.message?.includes('fk_course_member_user_role');
      if (!knownEnumMismatch || process.env.QUIZ_TEST_ALLOW_SCHEMA_COMPATIBILITY !== '1') throw error;
      // Explicit opt-in for the disposable test schema only. Keep schema.sql unchanged.
      // Both sides of the FK need the same enum; CHECK still excludes ADMIN membership.
      const original = 'member_role member_role NOT NULL,';
      assert.equal(sourceSchema.split(original).length, 2);
      const compatible = sourceSchema.replace(original,
        "member_role user_role NOT NULL CHECK (member_role IN ('LECTURER', 'STUDENT')),");
      await pool.query(compatible);
      t.diagnostic('Shared schema.sql fails with 42804: member_role/user_role FK mismatch. Explicit test-only compatibility enabled; original schema NOT verified as deployable.');
    }
    const { rows: versions } = await pool.query("SELECT current_setting('server_version_num')::int AS version");
    assert.ok(versions[0].version >= 160000 && versions[0].version < 170000, 'Tests require PostgreSQL 16');
    const { rows: users } = await pool.query(`
      INSERT INTO users (email, full_name, student_code, role) VALUES
      ('admin@hcmut.edu.vn', 'Quiz Admin', NULL, 'ADMIN'),
      ('lecturer@hcmut.edu.vn', 'Quiz Lecturer', NULL, 'LECTURER'),
      ('student@hcmut.edu.vn', 'Quiz Student', 'QUIZ001', 'STUDENT'),
      ('outside@hcmut.edu.vn', 'Outside Lecturer', NULL, 'LECTURER')
      RETURNING id, role`);
    const [adminUser, lecturer, student, outside] = users.map((row) => Number(row.id));
    const { rows: courses } = await pool.query(
      "INSERT INTO courses (code, name, semester) VALUES ('QUIZ_TEST', 'Quiz Test', '2026') RETURNING id",
    );
    const courseId = courses[0].id;
    await pool.query(`INSERT INTO course_members (course_id, user_id, member_role)
      VALUES ($1, $2, 'LECTURER'), ($1, $3, 'STUDENT')`, [courseId, lecturer, student]);
    const { rows: assignments } = await pool.query(`
      INSERT INTO assignments (course_id, title, type, deadline_at, published_at) VALUES
      ($1, 'Published', 'QUIZ', NOW() + INTERVAL '1 day', NOW()),
      ($1, 'Draft', 'QUIZ', NOW() + INTERVAL '1 day', NULL),
      ($1, 'File', 'FILE', NOW() + INTERVAL '1 day', NOW()) RETURNING id`, [courseId]);
    const [quizId, draftId, fileId] = assignments.map((row) => Number(row.id));
    process.env.DATABASE_URL = url.toString();
    process.env.JWT_SECRET = 'j'.repeat(32);
    process.env.OTP_SECRET = 'o'.repeat(32);
    process.env.MAIL_DRIVER = 'console';
    const { AppModule } = await import('../app.module');
    const { configureApp } = await import('../configure-app');
    // No provider overrides: application queries the actual database via DatabaseService.
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication({ logger: false });
    configureApp(app);
    await app.listen(0, '127.0.0.1');
    const base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api/v1/assignments`;
    const jwt = new JwtService({ secret: process.env.JWT_SECRET });
    const request = (id: number, userId: number, body?: unknown) => fetch(`${base}/${id}/questions`, {
      method: body === undefined ? 'GET' : 'PUT',
      headers: { Authorization: `Bearer ${jwt.sign({ userId })}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    const payload = (prefix: string, count = 2) => ({ questions: Array.from({ length: count }, (_, i) => ({
      content: `${prefix} ${i + 1}`, points: 1.25 + i,
      options: [{ content: `${prefix} A`, isCorrect: true }, { content: `${prefix} B`, isCorrect: false }],
    })) });
    const snapshot = async () => (await pool!.query(`
      SELECT q.id, q.content, q.points, q.position, o.id AS option_id, o.content AS option_content,
             o.is_correct, o.position AS option_position
      FROM quiz_questions q JOIN quiz_options o ON o.question_id=q.id
      WHERE q.assignment_id=$1 ORDER BY q.position, o.position`, [quizId])).rows;
    const waitForBlockedRequests = async (count: number) => {
      const deadline = Date.now() + 5000;
      while (Date.now() < deadline) {
        const { rows } = await admin.query(`SELECT COUNT(*)::int AS count FROM pg_stat_activity
          WHERE datname=current_database() AND application_name='lms_quiz_a8b_test'
          AND state='active' AND wait_event_type='Lock' AND query LIKE '%FROM assignments WHERE id = $1%'`);
        if (rows[0].count >= count) return;
        await new Promise((done) => setTimeout(done, 30));
      }
      assert.fail(`Expected ${count} requests blocked on the assignment lock`);
    };

    await t.test('real auth, membership, draft and FILE checks', async () => {
      assert.deepEqual(await (await request(quizId, student)).json(), { items: [] });
      assert.equal((await request(quizId, outside)).status, 404);
      assert.equal((await request(draftId, student)).status, 404);
      assert.equal((await request(fileId, lecturer)).status, 409);
      assert.equal((await request(quizId, student, payload('Denied'))).status, 403);
      assert.equal((await request(draftId, adminUser, payload('Draft', 1))).status, 200);
    });

    await t.test('persists ordered questions, hides keys and cascades old options on replacement', async () => {
      const created = await request(quizId, lecturer, payload('Original'));
      assert.equal(created.status, 200);
      const body = await created.json();
      assert.deepEqual(body.items.map((q: { points: number }) => q.points), [1.25, 2.25]);
      const oldIds = body.items.flatMap((q: { options: { id: number }[] }) => q.options.map((o) => o.id));
      const changed = await request(quizId, lecturer, payload('Replacement'));
      assert.equal(changed.status, 200);
      const remaining = await pool!.query('SELECT id FROM quiz_options WHERE id = ANY($1::bigint[])', [oldIds]);
      assert.equal(remaining.rowCount, 0);
      const studentView = await (await request(quizId, student)).json();
      assert.equal(JSON.stringify(studentView).includes('isCorrect'), false);
      assert.deepEqual(studentView.items.map((q: { position: number }) => q.position), [1, 2]);
      const staffView = await (await request(quizId, lecturer)).json();
      assert.equal(staffView.items[0].options[0].isCorrect, true);
    });

    await t.test('database write failure rolls back the entire replacement', async () => {
      // Fault injection exists only in this disposable schema, not in production schema.sql.
      await pool!.query(`CREATE FUNCTION fail_quiz_option() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN IF NEW.content = '__FAIL_QUIZ_OPTION__' THEN RAISE EXCEPTION 'Test option failure'; END IF;
        RETURN NEW; END $$;
        CREATE TRIGGER quiz_option_failure BEFORE INSERT ON quiz_options
        FOR EACH ROW EXECUTE FUNCTION fail_quiz_option()`);
      const before = await snapshot();
      const broken = payload('Broken');
      broken.questions[1].options[1].content = '__FAIL_QUIZ_OPTION__';
      assert.equal((await request(quizId, lecturer, broken)).status, 500);
      assert.deepEqual(await snapshot(), before);
    });

    await t.test('two concurrent PUT requests serialize and leave one complete set', async () => {
      const blocker = await pool!.connect();
      const pending: Promise<Response>[] = [];
      try {
        await blocker.query('BEGIN');
        await blocker.query('SELECT id FROM assignments WHERE id=$1 FOR UPDATE', [quizId]);
        pending.push(request(quizId, lecturer, payload('Concurrent A', 1)));
        pending.push(request(quizId, lecturer, payload('Concurrent B', 3)));
        await waitForBlockedRequests(2);
        await blocker.query('COMMIT');
        assert.deepEqual((await Promise.all(pending)).map((response) => response.status), [200, 200]);
        const { items } = await (await request(quizId, lecturer)).json();
        const expected = items[0].content.startsWith('Concurrent A') ? payload('Concurrent A', 1) : payload('Concurrent B', 3);
        assert.deepEqual(items.map((q: { content: string }) => q.content), expected.questions.map((q) => q.content));
        assert.ok(items.every((q: { options: unknown[] }) => q.options.length === 2));
      } finally {
        await blocker.query('ROLLBACK');
        blocker.release();
        await Promise.allSettled(pending);
      }
    });

    await t.test('a submission committed while PUT waits prevents replacement', async () => {
      const blocker = await pool!.connect();
      const pending: Promise<Response>[] = [];
      const before = await snapshot();
      try {
        await blocker.query('BEGIN');
        await blocker.query('SELECT id FROM assignments WHERE id=$1 FOR UPDATE', [quizId]);
        await blocker.query('INSERT INTO submissions (assignment_id, student_id, attempt_no) VALUES ($1,$2,1)', [quizId, student]);
        pending.push(request(quizId, lecturer, payload('Must not replace')));
        await waitForBlockedRequests(1);
        await blocker.query('COMMIT');
        const response = await pending[0];
        assert.equal(response.status, 409);
        assert.equal((await response.json()).error.code, 'CONFLICT');
        assert.deepEqual(await snapshot(), before);
      } finally {
        await blocker.query('ROLLBACK');
        blocker.release();
        await Promise.allSettled(pending);
      }
    });

    await t.test('schema rejects attaching quiz questions to a FILE assignment', async () => {
      await assert.rejects(pool!.query(`INSERT INTO quiz_questions (assignment_id,content,points,position)
        VALUES ($1,'Invalid',1,1)`, [fileId]), (error: unknown) => (error as { code: string }).code === '23503');
    });
  } finally {
    if (app) await app.close();
    if (pool) await pool.end();
    process.env.DATABASE_URL = previousDatabaseUrl;
    if (previousDatabaseUrl === undefined) delete process.env.DATABASE_URL;
    try {
      if (schemaCreated) await admin.query(`DROP SCHEMA "${schema}" CASCADE`);
    } finally {
      await admin.end();
    }
  }
});
