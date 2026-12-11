import test from 'node:test';
import assert from 'node:assert/strict';

import ApproveServiceOrder from
  '../../../../src/modules/service-order/application/ApproveServiceOrder.js';

import InvalidServiceOrderStateError from
  '../../../../src/modules/service-order/domain/errors/InvalidServiceOrderStateError.js';


test('ApproveServiceOrder - meneruskan transaction ke repository', async () => {
  const tx = {};

  let receivedTx = null;

  const transactionManager = {
    async run(callback) {
      return callback(tx);
    }
  };

  const serviceOrderRepository = {
    async findByIdForEstimateManagement(serviceOrderId, transaction) {
      receivedTx = transaction;

      return {
        approve() { }
      };
    },

    async save() { }
  };

  const approveServiceOrder =
    new ApproveServiceOrder(
      serviceOrderRepository,
      transactionManager
    );

  await approveServiceOrder.execute({
    serviceOrderId: 1,
    approvedEstimateServiceIds: [],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(receivedTx, tx);
});

test('ApproveServiceOrder - meneruskan serviceOrderId ke findByIdForEstimateManagement', async () => {
  const tx = {};

  let receivedId = null;

  const transactionManager = {
    async run(callback) {
      return callback(tx);
    }
  };

  const serviceOrder = {
    approve() { }
  }

  const serviceOrderRepository = {
    async findByIdForEstimateManagement(serviceOrderId) {
      receivedId = serviceOrderId;
      return serviceOrder
    },

    async save() { }
  };

  const approveServiceOrder =
    new ApproveServiceOrder(
      serviceOrderRepository,
      transactionManager
    );

  const serviceOrderId = 123;

  await approveServiceOrder.execute({
    serviceOrderId,
    approvedEstimateServiceIds: [],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(receivedId, serviceOrderId);
});

test('ApproveServiceOrder - memanggil approve pada ServiceOrder', async () => {
  const tx = {};

  let receivedArguments = null;

  const transactionManager = {
    async run(callback) {
      return callback(tx);
    }
  };

  const serviceOrder = {
    approve(argumentsFromUseCase) {
      receivedArguments = argumentsFromUseCase;
    }
  };

  const serviceOrderRepository = {
    async findByIdForEstimateManagement(serviceOrderId, transaction) {
      return serviceOrder;
    },

    async save() { }
  };

  const approveServiceOrder =
    new ApproveServiceOrder(
      serviceOrderRepository,
      transactionManager
    );

  await approveServiceOrder.execute({
    serviceOrderId: 1,
    approvedEstimateServiceIds: [10, 20],
    approvedEstimateWorkIds: [30],
    approvedEstimatePartIds: [40, 50]
  });

  assert.deepEqual(receivedArguments, {
    approvedEstimateServiceIds: [10, 20],
    approvedEstimateWorkIds: [30],
    approvedEstimatePartIds: [40, 50]
  });
});

test('ApproveServiceOrder - menyimpan ServiceOrder setelah approve', async () => {
  const tx = {};

  let savedServiceOrder = null;
  let receivedTx = null;

  const transactionManager = {
    async run(callback) {
      return callback(tx);
    }
  };

  const serviceOrder = {
    approve() { }
  };

  const serviceOrderRepository = {
    async findByIdForEstimateManagement() {
      return serviceOrder;
    },

    async save(serviceOrderFromUseCase, transaction) {
      savedServiceOrder = serviceOrderFromUseCase;
      receivedTx = transaction;
    }
  };

  const approveServiceOrder =
    new ApproveServiceOrder(
      serviceOrderRepository,
      transactionManager
    );

  await approveServiceOrder.execute({
    serviceOrderId: 1,
    approvedEstimateServiceIds: [10],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(savedServiceOrder, serviceOrder);
  assert.equal(receivedTx, tx);
});

test('ApproveServiceOrder - ServiceOrder tidak ditemukan', async () => {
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

  const approveServiceOrder = new ApproveServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  await assert.rejects(
    () =>
      approveServiceOrder.execute({
        serviceOrderId: 999
      }),
    {
      name: 'ServiceOrderNotFoundError'
    }
  );

  assert.equal(saveCalled, false)

});

test('ApproveServiceOrder - tidak menyimpan jika Domain menolak approve', async () => {
  let approveCalled = false;
  let saveCalled = false;

  const serviceOrder = {
    id: 10,
    motorId: 1,
    state: 'APPROVED',
    diagnosis: 'Mesin Brebet',

    approve() {
      approveCalled = true;

      if (this.state !== 'WAITING_APPROVAL') {
        throw new InvalidServiceOrderStateError(
          'approve',
          this.state
        );
      }

      this.state = 'APPROVED';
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

  const approveServiceOrder = new ApproveServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  await assert.rejects(
    () =>
      approveServiceOrder.execute({
        serviceOrderId: 10
      }),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );

  assert.equal(approveCalled, true)
  assert.equal(saveCalled, false)
});

test('ApproveServiceOrder - merubah dari WAITING_APPROVAL menjadi APPROVED', async () => {
  let approveCalled = false;
  let saveCalled = false;
  let savedServiceOrder = null;

  const serviceOrder = {
    id: 10,
    motorId: 1,
    state: 'WAITING_APPROVAL',
    diagnosis: 'Mesin Brebet',

    approve() {
      this.state = 'APPROVED';
      approveCalled = true;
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


  const approveServiceOrder = new ApproveServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  const result = await approveServiceOrder.execute({
    serviceOrderId: 10,
    approvedEstimateServiceIds: [],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(approveCalled, true)
  assert.equal(saveCalled, true)
  assert.equal(savedServiceOrder, serviceOrder)
  assert.equal(result.state, 'APPROVED')
  assert.deepEqual(result, {
    id: 10,
    motorId: 1,
    state: 'APPROVED',
    diagnosis: 'Mesin Brebet',
  })
});