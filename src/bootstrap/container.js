import PostgresMotorRepository from '../modules/service-order/infrastructure/persistence/PostgresMotorRepository.js';
import PostgresServiceOrderRepository from '../modules/service-order/infrastructure/persistence/PostgresServiceOrderRepository.js';

import CreateServiceOrder from '../modules/service-order/application/CreateServiceOrder.js';
import ServiceOrderController from '../modules/service-order/interfaces/ServiceOrderController.js';

import PostgresTransactionManager from
  '../modules/service-order/infrastructure/persistence/PostgresTransactionManager.js';

import StartServiceOrder from
  '../modules/service-order/application/StartServiceOrder.js';

import SubmitServiceOrder from 
  '../modules/service-order/application/SubmitServiceOrder.js';

class Container {
  constructor(pool) {
    const transactionManager = new PostgresTransactionManager(pool);
    const motorRepository = new PostgresMotorRepository(pool);
    const serviceOrderRepository = new PostgresServiceOrderRepository(pool);

    const createServiceOrder = new CreateServiceOrder(
      motorRepository,
      serviceOrderRepository
    );

    const submitServiceOrder = new SubmitServiceOrder(
      serviceOrderRepository,
      transactionManager
    );

    const startServiceOrder = new StartServiceOrder(
      serviceOrderRepository,
      transactionManager
    );

    this.serviceOrderController = 
      new ServiceOrderController(
        createServiceOrder,
        submitServiceOrder,
        startServiceOrder
      );
  }
}

export default Container;