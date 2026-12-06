import test from 'node:test';
import assert from 'node:assert/strict';

import PostgresTransactionManager from
  '../../../../src/shared/infrastructure/database/PostgresTransactionManager.js';

test('PostgresTransactionManager - commit jika callback berhasil', async () => {
  const calls = [];

  const client = {
    async query(sql) {
      calls.push(sql);
    },

    release() {
      calls.push('RELEASE');
    }
  };

  const pool = {
    async connect() {
      calls.push('CONNECT');
      return client;
    }
  };

  const transactionManager =
    new PostgresTransactionManager(pool);

  const result = await transactionManager.run(
    async (tx) => {
      calls.push('CALLBACK');

      assert.equal(tx, client);

      return 'success';
    }
  );

  assert.equal(result, 'success');

  assert.deepEqual(calls, [
    'CONNECT',
    'BEGIN',
    'CALLBACK',
    'COMMIT',
    'RELEASE'
  ]);
});

test('PostgresTransactionManager - rollback jika callback gagal', async () => {
  const calls = [];

  const client = {
    async query(sql) {
      calls.push(sql);
    },

    release() {
      calls.push('RELEASE');
    }
  };

  const pool = {
    async connect() {
      calls.push('CONNECT');
      return client;
    }
  };

  const transactionManager =
    new PostgresTransactionManager(pool);

  await assert.rejects(
    () =>
      transactionManager.run(
        async (tx) => {
          calls.push('CALLBACK');

          assert.equal(tx, client);

          throw new Error('Something went wrong');
        }
      ),
    {
      message: 'Something went wrong'
    }
  );

  assert.deepEqual(calls, [
    'CONNECT',
    'BEGIN',
    'CALLBACK',
    'ROLLBACK',
    'RELEASE'
  ]);
});

test('PostgresTransactionManager - rollback dan release jika commit gagal', async () => {
  const calls = [];

  const client = {
    async query(sql) {
      calls.push(sql);

      if (sql === 'COMMIT') {
        throw new Error('Commit failed');
      }
    },

    release() {
      calls.push('RELEASE');
    }
  };

  const pool = {
    async connect() {
      calls.push('CONNECT');
      return client;
    }
  };

  const transactionManager =
    new PostgresTransactionManager(pool);

  await assert.rejects(
    () =>
      transactionManager.run(
        async () => {
          calls.push('CALLBACK');
          return 'success';
        }
      ),
    {
      message: 'Commit failed'
    }
  );

  assert.deepEqual(calls, [
    'CONNECT',
    'BEGIN',
    'CALLBACK',
    'COMMIT',
    'ROLLBACK',
    'RELEASE'
  ]);
});