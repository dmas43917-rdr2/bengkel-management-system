class ServiceOrderController {
  constructor(
    createServiceOrder,
    submitServiceOrder,
    approveServiceOrder, 
    startServiceOrder
  ) {
    this.createServiceOrder = createServiceOrder;
    this.submitServiceOrder = submitServiceOrder;
    this.approveServiceOrder = approveServiceOrder;
    this.startServiceOrder =  startServiceOrder;
  }

  async create(req, res, next) {
    try {
      const { motorId } = req.body;

      if (!Number.isInteger(motorId) || motorId <= 0) {
        return res.status(400).json({
          message: 'motorId must be a positive integer'
        });
      }

      const result = await this.createServiceOrder.execute({
        motorId
      });

      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async submit(req, res, next) {
    try {
      const serviceOrderId = Number(req.params.id);

      if (!Number.isInteger(serviceOrderId) || serviceOrderId <= 0) {
        return res.status(400).json({
          message: 'serviceOrderId must be a positive integer'
        });
      }

      const result = await this.submitServiceOrder.execute({
        serviceOrderId
      });

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async approve(req, res, next) {
    try {
      const serviceOrderId = Number(req.params.id);
      const {
        approvedEstimateServiceIds = [],
        approvedEstimateWorkIds = [],
        approvedEstimatePartIds = []
      } = req.body ?? {}

      if (!Number.isInteger(serviceOrderId) || serviceOrderId <= 0) {
        return res.status(400).json({
          message: 'serviceOrderId must be a positive integer'
        });
      }

      const isValidEstimateIds = [
        approvedEstimateServiceIds,
        approvedEstimateWorkIds,
        approvedEstimatePartIds
      ].every(Array.isArray);

      if (!isValidEstimateIds) {
        return res.status(400).json({
          message: 'all estimate ID groups must be arrays'
        })
      }

      const result = await this.approveServiceOrder.execute({
        serviceOrderId,
        approvedEstimateServiceIds,
        approvedEstimateWorkIds,
        approvedEstimatePartIds
      });

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async start(req, res, next) {
    try {
      const serviceOrderId = Number(req.params.id);

      if (!Number.isInteger(serviceOrderId) || serviceOrderId <= 0) {
        return res.status(400).json({
          message: 'serviceOrderId must be a positive integer'
        });
      }

      const result = await this.startServiceOrder.execute({
        serviceOrderId
      });

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

export default ServiceOrderController;