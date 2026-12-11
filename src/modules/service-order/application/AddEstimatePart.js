import ServiceOrderNotFoundError
    from "./errors/ServiceOrderNotFoundError.js";

class AddEstimatePart {
    constructor(
        serviceOrderRepository,
        transactionManager
    ) {
        this.serviceOrderRepository = serviceOrderRepository;
        this.transactionManager = transactionManager;
    }
    async execute({
        serviceOrderId,
        estimatePart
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

            const newEstimatePart = serviceOrder.addEstimatePart(
                estimatePart
            );

            await this.serviceOrderRepository.save(
                serviceOrder,
                tx
            );

            return {
                id: newEstimatePart.id,
                sparePartId: newEstimatePart.sparePartId,
                name: newEstimatePart.name,
                quantity: newEstimatePart.quantity,
                unitPrice: newEstimatePart.unitPrice,
                state: newEstimatePart.state
            };
        });
    }
}

export default AddEstimatePart;

