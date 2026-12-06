import test from 'node:test';
import assert from 'node:assert/strict';

import CreateServiceOrder 
  from '../../../../src/modules/service-order/application/CreateServiceOrder.js';

import FakeMotorRepository 
  from '../../../fakes/FakeMotorRepository.js';

import ServiceOrderController 
  from '../../../../src/modules/service-order/interfaces/ServiceOrderController.js';

import FakeCreateServiceOrder 
  from '../../../fakes/FakeCreateServiceOrder.js';

test('CreateServiceOrder - motor ditemukan', async () => {
  const motorRepository = new FakeMotorRepository({
    id: 1,
    model: 'Honda Beat'
  });

  const serviceOrderRepository = {
    async save(serviceOrder) {
      serviceOrder.id = 1;
      serviceOrder.createdAt = new Date();

      return serviceOrder;
    }
  };

  const createServiceOrder = new CreateServiceOrder(
    motorRepository,
    serviceOrderRepository
  );

  const result = await createServiceOrder.execute({
    motorId: 1
  });

  assert.equal(result.motorId, 1);
  assert.equal(result.state, 'DRAFT');
});

test('CreateServiceOrder - motor tidak ditemukan', async () => {
  const motorRepository = new FakeMotorRepository();

  const serviceOrderRepository = {
    async save(serviceOrder) {
      serviceOrder.id = 1;
      serviceOrder.createdAt = new Date();

      return serviceOrder;
    }
  };

  const createServiceOrder = new CreateServiceOrder(
    motorRepository,
    serviceOrderRepository
  );

  await assert.rejects(
    createServiceOrder.execute({
      motorId: 999
    }),
    {
      name: 'MotorNotFoundError'
    }
  );
});

test('ServiceOrderController - motorId bukan integer', async () => {
  const fakeCreateServiceOrder = new FakeCreateServiceOrder();
  const controller = new ServiceOrderController(fakeCreateServiceOrder);

  const req = {
    body: {
      motorId: '1'
    }
  };

  const res = {
    statusCode: null,
    body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    }
  };

  const next = () => {};

  await controller.create(req, res, next);

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, {
    message: 'motorId must be a positive integer'
  });

  assert.equal(fakeCreateServiceOrder.executeCalled, false);
});

test('ServiceOrderController - motorId valid', async () => {
  const fakeCreateServiceOrder = new FakeCreateServiceOrder({
    id: 1,
    motorId: 1,
    state: 'DRAFT',
    diagnosis: null,
    createdAt: new Date()
  });

  const controller = new ServiceOrderController(fakeCreateServiceOrder);

  const req = {
    body: {
      motorId: 1
    }
  };

  const res = {
    statusCode: null,
    body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    }
  };

  const next = () => {};

  await controller.create(req, res, next);

  assert.equal(res.statusCode, 201);

  assert.deepEqual(res.body, {
    id: 1,
    motorId: 1,
    state: 'DRAFT',
    diagnosis: null,
    createdAt: res.body.createdAt
  });

  assert.deepEqual(fakeCreateServiceOrder.executeInput, {
    motorId: 1
  });
});