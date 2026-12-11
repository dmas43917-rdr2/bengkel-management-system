import ServiceOrderNotFoundError
    from "./errors/ServiceOrderNotFoundError.js";

class AddEstimateWork {
    constructor(
        serviceOrderRepository,
        transactionManager
    ) {
        this.serviceOrderRepository = serviceOrderRepository;
        this.transactionManager = transactionManager;
    }

    async execute({ serviceOrderId, estimateWork }) {
        return this.transactionManager.run(async (tx) => {
            const serviceOrder =
                await this.serviceOrderRepository.findByIdForEstimateManagement(
                    serviceOrderId,
                    tx
                );

            if (!serviceOrder) {
                throw new ServiceOrderNotFoundError(serviceOrderId);
            }

            const newEstimateWork = serviceOrder.addEstimateWork(estimateWork);

            await this.serviceOrderRepository.save(
                serviceOrder,
                tx
            );

            return {
                id: newEstimateWork.id,
                name: newEstimateWork.name,
                quantity: newEstimateWork.quantity,
                unitPrice: newEstimateWork.unitPrice,
                state: newEstimateWork.state
            };
        });
    }
}

export default AddEstimateWork;