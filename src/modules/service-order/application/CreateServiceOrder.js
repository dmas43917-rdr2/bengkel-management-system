import ServiceOrder from '../domain/ServiceOrder.js';
import MotorNotFoundError from './errors/MotorNotFoundError.js';

class CreateServiceOrder {
  constructor(motorRepository, serviceOrderRepository) {
    this.motorRepository = motorRepository;
    this.serviceOrderRepository = serviceOrderRepository;
  }

  async execute({ motorId }) {
    const motor = await this.motorRepository.findById(motorId);

    if (!motor) {
      throw new MotorNotFoundError(motorId);
    }

    const serviceOrder = new ServiceOrder(motorId);

    await this.serviceOrderRepository.save(serviceOrder);

    return {
      id: serviceOrder.id,
      motorId: serviceOrder.motorId,
      state: serviceOrder.state,
      diagnosis: serviceOrder.diagnosis,
      createdAt: serviceOrder.createdAt
    };
    
  }
}

export default CreateServiceOrder;