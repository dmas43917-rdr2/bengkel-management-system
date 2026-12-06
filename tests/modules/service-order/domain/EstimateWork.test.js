import test from 'node:test';
import assert from 'node:assert/strict';


import EstimateWork 
  from '../../../../src/modules/service-order/domain/EstimateWork.js';

test('EstimateWork - cancel dari PENDING', () => {
  const estimateWork = new EstimateWork({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateWork.cancel()

  assert.equal(estimateWork.state, 'CANCELLED')
});

test('EstimateWork - menolak cancel dari APPROVED', () => {
  const estimateWork = new EstimateWork({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateWork.approve()

  assert.equal(estimateWork.state, 'APPROVED')
});

test('EstimateWork - menolak approve dari APPROVED', () => {
  const estimateWork = new EstimateWork({
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
  });

  estimateWork.reject()

  assert.equal(estimateWork.state, 'REJECTED')
});

test('EstimateWork - menolak reject dari APPROVED', () => {
  const estimateWork = new EstimateWork({
    serviceId: 1,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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
    serviceId: 1,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000,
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