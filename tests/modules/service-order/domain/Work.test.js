import test from 'node:test';
import assert from 'node:assert/strict';

import Work from
  '../../../../src/modules/service-order/domain/Work.js';


test('Work - reconstruct mengembalikan Work dengan data yang benar', () => {
  const work = Work.reconstruct({
    id: 100,
    serviceId: 10,
    name: 'Ganti oli',
    quantity: 1,
    unitPrice: 50000,
    state: 'IN_PROGRESS'
  });

  assert.equal(work.id, 100);
  assert.equal(work.serviceId, 10);
  assert.equal(work.name, 'Ganti oli');
  assert.equal(work.quantity, 1);
  assert.equal(work.unitPrice, 50000);
  assert.equal(work.state, 'IN_PROGRESS');
});