import InvalidEstimateStateError from "./errors/InvalidEstimateStateError.js";

class EstimateService {
  constructor({
    serviceId,
    name,
    quantity,
    unitPrice
  }) {
    this.id = null;
    this.serviceId = serviceId;
    this.name = name;
    this.quantity = quantity;
    this.unitPrice = unitPrice;
    this.state = 'PENDING';
  };

  static reconstruct(data) {
    const estimateService = new EstimateService({
      serviceId: data.serviceId,
      name: data.name,
      quantity: data.quantity,
      unitPrice: data.unitPrice
    });

    estimateService.id = data.id;
    estimateService.state = data.state;

    return estimateService;
  };

  cancel() {
    if (this.state !== 'PENDING') {
      throw new InvalidEstimateStateError(
        'cancel',
        this.state
      )
    }

    this.state = 'CANCELLED'
  };

  approve() {
    if (this.state !== 'PENDING') {
      throw new InvalidEstimateStateError(
        'approve',
        this.state
      )
    }

    this.state = "APPROVED"
  };

  reject() {
    if (this.state !== 'PENDING') {
      throw new InvalidEstimateStateError(
        'reject',
        this.state
      )
    }

    this.state = "REJECTED"
  };

  update(changes) {
    if (this.state !== 'PENDING') {
      throw new InvalidEstimateStateError(
        'update',
        this.state
      );
    }

    if (changes.serviceId !== undefined) {
      this.serviceId = changes.serviceId;
    }

    if (changes.name !== undefined) {
      this.name = changes.name;
    }

    if (changes.quantity !== undefined) {
      this.quantity = changes.quantity;
    }

    if (changes.unitPrice !== undefined) {
      this.unitPrice = changes.unitPrice;
    }
  }

  assertCanDelete() {
    if (this.state !== 'PENDING') {
      throw new InvalidEstimateStateError(
        'delete',
        this.state
      );
    }
  }
}

export default EstimateService;