import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { Pool } from 'pg';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';

const testUrl = process.env.TEST_DATABASE_URL;
test('FILE assignment/submission HTTP with real PostgreSQL and local files', { skip: !testUrl, timeout: 60000 }, async (t) => {
  const url = new URL(testUrl!);
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname), 'Use a local disposable test database');
  const schema = `file_submission_${randomUUID().replaceAll('-', '')}`;
  const root = await mkdtemp(join(tmpdir(), 'lms-file-integration-'));
  const keys = ['UPLOAD_DIR', 'UPLOAD_ROOT', 'STORAGE_DRIVER', 'JWT_SECRET', 'OTP_SECRET', 'ALLOWED_EMAIL_DOMAINS'] as const;
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, { UPLOAD_DIR: root, UPLOAD_ROOT: root, STORAGE_DRIVER: 'local', JWT_SECRET: 'j'.repeat(32), OTP_SECRET: 'o'.repeat(32), ALLOWED_EMAIL_DOMAINS: 'hcmut.edu.vn' });
  const admin = new Pool({ connectionString: testUrl, connectionTimeoutMillis: 5000 });
  let pool: Pool | undefined;
  let app: import('@nestjs/common').INestApplication | undefined;
  let createdSchema = false;
  try {
    await admin.query(`CREATE SCHEMA "${schema}"`); createdSchema = true;
    pool = new Pool({ connectionString: testUrl, options: `-c search_path=${schema},public -c statement_timeout=10000` });
    // Start from the legacy schema so adding the new column tests a real upgrade
    // without dropping views that SELECT s.* from submissions.
    const legacySchema = (await readFile('../database/schema.sql', 'utf8'))
      .replace('    request_id UUID,\n', '')
      .replace('    CONSTRAINT uq_submission_request UNIQUE (assignment_id, student_id, request_id),\n', '');
    await pool.query(legacySchema);
    await pool.query(`INSERT INTO users(email,full_name,student_code,role) VALUES
      ('teacher@hcmut.edu.vn','Teacher',NULL,'LECTURER'),
      ('student@hcmut.edu.vn','Student','S1','STUDENT'),
      ('outsider@hcmut.edu.vn','Outsider','S2','STUDENT');
      INSERT INTO courses(code,name,semester) VALUES ('FILE_TEST','File Test','2026');
      INSERT INTO course_members(course_id,user_id,member_role) VALUES (1,1,'LECTURER'),(1,2,'STUDENT');
      INSERT INTO assignments(course_id,title,description,type,deadline_at,published_at,allow_late) VALUES
      (1,'Published FILE','Full assignment description','FILE',clock_timestamp()+INTERVAL '1 day',now(),false),
      (1,'Draft FILE','Draft description','FILE',clock_timestamp()+INTERVAL '1 day',NULL,false),
      (1,'Quiz','Quiz','QUIZ',clock_timestamp()+INTERVAL '1 day',now(),false);`);
    await t.test('migration upgrades an existing database, preserves attempts and can be run twice', async () => {
      await pool!.query('INSERT INTO submissions(assignment_id,student_id,attempt_no) VALUES (1,2,1)');
      const migration = await readFile('../database/migrations/006_file_submission_request_id.sql', 'utf8');
      await pool!.query(migration); await pool!.query(migration);
      assert.equal((await pool!.query('SELECT count(*)::int AS n FROM submissions')).rows[0].n, 1);
      await pool!.query('DELETE FROM submissions');
    });
    const { AppModule } = await import('../app.module');
    const { configureApp } = await import('../configure-app');
    const module = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(DatabaseService)
      .useValue({ query: (sql: string, values?: unknown[]) => pool!.query(sql, values), connect: () => pool!.connect() }).compile();
    app = module.createNestApplication({ logger: false }); configureApp(app); await app.listen(0, '127.0.0.1');
    const base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api/v1`;
    const jwt = module.get(JwtService);
    const auth = (userId: number) => ({ Authorization: `Bearer ${jwt.sign({ userId })}` });
    const call = (path: string, userId = 2, method = 'GET', body?: unknown) => fetch(base + path, {
      method, headers: { ...auth(userId), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined,
    });
    const upload = (id = 1, options: { user?: number; requestId?: string; note?: string; name?: string; size?: number; attachment?: boolean; missing?: boolean } = {}) => {
      const form = new FormData();
      if (!options.missing) form.append('file', new Blob([new Uint8Array(options.size ?? 6)], { type: 'application/pdf' }), options.name ?? 'Bài nộp.pdf');
      if (options.requestId) form.append('requestId', options.requestId);
      if (options.note) form.append('note', options.note);
      return fetch(`${base}/assignments/${id}/${options.attachment ? 'attachments' : 'submissions'}`, { method: 'POST', headers: auth(options.user ?? 2), body: form });
    };
    let firstId: string;
    await t.test('submits and resubmits files; history includes note, latest attempt and persisted feedback', async () => {
      const key = randomUUID();
      const response = await upload(1, { requestId: key, note: '  Ghi chú thật  ' });
      assert.equal(response.status, 201, await response.clone().text());
      const first = await response.json(); firstId = first.id;
      assert.equal(first.note, 'Ghi chú thật'); assert.equal(first.attemptNo, 1); assert.equal(first.isLate, false); assert.equal(first.requestId, key);
      assert.equal(first.file.originalName, 'Bài nộp.pdf');
      const second = await (await upload(1, { requestId: randomUUID() })).json();
      assert.equal(second.attemptNo, 2);
      const graded = await call(`/submissions/${first.id}/grade`, 1, 'PUT', { score: 8, feedback: 'Nhận xét lần đầu' });
      assert.equal(graded.status, 200);
      const history = await (await call('/assignments/1/submissions/me')).json();
      assert.deepEqual(history.items.map((x: { attemptNo: number }) => x.attemptNo), [2, 1]);
      assert.equal(history.items[1].feedback, 'Nhận xét lần đầu');
      for (const user of [1, 2]) assert.equal((await call(`/submissions/${first.id}/file`, user)).status, 200);
      assert.equal((await call(`/submissions/${first.id}/file`, 3)).status, 403);
    });
    await t.test('concurrent retries create one attempt; distinct requests keep consecutive history', async () => {
      const key = randomUUID();
      const before = (await pool!.query('SELECT count(*)::int AS n FROM files')).rows[0].n;
      const responses = await Promise.all([upload(1, { requestId: key }), upload(1, { requestId: key })]);
      for (const r of responses) assert.equal(r.status, 201, await r.clone().text());
      const rows = await Promise.all(responses.map((r) => r.json()));
      assert.equal(rows[0].id, rows[1].id); assert.equal(rows[0].attemptNo, 3);
      assert.equal((await pool!.query('SELECT count(*)::int AS n FROM files')).rows[0].n, before + 1);
      const distinct = await Promise.all([upload(1, { requestId: randomUUID() }), upload(1, { requestId: randomUUID() })]);
      const attempts = await Promise.all(distinct.map(async (r) => { assert.equal(r.status, 201); return (await r.json()).attemptNo; }));
      assert.deepEqual(attempts.sort(), [4, 5]);
      assert.equal((await readdir(root)).length, before + 3);
      await pool!.query("UPDATE assignments SET deadline_at=clock_timestamp()-INTERVAL '1 minute' WHERE id=1");
      const replay = await upload(1, { requestId: key });
      assert.equal(replay.status, 201); assert.equal((await replay.json()).id, rows[0].id);
    });
    await t.test('rejects forbidden, draft, wrong-type and late requests without leaking files or metadata', async () => {
      const before = (await readdir(root)).length;
      const count = (await pool!.query('SELECT count(*)::int AS n FROM files')).rows[0].n;
      for (const [id, options, status] of [[1, { user: 3 }, 404], [2, {}, 404], [3, {}, 409], [1, {}, 409], [1, { missing: true }, 400], [1, { requestId: 'invalid' }, 400], [1, { note: 'a'.repeat(2001) }, 400], [1, { name: 'answer.exe' }, 400], [1, { size: 10 * 1024 * 1024 + 1 }, 413]] as const) {
        const response = await upload(id, options); assert.equal(response.status, status, await response.clone().text());
      }
      assert.equal((await readdir(root)).length, before);
      assert.equal((await pool!.query('SELECT count(*)::int AS n FROM files')).rows[0].n, count);
      await pool!.query('UPDATE assignments SET allow_late=true WHERE id=1');
      const late = await upload(1); assert.equal(late.status, 201); assert.equal((await late.json()).isLate, true);
    });
    await t.test('database failure rolls back file metadata and cleans the uploaded file', async () => {
      await pool!.query(`CREATE FUNCTION reject_submission_test() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN IF NEW.note = 'FAIL_WRITE' THEN RAISE EXCEPTION 'forced test failure'; END IF; RETURN NEW; END $$;
        CREATE TRIGGER reject_submission_test BEFORE INSERT ON submissions FOR EACH ROW EXECUTE FUNCTION reject_submission_test();`);
      const before = (await readdir(root)).length;
      const count = (await pool!.query('SELECT count(*)::int AS n FROM files')).rows[0].n;
      assert.equal((await upload(1, { note: 'FAIL_WRITE' })).status, 500);
      assert.equal((await readdir(root)).length, before);
      assert.equal((await pool!.query('SELECT count(*)::int AS n FROM files')).rows[0].n, count);
    });
    await t.test('lecturer can edit/publish drafts with attachments; submitted assignments cannot be deleted', async () => {
      const attachment = await upload(2, { user: 1, attachment: true });
      assert.equal(attachment.status, 201); const file = await attachment.json();
      assert.equal((await call('/assignments/2')).status, 404);
      const edit = await call('/assignments/2', 1, 'PATCH', { description: 'Updated description', allowLate: true });
      assert.equal(edit.status, 200);
      assert.equal((await call('/assignments/2/publish', 1, 'POST')).status, 201);
      const detail = await (await call('/assignments/2')).json();
      assert.equal(detail.description, 'Updated description'); assert.equal(detail.attachments[0].id, file.id);
      assert.equal((await call(`/assignments/2/attachments/${file.id}/download`)).status, 200);
      assert.equal((await call('/assignments/1', 1, 'DELETE')).status, 409);
      assert.equal((await call('/assignments/1', 1, 'PATCH', { maxScore: 20 })).status, 409);
      const fileCount = (await readdir(root)).length;
      assert.equal((await call('/assignments/2', 1, 'DELETE')).status, 204);
      assert.equal((await readdir(root)).length, fileCount - 1);
      assert.equal((await pool!.query('SELECT 1 FROM files WHERE id=$1', [file.id])).rowCount, 0);
      assert.equal((await call(`/submissions/${firstId!}/file`)).status, 200);
    });
    await t.test('reports include the complete roster, latest attempt, normalized grades, real weeks and enforce role isolation', async () => {
      await pool!.query(`INSERT INTO users(email,full_name,student_code,role) VALUES
        ('missing@hcmut.edu.vn','Missing student','S4','STUDENT'),
        ('other-teacher@hcmut.edu.vn','Other teacher',NULL,'LECTURER'),
        ('report-admin@hcmut.edu.vn','Report admin',NULL,'ADMIN');
        INSERT INTO course_members(course_id,user_id,member_role) VALUES (1,4,'STUDENT');
        INSERT INTO assignments(course_id,title,type,deadline_at,published_at,max_score) VALUES
        (1,'Twenty point FILE','FILE',now()+INTERVAL '1 day',now(),20),
        (1,'Hidden report draft','FILE',now()+INTERVAL '1 day',NULL,10);
        INSERT INTO submissions(assignment_id,student_id,attempt_no,status,score,graded_at) VALUES
        (4,2,1,'GRADED',10,now()),(4,4,1,'GRADED',0,now()),(1,3,1,'GRADED',10,now());`);
      const statusResponse = await call('/assignments/1/submission-status', 1);
      assert.equal(statusResponse.status, 200, await statusResponse.clone().text());
      const status = await statusResponse.json();
      assert.equal(status.totalStudents, 2); assert.equal(status.submittedCount, 1); assert.equal(status.lateCount, 1); assert.equal(status.gradedCount, 0);
      assert.equal(status.items.find((r: { studentId: number }) => r.studentId === 4).latestSubmission, null);
      assert.equal(status.items.find((r: { studentId: number }) => r.studentId === 2).latestSubmission.attemptNo, 6);
      const reportResponse = await call('/courses/1/gradebook', 1);
      assert.equal(reportResponse.status, 200, await reportResponse.clone().text());
      const report = await reportResponse.json();
      assert.equal(report.rows.length, 2); assert.equal(report.assignments.length, 3);
      assert.ok(!report.assignments.some((a: { id: number }) => a.id === 5));
      const student = report.rows.find((r: { studentId: number }) => r.studentId === 2);
      assert.equal(student.average10, 5);
      assert.equal(student.grades.find((g: { assignmentId: number }) => g.assignmentId === 1).score, null, 'old graded attempts do not replace latest ungraded attempt');
      const missing = report.rows.find((r: { studentId: number }) => r.studentId === 4);
      assert.equal(missing.average10, 0); assert.equal(missing.grades.find((g: { assignmentId: number }) => g.assignmentId === 1).status, 'NOT_SUBMITTED');
      assert.equal(report.weeks.length, 6);
      assert.equal(report.weeks.reduce((n: number, w: { count: number }) => n+w.count, 0), 8, 'counts actual attempts, excluding unenrolled users');
      const personal = await (await call('/courses/1/gradebook', 2)).json();
      assert.equal(personal.rows.length, 1); assert.equal(personal.rows[0].studentId, 2); assert.deepEqual(personal.weeks, []);
      assert.equal((await call('/assignments/1/submission-status', 2)).status, 403);
      assert.equal((await call('/courses/1/gradebook', 3)).status, 403);
      assert.equal((await call('/courses/1/gradebook', 5)).status, 403);
      assert.equal((await call('/courses/1/gradebook', 6)).status, 200);
      assert.equal((await call('/courses/999/gradebook', 6)).status, 404);
      assert.equal((await call('/assignments/999/submission-status', 1)).status, 404);
      assert.equal((await call('/courses/0/gradebook', 1)).status, 400);
      assert.equal((await fetch(base+'/courses/1/gradebook')).status, 401);
      await pool!.query(`INSERT INTO courses(code,name,semester) VALUES ('EMPTY_REPORT','Empty report','2026');
        INSERT INTO course_members(course_id,user_id,member_role) VALUES (2,1,'LECTURER');`);
      const empty = await (await call('/courses/2/gradebook', 1)).json();
      assert.deepEqual(empty.rows, []); assert.deepEqual(empty.assignments, []); assert.ok(empty.weeks.every((w: { count: number }) => w.count === 0));
    });
  } finally {
    await app?.close(); await pool?.end();
    if (createdSchema) await admin.query(`DROP SCHEMA "${schema}" CASCADE`);
    await admin.end();
    for (const key of keys) { if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key]; }
    await rm(root, { recursive: true, force: true });
  }
});
