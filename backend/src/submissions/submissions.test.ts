import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, writeFile, access, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseService } from '../database/database.service';
import { QuizService } from '../quiz/quiz.service';
import { AuthUser } from '../auth/auth.types';
import { SubmissionsService } from './submissions.service';

const student: AuthUser = { id: 4, role: 'STUDENT', email: 'sv@hcmut.edu.vn', fullName: 'SV', studentCode: '1', status: 'ACTIVE' };
const deadline = new Date('2026-11-24T10:00:00Z');
async function fixture(now: Date, options: { late?: boolean; member?: boolean; fail?: string; published?: boolean; type?: string; replay?: boolean; rollbackFails?: boolean } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'lms-submission-unit-'));
  const path = join(root, 'answer.pdf');
  await writeFile(path, 'answer');
  const previousRoot = process.env.UPLOAD_ROOT;
  process.env.UPLOAD_ROOT = root;
  const queries: string[] = [];
  const releases: unknown[] = [];
  const client = {
    async query(sql: string, values: unknown[] = []) {
      queries.push(sql);
      if (sql === 'ROLLBACK' && options.rollbackFails) throw new Error('rollback failed');
      if (options.fail && sql.includes(options.fail)) throw new Error('write failure');
      if (sql.includes('FROM assignments')) return { rows: [{ course_id: 1, type: options.type ?? 'FILE', published_at: options.published === false ? null : deadline, deadline_at: deadline, allow_late: options.late ?? false }] };
      if (sql.includes('FROM course_members')) return { rowCount: options.member === false ? 0 : 1, rows: [] };
      if (sql.includes('s.request_id = $3')) return { rows: options.replay ? [{ id: '9', attemptNo: 1 }] : [] };
      if (sql.includes('clock_timestamp')) return { rows: [{ now }] };
      if (sql.includes('MAX(attempt_no)')) return { rows: [{ nextAttempt: 2 }] };
      if (sql.includes('INSERT INTO files')) return { rows: [{ id: '5' }] };
      if (sql.includes('INSERT INTO submissions')) return { rows: [{ id: '9', attemptNo: values[2], isLate: values[3], note: values[5], submittedAt: values[6], requestId: values[7] }] };
      return { rows: [] };
    },
    release(discard: unknown) { releases.push(discard); },
  };
  const service = new SubmissionsService({ connect: async () => client } as unknown as DatabaseService, {} as QuizService);
  const file = { path, originalname: 'answer.pdf', mimetype: 'application/pdf', size: 6 } as Express.Multer.File;
  return { service, file, queries, releases, cleanup: async () => {
    if (previousRoot === undefined) delete process.env.UPLOAD_ROOT; else process.env.UPLOAD_ROOT = previousRoot;
    await rm(root, { recursive: true, force: true });
  } };
}
test('FILE deadline boundary uses database time; a resubmission preserves attempt number and note', async () => {
  const f = await fixture(deadline);
  try {
    const result = await f.service.submitFile(student, '1', f.file, '  ghi chú  ');
    assert.equal(result.isLate, false); assert.equal(result.attemptNo, 2); assert.equal(result.note, 'ghi chú');
    assert.ok(f.queries.findIndex((s) => s.includes('FOR UPDATE')) < f.queries.findIndex((s) => s.includes('clock_timestamp')));
    assert.equal(f.queries.at(-1), 'COMMIT'); assert.equal(f.releases.length, 1);
    await access(f.file.path);
  } finally { await f.cleanup(); }
});
test('FILE late submission is marked when allowed and rejected/cleaned when forbidden', async () => {
  for (const late of [true, false]) {
    const f = await fixture(new Date(deadline.getTime() + 1), { late });
    try {
      if (late) assert.equal((await f.service.submitFile(student, '1', f.file)).isLate, true);
      else {
        await assert.rejects(f.service.submitFile(student, '1', f.file), /quá hạn/);
        await assert.rejects(access(f.file.path));
        assert.equal(f.queries.at(-1), 'ROLLBACK'); assert.ok(!f.queries.some((s) => s.includes('INSERT')));
      }
    } finally { await f.cleanup(); }
  }
});
test('FILE rejects missing membership, unpublished assignment and QUIZ; removes uploads', async () => {
  for (const options of [{ member: false }, { published: false }, { type: 'QUIZ' }]) {
    const f = await fixture(deadline, options);
    try {
      await assert.rejects(f.service.submitFile(student, '1', f.file));
      await assert.rejects(access(f.file.path));
      assert.equal(f.queries.at(-1), 'ROLLBACK'); assert.equal(f.releases.length, 1);
    } finally { await f.cleanup(); }
  }
});
test('FILE write failures roll back and clean upload; invalid request and note are rejected before database access', async () => {
  for (const fail of ['INSERT INTO files', 'INSERT INTO submissions']) {
    const f = await fixture(deadline, { fail });
    try {
      await assert.rejects(f.service.submitFile(student, '1', f.file), /write failure/);
      assert.equal(f.queries.at(-1), 'ROLLBACK'); await assert.rejects(access(f.file.path));
    } finally { await f.cleanup(); }
  }
  for (const [note, id] of [['x'.repeat(2001), undefined], ['', 'invalid']] as const) {
    const f = await fixture(deadline);
    try {
      await assert.rejects(f.service.submitFile(student, '1', f.file, note, id));
      assert.equal(f.queries.length, 0); await assert.rejects(access(f.file.path));
    } finally { await f.cleanup(); }
  }
});
test('FILE idempotent replay returns the first attempt after the deadline and removes duplicate upload', async () => {
  const f = await fixture(new Date(deadline.getTime() + 1), { replay: true });
  try {
    assert.equal((await f.service.submitFile(student, '1', f.file, '', '12345678-1234-4234-8234-123456789abc')).id, '9');
    assert.ok(!f.queries.some((s) => s.includes('INSERT') || s.includes('clock_timestamp')));
    assert.equal(f.queries.at(-1), 'COMMIT'); await assert.rejects(access(f.file.path));
  } finally { await f.cleanup(); }
});

test('FILE preserves the original failure and discards a broken rollback connection', async () => {
  const f = await fixture(deadline, { fail: 'INSERT INTO submissions', rollbackFails: true });
  try {
    await assert.rejects(f.service.submitFile(student, '1', f.file), /write failure/);
    assert.deepEqual(f.releases, [true]); await assert.rejects(access(f.file.path));
  } finally { await f.cleanup(); }
});
test('FILE retains the original upload when COMMIT outcome is unknown', async () => {
  const f = await fixture(deadline, { fail: 'COMMIT' });
  try {
    await assert.rejects(f.service.submitFile(student, '1', f.file), /write failure/);
    await access(f.file.path);
  } finally { await f.cleanup(); }
});
