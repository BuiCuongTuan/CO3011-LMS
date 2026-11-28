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

test('QA workflow integration: deadlines, quiz, grading, reports and notifications', { timeout: 90000 }, async (t) => {
  const testUrl = process.env.TEST_DATABASE_URL;
  assert.ok(testUrl, 'Set TEST_DATABASE_URL to a local disposable database first');
  const url = new URL(testUrl);
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname));
  assert.equal(url.pathname, '/lms_test', 'Use the dedicated lms_test database');
  const schema = `qa_workflow_${randomUUID().replaceAll('-', '')}`;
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
    await t.test('TC-39 lecturer changes deadline and database clock controls FILE resubmission', async () => {
      const a = await newAssignment('FILE', 'Deadline setting'); await publish(a.id);
      const serverNow = (await db.query('SELECT clock_timestamp() AS now')).rows[0].now as Date;
      const deadlineAt = new Date(serverNow.getTime() + 600000).toISOString();
      await json(`/assignments/${a.id}`, teacher, 'PATCH', { deadlineAt, allowLate: true });
      const detail = await json(`/assignments/${a.id}`, teacher); assert.equal(detail.deadlineAt, deadlineAt); assert.equal(detail.allowLate, true);
      await json(`/assignments/${a.id}`, teacher, 'PATCH', { allowLate: false });
      const saved = await json(`/assignments/${a.id}`, teacher); assert.equal(saved.allowLate, false); assert.equal(saved.deadlineAt, deadlineAt);
      // Model the server clock explicitly, without changing the OS/client clock.
      for (let n=1; n<=2; n++) {
        const clock = new Date(serverNow.getTime()+n*1000).toISOString();
        const r = await atTime(clock, () => upload(a.id));
        const result = await (await expectStatus(r, 201)).json();
        assert.equal(result.isLate, false); assert.equal(result.attemptNo, n); assert.equal(result.submittedAt, clock);
      }
      assert.equal(await attemptCount(a.id), 2);
    });
    for (const type of ['FILE', 'QUIZ'] as const) {
      for (const offset of [-1000, 0, 1000]) {
        await t.test(`${offset === 0 ? 'TC-50' : 'TC-40'} ${type} submission ${offset === 0 ? 'at' : offset < 0 ? 'before' : 'after'} deadline`, async () => {
          const deadlineAt = future();
          const a = type === 'QUIZ' ? await makeQuiz('Quiz boundary', deadlineAt) : await newAssignment('FILE','File boundary', deadlineAt);
          if (type === 'FILE') await publish(a.id);
          const clock = new Date(Date.parse(deadlineAt)+offset).toISOString();
          const response = await atTime(clock, () => type === 'QUIZ' ? submitQuiz(a.id, a.answers) : upload(a.id));
          await expectStatus(response, offset > 0 ? 409 : 201);
          assert.equal(await attemptCount(a.id), offset > 0 ? 0 : 1);
          if (offset <= 0) {
            const result = await response.json(); assert.equal(result.isLate, false); assert.equal(result.attemptNo, 1); assert.equal(result.submittedAt, clock);
            const row = (await db.query('SELECT is_late,submitted_at,attempt_no FROM submissions WHERE assignment_id=$1',[a.id])).rows[0];
            assert.equal(row.is_late,false); assert.equal(row.submitted_at.toISOString(),clock); assert.equal(row.attempt_no,1);
          }
        });
      }
    }
    await t.test('TC-42 quiz scores 5 then 10 and preserves both attempts', async () => {
      const q = await makeQuiz('Two equal-weight questions');
      const first = await (await expectStatus(await submitQuiz(q.id, [q.answers[0]]),201)).json();
      const second = await (await expectStatus(await submitQuiz(q.id, q.answers),201)).json();
      assert.deepEqual([first.score,second.score],[5,10]); assert.deepEqual([first.attemptNo,second.attemptNo],[1,2]);
      const h = await history(q.id); assert.deepEqual(h.items.map((r:any)=>[r.attemptNo,r.score]),[[2,10],[1,5]]);
    });
    // Additional classmates: IDs returned by the DB rather than assumed.
    const extras = (await db.query(`INSERT INTO users(email,full_name,student_code,role) VALUES
      ('qa.b@hcmut.edu.vn','QA B','QAB','STUDENT'),('qa.c@hcmut.edu.vn','QA C','QAC','STUDENT'),
      ('qa.d@hcmut.edu.vn','QA D','QAD','STUDENT'),('qa.e@hcmut.edu.vn','QA E','QAE','STUDENT') RETURNING id`)).rows.map(r=>r.id as string);
    for (const id of extras) await db.query("INSERT INTO course_members(course_id,user_id,member_role) VALUES (1,$1,'STUDENT')",[id]);
    const b = await login('qa.b@hcmut.edu.vn');
    await t.test('TC-33 TC-47 TC-48 publication, grading and private read state', async () => {
      const a = await newAssignment('FILE','Notification workflow');
      const [beforeA,beforeB,beforeOut] = await Promise.all([unread(student),unread(b),unread(otherStudent)]);
      await publish(a.id);
      assert.equal(await unread(student),beforeA+1); assert.equal(await unread(b),beforeB+1); assert.equal(await unread(otherStudent),beforeOut);
      const find = async (who:string,type:string) => (await notices(who)).find(n=>n.assignmentId===Number(a.id)&&n.type===type);
      const pubA = await find(student,'ASSIGNMENT_PUBLISHED'); const pubB = await find(b,'ASSIGNMENT_PUBLISHED');
      assert.ok(pubA && pubB); assert.equal(await find(otherStudent,'ASSIGNMENT_PUBLISHED'),undefined);
      await expectStatus(await call(`/notifications/${pubB.id}/read`,'PATCH',undefined,student),404);
      assert.equal((await find(b,'ASSIGNMENT_PUBLISHED')).isRead,false); assert.equal(await unread(b),beforeB+1);
      await json(`/notifications/${pubA.id}/read`,student,'PATCH'); assert.equal(await unread(student),beforeA); assert.equal((await find(student,'ASSIGNMENT_PUBLISHED')).isRead,true);
      const sub = await (await expectStatus(await upload(a.id),201)).json();
      const grade = await json(`/submissions/${sub.id}/grade`,teacher,'PUT',{score:8,feedback:'QA'});
      assert.equal(grade.score,8); assert.equal(await unread(student),beforeA+1); assert.equal(await unread(b),beforeB+1);
      const graded = await find(student,'SUBMISSION_GRADED'); assert.ok(graded); assert.equal(await find(b,'SUBMISSION_GRADED'),undefined);
      const onlyUnread = await json('/notifications?unreadOnly=true&pageSize=100',student); assert.ok(onlyUnread.items.some((n:any)=>n.id===graded.id));
      await json('/notifications/read-all',student,'POST'); assert.equal(await unread(student),0); assert.equal((await find(student,'SUBMISSION_GRADED')).isRead,true);
      assert.equal(await unread(b),beforeB+1);
    });
    await t.test('TC-43 TC-44 grade revision and private submission history', async () => {
      const a = await newAssignment('FILE','Grade and history'); await publish(a.id);
      const first = await (await expectStatus(await upload(a.id),201)).json();
      const second = await (await expectStatus(await upload(a.id),201)).json();
      const other = await (await expectStatus(await upload(a.id,b),201)).json();
      await json(`/submissions/${second.id}/grade`,teacher,'PUT',{score:8,feedback:'Original'});
      await json(`/submissions/${second.id}/grade`,teacher,'PUT',{score:9,feedback:'QA sửa'});
      await expectStatus(await call(`/submissions/${second.id}/grade`,'PUT',{score:2},outsider),403);
      const detail = await json(`/submissions/${second.id}`,student); assert.equal(detail.score,9); assert.equal(detail.feedback,'QA sửa');
      const h = await history(a.id); assert.deepEqual(h.items.map((x:any)=>String(x.id)),[String(second.id),String(first.id)]);
      assert.equal(h.items[0].score,9); assert.equal(h.items[0].feedback,'QA sửa'); assert.equal(h.items[0].submittedAt,second.submittedAt);
      await expectStatus(await call(`/submissions/${other.id}`,'GET',undefined,student),403);
      await expectStatus(await call(`/submissions/${other.id}/file`,'GET',undefined,student),403);
    });
    await t.test('TC-31 TC-32 TC-45 reports cover missing/on-time/late, latest grades and class scope', async () => {
      const [l1,l2] = (await db.query("INSERT INTO course_classes(course_id,code) VALUES (1,'QA-L1'),(1,'QA-L2') RETURNING id")).rows.map(r=>r.id);
      const [bid,cid,did,eid] = extras;
      for(const [cls,ids] of [[l1,['4',bid,cid]],[l2,[did,eid]]] as const) for(const id of ids) await db.query('INSERT INTO class_members(class_id,course_id,user_id) VALUES ($1,1,$2)',[cls,id]);
      const f1 = await newAssignment('FILE','Report F1'); const f2 = await newAssignment('FILE','Report F2'); const draft = await newAssignment('FILE','Hidden draft');
      await publish(f1.id); await publish(f2.id);
      // Seed independent deterministic report data, including latest late attempt and a real zero.
      await db.query(`INSERT INTO submissions(assignment_id,student_id,attempt_no,status,is_late,score,graded_at) VALUES
        ($1,$2,1,'GRADED',false,0,now()),($1,$3,1,'GRADED',false,5,now()),($1,$3,2,'GRADED',true,8,now()),($4,$3,1,'SUBMITTED',false,NULL,NULL)`,[f1.id,bid,cid,f2.id]);
      const path = `/reports/courses/1/assignments/${f1.id}/status`;
      const all = await json(path,teacher); const one = await json(`${path}?classId=${l1}`,teacher); const two = await json(`${path}?classId=${l2}`,teacher);
      assert.equal(all.items.length,5); assert.equal(one.items.length,3); assert.equal(two.items.length,2); assert.ok(two.items.every((r:any)=>r.submissionStatus==='MISSING'));
      const by = (items:any[],id:string) => items.find(r=>r.studentId===id);
      assert.equal(by(one.items,'4').submissionStatus,'MISSING'); assert.equal(by(one.items,bid).submissionStatus,'ON_TIME');
      assert.equal(by(one.items,cid).submissionStatus,'LATE'); assert.equal(by(one.items,cid).attemptNo,2);
      const g = await json(`/reports/courses/1/gradebook?classId=${l1}`,teacher);
      assert.equal(g.students.length,3); assert.ok(!g.assignments.some((x:any)=>x.id===draft.id));
      assert.equal(by(g.students,cid).results[f1.id].score,8); assert.equal(by(g.students,cid).results[f2.id].gradingStatus,'SUBMITTED');
      assert.equal(by(g.students,cid).results[f2.id].score,null); assert.equal(by(g.students,bid).results[f1.id].score,0); assert.equal(by(g.students,'4').results[f1.id].submissionId,null);
      await expectStatus(await call(path,'GET',undefined,outsider),403);
      await expectStatus(await call('/reports/courses/1/gradebook','GET',undefined,outsider),403);
    });
  } finally {
    try { await app?.close(); } finally {
      try { await pool?.end(); if (created) await adminPool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`); }
      finally { await adminPool.end(); await rm(root, { recursive: true, force: true }); for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } }
    }
  }
});
