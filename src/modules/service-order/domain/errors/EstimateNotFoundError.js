class EstimateNotFoundError extends Error {
  constructor(estimateId) {
    super(`Estimate dengan id ${estimateId} tidak ditemukan`);
    this.name = 'EstimateNotFoundError';
  }
}

export default EstimateNotFoundError;