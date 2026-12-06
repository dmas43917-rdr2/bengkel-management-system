class InvalidEstimateError extends Error {
  constructor(estimateId) {
    super(`Estimate with id ${estimateId} is not valid`);
    this.name = 'InvalidEstimateError';
  }
}

export default InvalidEstimateError;