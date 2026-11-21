import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';

test('Cloud deployment: private uploads, authorization, restart and SPA/API routing', { skip: !process.env.TEST_DATABASE_URL }, async (t) => {
  Object.assign(process.env, {
    OTP_SECRET: 'o'.repeat(32), JWT_SECRET: 'j'.repeat(32), ALLOWED_EMAIL_DOMAINS: 'hcmut.edu.vn',
    STORAGE_DRIVER: 'supabase', SUPABASE_URL: 'https://storage-test.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'test-only-service-key', SUPABASE_STORAGE_BUCKET: 'lms-files', SERVE_FRONTEND: 'true',
  });
  const schema = `test_cloud_${process.pid}_${Date.now()}`;
  const admin = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  await admin.query(`CREATE SCHEMA ${schema}`);
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL, options: `-c search_path=${schema},public` });
  const objects = new Map<string, Buffer>();
  const actualFetch = globalThis.fetch;
  let storageCalls = 0;
  let failUpload = false;
  t.mock.method(globalThis, 'fetch', async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
    const url = String(input);
    if (!url.startsWith('https://storage-test.supabase.co/')) return actualFetch(input, init);
    storageCalls++;
    assert.equal((init?.headers as Record<string, string>).apikey, 'test-only-service-key');
    const key = url.split('/').at(-1)!;
    if (init?.method === 'POST') {
      const chunks: Buffer[] = [];
      for await (const chunk of init.body as unknown as AsyncIterable<Buffer>) chunks.push(Buffer.from(chunk));
      if (failUpload) return new Response('{}', { status: 503 });
      objects.set(key, Buffer.concat(chunks));
      return new Response('{}', { status: 200 });
    }
    if (init?.method === 'DELETE') { objects.delete(key); return new Response('{}'); }
    const body = objects.get(key);
    return body ? new Response(new Uint8Array(body)) : new Response('{}', { status: 404 });
  });
  let app: INestApplication | undefined;
  let base = '';
  const jwt = new JwtService({ secret: process.env.JWT_SECRET });
  const token = (id: number) => jwt.sign({ userId: id });
  const request = (path: string, userId?: number, init?: RequestInit) => fetch(base + path, {
    ...init, headers: { ...(userId ? { Authorization: `Bearer ${token(userId)}` } : {}), ...init?.headers },
  });
  const upload = (path: string, userId: number, fields: Record<string, string> = {}) => {
    const body = new FormData();
    for (const [key, value] of Object.entries(fields)) body.append(key, value);
    body.append('file', new Blob(['%PDF-1.4 cloud test'], { type: 'application/pdf' }), 'answer.pdf');
    return request(path, userId, { method: 'POST', body });
  };
  try {
    await pool.query((await readFile('../database/schema.sql', 'utf8')).replace('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";', ''));
    await pool.query(await readFile('../database/seed.sql', 'utf8'));
    const { AppModule } = await import('./app.module');
    const { DatabaseService } = await import('./database/database.service');
    const { configureApp } = await import('./configure-app');
    const { configureFrontend } = await import('./frontend');
    const start = async () => {
      const module = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(DatabaseService)
        .useValue({ query: (sql: string, args?: unknown[]) => pool.query(sql, args), connect: () => pool.connect() }).compile();
      app = module.createNestApplication();
      configureApp(app); configureFrontend(app);
      await app.listen(0, '127.0.0.1');
      base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}`;
    };
    await start();
    await t.test('SPA routes work while API and missing assets keep proper errors', async () => {
      assert.match(await (await request('/')).text(), /<html/);
      assert.match(await (await request('/student/courses')).text(), /<html/);
      assert.equal((await request('/missing.js')).status, 404);
      const response = await request('/api/v1/missing');
      assert.equal(response.status, 404);
      assert.equal((await response.json()).error.code, 'NOT_FOUND');
      assert.equal((await request('/api/v1/health')).status, 200);
    });
    let materialId: string;
    let materialFileId: string;
    let attachmentId: string;
    let submissionId: string;
    await t.test('material, assignment attachment and submission persist remote references', async () => {
      const material = await upload('/api/v1/courses/1/materials', 2, { title: 'Cloud material' });
      assert.equal(material.status, 201, await material.clone().text());
      const item = await material.json(); materialId = item.id; materialFileId = item.fileId;
      const attachment = await upload('/api/v1/assignments/1/attachments', 2);
      assert.equal(attachment.status, 201, await attachment.clone().text());
      attachmentId = (await attachment.json()).id;
      const submission = await upload('/api/v1/assignments/1/submissions', 4);
      assert.equal(submission.status, 201, await submission.clone().text());
      submissionId = (await submission.json()).id;
      const rows = await pool.query("SELECT file_path FROM files WHERE file_path LIKE 'supabase://%'");
      assert.equal(rows.rowCount, 3);
      assert.equal(objects.size, 3);
    });
    await t.test('downloads retain permissions before accessing private storage', async () => {
      const downloads = [`/api/v1/files/${materialFileId}/download`, `/api/v1/assignments/1/attachments/${attachmentId}/download`, `/api/v1/submissions/${submissionId}/file`];
      for (const path of downloads) {
        const before = storageCalls;
        assert.equal((await request(path)).status, 401);
        assert.ok([403, 404].includes((await request(path, 3)).status));
        assert.equal(storageCalls, before);
        const response = await request(path, 2);
        assert.equal(response.status, 200);
        assert.equal(response.headers.get('cache-control'), 'private, no-store');
        assert.match(await response.text(), /cloud test/);
      }
      const preview = await request(`/api/v1/files/${materialFileId}/download?inline=1`, 4);
      assert.equal(preview.headers.get('content-type'), 'application/pdf');
    });
    await t.test('files survive a backend restart', async () => {
      await app!.close(); app = undefined; await start();
      const response = await request(`/api/v1/submissions/${submissionId}/file`, 4);
      assert.equal(response.status, 200);
      assert.match(await response.text(), /cloud test/);
    });
    await t.test('failed business checks clean objects and failed storage does not create metadata', async () => {
      const before = objects.size;
      assert.ok([403, 404].includes((await upload('/api/v1/courses/1/materials', 3, { title: 'Denied' })).status));
      assert.equal(objects.size, before);
      assert.equal((await upload('/api/v1/courses/1/materials', 2)).status, 400);
      assert.equal(objects.size, before, 'DTO validation failure must not leak a cloud object');
      failUpload = true;
      assert.equal((await upload('/api/v1/courses/1/materials', 2, { title: 'Failed' })).status, 502);
      assert.equal((await pool.query("SELECT count(*)::int AS n FROM materials WHERE title IN ('Denied','Failed')")).rows[0].n, 0);
      failUpload = false;
      assert.equal((await request(`/api/v1/materials/${materialId}`, 2, { method: 'DELETE' })).status, 200);
      assert.equal(objects.size, before - 1);
      assert.equal((await request(`/api/v1/assignments/1/attachments/${attachmentId}`, 2, { method: 'DELETE' })).status, 204);
      assert.equal(objects.size, before - 2);
    });
  } finally {
    if (app) await app.close();
    await pool.end();
    await admin.query(`DROP SCHEMA ${schema} CASCADE`);
    await admin.end();
  }
});
