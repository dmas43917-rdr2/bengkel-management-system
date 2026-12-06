class InvalidEstimateStateError extends Error {
  constructor(operation, state) {
    super(
      `Cannot ${operation} estimate while it is in ${state} state`
    );

    this.name = 'InvalidEstimateStateError';
  }
}

export default InvalidEstimateStateError;