import assert from 'node:assert/strict';
import { test } from 'node:test';

import createServiceOrderRoute from
  '../../../../src/modules/service-order/interfaces/serviceOrderRoutes.js';

test('serviceOrderRoutes - meneruskan POST create ke controller.create', () => {
  let called = false;

  const serviceOrderController = {
    create() {
      called = true;
    }
  };

  const router = createServiceOrderRoute(
    serviceOrderController
  );

  const createRoute = router.stack.find(
    layer =>
      layer.route &&
      layer.route.path === '/service-orders'
  );

  assert.ok(createRoute);
  assert.equal(createRoute.route.methods.post, true);

  const handler = createRoute.route.stack[0].handle;

  handler({}, {}, () => {});

  assert.equal(called, true);
});

test('serviceOrderRoutes - meneruskan POST submit ke controller.submit', () => {
  let called = false;

  const serviceOrderController = {
    submit() {
      called = true;
    }
  };

  const router = createServiceOrderRoute(
    serviceOrderController
  );

  const submitRoute = router.stack.find(
    layer =>
      layer.route &&
      layer.route.path === '/service-orders/:id/submit'
  );

  assert.ok(submitRoute);
  assert.equal(submitRoute.route.methods.post, true);

  const handler = submitRoute.route.stack[0].handle;

  handler({}, {}, () => {});

  assert.equal(called, true);
});

test('serviceOrderRoutes - meneruskan POST approve ke controller.approve', () => {
  let called = false;

  const serviceOrderController = {
    approve() {
      called = true;
    }
  };

  const router = createServiceOrderRoute(
    serviceOrderController
  );

  const approveRoute = router.stack.find(
    layer =>
      layer.route &&
      layer.route.path === '/service-orders/:id/approve'
  );

  assert.ok(approveRoute);
  assert.equal(approveRoute.route.methods.post, true);

  const handler = approveRoute.route.stack[0].handle;

  handler({}, {}, () => {});

  assert.equal(called, true);
});

test('serviceOrderRoutes - meneruskan POST start ke controller.start', () => {
  let called = false;

  const serviceOrderController = {
    start() {
      called = true;
    }
  };

  const router = createServiceOrderRoute(
    serviceOrderController
  );

  const startRoute = router.stack.find(
    layer =>
      layer.route &&
      layer.route.path === '/service-orders/:id/start'
  );

  assert.ok(startRoute);
  assert.equal(startRoute.route.methods.post, true);

  const handler = startRoute.route.stack[0].handle;

  handler({}, {}, () => {});

  assert.equal(called, true);
});