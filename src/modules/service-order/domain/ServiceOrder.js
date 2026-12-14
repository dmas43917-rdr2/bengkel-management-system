import InvalidServiceOrderStateError
  from './errors/InvalidServiceOrderStateError.js';

import InvalidEstimateError
  from './errors/InvalidEstimateError.js';

import InvalidEstimateIdError
  from './errors/InvalidEstimateIdError.js';

import InvalidEstimateStateError
  from './errors/InvalidEstimateStateError.js';


import NoApprovedEstimateError
  from './errors/NoApprovedEstimateError.js';

import EstimateNotFoundError
  from './errors/EstimateNotFoundError.js';

import InvalidEstimateTypeError
  from './errors/InvalidEstimateTypeError.js';

import Work from './Work.js';
import PartUsage from './PartUsage.js';
import EstimateService from './EstimateService.js';
import EstimateWork from './EstimateWork.js';
import EstimatePart from './EstimatePart.js';


class ServiceOrder {
  constructor(motorId) {
    this.id = null;
    this.motorId = motorId;
    this.state = 'DRAFT';
    this.diagnosis = null;
    this.createdAt = null;

    this.estimateServices = [];
    this.estimateWorks = [];
    this.estimateParts = [];

    this.works = [];
    this.partUsages = [];
  }

  static reconstruct(data) {
    const serviceOrder = new ServiceOrder(data.motorId);

    serviceOrder.id = data.id;
    serviceOrder.state = data.state;
    serviceOrder.diagnosis = data.diagnosis;
    serviceOrder.createdAt = data.createdAt;

    serviceOrder.estimateServices =
      data.estimateServices.map(estimate =>
        EstimateService.reconstruct(estimate)
      );

    serviceOrder.estimateWorks =
      data.estimateWorks.map(estimate =>
        EstimateWork.reconstruct(estimate)
      );

    serviceOrder.estimateParts =
      data.estimateParts.map(estimate =>
        EstimatePart.reconstruct(estimate)
      );

    serviceOrder.works =
      data.works.map(work =>
        Work.reconstruct(work)
      );

    serviceOrder.partUsages =
      data.partUsages.map(partUsage =>
        PartUsage.reconstruct(partUsage)
      );

    return serviceOrder;
  };

  submitForApproval() {
    if (this.state !== 'DRAFT') {
      throw new InvalidServiceOrderStateError(
        'submitForApproval',
        this.state
      );
    };

    this.state = 'WAITING_APPROVAL';
  };

  reject() {
    if (this.state !== 'WAITING_APPROVAL') {
      throw new InvalidServiceOrderStateError(
        'reject',
        this.state
      );
    };

    this.state = 'REJECTED';
  };

