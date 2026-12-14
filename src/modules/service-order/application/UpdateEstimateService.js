import ServiceOrderNotFoundError
    from "./errors/ServiceOrderNotFoundError.js";

class UpdateEstimateService {
    constructor(
        serviceOrderRepository,
        transactionManager
    ) {
        this.serviceOrderRepository = serviceOrderRepository;
        this.transactionManager = transactionManager;
    }
    async execute({
        serviceOrderId,
        estimateServiceId,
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

            const updatedEstimateService = serviceOrder.updateEstimateService(
                estimateServiceId,
                changes
            );

            await this.serviceOrderRepository.save(
                serviceOrder,
                tx
            );

            return {
                id: updatedEstimateService.id,
                serviceId: updatedEstimateService.serviceId,
                name: updatedEstimateService.name,
                quantity: updatedEstimateService.quantity,
                unitPrice: updatedEstimateService.unitPrice,
                state: updatedEstimateService.state
            };
        });
    }
}

export default UpdateEstimateService;