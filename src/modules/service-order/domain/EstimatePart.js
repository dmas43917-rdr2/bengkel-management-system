import InvalidEstimateStateError from "./errors/InvalidEstimateStateError.js";

class EstimatePart {
  constructor({
    sparePartId,
    name,
    quantity,
    unitPrice
  }) {
    this.id = null;
    this.sparePartId = sparePartId;
    this.name = name;
    this.quantity = quantity;
    this.unitPrice = unitPrice;
    this.state = 'PENDING';
  };

  static reconstruct(data) {
    const estimatePart = new EstimatePart({
      sparePartId: data.sparePartId,
      name: data.name,
      quantity: data.quantity,
      unitPrice: data.unitPrice
    });

    estimatePart.id = data.id;
    estimatePart.state = data.state;

    return estimatePart;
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

export default EstimatePart;