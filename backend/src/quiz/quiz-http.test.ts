import 'reflect-metadata';
import assert from 'node:assert/strict';
import { unlink } from 'node:fs/promises';
import { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';

type Option = { id: string; content: string; isCorrect: boolean; position: number };
type Question = { id: string; assignmentId: number; content: string; points: string; position: number; options: Option[] };

// HTTP, guards, DTOs, service, mapper and repository are real; only PostgreSQL is simulated.
// This fixture does not prove PostgreSQL FK/cascade behavior or concurrent locking.
test('A8b HTTP question management', async (t) => {
  process.env.OTP_SECRET = 'o'.repeat(32);
  process.env.JWT_SECRET = 'j'.repeat(32);
  process.env.MAIL_DRIVER = 'console';
  const { AppModule } = await import('../app.module');
  const { DatabaseService } = await import('../database/database.service');
  const { configureApp } = await import('../configure-app');
  const { QuizService } = await import('./quiz.service');
  const { SubmissionsService } = await import('../submissions/submissions.service');

  const users = new Map([
    [1, { id: '1', role: 'ADMIN', status: 'ACTIVE' }],
    [2, { id: '2', role: 'LECTURER', status: 'ACTIVE' }],
    [3, { id: '3', role: 'STUDENT', status: 'ACTIVE' }],
    [4, { id: '4', role: 'LECTURER', status: 'ACTIVE' }],
    [5, { id: '5', role: 'STUDENT', status: 'ACTIVE' }],
    [6, { id: '6', role: 'STUDENT', status: 'DISABLED' }],
  ]);
  const assignments = new Map([
    [10, { id: '10', courseId: '100', type: 'QUIZ', publishedAt: new Date() }],
    [11, { id: '11', courseId: '100', type: 'QUIZ', publishedAt: null }],
    [12, { id: '12', courseId: '100', type: 'FILE', publishedAt: new Date() }],
    [13, { id: '13', courseId: '100', type: 'QUIZ', publishedAt: new Date() }],
  ]);
  let questions: Question[] = [{
    id: '101', assignmentId: 10, content: 'Old question', points: '1.00', position: 1,
    options: [{ id: '201', content: 'A', isCorrect: true, position: 1 }, { id: '202', content: 'B', isCorrect: false, position: 2 }],
  }];
  let nextId = 300;
  let failOptionInsert = false;
  const submitted = new Set<number>();
  const queries: string[] = [];
  let released = 0;
  const fakeDb = {
    async query(sql: string, params: unknown[] = []) {
      if (sql.includes('FROM users WHERE id = $1')) {
        const user = users.get(Number(params[0]));
        return { rows: user ? [{ ...user, email: `user.${user.id}@hcmut.edu.vn` }] : [] };
      }
      if (sql.includes('SELECT a.id, a.type')) {
        const assignment = assignments.get(Number(params[0]));
        return { rows: assignment?.publishedAt && params[1] === 3 ? [assignment] : [] };
      }
      if (sql.includes('FROM submissions s')) return { rows: [{ id: '77' }] };
      if (sql === 'SELECT 1') return { rows: [{}] };
      throw new Error(`Unexpected pool query: ${sql}`);
    },
    async connect() {
      let snapshot: Question[] = [];
      return {
        async query(sql: string, params: unknown[] = []) {
          queries.push(sql);
          if (sql === 'BEGIN') { snapshot = structuredClone(questions); return { rows: [] }; }
          if (sql === 'COMMIT') { questions = snapshot; return { rows: [] }; }
          if (sql === 'ROLLBACK') return { rows: [] };
          if (sql.includes('FROM assignments WHERE id = $1')) {
            const assignment = assignments.get(Number(params[0]));
            return { rows: assignment ? [assignment] : [] };
          }
          if (sql.includes('FROM course_members')) {
            const user = users.get(Number(params[1]));
            const member = params[0] === '100' && [2, 3].includes(Number(params[1])) && user?.role === params[2];
            return { rows: member ? [{}] : [] };
          }
          if (sql.includes('FROM submissions')) return { rows: submitted.has(Number(params[0])) ? [{}] : [] };
          if (sql.startsWith('DELETE FROM quiz_questions')) {
            snapshot = snapshot.filter((question) => question.assignmentId !== params[0]);
            return { rows: [] };
          }
          if (sql.includes('INSERT INTO quiz_questions')) {
            const id = String(nextId++);
            snapshot.push({ id, assignmentId: Number(params[0]), content: String(params[1]), points: String(params[2]), position: Number(params[3]), options: [] });
            return { rows: [{ id }] };
          }
          if (sql.includes('INSERT INTO quiz_options')) {
            if (failOptionInsert) throw new Error('Simulated option write failure');
            const question = snapshot.find((item) => item.id === params[0])!;
            question.options.push({ id: String(nextId++), content: String(params[1]), isCorrect: Boolean(params[2]), position: Number(params[3]) });
            return { rows: [] };
          }
          if (sql.includes('FROM quiz_questions q LEFT JOIN quiz_options')) {
            return { rows: snapshot.filter((question) => question.assignmentId === params[0])
              .sort((a, b) => a.position - b.position || Number(a.id) - Number(b.id))
              .flatMap((question) => (question.options.length ? [...question.options]
                .sort((a, b) => a.position - b.position || Number(a.id) - Number(b.id)) : [null])
                .map((option) => ({
                  questionId: question.id, content: question.content, points: question.points, position: question.position,
                  optionId: option?.id ?? null, optionContent: option?.content ?? null,
                  optionPosition: option?.position ?? null, isCorrect: option?.isCorrect ?? null,
                }))) };
          }
          throw new Error(`Unexpected transaction query: ${sql}`);
        },
        release() { released++; },
      };
    },
  };
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(DatabaseService).useValue(fakeDb).compile();
  const app = module.createNestApplication({ logger: false });
  configureApp(app);
  await app.listen(0, '127.0.0.1');
  const base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api/v1/assignments`;
  const jwt = new JwtService({ secret: process.env.JWT_SECRET });
  const request = (id: string | number, userId?: number, body?: unknown) => fetch(`${base}/${id}/questions`, {
    method: body === undefined ? 'GET' : 'PUT',
    headers: {
      ...(userId ? { Authorization: `Bearer ${jwt.sign({ userId })}` } : {}),
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = { questions: [
    { content: ' First ', points: 1.25, options: [{ content: ' A ', isCorrect: false }, { content: 'B', isCorrect: true }] },
    { content: 'Second', points: 2, options: [{ content: 'C', isCorrect: true }, { content: 'D', isCorrect: false }] },
  ] };

  try {
    await t.test('requires an active authenticated account', async () => {
      assert.equal((await request(10)).status, 401);
      assert.equal((await request(10, 6)).status, 401);
    });
    await t.test('staff sees answer keys and student never receives them', async () => {
      for (const userId of [1, 2]) {
        const response = await request(10, userId);
        assert.equal(response.status, 200);
        const body = await response.json();
        assert.equal(body.items[0].options[0].isCorrect, true);
        assert.equal(body.items[0].points, 1);
      }
      const response = await request(10, 3);
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(JSON.stringify(body).includes('isCorrect'), false);
      assert.deepEqual(body.items[0].options.map((option: { id: number }) => option.id), [201, 202]);
    });
    await t.test('hides out-of-course, missing and draft resources from students', async () => {
      for (const [id, userId] of [[10, 4], [10, 5], [11, 3], [999, 1]]) {
        const response = await request(id, userId);
        assert.equal(response.status, 404);
        assert.equal((await response.json()).error.code, 'NOT_FOUND');
      }
      assert.equal((await request(11, 2)).status, 200);
      assert.equal((await request(12, 2)).status, 409);
      assert.deepEqual(await (await request(13, 3)).json(), { items: [] });
    });
    await t.test('validates paths and input before writing', async () => {
      for (const id of ['abc', '0', '-1', '1.2', '1e1', '0xA', '9007199254740992']) {
        const response = await request(id, 2);
        assert.equal(response.status, 400);
        assert.equal((await response.json()).error.code, 'VALIDATION_ERROR');
      }
      const before = structuredClone(questions);
      for (const body of [{ questions: [] }, { ...payload, score: 10 }, {
        questions: [{ ...payload.questions[0], options: [{ content: 'A', isCorrect: true }, { content: 'B', isCorrect: true }] }],
      }]) assert.equal((await request(10, 2, body)).status, 400);
      assert.deepEqual(questions, before);
    });
    await t.test('denies student and out-of-course edits; rejects FILE and existing submissions', async () => {
      assert.equal((await request(10, 3, payload)).status, 403);
      assert.equal((await request(10, 4, payload)).status, 404);
      assert.equal((await request(12, 2, payload)).status, 409);
      submitted.add(10);
      const before = structuredClone(questions);
      assert.equal((await request(10, 2, payload)).status, 409);
      assert.deepEqual(questions, before);
      submitted.clear();
    });
    await t.test('replaces the full set with generated IDs, trimmed text and ordered positions', async () => {
      const response = await request(10, 2, payload);
      assert.equal(response.status, 200);
      const { items } = await response.json();
      assert.equal(items.length, 2);
      assert.deepEqual(items.map((item: { position: number }) => item.position), [1, 2]);
      assert.equal(items[0].content, 'First');
      assert.equal(items[0].points, 1.25);
      assert.notEqual(items[0].id, 101);
      assert.equal(items[0].options[0].content, 'A');
      assert.deepEqual(items[0].options.map((option: { position: number }) => option.position), [1, 2]);
      assert.equal(items[0].options[1].isCorrect, true);
      const student = await (await request(10, 3)).json();
      assert.equal(JSON.stringify(student).includes('isCorrect'), false);
      assert.equal(student.items.length, 2);
      // ADMIN does not need a membership; a published quiz without submissions is editable.
      assert.equal((await request(13, 1, payload)).status, 200);
      assert.equal((await request(11, 2, payload)).status, 200);
    });
    await t.test('rolls back an incomplete replacement and keeps the previous set', async () => {
      const before = structuredClone(questions);
      failOptionInsert = true;
      assert.equal((await request(10, 2, payload)).status, 500);
      failOptionInsert = false;
      assert.deepEqual(questions, before);
      assert.equal((await request(10, 2)).status, 200);
      assert.ok(queries.some((sql) => sql.includes('FOR UPDATE')));
      assert.ok(queries.some((sql) => sql.includes('FOR SHARE')));
      assert.equal(released, queries.filter((sql) => sql === 'BEGIN').length);
    });
    await t.test('shared submission routes preserve FILE and QUIZ requests', async (t) => {
      const quiz = module.get(QuizService);
      const files = module.get(SubmissionsService);
      const quizSubmit = t.mock.method(quiz, 'submit', async (_assignmentId: number) => ({ id: 88 }));
      const quizHistory = t.mock.method(quiz, 'listMySubmissions', async () => ({ items: [{ id: 88 }] }));
      const fileSubmit = t.mock.method(files, 'submitFile', async (...args: Parameters<InstanceType<typeof SubmissionsService>['submitFile']>) => {
        const [, , file, note] = args;
        assert.ok(file);
        await unlink(file.path);
        assert.equal(file.originalname, 'answer.pdf');
        assert.equal(note, 'FILE note');
        return { id: '77' };
      });
      const auth = { Authorization: 'Bearer ' + jwt.sign({ userId: 3 }) };
      const json = (body: unknown) => fetch(base + '/10/submissions', {
        method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });

      assert.equal((await json({ answers: [], score: 100 })).status, 400);
      const quizResponse = await json({ answers: [] });
      assert.equal(quizResponse.status, 201);
      assert.deepEqual(await quizResponse.json(), { id: 88 });
      assert.equal(quizSubmit.mock.callCount(), 1);
      assert.equal(quizSubmit.mock.calls[0].arguments[0], 10);

      const form = new FormData();
      form.append('file', new Blob(['answer'], { type: 'application/pdf' }), 'answer.pdf');
      form.append('note', 'FILE note');
      const fileResponse = await fetch(base + '/12/submissions', { method: 'POST', headers: auth, body: form });
      assert.equal(fileResponse.status, 201);
      assert.deepEqual(await fileResponse.json(), { id: '77' });
      assert.equal(fileSubmit.mock.calls[0].arguments[1], '12');

      for (const [id, expected] of [[10, 88], [12, '77']]) {
        const history = await fetch(base + '/' + id + '/submissions/me', { headers: auth });
        assert.equal(history.status, 200);
        assert.deepEqual(await history.json(), { items: [{ id: expected }] });
      }
      assert.equal(quizHistory.mock.callCount(), 1);
      assert.equal((await fetch(base + '/11/submissions/me', { headers: auth })).status, 404);
    });
  } finally {
    await app.close();
  }
});
