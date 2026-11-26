import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError } from '../common/api-error';
import { AuthUser } from '../auth/auth.types';
import { CoursesService } from '../courses/courses.service';
import { DatabaseService } from '../database/database.service';
import { ReportsService } from './reports.service';

const lecturer = { id: 3, role: 'LECTURER' } as AuthUser;

test('gradebook preserves missing, pending and zero scores within the chosen class', async () => {
  const calls: unknown[][] = [];
  const db = { query: async (sql: string, params: unknown[]) => {
    calls.push(params);
    if (sql.includes('FROM courses WHERE id')) return { rowCount: 1, rows: [{ id: '1', code: 'CO3011', name: 'LMS', semester: '261' }] };
    if (sql.includes('FROM course_classes WHERE id')) return { rowCount: 1, rows: [{ id: '2', code: 'L01' }] };
    if (sql.includes('FROM assignments a\n')) return { rowCount: 1, rows: [{ id: '10', title: 'Bài FILE', type: 'FILE', maxScore: 10 }] };
    return { rowCount: 3, rows: [
      { studentId: '4', studentName: 'An', studentCode: '2210004', assignmentId: '10', submissionId: null, gradingStatus: null, isLate: null, score: null },
      { studentId: '5', studentName: 'Bình', studentCode: '2210005', assignmentId: '10', submissionId: '51', gradingStatus: 'SUBMITTED', isLate: false, score: null },
      { studentId: '6', studentName: 'Chi', studentCode: '2210006', assignmentId: '10', submissionId: '61', gradingStatus: 'GRADED', isLate: false, score: 0 },
    ] };
  } } as unknown as DatabaseService;
  const courses = { assertCanManage: async () => undefined } as unknown as CoursesService;
  const result = await new ReportsService(db, courses).gradebook(lecturer, 1, '2');
  assert.equal(result.students.length, 3);
  assert.equal(result.students[0].results['10'] && (result.students[0].results['10'] as { submissionId: string | null }).submissionId, null);
  assert.equal((result.students[1].results['10'] as { gradingStatus: string }).gradingStatus, 'SUBMITTED');
  assert.equal((result.students[2].results['10'] as { score: number }).score, 0);
  assert.deepEqual(calls.at(-1), [1, '2']);
});

test('assignment status rejects an assignment outside the selected course', async () => {
  const db = { query: async (sql: string) => sql.includes('FROM courses WHERE id')
    ? { rowCount: 1, rows: [{ id: '1' }] }
    : { rowCount: 0, rows: [] } } as unknown as DatabaseService;
  const courses = { assertCanManage: async () => undefined } as unknown as CoursesService;
  await assert.rejects(() => new ReportsService(db, courses).assignmentStatus(lecturer, 1, 99), (error: unknown) =>
    error instanceof ApiError && error.getStatus() === 404);
});

test('rejects an out-of-range class ID before PostgreSQL sees it', async () => {
  let classLookupCalled = false;
  const db = { query: async (sql: string) => {
    if (sql.includes('FROM courses WHERE id')) return { rowCount: 1, rows: [{ id: '1' }] };
    classLookupCalled = true;
    return { rowCount: 0, rows: [] };
  } } as unknown as DatabaseService;
  const courses = { assertCanManage: async () => undefined } as unknown as CoursesService;
  await assert.rejects(() => new ReportsService(db, courses).overview(lecturer, 1, '9223372036854775808'),
    (error: unknown) => error instanceof ApiError && error.getStatus() === 400);
  assert.equal(classLookupCalled, false);
});

test('weekly submissions rejects an out-of-range weeks value', async () => {
  const db = { query: async () => ({ rowCount: 1, rows: [{ id: '1' }] }) } as unknown as DatabaseService;
  const courses = { assertCanManage: async () => undefined } as unknown as CoursesService;
  await assert.rejects(() => new ReportsService(db, courses).weeklySubmissions(lecturer, 1, '0'), (error: unknown) =>
    error instanceof ApiError && error.getStatus() === 400);
});

test('weekly submissions returns the weekly counts for a managed course', async () => {
  const db = { query: async (sql: string, params: unknown[]) => sql.includes('FROM courses WHERE id')
    ? { rowCount: 1, rows: [{ id: '1', code: 'CO3011' }] }
    : { rowCount: 2, rows: [{ weekStart: '2026-11-16', count: 3 }, { weekStart: '2026-11-23', count: 0 }], params } } as unknown as DatabaseService;
  const courses = { assertCanManage: async () => undefined } as unknown as CoursesService;
  const result = await new ReportsService(db, courses).weeklySubmissions(lecturer, 1, '2');
  assert.deepEqual(result.weeks, [{ weekStart: '2026-11-16', count: 3 }, { weekStart: '2026-11-23', count: 0 }]);
});

test('recent activity rejects an invalid limit and returns events for a managed course', async () => {
  const courses = { assertCanManage: async () => undefined } as unknown as CoursesService;
  const db = { query: async (sql: string) => sql.includes('FROM courses WHERE id')
    ? { rowCount: 1, rows: [{ id: '1' }] }
    : { rowCount: 1, rows: [{ kind: 'SUBMITTED', studentName: 'An' }] } } as unknown as DatabaseService;
  const service = new ReportsService(db, courses);
  await assert.rejects(() => service.recentActivity(lecturer, 1, '99'), (error: unknown) =>
    error instanceof ApiError && error.getStatus() === 400);
  assert.equal((await service.recentActivity(lecturer, 1, '3')).items.length, 1);
});
