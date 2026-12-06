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