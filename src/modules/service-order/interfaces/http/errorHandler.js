const errorHandler = (error, req, res, next) => {
  if (
    error.name === 'MotorNotFoundError' ||
    error.name === 'ServiceOrderNotFoundError'
  ) {
    return res.status(404).json({
      message: error.message
    });
  }

  if (error.name === 'InvalidServiceOrderStateError') {
    return res.status(409).json({
      message: error.message
    });
  }

  if (
    error.name === 'InvalidEstimateIdError' ||
    error.name === 'InvalidEstimateError' ||
    error.name === 'NoApprovedEstimateError' ||
    error.name === 'InvalidEstimateStateError'
  ) {
  return res.status(400).json({
    message: error.message
  });
}

  console.error(error);

  return res.status(500).json({
    message: 'Internal server error'
  });
};

export default errorHandler;

