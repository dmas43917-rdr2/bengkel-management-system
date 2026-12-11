import ServiceOrderNotFoundError from './errors/ServiceOrderNotFoundError.js';

class SubmitServiceOrder {
  constructor(
    serviceOrderRepository,
    transactionManager
  ) {
    this.serviceOrderRepository = serviceOrderRepository;
    this.transactionManager = transactionManager;
  }

  async execute({ serviceOrderId }) {
    return this.transactionManager.run(async (tx) => {
      const serviceOrder =
        await this.serviceOrderRepository.findByIdForEstimateManagement(
          serviceOrderId,
          tx
        );

      if (!serviceOrder) {
        throw new ServiceOrderNotFoundError(serviceOrderId);
      }

      serviceOrder.submitForApproval();

      await this.serviceOrderRepository.save(
        serviceOrder,
        tx
      );

      return {
        id: serviceOrder.id,
        motorId: serviceOrder.motorId,
        state: serviceOrder.state,
        diagnosis: serviceOrder.diagnosis
      };
    });
  }
}

export default SubmitServiceOrder;