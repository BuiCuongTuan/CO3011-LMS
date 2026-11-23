import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateDeployment } from './deployment';
import { verifySupabaseStorage } from './storage/file-storage';

test('Render startup rejects ephemeral files and SMTP configuration', () => {
  const keys = ['NODE_ENV', 'RENDER', 'DATABASE_URL', 'MAIL_FROM', 'MAIL_DRIVER', 'BREVO_API_KEY',
    'STORAGE_DRIVER', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_STORAGE_BUCKET'];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, { NODE_ENV: 'production', RENDER: 'true', DATABASE_URL: 'postgresql://example',
    MAIL_FROM: 'sender@gmail.com', MAIL_DRIVER: 'smtp', STORAGE_DRIVER: 'local' });
  try {
    assert.throws(validateDeployment, /Render deployment requires/);
    Object.assign(process.env, { STORAGE_DRIVER: 'supabase', SUPABASE_URL: 'https://test.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'test-only-key', SUPABASE_STORAGE_BUCKET: 'lms-files', MAIL_DRIVER: 'brevo' });
    delete process.env.BREVO_API_KEY;
    assert.throws(validateDeployment, /BREVO_API_KEY/);
    process.env.BREVO_API_KEY = 'test-only-key';
    assert.doesNotThrow(validateDeployment);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});

test('Startup requires a reachable private Supabase bucket', async (t) => {
  const keys = ['STORAGE_DRIVER', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_STORAGE_BUCKET'];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, { STORAGE_DRIVER: 'supabase', SUPABASE_URL: 'https://test.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'test-only-key', SUPABASE_STORAGE_BUCKET: 'lms-files' });
  let isPublic = true;
  let status = 200;
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    assert.equal(url, 'https://test.supabase.co/storage/v1/bucket/lms-files');
    return new Response(JSON.stringify({ public: isPublic }), { status });
  });
  try {
    await assert.rejects(verifySupabaseStorage(), /must be private/);
    isPublic = false;
    await verifySupabaseStorage();
    status = 403;
    await assert.rejects(verifySupabaseStorage(), /HTTP 403/);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});