  approve({
    approvedEstimateServiceIds,
    approvedEstimateWorkIds,
    approvedEstimatePartIds
  }) {
    if (this.state !== 'WAITING_APPROVAL') {
      throw new InvalidServiceOrderStateError(
        'approve',
        this.state
      );
    };

    const validateIds = (ids, group) => {
      if (!Array.isArray(ids)) {
        throw new InvalidEstimateIdError(group, ids);
      }

      for (const id of ids) {
        if (!Number.isInteger(id) || id <= 0) {
          throw new InvalidEstimateIdError(group, id);
        }
      }
    };

    validateIds(
      approvedEstimateServiceIds,
      'approvedEstimateServiceIds'
    );

    validateIds(
      approvedEstimateWorkIds,
      'approvedEstimateWorkIds'
    );

    validateIds(
      approvedEstimatePartIds,
      'approvedEstimatePartIds'
    );

    const estimateServiceIds = new Set(
      this.estimateServices.map(estimate => estimate.id)
    );

    for (const id of approvedEstimateServiceIds) {
      if (!estimateServiceIds.has(id)) {
        throw new InvalidEstimateError(id);
      }
    }

    const estimateWorkIds = new Set(
      this.estimateWorks.map(estimate => estimate.id)
    );

    for (const id of approvedEstimateWorkIds) {
      if (!estimateWorkIds.has(id)) {
        throw new InvalidEstimateError(id);
      }
    }

    const estimatePartIds = new Set(
      this.estimateParts.map(estimate => estimate.id)
    );

    for (const id of approvedEstimatePartIds) {
      if (!estimatePartIds.has(id)) {
        throw new InvalidEstimateError(id);
      }
    }

    const totalApprovedEstimates =
      approvedEstimateServiceIds.length +
      approvedEstimateWorkIds.length +
      approvedEstimatePartIds.length;

    if (totalApprovedEstimates === 0) {
      throw new NoApprovedEstimateError();
    }

    for (const id of approvedEstimateServiceIds) {
      const estimate = this.estimateServices.find(
        estimate => estimate.id === id
      );

      if (estimate.state !== 'PENDING') {
        throw new InvalidEstimateStateError(
          'approve',
          estimate.state
        );
      }
    }

    for (const id of approvedEstimateWorkIds) {
      const estimate = this.estimateWorks.find(
        estimate => estimate.id === id
      );

      if (estimate.state !== 'PENDING') {
        throw new InvalidEstimateStateError(
          'approve',
          estimate.state
        );
      }
    }

    for (const id of approvedEstimatePartIds) {
      const estimate = this.estimateParts.find(
        estimate => estimate.id === id
      );

      if (estimate.state !== 'PENDING') {
        throw new InvalidEstimateStateError(
          'approve',
          estimate.state
        );
      }
    }

    const approvedEstimateServiceIdSet =
      new Set(approvedEstimateServiceIds);

    for (const estimate of this.estimateServices) {
      if (estimate.state !== 'PENDING') {
        continue;
      }

      const isApproved = approvedEstimateServiceIdSet.has(estimate.id);

      if (isApproved) {
        estimate.approve();
        const work = new Work({
          serviceId: estimate.serviceId,
          name: estimate.name,
          quantity: estimate.quantity,
          unitPrice: estimate.unitPrice
        });

        this.works.push(work);
      } else {
        estimate.reject();
      }
    }

    const approvedEstimateWorkIdSet =
      new Set(approvedEstimateWorkIds);

    for (const estimate of this.estimateWorks) {
      if (estimate.state !== 'PENDING') {
        continue;
      }

      const isApproved = approvedEstimateWorkIdSet.has(estimate.id);

      if (isApproved) {
        estimate.approve();
        const work = new Work({
          serviceId: null,
          name: estimate.name,
          quantity: estimate.quantity,
          unitPrice: estimate.unitPrice
        });

        this.works.push(work);
      } else {
        estimate.reject();
      }
    }

    const approvedEstimatePartIdSet =
      new Set(approvedEstimatePartIds);

    for (const estimate of this.estimateParts) {
      if (estimate.state !== 'PENDING') {
        continue;
      }

      const isApproved = approvedEstimatePartIdSet.has(estimate.id);

      if (isApproved) {
        estimate.approve();
        const partUsage = new PartUsage({
          sparePartId: estimate.sparePartId,
          name: estimate.name,
          quantity: estimate.quantity,
          unitPrice: estimate.unitPrice
        });

        this.partUsages.push(partUsage);
      } else {
        estimate.reject();
      }
    }

    this.state = 'APPROVED';
  };

  start() {
    if (this.state !== 'APPROVED') {
      throw new InvalidServiceOrderStateError(
        'start',
        this.state
      );
    }

    this.state = 'IN_PROGRESS';

    for (const work of this.works) {
      if (work.state === 'PENDING') {
        work.state = 'IN_PROGRESS';
      }
    }
  };

  addEstimateService(estimateServiceIn) {
    if (this.state !== 'DRAFT' && this.state !== 'WAITING_APPROVAL') {
      throw new InvalidServiceOrderStateError(
        'addEstimateService',
        this.state
      );
    }

    const estimateService = new EstimateService({
      serviceId: estimateServiceIn.serviceId,
      name: estimateServiceIn.name,
      quantity: estimateServiceIn.quantity,
      unitPrice: estimateServiceIn.unitPrice
    });

    this.estimateServices.push(estimateService);

    return estimateService
  };

