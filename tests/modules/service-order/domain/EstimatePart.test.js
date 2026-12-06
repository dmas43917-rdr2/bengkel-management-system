import test from 'node:test';
import assert from 'node:assert/strict';


import EstimatePart
  from '../../../../src/modules/service-order/domain/EstimatePart.js';

test('EstimatePart - cancel dari PENDING', () => {
  const estimatePart = new EstimatePart({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimatePart.cancel()

  assert.equal(estimatePart.state, 'CANCELLED')
});

test('EstimatePart - menolak cancel dari APPROVED', () => {
  const estimatePart = new EstimatePart({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimatePart.approve()

  assert.equal(estimatePart.state, 'APPROVED')
});

test('EstimatePart - menolak approve dari APPROVED', () => {
  const estimatePart = new EstimatePart({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimatePart.reject()

  assert.equal(estimatePart.state, 'REJECTED')
});

test('EstimatePart - menolak reject dari APPROVED', () => {
  const estimatePart = new EstimatePart({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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