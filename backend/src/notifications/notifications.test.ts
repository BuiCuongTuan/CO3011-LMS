import 'reflect-metadata';
import assert from 'node:assert/strict';
import { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';

interface StoredNotification {
  id: number;
  userId: number;
  type: 'ASSIGNMENT_PUBLISHED' | 'SUBMISSION_GRADED';
  title: string;
  message: string;
  courseId: number | null;
  assignmentId: number | null;
  isRead: boolean;
  createdAt: Date;
}

interface StoredAssignment {
  id: number;
  courseId: number;
  title: string;
  description: string | null;
  type: 'FILE' | 'QUIZ';
  deadlineAt: Date;
  allowLate: boolean;
  maxScore: number;
  publishedAt: Date | null;
}

interface StoredSubmission {
  id: number;
  assignmentId: number;
  studentId: number;
  attemptNo: number;
  status: 'SUBMITTED' | 'GRADED';
  isLate: boolean;
  score: number | null;
  feedback: string | null;
  note: string | null;
  gradedBy: number | null;
  gradedAt: Date | null;
  submittedAt: Date;
}

test('A11 notifications API, authorization, isolation, and event triggers', async (t) => {
  process.env.OTP_SECRET = 'o'.repeat(32);
  process.env.JWT_SECRET = 'j'.repeat(32);
  process.env.MAIL_DRIVER = 'console';

  const { AppModule } = await import('../app.module');
  const { DatabaseService } = await import('../database/database.service');
  const { configureApp } = await import('../configure-app');

  const users = new Map([
    [1, { id: 1, email: 'admin@hcmut.edu.vn', fullName: 'Admin', studentCode: null, role: 'ADMIN', status: 'ACTIVE' }],
    [2, { id: 2, email: 'gv.tam@hcmut.edu.vn', fullName: 'Giảng viên Tâm', studentCode: null, role: 'LECTURER', status: 'ACTIVE' }],
    [4, { id: 4, email: 'sv1@hcmut.edu.vn', fullName: 'Sinh viên A', studentCode: '2210001', role: 'STUDENT', status: 'ACTIVE' }],
    [5, { id: 5, email: 'sv2@hcmut.edu.vn', fullName: 'Sinh viên B', studentCode: '2210002', role: 'STUDENT', status: 'ACTIVE' }],
    [6, { id: 6, email: 'sv3@hcmut.edu.vn', fullName: 'Sinh viên lớp khác', studentCode: '2210003', role: 'STUDENT', status: 'ACTIVE' }],
  ]);

  const courseMembers = [
    { courseId: 10, userId: 2, role: 'LECTURER' as const },
    { courseId: 10, userId: 4, role: 'STUDENT' as const },
    { courseId: 10, userId: 5, role: 'STUDENT' as const },
    { courseId: 20, userId: 6, role: 'STUDENT' as const },
  ];

  const longTitle = 'Bài tập '.repeat(36); // > 255 chars to verify safe truncation
  const assignments = new Map<number, StoredAssignment>([
    [
      100,
      {
        id: 100,
        courseId: 10,
        title: longTitle,
        description: 'Mô tả bài tập FILE',
        type: 'FILE',
        deadlineAt: new Date('2026-12-01T16:59:00.000Z'),
        allowLate: true,
        maxScore: 10,
        publishedAt: null,
      },
    ],
    [
      101,
      {
        id: 101,
        courseId: 10,
        title: 'Quiz Chương 4',
        description: null,
        type: 'QUIZ',
        deadlineAt: new Date('2026-12-05T16:59:00.000Z'),
        allowLate: false,
        maxScore: 10,
        publishedAt: new Date('2026-11-20T08:00:00.000Z'),
      },
    ],
  ]);

  const submissions = new Map<number, StoredSubmission>([
    [
      300,
      {
        id: 300,
        assignmentId: 100,
        studentId: 4,
        attemptNo: 1,
        status: 'SUBMITTED',
        isLate: false,
        score: null,
        feedback: null,
        note: null,
        gradedBy: null,
        gradedAt: null,
        submittedAt: new Date('2026-11-22T09:00:00.000Z'),
      },
    ],
  ]);

  let nextNotifId = 1;
  let nextSubId = 301;
  let notifications: StoredNotification[] = [
    {
      id: nextNotifId++,
      userId: 4,
      type: 'ASSIGNMENT_PUBLISHED',
      title: 'Thông báo cũ hơn',
      message: 'Nội dung cũ',
      courseId: 10,
      assignmentId: 101,
      isRead: true,
      createdAt: new Date('2026-11-20T08:00:00.000Z'),
    },
    {
      id: nextNotifId++,
      userId: 4,
      type: 'SUBMISSION_GRADED',
      title: 'Thông báo mới nhất',
      message: 'Điểm: 9/10',
      courseId: 10,
      assignmentId: 100,
      isRead: false,
      createdAt: new Date('2026-11-21T10:00:00.000Z'),
    },
    {
      id: nextNotifId++,
      userId: 4,
      type: 'ASSIGNMENT_PUBLISHED',
      title: 'Thông báo chưa đọc thứ 2',
      message: 'Hạn nộp 25/11/2026',
      courseId: 10,
      assignmentId: 101,
      isRead: false,
      createdAt: new Date('2026-11-21T09:00:00.000Z'),
    },
    {
      id: nextNotifId++,
      userId: 5,
      type: 'ASSIGNMENT_PUBLISHED',
      title: 'Thông báo của SV B',
      message: 'Riêng tư SV B',
      courseId: 10,
      assignmentId: 101,
      isRead: false,
      createdAt: new Date('2026-11-21T11:00:00.000Z'),
    },
  ];

  const mapNotifRow = (n: StoredNotification) => ({
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.message,
    courseId: n.courseId,
    assignmentId: n.assignmentId,
    isRead: n.isRead,
    createdAt: n.createdAt,
  });

  function createQueryRunner(txState?: {
    notifications: StoredNotification[];
    assignments: Map<number, StoredAssignment>;
    submissions: Map<number, StoredSubmission>;
  }) {
    const getStore = () => ({
      notifications: txState?.notifications ?? notifications,
      assignments: txState?.assignments ?? assignments,
      submissions: txState?.submissions ?? submissions,
    });

    return async function runQuery(sql: string, params: unknown[] = []): Promise<{ rows: any[]; rowCount?: number }> {
      const store = getStore();
      const cleanSql = sql.replace(/\s+/g, ' ').trim();

      if (/^(BEGIN|COMMIT|ROLLBACK)$/.test(cleanSql)) return { rows: [] };
      if (cleanSql === 'SELECT 1') return { rows: [{ '?column?': 1 }] };

      if (cleanSql.includes('FROM users WHERE id = $1')) {
        const user = users.get(Number(params[0]));
        return { rows: user ? [user] : [] };
      }

      if (cleanSql.startsWith('SELECT COUNT(*)::int AS total FROM notifications')) {
        const userId = Number(params[0]);
        const unreadOnly = cleanSql.includes('is_read = FALSE');
        const total = store.notifications.filter((n) => n.userId === userId && (!unreadOnly || !n.isRead)).length;
        return { rows: [{ total }] };
      }

      if (cleanSql.includes('FROM notifications') && cleanSql.includes('ORDER BY created_at DESC, id DESC')) {
        const userId = Number(params[0]);
        const limit = Number(params[1]);
        const offset = Number(params[2]);
        const unreadOnly = cleanSql.includes('is_read = FALSE');
        const rows = store.notifications
          .filter((n) => n.userId === userId && (!unreadOnly || !n.isRead))
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id)
          .slice(offset, offset + limit)
          .map(mapNotifRow);
        return { rows };
      }

      if (cleanSql.includes('AS "unreadCount" FROM notifications')) {
        const userId = Number(params[0]);
        const unreadCount = store.notifications.filter((n) => n.userId === userId && !n.isRead).length;
        return { rows: [{ unreadCount }] };
      }

      if (cleanSql.startsWith('UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2')) {
        const id = Number(params[0]);
        const userId = Number(params[1]);
        const found = store.notifications.find((n) => n.id === id && n.userId === userId);
        if (!found) return { rows: [] };
        found.isRead = true;
        return { rows: [mapNotifRow(found)] };
      }

      if (cleanSql.startsWith('UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE')) {
        const userId = Number(params[0]);
        let updated = 0;
        for (const n of store.notifications) {
          if (n.userId === userId && !n.isRead) {
            n.isRead = true;
            updated++;
          }
        }
        return { rows: [], rowCount: updated };
      }

      if (cleanSql.startsWith('INSERT INTO notifications') && cleanSql.includes('SELECT cm.user_id')) {
        const courseId = Number(params[0]);
        const type = params[1] as StoredNotification['type'];
        const title = String(params[2]);
        const message = String(params[3]);
        const assignmentId = params[4] != null ? Number(params[4]) : null;
        const targets = courseMembers.filter((m) => m.courseId === courseId && m.role === 'STUDENT');
        for (const member of targets) {
          store.notifications.push({
            id: nextNotifId++,
            userId: member.userId,
            type,
            title,
            message,
            courseId,
            assignmentId,
            isRead: false,
            createdAt: new Date(),
          });
        }
        return { rows: [], rowCount: targets.length };
      }

      if (cleanSql.startsWith('INSERT INTO notifications') && cleanSql.includes('VALUES')) {
        const userId = Number(params[0]);
        const type = params[1] as StoredNotification['type'];
        const title = String(params[2]);
        const message = String(params[3]);
        const courseId = params[4] != null ? Number(params[4]) : null;
        const assignmentId = params[5] != null ? Number(params[5]) : null;
        store.notifications.push({
          id: nextNotifId++,
          userId,
          type,
          title,
          message,
          courseId,
          assignmentId,
          isRead: false,
          createdAt: new Date(),
        });
        return { rows: [], rowCount: 1 };
      }

      if (cleanSql.includes('FROM course_members WHERE course_id = $1 AND user_id = $2 AND member_role')) {
        const courseId = Number(params[0]);
        const userId = Number(params[1]);
        const expectedRole = cleanSql.includes("'LECTURER'") ? 'LECTURER' : String(params[2]);
        const matched = courseMembers.some((m) => m.courseId === courseId && m.userId === userId && m.role === expectedRole);
        return { rows: matched ? [{}] : [], rowCount: matched ? 1 : 0 };
      }

      if (cleanSql.includes('FROM assignments WHERE id = $1 FOR UPDATE')) {
        const a = store.assignments.get(Number(params[0]));
        if (!a) return { rows: [] };
        return {
          rows: [{
            id: String(a.id),
            courseId: String(a.courseId),
            title: a.title,
            type: a.type,
            deadlineAt: a.deadlineAt,
            allowLate: a.allowLate,
            maxScore: String(a.maxScore),
            publishedAt: a.publishedAt,
          }],
        };
      }

      if (cleanSql.startsWith('UPDATE assignments SET published_at = CURRENT_TIMESTAMP WHERE id = $1')) {
        const a = store.assignments.get(Number(params[0]));
        if (a && !a.publishedAt) a.publishedAt = new Date();
        return { rows: [], rowCount: a ? 1 : 0 };
      }

      if (cleanSql.includes('FROM assignments a WHERE a.id = $1')) {
        const a = store.assignments.get(Number(params[0]));
        if (!a) return { rows: [] };
        return {
          rows: [{
            id: String(a.id),
            courseId: String(a.courseId),
            title: a.title,
            description: a.description,
            type: a.type,
            deadlineAt: a.deadlineAt,
            allowLate: a.allowLate,
            maxScore: a.maxScore,
            publishedAt: a.publishedAt,
            createdAt: new Date(),
            submissionCount: null,
            mySubmissionStatus: null,
            attachments: [],
          }],
        };
      }

      if (cleanSql.startsWith('WITH server_time AS MATERIALIZED')) {
        const a = store.assignments.get(Number(params[0]))!;
        const now = new Date();
        return { rows: [{ submittedAt: now.toISOString(), isLate: now > a.deadlineAt }] };
      }

      if (cleanSql.includes('FROM quiz_questions q LEFT JOIN quiz_options o')) {
        return {
          rows: [
            { questionId: '500', content: 'Q1', points: '1', position: 1, optionId: '600', optionContent: 'A', optionPosition: 1, isCorrect: true },
            { questionId: '500', content: 'Q1', points: '1', position: 1, optionId: '601', optionContent: 'B', optionPosition: 2, isCorrect: false },
          ],
        };
      }

      if (cleanSql.startsWith('INSERT INTO submissions')) {
        const assignmentId = Number(params[0]);
        const studentId = Number(params[1]);
        const isLate = Boolean(params[2]);
        const score = Number(params[3]);
        const submittedAt = new Date(String(params[4]));
        const gradedAt = new Date();
        const attemptNo = [...store.submissions.values()].filter((s) => s.assignmentId === assignmentId && s.studentId === studentId).length + 1;
        const sub: StoredSubmission = {
          id: nextSubId++,
          assignmentId,
          studentId,
          attemptNo,
          status: 'GRADED',
          isLate,
          score,
          feedback: null,
          note: null,
          gradedBy: null,
          gradedAt,
          submittedAt,
        };
        store.submissions.set(sub.id, sub);
        return {
          rows: [{
            id: String(sub.id),
            assignmentId: String(sub.assignmentId),
            studentId: String(sub.studentId),
            attemptNo: sub.attemptNo,
            status: sub.status,
            isLate: sub.isLate,
            submittedAt: sub.submittedAt,
            score: String(sub.score),
            feedback: sub.feedback,
            note: sub.note,
            gradedBy: null,
            gradedAt: sub.gradedAt,
          }],
        };
      }

      if (cleanSql.startsWith('INSERT INTO quiz_answers')) {
        return { rows: [] };
      }

      if (cleanSql.includes('FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.id = $1 FOR UPDATE')) {
        const sub = store.submissions.get(Number(params[0]));
        if (!sub) return { rows: [] };
        const a = store.assignments.get(sub.assignmentId)!;
        return {
          rows: [{
            id: sub.id,
            student_id: sub.studentId,
            assignment_id: sub.assignmentId,
            course_id: a.courseId,
            type: a.type,
            title: a.title,
            maxScore: a.maxScore,
          }],
        };
      }

      if (cleanSql.startsWith('UPDATE submissions SET score = $2')) {
        const sub = store.submissions.get(Number(params[0]))!;
        sub.score = Number(params[1]);
        sub.feedback = params[2] as string | null;
        sub.status = 'GRADED';
        sub.gradedBy = Number(params[3]);
        sub.gradedAt = new Date();
        return { rows: [], rowCount: 1 };
      }

      if (cleanSql.includes('FROM submissions s JOIN assignments a ON a.id = s.assignment_id')) {
        const sub = store.submissions.get(Number(params[0]));
        if (!sub) return { rows: [] };
        const a = store.assignments.get(sub.assignmentId)!;
        const u = users.get(sub.studentId)!;
        return {
          rows: [{
            id: sub.id,
            assignmentId: sub.assignmentId,
            studentId: sub.studentId,
            attemptNo: sub.attemptNo,
            status: sub.status,
            isLate: sub.isLate,
            note: sub.note,
            score: sub.score,
            feedback: sub.feedback,
            gradedBy: sub.gradedBy,
            gradedAt: sub.gradedAt,
            submittedAt: sub.submittedAt,
            assignmentTitle: a.title,
            type: a.type,
            maxScore: a.maxScore,
            courseId: a.courseId,
            courseCode: 'CO3011',
            courseName: 'QLDAPM',
            studentName: u.fullName,
            studentCode: u.studentCode,
            fileId: null,
            fileName: null,
          }],
        };
      }

      throw new Error(`Unexpected SQL in notifications test: ${cleanSql}`);
    };
  }

  const fakeDb = {
    query: createQueryRunner(),
    async connect() {
      const txState = {
        notifications: structuredClone(notifications),
        assignments: new Map(assignments),
        submissions: new Map(submissions),
      };
      const runner = createQueryRunner(txState);
      return {
        async query(sql: string, params?: unknown[]) {
          if (sql === 'COMMIT') {
            notifications = txState.notifications;
            for (const [k, v] of txState.assignments) assignments.set(k, v);
            for (const [k, v] of txState.submissions) submissions.set(k, v);
            return { rows: [] };
          }
          return runner(sql, params);
        },
        release() {},
      };
    },
  };

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(DatabaseService)
    .useValue(fakeDb)
    .compile();

  const app = moduleRef.createNestApplication({ logger: false });
  configureApp(app);
  await app.listen(0, '127.0.0.1');
  const base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api/v1`;
  const jwt = new JwtService({ secret: process.env.JWT_SECRET });
  const tokenFor = (userId: number) => jwt.sign({ userId });

  const call = (path: string, userId?: number, method = 'GET', body?: unknown) =>
    fetch(`${base}${path}`, {
      method,
      headers: {
        ...(userId ? { Authorization: `Bearer ${tokenFor(userId)}` } : {}),
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  try {
    await t.test('requires authentication and validates query/path params', async () => {
      assert.equal((await call('/notifications')).status, 401);
      assert.equal((await call('/notifications/unread-count')).status, 401);
      assert.equal((await call('/notifications/1/read', undefined, 'PATCH')).status, 401);
      assert.equal((await call('/notifications/read-all', undefined, 'POST')).status, 401);

      for (const badQuery of ['limit=10', 'page=0', 'pageSize=101', 'unreadOnly=invalid']) {
        const res = await call(`/notifications?${badQuery}`, 4);
        assert.equal(res.status, 400);
        assert.equal((await res.json()).error.code, 'VALIDATION_ERROR');
      }

      for (const badId of ['abc', '0', '-1']) {
        const res = await call(`/notifications/${badId}/read`, 4, 'PATCH');
        assert.equal(res.status, 400);
        assert.equal((await res.json()).error.code, 'VALIDATION_ERROR');
      }
    });

    await t.test('lists user notifications newest-first with pagination and unreadOnly filter', async () => {
      const allRes = await call('/notifications?page=1&pageSize=2&unreadOnly=false', 4);
      assert.equal(allRes.status, 200);
      const allBody = await allRes.json();
      assert.equal(allBody.page, 1);
      assert.equal(allBody.pageSize, 2);
      assert.equal(allBody.total, 3);
      assert.deepEqual(
        allBody.items.map((item: { title: string }) => item.title),
        ['Thông báo mới nhất', 'Thông báo chưa đọc thứ 2'],
      );

      const page2 = await (await call('/notifications?page=2&pageSize=2', 4)).json();
      assert.equal(page2.items.length, 1);
      assert.equal(page2.items[0].title, 'Thông báo cũ hơn');
      assert.equal(page2.items[0].isRead, true);

      const unreadRes = await (await call('/notifications?unreadOnly=true', 4)).json();
      assert.equal(unreadRes.total, 2);
      assert.equal(unreadRes.items.length, 2);
      assert.ok(unreadRes.items.every((item: { isRead: boolean }) => item.isRead === false));
    });

    await t.test('isolates unreadCount, markRead (404 across users), and markAllRead (200)', async () => {
      assert.deepEqual(await (await call('/notifications/unread-count', 4)).json(), { unreadCount: 2 });
      assert.deepEqual(await (await call('/notifications/unread-count', 5)).json(), { unreadCount: 1 });

      // Student B cannot mark Student A's notification as read
      assert.equal((await call('/notifications/2/read', 5, 'PATCH')).status, 404);
      assert.deepEqual(await (await call('/notifications/unread-count', 4)).json(), { unreadCount: 2 });

      // Student A marks notification #2 as read
      const markOne = await call('/notifications/2/read', 4, 'PATCH');
      assert.equal(markOne.status, 200);
      const marked = await markOne.json();
      assert.equal(marked.id, 2);
      assert.equal(marked.isRead, true);
      assert.deepEqual(await (await call('/notifications/unread-count', 4)).json(), { unreadCount: 1 });

      // Mark all read returns HTTP 200 + updatedCount and preserves Student B's unread item
      const markAll = await call('/notifications/read-all', 4, 'POST');
      assert.equal(markAll.status, 200);
      assert.deepEqual(await markAll.json(), { updatedCount: 1 });
      assert.deepEqual(await (await call('/notifications/unread-count', 4)).json(), { unreadCount: 0 });
      assert.deepEqual(await (await call('/notifications/unread-count', 5)).json(), { unreadCount: 1 });

      const repeatAll = await call('/notifications/read-all', 4, 'POST');
      assert.equal(repeatAll.status, 200);
      assert.deepEqual(await repeatAll.json(), { updatedCount: 0 });
    });

    await t.test('publishAssignment notifies enrolled students once; quiz auto-grade and file grading emit SUBMISSION_GRADED', async () => {
      // Clear notifications before testing triggers
      notifications = [];

      // Lecturer publishes assignment 100 in course 10 (enrolled students: 4 and 5; not lecturer 2 or student 6 in course 20)
      const pub1 = await call('/assignments/100/publish', 2, 'POST');
      assert.ok([200, 201].includes(pub1.status));
      assert.deepEqual(await (await call('/notifications/unread-count', 4)).json(), { unreadCount: 1 });
      assert.deepEqual(await (await call('/notifications/unread-count', 5)).json(), { unreadCount: 1 });
      assert.deepEqual(await (await call('/notifications/unread-count', 2)).json(), { unreadCount: 0 });
      assert.deepEqual(await (await call('/notifications/unread-count', 6)).json(), { unreadCount: 0 });

      const sv4Notifs = await (await call('/notifications', 4)).json();
      assert.equal(sv4Notifs.items[0].type, 'ASSIGNMENT_PUBLISHED');
      assert.equal(sv4Notifs.items[0].courseId, 10);
      assert.equal(sv4Notifs.items[0].assignmentId, 100);
      assert.ok(sv4Notifs.items[0].title.length <= 255);

      // Publishing the same assignment a second time is idempotent and does not duplicate notifications
      const pub2 = await call('/assignments/100/publish', 2, 'POST');
      assert.ok([200, 201].includes(pub2.status));
      assert.deepEqual(await (await call('/notifications/unread-count', 4)).json(), { unreadCount: 1 });

      // Student 4 submits quiz 101 -> auto-graded -> emits SUBMISSION_GRADED
      const quizSubmit = await call('/assignments/101/submissions', 4, 'POST', {
        answers: [{ questionId: 500, selectedOptionIds: [600] }],
      });
      assert.equal(quizSubmit.status, 201);
      assert.deepEqual(await (await call('/notifications/unread-count', 4)).json(), { unreadCount: 2 });

      // Lecturer grades FILE submission 300 -> emits SUBMISSION_GRADED
      const fileGrade = await call('/submissions/300/grade', 2, 'PUT', {
        score: 9.5,
        feedback: 'Rất tốt',
      });
      assert.equal(fileGrade.status, 200);
      assert.deepEqual(await (await call('/notifications/unread-count', 4)).json(), { unreadCount: 3 });

      const latestList = await (await call('/notifications', 4)).json();
      assert.equal(latestList.items.filter((i: { type: string }) => i.type === 'SUBMISSION_GRADED').length, 2);
      assert.ok(latestList.items.every((i: { title: string }) => i.title.length <= 255));
    });
  } finally {
    await app.close();
  }
});
