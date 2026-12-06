import express from 'express';

import createServiceOrderRoute from './modules/service-order/interfaces/serviceOrderRoutes.js';
import errorHandler from './modules/service-order/interfaces/http/errorHandler.js';

const createApp = (container) => {
  const app = express();

  app.use(express.json());

  app.use(
    createServiceOrderRoute(
      container.serviceOrderController
    )
  );

  app.use(errorHandler);

  return app;
};

export default createApp;