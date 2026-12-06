class InvalidServiceOrderStateError extends Error {
  constructor(action, currentState) {
    super(
      `Cannot perform ${action} when ServiceOrder is in ${currentState} state`
    );
    this.name = 'InvalidServiceOrderStateError';
  }
}

export default InvalidServiceOrderStateError;