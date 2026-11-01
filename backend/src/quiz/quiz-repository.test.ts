import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { QuizRepository } from './quiz.repository';

function fixture(failures: string[] = []) {
  const queries: string[] = [];
  const releases: boolean[] = [];
  const client = {
    async query(sql: string) {
      queries.push(sql);
      if (failures.includes(sql)) throw new Error(sql);
      return { rows: [] };
    },
    release(discard: boolean) { releases.push(discard); },
  };
  const db = { connect: async () => client as unknown as PoolClient };
  return { repository: new QuizRepository(db as DatabaseService), queries, releases };
}

test('quiz transaction commits using one client and releases it', async () => {
  const { repository, queries, releases } = fixture();
  const value = await repository.transaction(async (client) => {
    await client.query('WORK');
    return 42;
  });
  assert.equal(value, 42);
  assert.deepEqual(queries, ['BEGIN', 'WORK', 'COMMIT']);
  assert.deepEqual(releases, [false]);
});

test('quiz transaction rolls back writes and preserves the original error', async () => {
  const { repository, queries, releases } = fixture();
  const failure = new Error('write failed');
  await assert.rejects(repository.transaction(async () => { throw failure; }), (error) => error === failure);
  assert.deepEqual(queries, ['BEGIN', 'ROLLBACK']);
  assert.deepEqual(releases, [false]);
});

test('failed rollback discards the connection without hiding the write failure', async () => {
  const { repository, queries, releases } = fixture(['ROLLBACK']);
  const failure = new Error('write failed');
  await assert.rejects(repository.transaction(async () => { throw failure; }), (error) => error === failure);
  assert.deepEqual(queries, ['BEGIN', 'ROLLBACK']);
  assert.deepEqual(releases, [true]);
});

test('failed commit attempts rollback and releases the connection', async () => {
  const { repository, queries, releases } = fixture(['COMMIT']);
  await assert.rejects(repository.transaction(async () => 42), /COMMIT/);
  assert.deepEqual(queries, ['BEGIN', 'COMMIT', 'ROLLBACK']);
  assert.deepEqual(releases, [false]);
});
