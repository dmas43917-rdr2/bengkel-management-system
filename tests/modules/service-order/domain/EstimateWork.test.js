import test from 'node:test';
import assert from 'node:assert/strict';


import EstimateWork
  from '../../../../src/modules/service-order/domain/EstimateWork.js';

test('EstimateWork - cancel dari PENDING', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.cancel()

  assert.equal(estimateWork.state, 'CANCELLED')
});

test('EstimateWork - menolak cancel dari APPROVED', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.state = "APPROVED"

  assert.throws(
    () => estimateWork.cancel(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateWork.state, 'APPROVED')
});

test('EstimateWork - menolak cancel dari REJECTED ', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.state = "REJECTED"

  assert.throws(
    () => estimateWork.cancel(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateWork.state, 'REJECTED')
});

test('EstimateWork - menolak cancel dari CANCELLED', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.state = "CANCELLED"

  assert.throws(
    () => estimateWork.cancel(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateWork.state, 'CANCELLED')
});

test('EstimateWork - approve dari PENDING', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.approve()

  assert.equal(estimateWork.state, 'APPROVED')
});

test('EstimateWork - menolak approve dari APPROVED', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.state = "APPROVED"

  assert.throws(
    () => estimateWork.approve(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateWork.state, 'APPROVED')
});

test('EstimateWork - menolak approve dari REJECTED ', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.state = "REJECTED"

  assert.throws(
    () => estimateWork.approve(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateWork.state, 'REJECTED')
});

test('EstimateWork - menolak approve dari CANCELLED', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.state = "CANCELLED"

  assert.throws(
    () => estimateWork.approve(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateWork.state, 'CANCELLED')
});

test('EstimateWork - reject dari PENDING', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.reject()

  assert.equal(estimateWork.state, 'REJECTED')
});

test('EstimateWork - menolak reject dari APPROVED', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateWork.state = "APPROVED"

  assert.throws(
    () => estimateWork.reject(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateWork.state, 'APPROVED')
});

test('EstimateWork - menolak reject dari REJECTED ', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.state = "REJECTED"

  assert.throws(
    () => estimateWork.reject(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateWork.state, 'REJECTED')
});

test('EstimateWork - menolak reject dari CANCELLED', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.state = "CANCELLED"

  assert.throws(
    () => estimateWork.reject(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateWork.state, 'CANCELLED')
});

test('EstimateWork - update EstimateWork PENDING berhasil diperbarui', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateWork.update(
    {
      name: 'Ganti Ban',
      quantity: 2,
      unitPrice: 35000
    }
  );

  assert.equal(estimateWork.state, 'PENDING')
  assert.equal(estimateWork.name, 'Ganti Ban');
  assert.equal(estimateWork.quantity, 2);
  assert.equal(estimateWork.unitPrice, 35000);
});

test('EstimateWork - update tidak mengubah properti yang tidak kirim', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateWork.update({
    unitPrice: 35000
  });


  assert.equal(estimateWork.name, 'Nambal Ban');
  assert.equal(estimateWork.quantity, 1);
  assert.equal(estimateWork.unitPrice, 35000);
});


test('EstimateWork - update ditolak ketika state APPROVED', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.approve();

  assert.throws(
    () => estimateWork.update({ unitPrice: 20000 }),
    {
      name: 'InvalidEstimateStateError'
    }
  );
});

test('EstimateWork - update ditolak ketika state REJECTED', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.reject();

  assert.throws(
    () => estimateWork.update({ unitPrice: 20000 }),
    {
      name: 'InvalidEstimateStateError'
    }
  );
});

test('EstimateWork - update ditolak ketika state CANCELLED', () => {
  const estimateWork = new EstimateWork({
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.cancel();

  assert.throws(
    () => estimateWork.update({ unitPrice: 20000 }),
    {
      name: 'InvalidEstimateStateError'
    }
  );
});

test('EstimateWork - assertCanDelete mengizinkan penghapusan ketika state PENDING', () => {
    const estimateWork = new EstimateWork({
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateWork.assertCanDelete();
});

test('EstimateWork - assertCanDelete ketika APPROVED tidak boleh dihapus', () => {
    const estimateWork = new EstimateWork({
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateWork.approve();

    assert.throws(
      () => estimateWork.assertCanDelete(),
      {
        name: 'InvalidEstimateStateError'
      }
    );
});

test('EstimateWork - assertCanDelete ketika REJECTED tidak boleh dihapus', () => {
    const estimateWork = new EstimateWork({
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateWork.reject();

    assert.throws(
      () => estimateWork.assertCanDelete(),
      {
        name: 'InvalidEstimateStateError'
      }
    );
});

test('EstimateWork - assertCanDelete ketika CANCELLED tidak boleh dihapus', () => {
    const estimateWork = new EstimateWork({
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateWork.cancel();

    assert.throws(
      () => estimateWork.assertCanDelete(),
      {
        name: 'InvalidEstimateStateError'
      }
    );
});