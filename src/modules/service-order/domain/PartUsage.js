class PartUsage {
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
  }

  static reconstruct(data) {
    const partUsage = new PartUsage({
      sparePartId: data.sparePartId,
      name: data.name,
      quantity: data.quantity,
      unitPrice: data.unitPrice
    });

    partUsage.id = data.id;
    partUsage.state = data.state;

    return partUsage;
  }
}

export default PartUsage;