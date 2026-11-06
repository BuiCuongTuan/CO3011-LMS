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

test('A8b/A9b with real PostgreSQL', { skip: !testUrl, timeout: 60000 }, async (t) => {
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
      ('outside@hcmut.edu.vn', 'Outside Lecturer', NULL, 'LECTURER'),
      ('student2@hcmut.edu.vn', 'Second Student', 'QUIZ002', 'STUDENT'),
      ('outside-student@hcmut.edu.vn', 'Outside Student', 'QUIZ003', 'STUDENT')
      RETURNING id, role`);
    const [adminUser, lecturer, student, outside, secondStudent, outsideStudent] = users.map((row) => Number(row.id));
    const { rows: courses } = await pool.query(
      "INSERT INTO courses (code, name, semester) VALUES ('QUIZ_TEST', 'Quiz Test', '2026') RETURNING id",
    );
    const courseId = courses[0].id;
    await pool.query(`INSERT INTO course_members (course_id, user_id, member_role)
      VALUES ($1, $2, 'LECTURER'), ($1, $3, 'STUDENT'), ($1, $4, 'STUDENT')`, [courseId, lecturer, student, secondStudent]);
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
    const submit = (id: number, userId: number, body: unknown) => fetch(`${base}/${id}/submissions`, {
      method: 'POST', headers: { Authorization: `Bearer ${jwt.sign({ userId })}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(15000),
    });
    const history = (id: number, userId: number) => fetch(`${base}/${id}/submissions/me`, {
      headers: { Authorization: `Bearer ${jwt.sign({ userId })}` }, signal: AbortSignal.timeout(15000),
    });
    const makeQuiz = async (seconds = 3600, allowLate = false) => {
      const { rows } = await pool!.query(`INSERT INTO assignments
        (course_id,title,type,deadline_at,published_at,allow_late) VALUES
        ($1,'A9b test','QUIZ',clock_timestamp() + $2 * INTERVAL '1 second',clock_timestamp(),$3) RETURNING id`,
      [courseId, seconds, allowLate]);
      const id = Number(rows[0].id);
      const response = await request(id, lecturer, { questions: [1, 2, 3].map((points) => ({
        content: `Weight ${points}`, points,
        options: [{ content: 'Right', isCorrect: true }, { content: 'Wrong', isCorrect: false }],
      })) });
      assert.equal(response.status, 200);
      const { items } = await response.json();
      const answers = items.map((q: { id: number; options: { id: number }[] }) => ({ questionId: q.id, selectedOptionIds: [q.options[0].id] }));
      return { id, items, answers };
    };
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

    await t.test('A9b protects submit/history by role, course, publication and JSON content type', async () => {
      for (const userId of [adminUser, lecturer]) {
        assert.equal((await submit(quizId, userId, { answers: [] })).status, 403);
        assert.equal((await history(quizId, userId)).status, 403);
      }
      assert.equal((await submit(quizId, outsideStudent, { answers: [] })).status, 404);
      assert.equal((await history(quizId, outsideStudent)).status, 404);
      assert.equal((await submit(draftId, student, { answers: [] })).status, 404);
      assert.equal((await submit(fileId, student, { answers: [] })).status, 409);
      assert.equal((await submit(999999, student, { answers: [] })).status, 404);
      const response = await fetch(`${base}/${quizId}/submissions`, {
        method: 'POST', headers: { Authorization: `Bearer ${jwt.sign({ userId: student })}`, 'Content-Type': 'text/plain' },
        body: '{}',
      });
      assert.equal(response.status, 415);
    });

    await t.test('A9b grades immediately, saves answers and preserves private attempt history', async () => {
      const quiz = await makeQuiz();
      const response = await submit(quiz.id, student, { answers: [
        { questionId: quiz.answers[0].questionId, selectedOptionIds: [] }, quiz.answers[1],
      ] });
      assert.equal(response.status, 201);
      const first = await response.json();
      assert.equal(first.score, 3.33);
      assert.equal(first.status, 'GRADED');
      assert.equal(first.attemptNo, 1);
      assert.equal(first.studentId, student);
      assert.equal(first.isLate, false);
      assert.equal(first.gradedBy, null);
      assert.equal(first.file, null);
      assert.ok(Date.parse(first.gradedAt) >= Date.parse(first.submittedAt));
      assert.equal(JSON.stringify(first).includes('isCorrect'), false);
      const answers = await pool!.query('SELECT question_id,selected_option_id FROM quiz_answers WHERE submission_id=$1', [first.id]);
      assert.deepEqual(answers.rows, [{ question_id: String(quiz.answers[1].questionId), selected_option_id: String(quiz.answers[1].selectedOptionIds[0]) }]);
      const second = await (await submit(quiz.id, student, { answers: [] })).json();
      assert.equal(second.attemptNo, 2);
      assert.equal(second.score, 0);
      const mine = await (await history(quiz.id, student)).json();
      assert.deepEqual(mine.items.map((item: { attemptNo: number }) => item.attemptNo), [2, 1]);
      assert.deepEqual(mine.items.map((item: { score: number }) => item.score), [0, 3.33]);
      assert.deepEqual(await (await history(quiz.id, secondStudent)).json(), { items: [] });
      assert.equal((await request(quiz.id, lecturer, payload('Blocked'))).status, 409);
    });

    await t.test('A9b rejects foreign/stale options, duplicate questions and client-supplied results without writes', async () => {
      const quiz = await makeQuiz();
      const invalid = [
        { answers: [{ questionId: 999999, selectedOptionIds: [] }] },
        { answers: [{ questionId: quiz.answers[0].questionId, selectedOptionIds: quiz.answers[1].selectedOptionIds }] },
        { answers: [quiz.answers[0], quiz.answers[0]] },
        { answers: [{ ...quiz.answers[0], selectedOptionIds: [quiz.items[0].options[0].id, quiz.items[0].options[1].id] }] },
        { answers: [], score: 10 }, { answers: [], studentId: secondStudent },
        { answers: [{ ...quiz.answers[0], questionId: String(quiz.answers[0].questionId) }] },
      ];
      for (const input of invalid) {
        const response = await submit(quiz.id, student, input);
        assert.equal(response.status, 400);
        assert.equal((await response.json()).error.code, 'VALIDATION_ERROR');
      }
      assert.equal((await pool!.query('SELECT COUNT(*)::int AS count FROM submissions WHERE assignment_id=$1', [quiz.id])).rows[0].count, 0);
    });

    await t.test('A9b enforces server deadline, allows flagged late attempts and keeps historical flags', async () => {
      const closed = await makeQuiz(-60, false);
      assert.equal((await submit(closed.id, student, { answers: closed.answers })).status, 409);
      const late = await makeQuiz(-60, true);
      const response = await submit(late.id, student, { answers: late.answers });
      assert.equal(response.status, 201);
      const result = await response.json();
      assert.equal(result.isLate, true);
      assert.equal(result.score, 10);
      await pool!.query("UPDATE assignments SET deadline_at=clock_timestamp() + INTERVAL '1 day',allow_late=false WHERE id=$1", [late.id]);
      const prior = await (await history(late.id, student)).json();
      assert.equal(prior.items[0].isLate, true);
      assert.equal(prior.items[0].score, 10);
    });

    await t.test('A9b rejects invalid stored quiz configuration', async () => {
      const quiz = await makeQuiz();
      await assert.rejects(pool!.query('UPDATE assignments SET max_score=101 WHERE id=$1', [quiz.id]),
        (error: unknown) => (error as { code: string }).code === '23514');
      await pool!.query('UPDATE quiz_options SET is_correct=false WHERE question_id=$1', [quiz.answers[0].questionId]);
      assert.equal((await submit(quiz.id, student, { answers: [] })).status, 409);
      await pool!.query('DELETE FROM quiz_questions WHERE assignment_id=$1', [quiz.id]);
      assert.equal((await submit(quiz.id, student, { answers: [] })).status, 409);
      assert.deepEqual(await (await history(quiz.id, student)).json(), { items: [] });
    });

    await t.test('A9b answer-write failure rolls back submission, score and answers', async () => {
      const quiz = await makeQuiz();
      await pool!.query(`CREATE FUNCTION fail_quiz_answer() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN RAISE EXCEPTION 'Test answer write failure'; END $$;
        CREATE TRIGGER quiz_answer_failure BEFORE INSERT ON quiz_answers
        FOR EACH ROW EXECUTE FUNCTION fail_quiz_answer()`);
      try {
        assert.equal((await submit(quiz.id, student, { answers: quiz.answers })).status, 500);
        assert.equal((await pool!.query('SELECT COUNT(*)::int AS count FROM submissions WHERE assignment_id=$1', [quiz.id])).rows[0].count, 0);
      } finally {
        await pool!.query('DROP TRIGGER quiz_answer_failure ON quiz_answers');
      }
      const after = await submit(quiz.id, student, { answers: quiz.answers });
      assert.equal(after.status, 201);
      assert.equal((await after.json()).attemptNo, 1);
    });

    await t.test('A9b concurrent submissions produce distinct sequential attempts', async () => {
      const quiz = await makeQuiz();
      const blocker = await pool!.connect();
      const pending: Promise<Response>[] = [];
      try {
        await blocker.query('BEGIN');
        await blocker.query('SELECT id FROM assignments WHERE id=$1 FOR UPDATE', [quiz.id]);
        pending.push(submit(quiz.id, student, { answers: quiz.answers }), submit(quiz.id, student, { answers: [] }));
        await waitForBlockedRequests(2);
        await blocker.query('COMMIT');
        const responses = await Promise.all(pending);
        assert.deepEqual(responses.map((response) => response.status), [201, 201]);
        const attempts = await Promise.all(responses.map((response) => response.json()));
        assert.deepEqual(attempts.map((item) => item.attemptNo).sort(), [1, 2]);
        assert.deepEqual(attempts.map((item) => item.score).sort((a, b) => a - b), [0, 10]);
      } finally {
        await blocker.query('ROLLBACK'); blocker.release(); await Promise.allSettled(pending);
      }
    });

    await t.test('A9b checks deadline after waiting for the assignment lock', async () => {
      const quiz = await makeQuiz();
      const blocker = await pool!.connect();
      const pending: Promise<Response>[] = [];
      try {
        await blocker.query('BEGIN');
        await blocker.query('SELECT id FROM assignments WHERE id=$1 FOR UPDATE', [quiz.id]);
        pending.push(submit(quiz.id, student, { answers: quiz.answers }));
        await waitForBlockedRequests(1);
        await blocker.query("UPDATE assignments SET deadline_at=clock_timestamp() - INTERVAL '1 second' WHERE id=$1", [quiz.id]);
        await blocker.query('COMMIT');
        assert.equal((await pending[0]).status, 409);
        assert.deepEqual(await (await history(quiz.id, student)).json(), { items: [] });
      } finally {
        await blocker.query('ROLLBACK'); blocker.release(); await Promise.allSettled(pending);
      }
    });

    await t.test('A8b PUT and A9b POST racing cannot mix a replaced set with stale answers', async () => {
      const quiz = await makeQuiz();
      const blocker = await pool!.connect();
      const pending: Promise<Response>[] = [];
      try {
        await blocker.query('BEGIN');
        await blocker.query('SELECT id FROM assignments WHERE id=$1 FOR UPDATE', [quiz.id]);
        pending.push(request(quiz.id, lecturer, payload('New race set')));
        pending.push(submit(quiz.id, student, { answers: quiz.answers }));
        await waitForBlockedRequests(2);
        await blocker.query('COMMIT');
        const [put, post] = await Promise.all(pending);
        assert.ok((put.status === 200 && post.status === 400) || (put.status === 409 && post.status === 201), `${put.status}/${post.status}`);
      } finally {
        await blocker.query('ROLLBACK'); blocker.release(); await Promise.allSettled(pending);
      }
    });

    await t.test('fresh quiz schema rejects invalid points/content/positions and multiple correct options', async () => {
      const quiz = await makeQuiz();
      const code = (expected: string) => (error: unknown) => (error as { code: string }).code === expected;
      for (const [content, points, position] of [['', 1, 4], ['Valid', 0, 4], ['Valid', 1, 0]]) {
        await assert.rejects(pool!.query(`INSERT INTO quiz_questions (assignment_id,content,points,position)
          VALUES ($1,$2,$3,$4)`, [quiz.id, content, points, position]), code('23514'));
      }
      await assert.rejects(pool!.query(`INSERT INTO quiz_questions (assignment_id,content,points,position)
        VALUES ($1,'Duplicate position',1,1)`, [quiz.id]), code('23505'));
      const question = quiz.answers[0].questionId;
      await assert.rejects(pool!.query(`INSERT INTO quiz_options (question_id,content,is_correct,position)
        VALUES ($1,'Second correct',true,3)`, [question]), code('23505'));
      await assert.rejects(pool!.query(`INSERT INTO quiz_options (question_id,content,is_correct,position)
        VALUES ($1,'Duplicate position',false,1)`, [question]), code('23505'));
      await assert.rejects(pool!.query(`INSERT INTO quiz_options (question_id,content,is_correct,position)
        VALUES ($1,E' \\t\\n',false,3)`, [question]), code('23514'));
      await assert.rejects(pool!.query(`INSERT INTO quiz_options (question_id,content,is_correct,position)
        VALUES ($1,'Bad position',false,0)`, [question]), code('23514'));
      // The new assignment CHECK is conditional on QUIZ and does not cap FILE metadata.
      await pool!.query('UPDATE assignments SET max_score=200 WHERE id=$1', [fileId]);
    });

    await t.test('fresh answer keys enforce assignment/question ownership, uniqueness and cascade', async () => {
      const first = await makeQuiz();
      const second = await makeQuiz();
      const firstResponse = await submit(first.id, student, { answers: [] });
      const secondResponse = await submit(second.id, student, { answers: [] });
      assert.equal(firstResponse.status, 201);
      assert.equal(secondResponse.status, 201);
      const firstSubmission = await firstResponse.json();
      const secondSubmission = await secondResponse.json();
      const insert = (submission: number, assignment: number, question: number, option: number) => pool!.query(`
        INSERT INTO quiz_answers (submission_id,assignment_id,question_id,selected_option_id) VALUES ($1,$2,$3,$4)`,
      [submission, assignment, question, option]);
      const code = (expected: string) => (error: unknown) => (error as { code: string }).code === expected;
      await assert.rejects(insert(firstSubmission.id, first.id, first.answers[0].questionId, first.answers[1].selectedOptionIds[0]), code('23503'));
      await assert.rejects(insert(firstSubmission.id, second.id, second.answers[0].questionId, second.answers[0].selectedOptionIds[0]), code('23503'));
      await assert.rejects(insert(secondSubmission.id, second.id, first.answers[0].questionId, first.answers[0].selectedOptionIds[0]), code('23503'));
      await insert(firstSubmission.id, first.id, first.answers[0].questionId, first.answers[0].selectedOptionIds[0]);
      await assert.rejects(insert(firstSubmission.id, first.id, first.answers[0].questionId, first.items[0].options[1].id), code('23505'));
      await pool!.query('DELETE FROM quiz_options WHERE id=$1', [first.answers[0].selectedOptionIds[0]]);
      assert.equal((await pool!.query('SELECT COUNT(*)::int AS count FROM quiz_answers WHERE submission_id=$1', [firstSubmission.id])).rows[0].count, 0);
      await insert(secondSubmission.id, second.id, second.answers[0].questionId, second.answers[0].selectedOptionIds[0]);
      await pool!.query('DELETE FROM submissions WHERE id=$1', [secondSubmission.id]);
      assert.equal((await pool!.query('SELECT COUNT(*)::int AS count FROM quiz_answers WHERE submission_id=$1', [secondSubmission.id])).rows[0].count, 0);
    });

    await t.test('existing seed.sql remains compatible with the updated quiz schema', async () => {
      // Seed truncates tables; this assertion confines it to the disposable schema.
      assert.equal((await pool!.query('SELECT current_schema() AS name')).rows[0].name, schema);
      await pool!.query(readFileSync(resolve(__dirname, '../../../database/seed.sql'), 'utf8'));
      assert.equal((await pool!.query('SELECT COUNT(*)::int AS count FROM quiz_questions')).rows[0].count, 2);
      assert.equal((await pool!.query('SELECT COUNT(*)::int AS count FROM quiz_options')).rows[0].count, 5);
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
