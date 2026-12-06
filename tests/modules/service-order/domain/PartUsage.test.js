import test from 'node:test';
import assert from 'node:assert/strict';

import PartUsage from
  '../../../../src/modules/service-order/domain/PartUsage.js';


test('PartUsage - reconstruct mengembalikan PartUsage dengan data yang benar', () => {
  const partUsage = PartUsage.reconstruct({
    id: 200,
    sparePartId: 20,
    name: 'Oli mesin',
    quantity: 1,
    unitPrice: 50000,
    state: 'USED'
  });

  assert.equal(partUsage.id, 200);
  assert.equal(partUsage.sparePartId, 20);
  assert.equal(partUsage.name, 'Oli mesin');
  assert.equal(partUsage.quantity, 1);
  assert.equal(partUsage.unitPrice, 50000);
  assert.equal(partUsage.state, 'USED');
});