  addEstimateWork(estimateWorkIn) {
    if (this.state !== 'DRAFT' && this.state !== 'WAITING_APPROVAL') {
      throw new InvalidServiceOrderStateError(
        'addEstimateWork',
        this.state
      );
    }

    const estimateWork = new EstimateWork({
      name: estimateWorkIn.name,
      quantity: estimateWorkIn.quantity,
      unitPrice: estimateWorkIn.unitPrice
    });

    this.estimateWorks.push(estimateWork);

    return estimateWork
  };

  addEstimatePart(estimatePartIn) {
    if (this.state !== 'DRAFT' && this.state !== 'WAITING_APPROVAL') {
      throw new InvalidServiceOrderStateError(
        'addEstimatePart',
        this.state
      );
    }

    const estimatePart = new EstimatePart({
      sparePartId: estimatePartIn.sparePartId,
      name: estimatePartIn.name,
      quantity: estimatePartIn.quantity,
      unitPrice: estimatePartIn.unitPrice
    });

    this.estimateParts.push(estimatePart);

    return estimatePart
  };

  updateEstimateService(estimateServiceId, changes) {
    if (this.state !== 'DRAFT') {
      throw new InvalidServiceOrderStateError(
        'updateEstimateService',
        this.state
      );
    }

    const estimateService = this.estimateServices.find(
      (estimate) => estimate.id === estimateServiceId
    );

    if (!estimateService) {
      throw new EstimateNotFoundError(estimateServiceId)
    }

    estimateService.update(changes);

    return estimateService;
  }

  updateEstimateWork(estimateWorkId, changes) {
    if (this.state !== 'DRAFT') {
      throw new InvalidServiceOrderStateError(
        'updateEstimateWork',
        this.state
      );
    }

    const estimateWork = this.estimateWorks.find(
      (estimate) => estimate.id === estimateWorkId
    );

    if (!estimateWork) {
      throw new EstimateNotFoundError(estimateWorkId)
    }

    estimateWork.update(changes);

    return estimateWork;
  }

  updateEstimatePart(estimatePartId, changes) {
    if (this.state !== 'DRAFT') {
      throw new InvalidServiceOrderStateError(
        'updateEstimatePart',
        this.state
      );
    }

    const estimatePart = this.estimateParts.find(
      (estimate) => estimate.id === estimatePartId
    );

    if (!estimatePart) {
      throw new EstimateNotFoundError(estimatePartId)
    }

    estimatePart.update(changes);

    return estimatePart;
  }

  deleteEstimate(type, estimateId) {
    if (this.state !== 'DRAFT') {
      throw new InvalidServiceOrderStateError(
        'deleteEstimate',
        this.state
      );
    }

    let collection;

    if (type === 'service') {
      collection = this.estimateServices;
    } else if (type === 'work') {
      collection = this.estimateWorks;
    } else if (type === 'part') {
      collection = this.estimateParts;
    } else {
      throw new InvalidEstimateTypeError(type);

    }

    const index = collection.findIndex(
      estimate => estimate.id === estimateId
    );

    if (index === -1) {
      throw new EstimateNotFoundError(estimateId)
    }

    const estimate = collection[index];

    estimate.assertCanDelete()

    collection.splice(index, 1);
  }

  cancelEstimate(type, estimateId) {
    if (this.state !== 'WAITING_APPROVAL') {
      throw new InvalidServiceOrderStateError(
        'cancelEstimate',
        this.state
      );
    }

    let collection;

    if (type === 'service') {
      collection = this.estimateServices;
    } else if (type === 'work') {
      collection = this.estimateWorks;
    } else if (type === 'part') {
      collection = this.estimateParts;
    } else {
      throw new InvalidEstimateTypeError(type);

    }

    const index = collection.findIndex(
      estimate => estimate.id === estimateId
    );

    if (index === -1) {
      throw new EstimateNotFoundError(estimateId);
    }

    const estimate = collection[index];

    estimate.cancel();
  }
}

export default ServiceOrder;