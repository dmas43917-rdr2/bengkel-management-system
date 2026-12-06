class MotorNotFoundError extends Error {
  constructor(motorId) {
    super(`Motor with id ${motorId} not found`);
    this.name = 'MotorNotFoundError';
  }
}

export default MotorNotFoundError;