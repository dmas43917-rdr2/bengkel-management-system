import test from 'node:test';
import assert from 'node:assert/strict';


import EstimateService
  from '../../../../src/modules/service-order/domain/EstimateService.js';

test('EstimateService - cancel dari PENDING', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.cancel()

  assert.equal(estimateService.state, 'CANCELLED')
});

test('EstimateService - menolak cancel dari APPROVED', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.state = "APPROVED"

  assert.throws(
    () => estimateService.cancel(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateService.state, 'APPROVED')
});

test('EstimateService - menolak cancel dari REJECTED ', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.state = "REJECTED"

  assert.throws(
    () => estimateService.cancel(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateService.state, 'REJECTED')
});

test('EstimateService - menolak cancel dari CANCELLED', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.state = "CANCELLED"

  assert.throws(
    () => estimateService.cancel(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateService.state, 'CANCELLED')
});

test('EstimateService - approve dari PENDING', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.approve()

  assert.equal(estimateService.state, 'APPROVED')
});

test('EstimateService - menolak approve dari APPROVED', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.state = "APPROVED"

  assert.throws(
    () => estimateService.approve(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateService.state, 'APPROVED')
});

test('EstimateService - menolak approve dari REJECTED ', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.state = "REJECTED"

  assert.throws(
    () => estimateService.approve(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateService.state, 'REJECTED')
});

test('EstimateService - menolak approve dari CANCELLED', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.state = "CANCELLED"

  assert.throws(
    () => estimateService.approve(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateService.state, 'CANCELLED')
});

test('EstimateService - reject dari PENDING', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.reject()

  assert.equal(estimateService.state, 'REJECTED')
});

test('EstimateService - menolak reject dari APPROVED', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.state = "APPROVED"

  assert.throws(
    () => estimateService.reject(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateService.state, 'APPROVED')
});

test('EstimateService - menolak reject dari REJECTED ', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.state = "REJECTED"

  assert.throws(
    () => estimateService.reject(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateService.state, 'REJECTED')
});

test('EstimateService - menolak reject dari CANCELLED', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.state = "CANCELLED"

  assert.throws(
    () => estimateService.reject(),
    {
      name: 'InvalidEstimateStateError'
    }
  )
  assert.equal(estimateService.state, 'CANCELLED')
});

test('EstimateService - update untuk harga', () => {
  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateService.update({ unitPrice: 20000 });

  assert.equal(estimateService.unitPrice, 20000);
  assert.equal(estimateService.serviceId, 1);
  assert.equal(estimateService.name, 'Nambal Ban');
  assert.equal(estimateService.quantity, 1);
  assert.equal(estimateService.unitPrice, 20000);
});

test('EstimateService - update ditolak ketika state APPROVED', () => {
    const estimateService = new EstimateService({
        serviceId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateService.approve();

    assert.throws(
        () => estimateService.update({ unitPrice: 20000 }),
        {
            name: 'InvalidEstimateStateError'
        }
    );
});

test('EstimateService - update ditolak ketika state REJECTED', () => {
    const estimateService = new EstimateService({
        serviceId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateService.reject();

    assert.throws(
        () => estimateService.update({ unitPrice: 20000 }),
        {
            name: 'InvalidEstimateStateError'
        }
    );
});

test('EstimateService - update ditolak ketika state CANCELLED', () => {
    const estimateService = new EstimateService({
        serviceId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateService.cancel();

    assert.throws(
        () => estimateService.update({ unitPrice: 20000 }),
        {
            name: 'InvalidEstimateStateError'
        }
    );
});

test('EstimateService - assertCanDelete mengizinkan penghapusan ketika state PENDING', () => {
    const estimateService = new EstimateService({
        serviceId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateService.assertCanDelete();
});

test('EstimateService - assertCanDelete ketika APPROVED tidak boleh dihapus', () => {
    const estimateService = new EstimateService({
        serviceId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateService.approve();

    assert.throws(
      () => estimateService.assertCanDelete(),
      {
        name: 'InvalidEstimateStateError'
      }
    );
});

test('EstimateService - assertCanDelete ketika REJECTED tidak boleh dihapus', () => {
    const estimateService = new EstimateService({
        serviceId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateService.reject();

    assert.throws(
      () => estimateService.assertCanDelete(),
      {
        name: 'InvalidEstimateStateError'
      }
    );
});

test('EstimateService - assertCanDelete ketika CANCELLED tidak boleh dihapus', () => {
    const estimateService = new EstimateService({
        serviceId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateService.cancel();

    assert.throws(
      () => estimateService.assertCanDelete(),
      {
        name: 'InvalidEstimateStateError'
      }
    );
});

test('EstimateService - cancel mengizinkan pembatalan ketika state PENDING', () => {
    const estimateService = new EstimateService({
        serviceId: 1,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    });

    estimateService.cancel();
});
