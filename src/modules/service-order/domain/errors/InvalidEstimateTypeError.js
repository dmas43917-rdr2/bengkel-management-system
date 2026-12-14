class InvalidEstimateTypeError extends Error {
  constructor(type) {
    super(`Estimate with type ${type} is not valid`);
    this.name = 'InvalidEstimateTypeError';
  }
}

export default InvalidEstimateTypeError;