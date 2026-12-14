import ServiceOrderNotFoundError
    from "./errors/ServiceOrderNotFoundError.js";

class DeleteEstimate {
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

            serviceOrder.deleteEstimate(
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

export default DeleteEstimate;