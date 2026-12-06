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

    const savedServiceOrder = await this.serviceOrderRepository.save(serviceOrder);

    return {
      id: savedServiceOrder.id,
      motorId: savedServiceOrder.motorId,
      state: savedServiceOrder.state,
      diagnosis: savedServiceOrder.diagnosis,
      createdAt: savedServiceOrder.createdAt
    };
    
  }
}

export default CreateServiceOrder;