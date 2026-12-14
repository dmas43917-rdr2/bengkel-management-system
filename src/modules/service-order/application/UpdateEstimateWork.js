import ServiceOrderNotFoundError
    from "./errors/ServiceOrderNotFoundError.js";

class UpdateEstimateWork {
    constructor(
        serviceOrderRepository,
        transactionManager
    ) {
        this.serviceOrderRepository = serviceOrderRepository;
        this.transactionManager = transactionManager;
    }
    async execute({
        serviceOrderId,
        estimateWorkId,
        changes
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

            const updatedEstimateWork = serviceOrder.updateEstimateWork(
                estimateWorkId,
                changes
            );

            await this.serviceOrderRepository.save(
                serviceOrder,
                tx
            );

            return {
                id: updatedEstimateWork.id,
                name: updatedEstimateWork.name,
                quantity: updatedEstimateWork.quantity,
                unitPrice: updatedEstimateWork.unitPrice,
                state: updatedEstimateWork.state
            };
        });
    }
}

export default UpdateEstimateWork;