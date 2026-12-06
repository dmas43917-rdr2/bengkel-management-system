import InvalidEstimateStateError 
  from "./errors/InvalidEstimateStateError.js";

class EstimateWork {
  constructor({
    name,
    quantity,
    unitPrice
  }) {
    this.id = null;
    this.name = name;
    this.quantity = quantity;
    this.unitPrice = unitPrice;
    this.state = 'PENDING';
  };

  static reconstruct(data) {
    const estimateWork = new EstimateWork({
      name: data.name,
      quantity: data.quantity,
      unitPrice: data.unitPrice
    });

    estimateWork.id = data.id;
    estimateWork.state = data.state;

    return estimateWork;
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
}

export default EstimateWork;