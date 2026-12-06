import assert from 'node:assert/strict';
import { test } from 'node:test';

import ServiceOrderController from
  '../../../../src/modules/service-order/interfaces/ServiceOrderController.js';

test('ServiceOrderController.create - meneruskan motorId sebagai integer', async () => {
  let receivedMotorId = null;

  const createServiceOrder = {
    async execute({ motorId }) {
      receivedMotorId = motorId;

      return {};
    }
  };

  const controller = new ServiceOrderController(
    createServiceOrder,
    {},
    {},
    {}
  );

  const req = {
    body: {
      motorId: 10
    }   
  };

  const res = {};

  const next = () => {};

  await controller.create(req, res, next);

  assert.equal(receivedMotorId, 10);
  assert.equal(typeof receivedMotorId, 'number');
});

test('ServiceOrderController.create - mengembalikan 201 ndan DTO setelah create', async () => {
  const resultFromUseCase = {
    id: 10,
    motorId: 3,
    state: 'DRAFT',
    diagnosis: 'Mesin Brebet'
  }; 

  const createServiceOrder = {
    async execute() {
      return resultFromUseCase
    }
  };

  const controller = new ServiceOrderController(
    createServiceOrder,
    {},
    {},
    {}
  );

  const req = {
    body: {
      motorId: 10
    }   
  };

  let receivedStatus = null;
  let receivedBody = null;

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.create(req, res, next);

  assert.equal(receivedStatus, 201);
  assert.equal(receivedBody, resultFromUseCase);
});

test('ServiceOrderController.create - meneruskan error ke next', async () => {
  const errorFromUseCase = new Error('Gagal create');

  const createServiceOrder = {
    async execute() {
      throw errorFromUseCase;
    }
  };

  const controller = new ServiceOrderController(
    createServiceOrder,
    {},
    {},
    {}
  );

  const req = {
    body: {
      motorId: 10
    }
  };

  const res = {
    status() {
      return this;
    },

    json() {}
  };

  let receivedError = null;

  const next = (error) => {
    receivedError = error;
  };

  await controller.create(req, res, next);

  assert.equal(receivedError, errorFromUseCase);
});

test('ServiceOrderController.create - menolak motorId 0', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const createServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    createServiceOrder,
    {},
    {},
    {}
  );

  const req = {
    body: {
      motorId: 0
    }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.create(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'motorId must be a positive integer'
  );
  assert.equal(useCaseCalled, false);
});

test('ServiceOrderController.create - menolak motorId negatif', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const createServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    createServiceOrder,
    {},
    {},
    {}
  );

  const req = {
    body: {
      motorId: -10 
      }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.create(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'motorId must be a positive integer'
  );
  assert.equal(useCaseCalled, false);
});

test('ServiceOrderController.create - menolak motorId string', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const createServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    createServiceOrder,
    {},
    {},
    {}
  );

  const req = {
    body: {
      motorId: '10' 
      }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.create(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'motorId must be a positive integer'
  );
  assert.equal(useCaseCalled, false);
});

test('ServiceOrderController.create - menolak motorId desimal', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const createServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    createServiceOrder,
    {},
    {},
    {}
  );

  const req = {
    body: {
      motorId: 10.5 
      }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.create(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'motorId must be a positive integer'
  );
  assert.equal(useCaseCalled, false);
});

test('ServiceOrderController.submit - meneruskan serviceOrderId sebagai integer', async () => {
  let receivedServiceOrderId = null;

  const submitServiceOrder = {
    async execute({ serviceOrderId }) {
      receivedServiceOrderId = serviceOrderId;

      return {};
    }
  };

  const controller = new ServiceOrderController(
    {},
    submitServiceOrder,
    {},
    {}
  );

  const req = {
    params: {
      id: '10'
    }
  };

  const res = {};

  const next = () => {};

  await controller.submit(req, res, next);

  assert.equal(receivedServiceOrderId, 10);
  assert.equal(typeof receivedServiceOrderId, 'number');
});

test('ServiceOrderController.submit - mengembalikan 200 dan DTO setelah submit', async () => {
  const resultFromUseCase = {
    id: 10,
    motorId: 3,
    state: 'WAITING_APPROVAL',
    diagnosis: 'Mesin brebet'
  };

  const submitServiceOrder = {
    async execute() {
      return resultFromUseCase;
    }
  };

  const controller = new ServiceOrderController(
    {},
    submitServiceOrder,
    {},
    {}
  );

  const req = {
    params: {
      id: '10'
    }
  };

  let receivedStatus = null;
  let receivedBody = null;

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.submit(req, res, next);

  assert.equal(receivedStatus, 200);
  assert.deepEqual(receivedBody, resultFromUseCase);
});

