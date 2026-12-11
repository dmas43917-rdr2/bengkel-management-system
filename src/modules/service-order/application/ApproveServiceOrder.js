import ServiceOrderNotFoundError from './errors/ServiceOrderNotFoundError.js';


class ApproveServiceOrder {
  constructor(
    serviceOrderRepository,
    transactionManager
  ) {
    this.serviceOrderRepository = serviceOrderRepository;
    this.transactionManager = transactionManager;
  }

  async execute({
    serviceOrderId,
    approvedEstimateServiceIds,
    approvedEstimateWorkIds,
    approvedEstimatePartIds
  }) {
    return this.transactionManager.run(async (tx) => {
      const serviceOrder =
        await this.serviceOrderRepository.findByIdForEstimateManagement(
          serviceOrderId,
          tx
        );

      if (!serviceOrder) {
        throw new ServiceOrderNotFoundError(serviceOrderId);
      }

      serviceOrder.approve({
        approvedEstimateServiceIds,
        approvedEstimateWorkIds,
        approvedEstimatePartIds
      });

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

export default ApproveServiceOrder;