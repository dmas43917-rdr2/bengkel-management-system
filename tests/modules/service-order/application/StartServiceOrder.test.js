import assert from 'node:assert/strict';
import { test } from 'node:test';

import StartServiceOrder from
  '../../../../src/modules/service-order/application/StartServiceOrder.js';

test('StartServiceOrder - meneruskan transaction ke repository', async () => {
  let receivedTx = null;

  const tx = {
    query() {}
  };

  const serviceOrderRepository = {
    async findByIdForStart(serviceOrderId, transaction) {
      receivedTx = transaction;

      return {
        start() {}
      };
    },

    async save() {}
  };

  const transactionManager = {
    async run(callback) {
      return callback(tx);
    }
  };

  const startServiceOrder = new StartServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  await startServiceOrder.execute({
    serviceOrderId: 1
  });

  assert.equal(receivedTx, tx);
});

test('StartServiceOrder - memanggil start pada ServiceOrder', async () => {
  let startCalled = false;

  const serviceOrderRepository = {
    async findByIdForStart() {
      return {
        start() {
          startCalled = true;
        }
      };
    },

    async save() {}
  };

  const transactionManager = {
    async run(callback) {
      return callback({});
    }
  };

  const startServiceOrder = new StartServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  await startServiceOrder.execute({
    serviceOrderId: 1
  });

  assert.equal(startCalled, true);
});

test('StartServiceOrder - menyimpan ServiceOrder setelah start', async () => {
  let savedServiceOrder = null;
  let receivedTx = null;

  const tx = {
    query() {}
  };

  const serviceOrder = {
    start() {}
  };

  const serviceOrderRepository = {
    async findByIdForStart() {
      return serviceOrder;
    },

    async save(serviceOrderToSave, transaction) {
      savedServiceOrder = serviceOrderToSave;
      receivedTx = transaction;
    }
  };

  const transactionManager = {
    async run(callback) {
      return callback(tx);
    }
  };

  const startServiceOrder = new StartServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  await startServiceOrder.execute({
    serviceOrderId: 1
  });

  assert.equal(savedServiceOrder, serviceOrder);
  assert.equal(receivedTx, tx);
});

test('StartServiceOrder - ServiceOrder tidak ditemukan', async () => {
  const serviceOrderRepository = {
    async findByIdForStart() {
      return null;
    }
  };

  const transactionManager = {
    async run(callback) {
      return callback({});
    }
  };

  const startServiceOrder = new StartServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  await assert.rejects(
    () =>
      startServiceOrder.execute({
        serviceOrderId: 999
      }),
    {
      name: 'ServiceOrderNotFoundError'
    }
  );
});

test('StartServiceOrder - mengembalikan DTO setelah berhasil start', async () => {
  const serviceOrder = {
    id: 10,
    motorId: 3,
    state: 'APPROVED',
    diagnosis: 'Mesin brebet',

    start() {
      this.state = 'IN_PROGRESS';
    }
  };

  const serviceOrderRepository = {
    async findByIdForStart() {
      return serviceOrder;
    },

    async save() {}
  };

  const transactionManager = {
    async run(callback) {
      return callback({});
    }
  };

  const startServiceOrder = new StartServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  const result = await startServiceOrder.execute({
    serviceOrderId: 10
  });

  assert.deepEqual(result, {
    id: 10,
    motorId: 3,
    state: 'IN_PROGRESS',
    diagnosis: 'Mesin brebet'
  });
});

test('StartServiceOrder - tidak menyimpan jika Domain menolak start', async () => {
  let saveCalled = false;

  const serviceOrderRepository = {
    async findByIdForStart() {
      return {
        start() {
          const error = new Error(
            'ServiceOrder tidak dapat dimulai'
          );

          error.name = 'InvalidServiceOrderStateError';

          throw error;
        }
      };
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

  const startServiceOrder = new StartServiceOrder(
    serviceOrderRepository,
    transactionManager
  );

  await assert.rejects(
    () =>
      startServiceOrder.execute({
        serviceOrderId: 1
      }),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );

  assert.equal(saveCalled, false);
});