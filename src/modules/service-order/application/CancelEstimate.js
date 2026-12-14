import ServiceOrderNotFoundError
    from "./errors/ServiceOrderNotFoundError.js";

class CancelEstimate {
    constructor(
        serviceOrderRepository,
        transactionManager
    ) {
        this.serviceOrderRepository = serviceOrderRepository;
        this.transactionManager = transactionManager;
    }
    async execute({
        serviceOrderId,
        type,
        estimateId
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

            serviceOrder.cancelEstimate(
                type,
                estimateId
            );

            await this.serviceOrderRepository.save(
                serviceOrder,
                tx
            );
        });
    }
}

export default CancelEstimate;