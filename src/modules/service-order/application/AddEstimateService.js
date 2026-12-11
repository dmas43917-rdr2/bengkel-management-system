import ServiceOrderNotFoundError
    from "./errors/ServiceOrderNotFoundError.js";

class AddEstimateService {
    constructor(
        serviceOrderRepository,
        transactionManager
    ) {
        this.serviceOrderRepository = serviceOrderRepository;
        this.transactionManager = transactionManager;
    }
    async execute({
        serviceOrderId,
        estimateService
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

            const newEstimateService = serviceOrder.addEstimateService(
                estimateService
            );

            await this.serviceOrderRepository.save(
                serviceOrder,
                tx
            );

            return {
                id: newEstimateService.id,
                serviceId: newEstimateService.serviceId,
                name: newEstimateService.name,
                quantity: newEstimateService.quantity,
                unitPrice: newEstimateService.unitPrice,
                state: newEstimateService.state
            };
        });
    }
}

export default AddEstimateService;

