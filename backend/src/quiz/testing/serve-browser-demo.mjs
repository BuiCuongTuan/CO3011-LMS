// Local, disposable backend for manually checking the connected quiz frontend.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import { registerDemoFixtures } from './demo-fixtures.mjs';
import { smokeDemo } from './smoke-demo.mjs';

if (process.env.NODE_ENV === 'production') throw new Error('Quiz demo is only for a local disposable test environment.');
const port = Number(process.env.QUIZ_DEMO_PORT || 3001);
const frontendPort = Number(process.env.QUIZ_DEMO_FRONTEND_PORT || 5174);
assert.ok([port, frontendPort].every((value) => Number.isInteger(value) && value >= 1024 && value <= 65535), 'Demo ports must be valid unprivileged ports.');

const require = createRequire(import.meta.url);
const url = new URL('postgresql://quiz_test:quiz_test_only@127.0.0.1:15432/lms_quiz_test');
const schema = `quiz_demo_${randomUUID().replaceAll('-', '')}`;
const admin = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
let pool;
let app;
let created = false;
let closing = false;
async function cleanup() {
  if (closing) return;
  closing = true;
  try { if (app) await app.close(); }
  finally {
    if (pool) await pool.end();
    try { if (created) await admin.query(`DROP SCHEMA "${schema}" CASCADE`); }
    finally { await admin.end(); }
  }
}
process.on('SIGINT', () => { void cleanup().then(() => process.exit(0)); });
process.on('SIGTERM', () => { void cleanup().then(() => process.exit(0)); });
try {
  await admin.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public');
  await admin.query(`CREATE SCHEMA "${schema}"`);
  created = true;
  url.searchParams.set('options', `-c search_path=${schema},public`);
  pool = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
  const source = readFileSync(new URL('../../../../database/schema.sql', import.meta.url), 'utf8');
  try { await pool.query(source); }
  catch (error) {
    if (error.code !== '42804' || !error.message.includes('fk_course_member_user_role') ||
        !process.argv.includes('--allow-schema-compatibility')) throw error;
    await pool.query(source.replace('member_role member_role NOT NULL,',
      "member_role user_role NOT NULL CHECK (member_role IN ('LECTURER','STUDENT')),"));
    console.log('Test-only membership enum compatibility enabled. Shared schema file unchanged.');
  }
  assert.equal((await pool.query('SELECT current_schema() AS name')).rows[0].name, schema);
  await pool.query(readFileSync(new URL('../../../../database/seed.sql', import.meta.url), 'utf8'));
  await pool.query("INSERT INTO users (email,full_name,student_code,role,status) VALUES ('outsider@hcmut.edu.vn','Sinh viên ngoài môn','2299999','STUDENT','ACTIVE')");
  process.env.DATABASE_URL = url.toString();
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.OTP_SECRET = randomBytes(32).toString('hex');
  process.env.NODE_ENV = 'development';
  process.env.MAIL_DRIVER = 'console';
  process.env.ALLOWED_EMAIL_DOMAINS = 'hcmut.edu.vn';
  process.env.FRONTEND_URL = `http://127.0.0.1:${frontendPort}`;
  const { NestFactory } = require('@nestjs/core');
  const { AppModule } = require(fileURLToPath(new URL('../../../dist/app.module.js', import.meta.url)));
  const { configureApp } = require(fileURLToPath(new URL('../../../dist/configure-app.js', import.meta.url)));
  app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
  configureApp(app);
  registerDemoFixtures(app, pool, process.env.JWT_SECRET);
  await app.listen(port, '127.0.0.1');
  console.log(`Quiz demo API: http://127.0.0.1:${port}/api/v1; frontend: http://127.0.0.1:${frontendPort}`);
  console.log('A5/A7/A8a are fixtures. Choose a test account in npm run dev:quiz; no real OTP/email is needed.');
  console.log('Only the disposable quiz_demo schema is seeded. Ctrl+C drops this schema.');
  if (process.argv.includes('--smoke')) { await smokeDemo(`http://127.0.0.1:${port}/api/v1`); await cleanup(); }
} catch (error) {
  console.error(error.message);
  await cleanup();
  process.exitCode = 1;
}