test('ServiceOrderController.submit - meneruskan error ke next', async () => {
  const errorFromUseCase = new Error('Gagal submit');

  const submitServiceOrder = {
    async execute() {
      throw errorFromUseCase;
    }
  };

  const controller = new ServiceOrderController(
    {},
    submitServiceOrder,
    {},
    {}
  );

  const req = {
    params: {
      id: '10'
    }
  };

  const res = {
    status() {
      return this;
    },

    json() {}
  };

  let receivedError = null;

  const next = (error) => {
    receivedError = error;
  };

  await controller.submit(req, res, next);

  assert.equal(receivedError, errorFromUseCase);
});

test('ServiceOrderController.submit - menolak serviceOrderId 0', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const submitServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    {},
    submitServiceOrder,
    {},
    {}
  );

  const req = {
    params: {
      id: '0'
    }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.submit(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'serviceOrderId must be a positive integer'
  );
  assert.equal(useCaseCalled, false);
});

test('ServiceOrderController.submit - menolak serviceOrderId negatif', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const submitServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    {},
    submitServiceOrder,
    {},
    {}
  );

  const req = {
    params: {
      id: '-5'
    }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.submit(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'serviceOrderId must be a positive integer'
  );
  assert.equal(useCaseCalled, false);
});

test('ServiceOrderController.approve - meneruskan serviceOrderId dan estimate IDs', async () => {
  let receivedServiceOrderId = null;
  let receivedApprovedEstimateServiceIds = null;
  let receivedApprovedEstimateWorkIds = null;
  let receivedApprovedEstimatePartIds = null;

  const approveServiceOrder = {
    async execute({
      serviceOrderId,
      approvedEstimateServiceIds,
      approvedEstimateWorkIds,
      approvedEstimatePartIds
    }) {
      receivedServiceOrderId = serviceOrderId;
      receivedApprovedEstimateServiceIds = approvedEstimateServiceIds;
      receivedApprovedEstimateWorkIds = approvedEstimateWorkIds;
      receivedApprovedEstimatePartIds = approvedEstimatePartIds;

      return {};
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    approveServiceOrder,
    {}
  );

  const req = {
    params: {
      id: '10'
    },
    body: {
      approvedEstimateServiceIds: [1,2],
      approvedEstimateWorkIds: [3],
      approvedEstimatePartIds: [4, 5]
    }
  };

  const res = {};

  const next = () => {};

  await controller.approve(req, res, next);

  assert.equal(receivedServiceOrderId, 10);
  assert.deepEqual(receivedApprovedEstimateServiceIds, [1, 2]);
  assert.deepEqual(receivedApprovedEstimateWorkIds, [3]);
  assert.deepEqual(receivedApprovedEstimatePartIds, [4, 5]);
});

test('ServiceOrderController.approve - mengembalikan 200 dan DTO hasil approve', async () => {
  const resultFromUseCase = {
    id: 10,
    motorId: 1,
    state: 'APPROVED',
    diagnosis: 'Mesin berisik'
  };

  const approveServiceOrder = {
    async execute() {
      return resultFromUseCase;
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    approveServiceOrder,
    {}
  );

  const req = {
    params: {
      id: '10'
    },
    body: {
      approvedEstimateServiceIds: [1,2],
      approvedEstimateWorkIds: [3],
      approvedEstimatePartIds: [4, 5]
    }
  };
 
  const res = {
    receivedStatus : null,
    receivedBody : null,

    status(statusCode) {
      this.receivedStatus = statusCode;
      return this;
    },

    json(body) {
      this.receivedBody = body;
      return this;
    }
  };

  const next = () => {};

  await controller.approve(req, res, next);

  assert.equal(res.receivedStatus, 200);
  assert.deepEqual(res.receivedBody, resultFromUseCase);
});

test('ServiceOrderController.approve - meneruskan error ke next', async () => {
  const errorFromUseCase = new Error('Gagal approve');
  errorFromUseCase.name = 'InvalidServiceOrderStateError'

  const approveServiceOrder = {
    async execute() {
      throw errorFromUseCase;
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    approveServiceOrder,
    {}
  );

  const req = {
    params: {
      id: '10'
    },
    body: {
      approvedEstimateServiceIds: [1,2],
      approvedEstimateWorkIds: [3],
      approvedEstimatePartIds: [4, 5]
    }
  };

  const res = {
    status() {
      return this;
    },

    json() {}
  };

  let receivedError = null;

  const next = (error) => {
    receivedError = error;
  };

  await controller.approve(req, res, next);

  assert.equal(receivedError, errorFromUseCase);
  assert.equal(receivedError.name, 'InvalidServiceOrderStateError')
});


test('ServiceOrderController.approve - menolak serviceOrderId tidak valid', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const approveServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    approveServiceOrder,
    {}
  );

  const req = {
    params: {
      id: 'abc'
    },
    body: {
      approvedEstimateServiceIds: [1,2],
      approvedEstimateWorkIds: [3],
      approvedEstimatePartIds: [4, 5]
    }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return this;
    }
  };

  const next = () => {};

  await controller.approve(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'serviceOrderId must be a positive integer'
  );
  assert.equal(useCaseCalled, false);
});

