import test from 'node:test';
import assert from 'node:assert/strict';


import EstimatePart
  from '../../../../src/modules/service-order/domain/EstimatePart.js';

test('EstimatePart - cancel dari PENDING', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.cancel()

  assert.equal(estimatePart.state, 'CANCELLED')
});

test('EstimatePart - menolak cancel dari APPROVED', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.state = "APPROVED"

  assert.throws(
    () => estimatePart.cancel(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimatePart.state, 'APPROVED')
});

test('EstimatePart - menolak cancel dari REJECTED ', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.state = "REJECTED"

  assert.throws(
    () => estimatePart.cancel(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimatePart.state, 'REJECTED')
});

test('EstimatePart - menolak cancel dari CANCELLED', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.state = "CANCELLED"

  assert.throws(
    () => estimatePart.cancel(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimatePart.state, 'CANCELLED')
});

test('EstimatePart - approve dari PENDING', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.approve()

  assert.equal(estimatePart.state, 'APPROVED')
});

test('EstimatePart - menolak approve dari APPROVED', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.state = "APPROVED"

  assert.throws(
    () => estimatePart.approve(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimatePart.state, 'APPROVED')
});

test('EstimatePart - menolak approve dari REJECTED ', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.state = "REJECTED"

  assert.throws(
    () => estimatePart.approve(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimatePart.state, 'REJECTED')
});

test('EstimatePart - menolak approve dari CANCELLED', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.state = "CANCELLED"

  assert.throws(
    () => estimatePart.approve(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimatePart.state, 'CANCELLED')
});

test('EstimatePart - reject dari PENDING', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.reject()

  assert.equal(estimatePart.state, 'REJECTED')
});

test('EstimatePart - menolak reject dari APPROVED', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.state = "APPROVED"

  assert.throws(
    () => estimatePart.reject(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimatePart.state, 'APPROVED')
});

test('EstimatePart - menolak reject dari REJECTED ', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.state = "REJECTED"

  assert.throws(
    () => estimatePart.reject(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimatePart.state, 'REJECTED')
});

test('EstimatePart - menolak reject dari CANCELLED', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.state = "CANCELLED"

  assert.throws(
    () => estimatePart.reject(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimatePart.state, 'CANCELLED')
});

test('EstimatePart - update EstimatePart PENDING berhasil diperbarui', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.update(
    {
      sparePartId: 2,
      name: 'Ban Luar',
      quantity: 2,
      unitPrice: 300000
    }
  );

  assert.equal(estimatePart.state, 'PENDING');
  assert.equal(estimatePart.sparePartId, 2)
  assert.equal(estimatePart.name, 'Ban Luar');
  assert.equal(estimatePart.quantity, 2);
  assert.equal(estimatePart.unitPrice, 300000);
});

test('EstimatePart - update tidak mengubah properti yang tidak kirim', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000,
  });

  estimatePart.update({
    unitPrice: 35000
  });


  assert.equal(estimatePart.name, 'Ban Dalam');
  assert.equal(estimatePart.quantity, 1);
  assert.equal(estimatePart.unitPrice, 35000);
});


test('EstimatePart - update ditolak ketika state APPROVED', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000
  });

  estimatePart.approve();

  assert.throws(
    () => estimatePart.update({ unitPrice: 20000 }),
    {
      name: 'InvalidEstimateStateError'
    }
  );
  assert.equal(estimatePart.unitPrice, 50000);
});

test('EstimatePart - update ditolak ketika state REJECTED', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000
  });

  estimatePart.reject();

  assert.throws(
    () => estimatePart.update({ unitPrice: 20000 }),
    {
      name: 'InvalidEstimateStateError'
    }
  );
  assert.equal(estimatePart.unitPrice, 50000);
});

test('EstimatePart - update ditolak ketika state CANCELLED', () => {
  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ban Dalam',
    quantity: 1,
    unitPrice: 50000
  });

  estimatePart.cancel();

  assert.throws(
    () => estimatePart.update({ unitPrice: 20000 }),
    {
      name: 'InvalidEstimateStateError'
    }
  );
  assert.equal(estimatePart.unitPrice, 50000);
});

test('EstimatePart - assertCanDelete mengizinkan penghapusan ketika state PENDING', () => {
    const estimatePart = new EstimatePart({
        sparePartId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimatePart.assertCanDelete();
});

test('EstimatePart - assertCanDelete ketika APPROVED tidak boleh dihapus', () => {
    const estimatePart = new EstimatePart({
        sparePartId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimatePart.approve();

    assert.throws(
      () => estimatePart.assertCanDelete(),
      {
        name: 'InvalidEstimateStateError'
      }
    );
});

test('EstimatePart - assertCanDelete ketika REJECTED tidak boleh dihapus', () => {
    const estimatePart = new EstimatePart({
        sparePartId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimatePart.reject();

    assert.throws(
      () => estimatePart.assertCanDelete(),
      {
        name: 'InvalidEstimateStateError'
      }
    );
});

test('EstimatePart - assertCanDelete ketika CANCELLED tidak boleh dihapus', () => {
    const estimatePart = new EstimatePart({
        sparePartId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimatePart.cancel();

    assert.throws(
      () => estimatePart.assertCanDelete(),
      {
        name: 'InvalidEstimateStateError'
      }
    );
});