import test from 'node:test';
import assert from 'node:assert/strict';

import SubmitServiceOrder from
  '../../../../src/modules/service-order/application/SubmitServiceOrder.js';

import InvalidServiceOrderStateError from
  '../../../../src/modules/service-order/domain/errors/InvalidServiceOrderStateError.js';


test('SubmitServiceOrder - merubah dari DRAFT menjadi WAITING_APPROVAL', async () => {
  let submitCalled = false;
  let saveCalled = false;
  let savedServiceOrder = null;

  const serviceOrder = {
    id: 10,
    motorId: 1,
    state: 'DRAFT',
    diagnosis: 'Mesin Brebet',

    submitForApproval() {
      this.state = 'WAITING_APPROVAL';
      submitCalled = true;
    }
  };

  const serviceOrderRepository = {
    async findByIdForEstimateManagement() {
      return serviceOrder
    },

    async save(serviceOrderToSave) {
      saveCalled = true;
      savedServiceOrder = serviceOrderToSave;
    }
  };

  const transactionManager = {
    async run(callback) {
      return callback({});
    }
  };


  const submitServiceOrder = new SubmitServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  const result = await submitServiceOrder.execute({
    serviceOrderId: 10
  });

  assert.equal(submitCalled, true)
  assert.equal(saveCalled, true)
  assert.equal(savedServiceOrder, serviceOrder)
  assert.equal(result.state, 'WAITING_APPROVAL')
  assert.deepEqual(result, {
    id: 10,
    motorId: 1,
    state: 'WAITING_APPROVAL',
    diagnosis: 'Mesin Brebet',
  })
});

test('SubmitServiceOrder - ServiceOrder tidak ditemukan', async () => {
  let saveCalled = false;

  const serviceOrderRepository = {
    async findByIdForEstimateManagement() {
      return null
    },

    async save() {
      saveCalled = true;
    }
  };

  const transactionManager = {
    async run(callback) {
      return callback({});
    }
  };

  const submitServiceOrder = new SubmitServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  await assert.rejects(
    () =>
      submitServiceOrder.execute({
        serviceOrderId: 999
      }),
    {
      name: 'ServiceOrderNotFoundError'
    }
  );

  assert.equal(saveCalled, false)

});

test('SubmitServiceOrder - tidak menyimpan jika Domain menolak submit', async () => {
  let submitCalled = false;
  let saveCalled = false;

  const serviceOrder = {
    id: 10,
    motorId: 1,
    state: 'APPROVED',
    diagnosis: 'Mesin Brebet',

    submitForApproval() {
      submitCalled = true;

      if (this.state !== 'DRAFT') {
        throw new InvalidServiceOrderStateError(
          'submitForApproval',
          this.state
        );
      }

      this.state = 'WAITING_APPROVAL';
    }
  };

  const serviceOrderRepository = {
    async findByIdForEstimateManagement() {
      return serviceOrder;
    },

    async save() {
      saveCalled = true;
    }
  };

  const transactionManager = {
    async run(callback) {
      return callback({});
    }
  };

  const submitServiceOrder = new SubmitServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  await assert.rejects(
    () =>
      submitServiceOrder.execute({
        serviceOrderId: 10
      }),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );

  assert.equal(submitCalled, true)
  assert.equal(saveCalled, false)

});