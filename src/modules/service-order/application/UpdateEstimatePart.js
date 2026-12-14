import ServiceOrderNotFoundError
    from "./errors/ServiceOrderNotFoundError.js";

class UpdateEstimatePart {
    constructor(
        serviceOrderRepository,
        transactionManager
    ) {
        this.serviceOrderRepository = serviceOrderRepository;
        this.transactionManager = transactionManager;
    }
    async execute({
        serviceOrderId,
        estimatePartId,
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

            const updatedEstimatePart = serviceOrder.updateEstimatePart(
                estimatePartId,
                changes
            );

            await this.serviceOrderRepository.save(
                serviceOrder,
                tx
            );

            return {
                id: updatedEstimatePart.id,
                sparePartId: updatedEstimatePart.sparePartId,
                name: updatedEstimatePart.name,
                quantity: updatedEstimatePart.quantity,
                unitPrice: updatedEstimatePart.unitPrice,
                state: updatedEstimatePart.state
            };
        });
    }
}

export default UpdateEstimatePart;