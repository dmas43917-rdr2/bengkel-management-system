import express from 'express';

const createServiceOrderRoute = (serviceOrderController) => {
  const router = express.Router();

  router.post('/service-orders', (req, res, next) =>
    serviceOrderController.create(req, res, next)
  );

  router.post('/service-orders/:id/submit', (req, res, next) =>
    serviceOrderController.submit(req, res, next)
  );

  router.post('/service-orders/:id/approve', (req, res, next) =>
    serviceOrderController.approve(req, res, next)
  );

  router.post('/service-orders/:id/start', (req, res, next) =>
    serviceOrderController.start(req, res, next)
  );

  return router;
};

export default createServiceOrderRoute;