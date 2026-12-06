class ServiceOrderNotFoundError extends Error {
  constructor(serviceOrderId) {
    super(`ServiceOrder dengan id ${serviceOrderId} tidak ditemukan`);
    this.name = 'ServiceOrderNotFoundError';
  }
}

export default ServiceOrderNotFoundError;