test('ServiceOrderController.approve - menolak ID estimate tidak valid(bukan array)', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const approveServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    approveServiceOrder,
    {}
  );

  const req = {
    params: {
      id: '1'
    },
    body: {
      approvedEstimateServiceIds: 'abc',
      approvedEstimateWorkIds: [3],
      approvedEstimatePartIds: [4, 5]
    }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return this;
    }
  };

  const next = () => {};

  await controller.approve(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'all estimate ID groups must be arrays'
  );
  assert.equal(useCaseCalled, false);
});

test('ServiceOrderController.approve - menggunakan array kosong sebagai default estimate', async () => {
  let receivedArguments = null;

  const approveServiceOrder = {
    async execute(argumentFromController) {
      receivedArguments = argumentFromController;
      return {}
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    approveServiceOrder,
    {}
  );

  const req = {
    params: {
      id: '1'
    },
    body: {}
  };

  const res = {
    status() {
      return this;
    },

    json() {
      return this;
    }
  };

  const next = () => {};

  await controller.approve(req, res, next);

  assert.deepEqual(receivedArguments, {
    serviceOrderId: 1,
    approvedEstimateServiceIds: [],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  })
});

test('ServiceOrderController.start - meneruskan serviceOrderId sebagai integer', async () => {
  let receivedServiceOrderId = null;

  const startServiceOrder = {
    async execute({ serviceOrderId }) {
      receivedServiceOrderId = serviceOrderId;

      return {};
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    {},
    startServiceOrder
  );

  const req = {
    params: {
      id: '10'
    }
  };

  const res = {};

  const next = () => {};

  await controller.start(req, res, next);

  assert.equal(receivedServiceOrderId, 10);
  assert.equal(typeof receivedServiceOrderId, 'number');
});

test('ServiceOrderController.start - mengembalikan 200 dan DTO setelah start', async () => {
  const resultFromUseCase = {
    id: 10,
    motorId: 3,
    state: 'IN_PROGRESS',
    diagnosis: 'Mesin brebet'
  };

  const startServiceOrder = {
    async execute() {
      return resultFromUseCase;
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    {},
    startServiceOrder
  );

  const req = {
    params: {
      id: '10'
    }
  };

  let receivedStatus = null;
  let receivedBody = null;

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.start(req, res, next);

  assert.equal(receivedStatus, 200);
  assert.deepEqual(receivedBody, resultFromUseCase);
});

test('ServiceOrderController.start - meneruskan error ke next', async () => {
  const errorFromUseCase = new Error('Gagal start');

  const startServiceOrder = {
    async execute() {
      throw errorFromUseCase;
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    {},
    startServiceOrder
  );

  const req = {
    params: {
      id: '10'
    }
  };

  const res = {
    status() {
      return this;
    },

    json() {}
  };

  let receivedError = null;

  const next = (error) => {
    receivedError = error;
  };

  await controller.start(req, res, next);

  assert.equal(receivedError, errorFromUseCase);
});

test('ServiceOrderController.start - menolak serviceOrderId 0', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const startServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    {},
    startServiceOrder
  );

  const req = {
    params: {
      id: '0'
    }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.start(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'serviceOrderId must be a positive integer'
  );
  assert.equal(useCaseCalled, false);
});

test('ServiceOrderController.start - menolak serviceOrderId negatif', async () => {
  let useCaseCalled = false;
  let receivedStatus = null;
  let receivedBody = null;

  const startServiceOrder = {
    async execute() {
      useCaseCalled = true;
      return {};
    }
  };

  const controller = new ServiceOrderController(
    {},
    {},
    {},
    startServiceOrder
  );

  const req = {
    params: {
      id: '-5'
    }
  };

  const res = {
    status(statusCode) {
      receivedStatus = statusCode;
      return this;
    },

    json(body) {
      receivedBody = body;
      return body;
    }
  };

  const next = () => {};

  await controller.start(req, res, next);

  assert.equal(receivedStatus, 400);
  assert.equal(
    receivedBody.message,
    'serviceOrderId must be a positive integer'
  );
  assert.equal(useCaseCalled, false);
});