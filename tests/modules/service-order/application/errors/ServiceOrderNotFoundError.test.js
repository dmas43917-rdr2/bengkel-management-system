import assert from 'node:assert/strict';
import { test } from 'node:test';

import ServiceOrderNotFoundError from
  '../../../../../src/modules/service-order/application/errors/ServiceOrderNotFoundError.js';

test('ServiceOrderNotFoundError - memiliki nama dan pesan yang benar', () => {
  const error = new ServiceOrderNotFoundError(10);

  assert.equal(
    error.name,
    'ServiceOrderNotFoundError'
  );

  assert.equal(
    error.message,
    'ServiceOrder dengan id 10 tidak ditemukan'
  );

  assert.ok(error instanceof Error);
});