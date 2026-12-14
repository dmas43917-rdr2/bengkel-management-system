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

  update(changes) {
    if (this.state !== 'PENDING') {
      throw new InvalidEstimateStateError(
        'update',
        this.state
      );
    }

    if (changes.sparePartId !== undefined) {
      this.sparePartId = changes.sparePartId;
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

export default EstimatePart;