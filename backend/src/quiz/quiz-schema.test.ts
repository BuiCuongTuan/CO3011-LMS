import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { Pool } from 'pg';

const testUrl = process.env.QUIZ_TEST_DATABASE_URL;
const migration = readFileSync(resolve(__dirname, '../../../database/migrations/003_quiz_integrity.sql'), 'utf8');
const legacy = readFileSync(resolve(__dirname, '../../src/quiz/testing/legacy-quiz-schema.sql'), 'utf8');

test('quiz schema migration on real PostgreSQL', { skip: !testUrl, timeout: 60000 }, async (t) => {
  const url = new URL(testUrl!);
  assert.ok(['postgres:', 'postgresql:'].includes(url.protocol));
  assert.ok(['127.0.0.1', 'localhost'].includes(url.hostname));
  assert.equal(url.port, '55432');
  assert.equal(url.pathname, '/lms_quiz_test');
  const admin = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
  const schemas: { name: string; pool: Pool }[] = [];
  const createSchema = async (sql: string) => {
    const name = `quiz_migration_${randomUUID().replaceAll('-', '')}`;
    await admin.query(`CREATE SCHEMA "${name}"`);
    const scoped = new URL(url);
    scoped.searchParams.set('options', `-c search_path=${name},public -c statement_timeout=15000`);
    const pool = new Pool({ connectionString: scoped.toString(), connectionTimeoutMillis: 5000 });
    schemas.push({ name, pool });
    await pool.query(sql);
    return pool;
  };
  const apply = async (pool: Pool) => {
    const client = await pool.connect();
    try {
      await client.query(migration);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  };
  const snapshot = async (pool: Pool) => ({
    answers: (await pool.query('SELECT id,submission_id,question_id,selected_option_id FROM quiz_answers ORDER BY id')).rows,
    submissions: (await pool.query('SELECT * FROM submissions ORDER BY id')).rows,
    questions: (await pool.query('SELECT * FROM quiz_questions ORDER BY id')).rows,
    options: (await pool.query('SELECT * FROM quiz_options ORDER BY id')).rows,
    assignments: (await pool.query('SELECT * FROM assignments ORDER BY id')).rows,
  });
  const failsWith = (code: string) => (error: unknown) => (error as { code: string }).code === code;

  try {
    const valid = await createSchema(legacy);
    await t.test('upgrades valid legacy data without modifying choices, scores or FILE rows', async () => {
      const before = await snapshot(valid);
      await apply(valid);
      assert.deepEqual(await snapshot(valid), before);
      assert.deepEqual((await valid.query('SELECT assignment_id FROM quiz_answers')).rows, [{ assignment_id: '1' }]);
      assert.equal((await valid.query(`SELECT is_nullable FROM information_schema.columns
        WHERE table_schema=current_schema() AND table_name='quiz_answers' AND column_name='assignment_id'`)).rows[0].is_nullable, 'NO');
      await valid.query("INSERT INTO assignments(type,max_score) VALUES ('FILE',300)");
      await assert.rejects(valid.query("INSERT INTO assignments(type,max_score) VALUES ('QUIZ',101)"), failsWith('23514'));
    });

    await t.test('upgraded answer keys reject cross-question/cross-assignment and duplicate answers', async () => {
      // Submission 2 belongs to quiz 2, question 3 and options 5/6.
      await assert.rejects(valid.query(`INSERT INTO quiz_answers
        (submission_id,assignment_id,question_id,selected_option_id) VALUES (2,2,3,1)`), failsWith('23503'));
      await assert.rejects(valid.query(`INSERT INTO quiz_answers
        (submission_id,assignment_id,question_id,selected_option_id) VALUES (2,1,1,1)`), failsWith('23503'));
      await assert.rejects(valid.query(`INSERT INTO quiz_answers
        (submission_id,assignment_id,question_id,selected_option_id) VALUES (1,1,1,2)`), failsWith('23505'));
      await valid.query(`INSERT INTO quiz_answers
        (submission_id,assignment_id,question_id,selected_option_id) VALUES (2,2,3,5)`);
    });

    const badCases: [string, string][] = [
      ['duplicate answers', 'INSERT INTO quiz_answers(submission_id,question_id,selected_option_id) VALUES (1,1,2)'],
      ['option from another question', 'UPDATE quiz_answers SET selected_option_id=3'],
      ['question from another assignment', 'UPDATE quiz_answers SET question_id=3,selected_option_id=5'],
      ['duplicate question position', 'UPDATE quiz_questions SET position=1 WHERE id=2'],
      ['duplicate option position', 'UPDATE quiz_options SET position=1 WHERE id=2'],
      ['multiple correct options', 'UPDATE quiz_options SET is_correct=true WHERE id=2'],
      ['invalid question points', 'UPDATE quiz_questions SET points=0 WHERE id=1'],
      ['blank content', "UPDATE quiz_options SET content=E' \\t\\n' WHERE id=1"],
      ['invalid quiz max score', 'UPDATE assignments SET max_score=101 WHERE id=1'],
    ];
    for (const [name, sql] of badCases) {
      await t.test(`migration rejects ${name} atomically and keeps legacy data`, async () => {
        const pool = await createSchema(legacy);
        await pool.query(sql);
        const before = await snapshot(pool);
        await assert.rejects(apply(pool), failsWith('23514'));
        assert.deepEqual(await snapshot(pool), before);
        assert.equal((await pool.query(`SELECT COUNT(*)::int AS count FROM information_schema.columns
          WHERE table_schema=current_schema() AND table_name='quiz_answers' AND column_name='assignment_id'`)).rows[0].count, 0);
        assert.equal((await pool.query(`SELECT COUNT(*)::int AS count FROM pg_constraint
          WHERE connamespace=current_schema()::regnamespace AND conname='chk_quiz_max_score'`)).rows[0].count, 0);
      });
    }

    await t.test('fresh schema and upgraded schema have matching quiz constraints and indexes', async () => {
      await admin.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public');
      let source = readFileSync(resolve(__dirname, '../../../database/schema.sql'), 'utf8');
      if (process.env.QUIZ_TEST_ALLOW_SCHEMA_COMPATIBILITY === '1') {
        source = source.replace('member_role member_role NOT NULL,',
          "member_role user_role NOT NULL CHECK (member_role IN ('LECTURER','STUDENT')),");
      }
      const fresh = await createSchema(source);
      const constraints = async (pool: Pool) => (await pool.query(`
        SELECT conname,pg_get_constraintdef(oid) AS definition FROM pg_constraint
        WHERE connamespace=current_schema()::regnamespace
          AND (conname LIKE 'chk_quiz_%' OR conname LIKE 'uq_quiz_%' OR conname LIKE 'fk_quiz_answer_%')
        ORDER BY conname`)).rows;
      const indexes = async (pool: Pool) => (await pool.query(`
        SELECT indexname,substring(indexdef FROM ' USING .*') AS definition FROM pg_indexes
        WHERE schemaname=current_schema() AND (indexname='uq_quiz_option_correct' OR indexname LIKE 'idx_quiz_answers_%')
        ORDER BY indexname`)).rows;
      assert.deepEqual(await constraints(fresh), await constraints(valid));
      assert.deepEqual(await indexes(fresh), await indexes(valid));
    });
  } finally {
    try {
      for (const { name, pool } of schemas) {
        await pool.end();
        await admin.query(`DROP SCHEMA "${name}" CASCADE`);
      }
    } finally {
      await admin.end();
    }
  }
});
