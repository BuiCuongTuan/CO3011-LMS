import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import type { INestApplication } from '@nestjs/common';

test('course/class import HTTP and PostgreSQL integration', { skip: !process.env.TEST_DATABASE_URL }, async (t) => {
  process.env.JWT_SECRET = 'j'.repeat(32);
  process.env.OTP_SECRET = 'o'.repeat(32);
  process.env.ALLOWED_EMAIL_DOMAINS = 'hcmut.edu.vn';
  const schema = `test_course_import_${process.pid}_${Date.now()}`;
  const adminPool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  await adminPool.query(`CREATE SCHEMA ${schema}`);
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL, options: `-c search_path=${schema},public` });
  let app: INestApplication | undefined;
  try {
    await pool.query((await readFile('../database/schema.sql', 'utf8')).replace('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";', ''));
    await pool.query(await readFile('../database/migrations/004_course_classes.sql', 'utf8'));
    const { AppModule } = await import('../app.module');
    const { DatabaseService } = await import('../database/database.service');
    const { configureApp } = await import('../configure-app');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(DatabaseService)
      .useValue({ query: (sql: string, args?: unknown[]) => pool.query(sql, args), connect: () => pool.connect() }).compile();
    app = moduleRef.createNestApplication(); configureApp(app); await app.listen(0, '127.0.0.1');
    const base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api/v1`;
    const jwt = new JwtService({ secret: process.env.JWT_SECRET });
    const adminRow = await pool.query("INSERT INTO users(email,full_name,role) VALUES ('admin@hcmut.edu.vn','Admin','ADMIN') RETURNING id::int");
    const admin = jwt.sign({ userId: adminRow.rows[0].id });
    const call = (path: string, method = 'GET', body?: unknown, token: string | null = admin) => fetch(base + path, {
      method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const teacher = { email: 'teacher@hcmut.edu.vn', fullName: 'Teacher' };
    const student = { email: 'student@hcmut.edu.vn', fullName: 'Student', studentCode: '2210001' };
    const payload = { courses: [{ code: 'CO3011', name: 'LMS', semester: '261', classes: [
      { code: 'L01', lecturers: [teacher], students: [student] },
      { code: 'L02', lecturers: [teacher], students: [] },
    ] }, { code: 'CO3001', name: 'Other', semester: '261', classes: [
      { code: 'L01', lecturers: [teacher], students: [student] },
    ] }] };
    let courseId: string; let classId: string;
    await t.test('imports new accounts, multiple courses and classes; links teachers and students', async () => {
      const response = await call('/courses/import', 'POST', payload);
      assert.equal(response.status, 200, JSON.stringify(await response.clone().json()));
      const result = await response.json();
      assert.equal(result.createdCourseCount, 2); assert.equal(result.createdClassCount, 3);
      assert.equal(result.createdUserCount, 2); assert.equal(result.addedCourseMemberCount, 4);
      assert.equal(result.addedClassMemberCount, 5);
      courseId = result.items[0].courseId; classId = result.items[0].classId;
      assert.equal((await pool.query("SELECT status FROM users WHERE email = $1", [student.email])).rows[0].status, 'INVITED');
      const classes = await (await call(`/courses/${courseId}/classes`)).json();
      assert.equal(classes.length, 2); assert.equal(classes[0].lecturers[0].email, teacher.email);
      assert.equal(classes[0].studentCount, 1); assert.equal(classes[1].studentCount, 0);
      const roster = await (await call(`/courses/${courseId}/members?classId=${classes[1].id}`)).json();
      assert.equal(roster.length, 1); assert.equal(roster[0].role, 'LECTURER');
    });
    await t.test('repeat and concurrent imports do not duplicate membership', async () => {
      const results = await Promise.all([call('/courses/import', 'POST', payload), call('/courses/import', 'POST', payload)]);
      for (const response of results) {
        assert.equal(response.status, 200); const result = await response.json();
        assert.equal(result.createdUserCount, 0); assert.equal(result.createdCourseCount, 0);
        assert.equal(result.addedClassMemberCount, 0); assert.equal(result.skippedClassMemberCount, 5);
      }
    });
    await t.test('requires admin, removes old POST endpoint and keeps course access checks', async () => {
      assert.equal((await call('/courses/import', 'POST', payload, null)).status, 401);
      await pool.query("UPDATE users SET status = 'ACTIVE' WHERE email = $1", [teacher.email]);
      const id = (await pool.query('SELECT id::int FROM users WHERE email = $1', [teacher.email])).rows[0].id;
      const token = jwt.sign({ userId: id });
      assert.equal((await call('/courses/import', 'POST', payload, token)).status, 403);
      assert.equal((await call(`/courses/${courseId}/classes`, 'GET', undefined, token)).status, 200);
      assert.equal((await call(`/courses/${courseId}/members`, 'POST', { userEmail: student.email, role: 'STUDENT' })).status, 404);
      const outsider = await pool.query("INSERT INTO users(email,full_name,role) VALUES ('outsider@hcmut.edu.vn','Outsider','LECTURER') RETURNING id::int");
      assert.equal((await call(`/courses/${courseId}/classes`, 'GET', undefined, jwt.sign({ userId: outsider.rows[0].id }))).status, 403);
      assert.equal((await call(`/courses/${courseId}/members?classId=bad`)).status, 400);
      assert.equal((await call(`/courses/${courseId}/members?classId=999999`)).status, 404);
    });
    await t.test('nested validation rejects empty, duplicate, null and malformed inputs', async () => {
      for (const body of [{ courses: [] }, { courses: [null] }, { courses: [...payload.courses, payload.courses[0]] },
        { courses: [{ ...payload.courses[0], classes: [{ code: 'L01', lecturers: [], students: [] }] }] },
        { courses: [{ ...payload.courses[0], classes: [{ code: 'L01', lecturers: [teacher], students: [{ ...student, studentCode: ' ' }] }] }] }]) {
        assert.equal((await call('/courses/import', 'POST', body)).status, 400);
      }
    });
    await t.test('conflicts and invalid domains roll back the complete import', async () => {
      const snapshot = async () => (await pool.query(`SELECT
        (SELECT COUNT(*)::int FROM users) AS users, (SELECT COUNT(*)::int FROM courses) AS courses,
        (SELECT COUNT(*)::int FROM course_classes) AS classes, (SELECT COUNT(*)::int FROM class_members) AS members`)).rows[0];
      const before = await snapshot();
      for (const [bad, status] of [
        [{ ...student, email: 'duplicate@hcmut.edu.vn' }, 409],
        [{ ...student, studentCode: '999' }, 409],
        [{ ...student, email: teacher.email }, 409],
        [{ ...student, email: 'bad@example.com' }, 400],
      ] as const) {
        const body = { courses: [{ code: 'ROLLBACK', name: 'Rollback', semester: '261', classes: [
          { code: 'L01', lecturers: [{ email: 'newteacher@hcmut.edu.vn', fullName: 'New' }], students: [bad] },
        ] }] };
        assert.equal((await call('/courses/import', 'POST', body)).status, status);
        assert.deepEqual(await snapshot(), before);
      }
      await pool.query("UPDATE users SET status = 'DISABLED' WHERE email = $1", [student.email]);
      assert.equal((await call('/courses/import', 'POST', payload)).status, 409);
      assert.deepEqual(await snapshot(), before);
      await pool.query("UPDATE users SET status = 'INVITED' WHERE email = $1", [student.email]);
      assert.equal((await call('/courses/import', 'POST', { courses: [{ ...payload.courses[0], name: 'Mismatch' }] })).status, 409);
      assert.equal((await call(`/courses/${payload.courses.length + 1000}/members?classId=${classId}`)).status, 404);
    });
  } finally {
    if (app) await app.close();
    await pool.end();
    await adminPool.query(`DROP SCHEMA ${schema} CASCADE`); await adminPool.end();
  }
});
