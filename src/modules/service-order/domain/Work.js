class Work {
  constructor({
    serviceId = null,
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
  }

  static reconstruct(data) {
    const work = new Work({
      serviceId: data.serviceId,
      name: data.name,
      quantity: data.quantity,
      unitPrice: data.unitPrice
    });

    work.id = data.id;
    work.state = data.state;

    return work;
  }
}

export default Work;