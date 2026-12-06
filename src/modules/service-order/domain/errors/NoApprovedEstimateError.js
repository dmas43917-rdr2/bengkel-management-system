class NoApprovedEstimateError extends Error {
  constructor() {
    super('At least one estimate must be approved');
    this.name = 'NoApprovedEstimateError';
  }
}

export default NoApprovedEstimateError;