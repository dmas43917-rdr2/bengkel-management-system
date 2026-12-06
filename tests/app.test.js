import assert from 'node:assert/strict';
import { test } from 'node:test';
import { once } from 'node:events';

import http from 'node:http';

import createApp from '../src/app.js';

import ServiceOrderController 
  from '../src/modules/service-order/interfaces/ServiceOrderController.js';

test('app - POST /service-orders/:id/start masuk ke controller.start', async () => {
  let called = false;

  const fakeContainer = {
    serviceOrderController: {
      start(req, res, next) {
        called = true;

        res.status(200).json({
          message: 'start dipanggil'
        });
      }
    }
  };

  const app = createApp(fakeContainer);

  const server = http.createServer(app);

  server.listen(0);

  await once(server, 'listening');

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders/10/start`,
    {
      method: 'POST'
    }
  );

  assert.equal(response.status, 200);
  assert.equal(called, true);

  server.close();
});

test('app - meneruskan error controller ke errorHandler', async (t) => {
  const fakeContainer = {
    serviceOrderController: {
      start(req, res, next) {
        next(new Error('Terjadi kesalahan'));
      }
    }
  };

  const app = createApp(fakeContainer);
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders/10/start`,
    { method: 'POST' }
  );

  const body = await response.json();

  assert.equal(response.status, 500);
  assert.equal(body.message, 'Internal server error');
});

test('app - ServiceOrderNotFoundError menghasilkan HTTP 404', async (t) => {
  const fakeContainer = {
    serviceOrderController: {
      start(req, res, next) {
        const error = new Error(
          'ServiceOrder dengan id 10 tidak ditemukan'
        );

        error.name = 'ServiceOrderNotFoundError';

        next(error);
      }
    }
  };

  const app = createApp(fakeContainer);
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders/10/start`,
    { method: 'POST' }
  );

  const body = await response.json();

  assert.equal(response.status, 404);

  assert.equal(
    body.message,
    'ServiceOrder dengan id 10 tidak ditemukan'
  );
});

test('app - InvalidServiceOrderStateError menghasilkan HTTP 409', async (t) => {
  const fakeController = {
    start: async (req, res, next) => {
      const error = new Error(
        'Cannot perform start when ServiceOrder is in WAITING_APPROVAL state'
      );

      error.name = 'InvalidServiceOrderStateError';

      next(error);
    }
  };

  const app = createApp({
    serviceOrderController: fakeController
  });

  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const address = server.address();

  const response = await fetch(
    `http://localhost:${address.port}/service-orders/10/start`,
    { method: 'POST' }
  );

  const body = await response.json();

  assert.equal(response.status, 409);

  assert.deepEqual(body, {
    message:
      'Cannot perform start when ServiceOrder is in WAITING_APPROVAL state'
  });
});

test('app - POST /service-orders/:id/start masuk ke controller.start asli', async (t) => {
  let receivedServiceOrderId = null;

  const fakeStartServiceOrder = {
    async execute({ serviceOrderId }) {
      receivedServiceOrderId = serviceOrderId;

      return {
        id: serviceOrderId,
        motorId: 3,
        state: 'IN_PROGRESS',
        diagnosis: 'Mesin brebet'
      };
    }
  };

  const serviceOrderController = new ServiceOrderController(
    {},
    {},
    {},
    fakeStartServiceOrder
  );

  const app = createApp({ serviceOrderController });
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders/10/start`,
    { method: 'POST' }
  );

  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(receivedServiceOrderId, 10);
  assert.deepEqual(body, {
    id: 10,
    motorId: 3,
    state: 'IN_PROGRESS',
    diagnosis: 'Mesin brebet'
  });
});

test('app - POST /service-orders/:id/start controller.start asli menolak serviceOrderId tidak valid', async (t) => {
  let useCaseCalled = false;

  const fakeStartServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const serviceOrderController = new ServiceOrderController(
    {},
    {},
    fakeStartServiceOrder
  );

  const app = createApp({ serviceOrderController });
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders/abc/start`,
    { method: 'POST' }
  );

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, 'serviceOrderId must be a positive integer');
  assert.equal(useCaseCalled, false);
});


