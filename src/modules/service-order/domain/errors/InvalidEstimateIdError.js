class InvalidEstimateIdError extends Error {
  constructor(group, estimateId) {
    super(`Invalid ID in ${group}: ${estimateId}. ID must be a positive integer.`);
    this.name = 'InvalidEstimateIdError';
  }
}

export default InvalidEstimateIdError;