test('app - POST /service-orders/:id/submit masuk ke controller.submit asli', async (t) => {
  let receivedServiceOrderId = null;

  const fakeSubmitServiceOrder = {
    async execute({ serviceOrderId }) {
      receivedServiceOrderId = serviceOrderId;

      return {
        id: serviceOrderId,
        motorId: 3,
        state: 'WAITING_APPROVAL',
        diagnosis: 'Mesin brebet'
      };
    }
  };

  const serviceOrderController = new ServiceOrderController(
    {},
    fakeSubmitServiceOrder,
    {}
  );

  const app = createApp({ serviceOrderController });
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders/10/submit`,
    { method: 'POST' }
  );

  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(receivedServiceOrderId, 10);
  assert.deepEqual(body, {
    id: 10,
    motorId: 3,
    state: 'WAITING_APPROVAL',
    diagnosis: 'Mesin brebet'
  });
});

test('app - POST /service-orders/:id/submit controller.submit asli menolak serviceOrderId tidak valid', async (t) => {
  let useCaseCalled = false;

  const fakeSubmitServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const serviceOrderController = new ServiceOrderController(
    {},
    fakeSubmitServiceOrder,
    {}
  );

  const app = createApp({ serviceOrderController });
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders/abc/submit`,
    { method: 'POST' }
  );

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, 'serviceOrderId must be a positive integer');
  assert.equal(useCaseCalled, false);
});

test('app - POST /service-orders/:id/approve masuk ke controller.approve asli', async (t) => {
  let receivedServiceOrderId = null;
  let receivedEstimateServiceIds = null;
  let receivedEstimateWorkIds = null;
  let receivedEstimatePartIds = null;

  const fakeApproveServiceOrder = {
    async execute({ 
      serviceOrderId,
      approvedEstimateServiceIds,
      approvedEstimateWorkIds,
      approvedEstimatePartIds
    }) {
      receivedServiceOrderId = serviceOrderId;
      receivedEstimateServiceIds = approvedEstimateServiceIds;
      receivedEstimateWorkIds = approvedEstimateWorkIds;
      receivedEstimatePartIds = approvedEstimatePartIds

      return {
        id: serviceOrderId,
        motorId: 3,
        state: 'APPROVED',
        diagnosis: 'Mesin brebet'
      };
    }
  };

  const serviceOrderController = new ServiceOrderController(
    {},
    {},
    fakeApproveServiceOrder,
    {}
  );

  const app = createApp({ serviceOrderController });
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders/10/approve`,
    { method: 'POST',
       headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        approvedEstimateServiceIds: [1, 2],
        approvedEstimateWorkIds: [3, 4],
        approvedEstimatePartIds: [5, 6]
      })
     }
  );

  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(receivedServiceOrderId, 10);
  assert.deepEqual(receivedEstimateServiceIds, [1, 2]);
  assert.deepEqual(receivedEstimateWorkIds, [3, 4]);
  assert.deepEqual(receivedEstimatePartIds, [5, 6]);
  assert.deepEqual(body, {
    id: 10,
    motorId: 3,
    state: 'APPROVED',
    diagnosis: 'Mesin brebet'
  });
});

test('app - POST /service-orders/:id/approve controller.approve asli menolak estimate tidak valid', async (t) => {
  let useCaseCalled = false;

  const fakeApproveServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const serviceOrderController = new ServiceOrderController(
    {},
    {},
    fakeApproveServiceOrder,
    {}
  );

  const app = createApp({ serviceOrderController });
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders/1/approve`,
    { method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        approvedEstimateServiceIds: [1, 2],
        approvedEstimateWorkIds: '3',
        approvedEstimatePartIds: [5, 6]
      })
     }
  );

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, 'all estimate ID groups must be arrays');
  assert.equal(useCaseCalled, false);
});

test('app - POST /service-orders masuk ke controller.create asli', async (t) => {
  let receivedMotorId = null;

  const fakeCreateServiceOrder = {
    async execute({ motorId }) {
      receivedMotorId = motorId;

      return {
        id: 10,
        motorId,
        state: 'DRAFT',
        diagnosis: 'Mesin brebet'
      };
    }
  };

  const serviceOrderController = new ServiceOrderController(
    fakeCreateServiceOrder,
    {},
    {}
  );

  const app = createApp({ serviceOrderController });
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        motorId: 3
      })
    }
  );

  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(receivedMotorId, 3);
  assert.deepEqual(body, {
    id: 10,
    motorId: 3,
    state: 'DRAFT',
    diagnosis: 'Mesin brebet'
  });
});

test('app - POST /service-orders controller.create asli menolak motorId tidak valid', async (t) => {
  let useCaseCalled = false;

  const fakeCreateServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const serviceOrderController = new ServiceOrderController(
    fakeCreateServiceOrder,
    {},
    {}
  );

  const app = createApp({ serviceOrderController });
  const server = http.createServer(app);

  server.listen(0);
  await once(server, 'listening');

  t.after(() => {
    server.close();
  });

  const { port } = server.address();

  const response = await fetch(
    `http://localhost:${port}/service-orders`,{
      method: 'POST' ,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        motorId: 'abc'
      })
    }
  );

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, 'motorId must be a positive integer');
  assert.equal(useCaseCalled, false);
});