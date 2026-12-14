import test from 'node:test';
import assert from 'node:assert/strict';

import ServiceOrder from
  '../../../../src/modules/service-order/domain/ServiceOrder.js';

import EstimateService from
  '../../../../src/modules/service-order/domain/EstimateService.js';

import EstimateWork from
  '../../../../src/modules/service-order/domain/EstimateWork.js';

import EstimatePart from
  '../../../../src/modules/service-order/domain/EstimatePart.js';

import Work from
  '../../../../src/modules/service-order/domain/Work.js';

import PartUsage from
  '../../../../src/modules/service-order/domain/PartUsage.js';

test('ServiceOrder - submitForApproval dari DRAFT', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
});

test('ServiceOrder - submitForApproval bukan dari DRAFT', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  assert.throws(
    () => serviceOrder.submitForApproval(),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );
});

test('ServiceOrder - reject dari WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();
  serviceOrder.reject();

  assert.equal(serviceOrder.state, 'REJECTED');
});

test('ServiceOrder - reject bukan dari WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  assert.throws(
    () => serviceOrder.reject(),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );
});

test('ServiceOrder - approve bukan dari WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  assert.throws(
    () => serviceOrder.approve({}),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );
});

test('ServiceOrder - approve dengan estimate ID bukan array', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];


  assert.throws(
    () => serviceOrder.approve({
      approvedEstimateServiceIds: '1',
      approvedEstimateWorkIds: [],
      approvedEstimatePartIds: []
    }),
    {
      name: 'InvalidEstimateIdError'
    }
  );

  assert.equal(serviceOrder.state, 'WAITING_APPROVAL')
  assert.equal(estimateService.state, 'PENDING');
  assert.deepEqual(serviceOrder.works, []);
});

test('ServiceOrder - approve dengan estimate ID bukan integer', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];


  assert.throws(
    () => serviceOrder.approve({
      approvedEstimateServiceIds: ['1'],
      approvedEstimateWorkIds: [],
      approvedEstimatePartIds: []
    }),
    {
      name: 'InvalidEstimateIdError'
    }
  );

  assert.equal(serviceOrder.state, 'WAITING_APPROVAL')
  assert.equal(estimateService.state, 'PENDING');
  assert.deepEqual(serviceOrder.works, []);
});

test('ServiceOrder - approve dengan estimate service ID tidak valid', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.approve({
      approvedEstimateServiceIds: [999],
      approvedEstimateWorkIds: [],
      approvedEstimatePartIds: []
    }),
    {
      name: 'InvalidEstimateError'
    }
  );
});

test('ServiceOrder - approve dengan estimate work ID tidak valid', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateWork = new EstimateWork({
    name: 'Setting karburator',
    quantity: 1,
    unitPrice: 30000
  });

  estimateWork.id = 2;

  serviceOrder.estimateWorks = [estimateWork];

  assert.throws(
    () => serviceOrder.approve({
      approvedEstimateServiceIds: [],
      approvedEstimateWorkIds: [999],
      approvedEstimatePartIds: []
    }),
    {
      name: 'InvalidEstimateError'
    }
  );
});

test('ServiceOrder - approve dengan estimate part ID tidak valid', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Kampas rem Honda Beat',
    quantity: 1,
    unitPrice: 75000
  });

  estimatePart.id = 3;

  serviceOrder.estimateParts = [estimatePart];

  assert.throws(
    () => serviceOrder.approve({
      approvedEstimateServiceIds: [],
      approvedEstimateWorkIds: [],
      approvedEstimatePartIds: [999]
    }),
    {
      name: 'InvalidEstimateError'
    }
  );
});

test('ServiceOrder - approve dengan salah satu ID estimate yg tidak valid tidak merubah data ', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];


  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Kampas rem Honda Beat',
    quantity: 1,
    unitPrice: 75000
  });

  estimatePart.id = 3;

  serviceOrder.estimateParts = [estimatePart];

  assert.throws(
    () => serviceOrder.approve({
      approvedEstimateServiceIds: [1],
      approvedEstimateWorkIds: [],
      approvedEstimatePartIds: [999]
    }),
    {
      name: 'InvalidEstimateError'
    }
  );

  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(estimateService.state, 'PENDING');
  assert.equal(estimatePart.state, 'PENDING');
  assert.deepEqual(serviceOrder.works, []);
  assert.deepEqual(serviceOrder.partUsages, []);
});

test('ServiceOrder - approve dengan salah satu status estimate yg tidak valid tidak merubah data ', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateServiceA = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateServiceA.id = 1;

  const estimateServiceB = new EstimateService({
    serviceId: 10,
    name: 'Nambal ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateServiceB.id = 2;
  estimateServiceB.state = 'CANCELLED';

  serviceOrder.estimateServices = [estimateServiceA, estimateServiceB];

  assert.throws(
    () => serviceOrder.approve({
      approvedEstimateServiceIds: [1, 2],
      approvedEstimateWorkIds: [],
      approvedEstimatePartIds: []
    }),
    {
      name: 'InvalidEstimateStateError'
    }
  );

  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(estimateServiceA.state, 'PENDING');
  assert.equal(estimateServiceB.state, 'CANCELLED');
  assert.deepEqual(serviceOrder.works, []);
  assert.deepEqual(serviceOrder.partUsages, []);
});

test('ServiceOrder - approve dengan salah satu status estimate yg tidak valid tidak dikirim', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateServiceA = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateServiceA.id = 1;

  const estimateServiceB = new EstimateService({
    serviceId: 10,
    name: 'Nambal ban',
    quantity: 1,
    unitPrice: 15000
  });

  estimateServiceB.id = 2;
  estimateServiceB.state = 'CANCELLED';

  serviceOrder.estimateServices = [estimateServiceA, estimateServiceB];

  serviceOrder.approve({
    approvedEstimateServiceIds: [1],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(serviceOrder.state, 'APPROVED');
  assert.equal(estimateServiceA.state, 'APPROVED');
  assert.equal(estimateServiceB.state, 'CANCELLED');
  assert.equal(serviceOrder.works.length, 1);
  assert.deepEqual(serviceOrder.partUsages, []);
});

test('ServiceOrder - approve tanpa estimate yang disetujui', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  assert.throws(
    () => serviceOrder.approve({
      approvedEstimateServiceIds: [],
      approvedEstimateWorkIds: [],
      approvedEstimatePartIds: []
    }),
    {
      name: 'NoApprovedEstimateError'
    }
  );
});

test('ServiceOrder - menetapkan state EstimateService saat approve', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService1 = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService1.id = 1;

  const estimateService2 = new EstimateService({
    serviceId: 2,
    name: 'Ganti oli',
    quantity: 1,
    unitPrice: 40000
  });

  estimateService2.id = 2;

  serviceOrder.estimateServices = [
    estimateService1,
    estimateService2
  ];

  serviceOrder.approve({
    approvedEstimateServiceIds: [1],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(estimateService1.state, 'APPROVED');
  assert.equal(estimateService2.state, 'REJECTED');
});

test('ServiceOrder - menetapkan state EstimateWork saat approve', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateWork1 = new EstimateWork({
    name: 'Setting karburator',
    quantity: 1,
    unitPrice: 30000
  });

  estimateWork1.id = 1;

  const estimateWork2 = new EstimateWork({
    name: 'Perbaikan kabel',
    quantity: 1,
    unitPrice: 20000
  });

  estimateWork2.id = 2;

  serviceOrder.estimateWorks = [
    estimateWork1,
    estimateWork2
  ];

  serviceOrder.approve({
    approvedEstimateServiceIds: [],
    approvedEstimateWorkIds: [1],
    approvedEstimatePartIds: []
  });

  assert.equal(estimateWork1.state, 'APPROVED');
  assert.equal(estimateWork2.state, 'REJECTED');
});

test('ServiceOrder - menetapkan state EstimatePart saat approve', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimatePart1 = new EstimatePart({
    sparePartId: 1,
    name: 'Kampas rem Honda Beat',
    quantity: 1,
    unitPrice: 75000
  });

  estimatePart1.id = 1;

  const estimatePart2 = new EstimatePart({
    sparePartId: 2,
    name: 'Busi Honda Beat',
    quantity: 1,
    unitPrice: 25000
  });

  estimatePart2.id = 2;

  serviceOrder.estimateParts = [
    estimatePart1,
    estimatePart2
  ];

  serviceOrder.approve({
    approvedEstimateServiceIds: [],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: [1]
  });

  assert.equal(estimatePart1.state, 'APPROVED');
  assert.equal(estimatePart2.state, 'REJECTED');
});

test('ServiceOrder - membuat Work dari EstimateService yang approved', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];

  serviceOrder.approve({
    approvedEstimateServiceIds: [1],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(serviceOrder.works.length, 1);

  assert.equal(
    serviceOrder.works[0].serviceId,
    estimateService.serviceId
  );

  assert.equal(
    serviceOrder.works[0].name,
    estimateService.name
  );

  assert.equal(
    serviceOrder.works[0].quantity,
    estimateService.quantity
  );

  assert.equal(
    serviceOrder.works[0].unitPrice,
    estimateService.unitPrice
  );

  assert.equal(
    serviceOrder.works[0].state,
    'PENDING'
  );
});

test('ServiceOrder - tidak membuat Work dari EstimateService yang rejected', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService1 = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService1.id = 1;

  const estimateService2 = new EstimateService({
    serviceId: 2,
    name: 'Ganti oli',
    quantity: 1,
    unitPrice: 40000
  });

  estimateService2.id = 2;

  serviceOrder.estimateServices = [
    estimateService1,
    estimateService2
  ];

  serviceOrder.approve({
    approvedEstimateServiceIds: [1],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(estimateService1.state, 'APPROVED');
  assert.equal(estimateService2.state, 'REJECTED');

  assert.equal(serviceOrder.works.length, 1);

  assert.equal(
    serviceOrder.works[0].serviceId,
    estimateService1.serviceId
  );
});

test('ServiceOrder - membuat Work dari EstimateWork yang approved', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateWork = new EstimateWork({
    name: 'Setting karburator',
    quantity: 1,
    unitPrice: 30000
  });

  estimateWork.id = 1;

  serviceOrder.estimateWorks = [estimateWork];

  serviceOrder.approve({
    approvedEstimateServiceIds: [],
    approvedEstimateWorkIds: [1],
    approvedEstimatePartIds: []
  });

  assert.equal(serviceOrder.works.length, 1);

  assert.equal(
    serviceOrder.works[0].serviceId,
    null
  );

  assert.equal(
    serviceOrder.works[0].name,
    estimateWork.name
  );

  assert.equal(
    serviceOrder.works[0].quantity,
    estimateWork.quantity
  );

  assert.equal(
    serviceOrder.works[0].unitPrice,
    estimateWork.unitPrice
  );

  assert.equal(
    serviceOrder.works[0].state,
    'PENDING'
  );
});

test('ServiceOrder - membuat PartUsage dari EstimatePart yang approved', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Kampas rem Honda Beat',
    quantity: 1,
    unitPrice: 75000
  });

  estimatePart.id = 1;

  serviceOrder.estimateParts = [estimatePart];

  serviceOrder.approve({
    approvedEstimateServiceIds: [],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: [1]
  });

  assert.equal(serviceOrder.partUsages.length, 1);

  assert.equal(
    serviceOrder.partUsages[0].sparePartId,
    estimatePart.sparePartId
  );

  assert.equal(
    serviceOrder.partUsages[0].name,
    estimatePart.name
  );

  assert.equal(
    serviceOrder.partUsages[0].quantity,
    estimatePart.quantity
  );

  assert.equal(
    serviceOrder.partUsages[0].unitPrice,
    estimatePart.unitPrice
  );

  assert.equal(
    serviceOrder.partUsages[0].state,
    'PENDING'
  );
});

test('ServiceOrder - approve mengubah state menjadi APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];

  serviceOrder.approve({
    approvedEstimateServiceIds: [1],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(serviceOrder.state, 'APPROVED');
});

test('ServiceOrder - tidak bisa approve lagi setelah APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];

  serviceOrder.approve({
    approvedEstimateServiceIds: [1],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  assert.equal(serviceOrder.state, 'APPROVED');

  assert.throws(
    () => {
      serviceOrder.approve({
        approvedEstimateServiceIds: [1],
        approvedEstimateWorkIds: [],
        approvedEstimatePartIds: []
      });
    },
    {
      name: 'InvalidServiceOrderStateError'
    }
  );
});

test('ServiceOrder - reconstruct membuat child estimate menjadi Domain object', () => {
  const serviceOrder = ServiceOrder.reconstruct({
    id: 1,
    motorId: 10,
    state: 'WAITING_APPROVAL',
    diagnosis: 'Mesin brebet',
    createdAt: new Date(),

    estimateServices: [
      {
        id: 1,
        serviceId: 10,
        name: 'Ganti oli',
        quantity: 1,
        unitPrice: 50000,
        state: 'PENDING'
      }
    ],

    estimateWorks: [
      {
        id: 2,
        name: 'Setting karburator',
        quantity: 1,
        unitPrice: 30000,
        state: 'APPROVED'
      }
    ],

    estimateParts: [
      {
        id: 3,
        sparePartId: 20,
        name: 'Oli mesin',
        quantity: 1,
        unitPrice: 50000,
        state: 'REJECTED'
      }
    ],

    works: [],
    partUsages: []
  });

  assert.equal(
    serviceOrder.estimateServices[0] instanceof EstimateService,
    true
  );

  assert.equal(
    serviceOrder.estimateWorks[0] instanceof EstimateWork,
    true
  );

  assert.equal(
    serviceOrder.estimateParts[0] instanceof EstimatePart,
    true
  );
});

test('ServiceOrder - reconstruct membuat Work menjadi Domain object', () => {
  const serviceOrder = ServiceOrder.reconstruct({
    id: 1,
    motorId: 10,
    state: 'APPROVED',
    diagnosis: 'Mesin brebet',
    createdAt: new Date(),

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],

    works: [
      {
        id: 100,
        serviceId: 10,
        name: 'Ganti oli',
        quantity: 1,
        unitPrice: 50000,
        state: 'PENDING'
      }
    ],

    partUsages: []
  });

  assert.ok(serviceOrder.works[0] instanceof Work);
});

test('ServiceOrder - reconstruct membuat PartUsage menjadi Domain object', () => {
  const serviceOrder = ServiceOrder.reconstruct({
    id: 1,
    motorId: 10,
    state: 'IN_PROGRESS',
    diagnosis: 'Mesin brebet',
    createdAt: new Date(),

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],

    works: [],

    partUsages: [
      {
        id: 200,
        sparePartId: 20,
        name: 'Oli mesin',
        quantity: 1,
        unitPrice: 50000,
        state: 'USED'
      }
    ]
  });

  assert.ok(serviceOrder.partUsages[0] instanceof PartUsage);
});

test('ServiceOrder - start dari APPROVED mengubah state menjadi IN_PROGRESS', () => {
  const serviceOrder = ServiceOrder.reconstruct({
    id: 1,
    motorId: 10,
    state: 'APPROVED',
    diagnosis: 'Mesin brebet',
    createdAt: new Date(),

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],

    works: [],
    partUsages: []
  });

  serviceOrder.start();

  assert.equal(serviceOrder.state, 'IN_PROGRESS');
});

test('ServiceOrder - start mengubah Work PENDING menjadi IN_PROGRESS', () => {
  const serviceOrder = ServiceOrder.reconstruct({
    id: 1,
    motorId: 10,
    state: 'APPROVED',
    diagnosis: 'Mesin brebet',
    createdAt: new Date(),

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],

    works: [
      {
        id: 100,
        serviceId: 10,
        name: 'Ganti oli',
        quantity: 1,
        unitPrice: 50000,
        state: 'PENDING'
      }
    ],

    partUsages: []
  });

  serviceOrder.start();

  assert.equal(
    serviceOrder.works[0].state,
    'IN_PROGRESS'
  );
});

test('ServiceOrder - start tidak mengubah PartUsage PENDING', () => {
  const serviceOrder = ServiceOrder.reconstruct({
    id: 1,
    motorId: 10,
    state: 'APPROVED',
    diagnosis: 'Mesin brebet',
    createdAt: new Date(),

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],

    works: [],

    partUsages: [
      {
        id: 200,
        sparePartId: 20,
        name: 'Oli mesin',
        quantity: 1,
        unitPrice: 50000,
        state: 'PENDING'
      }
    ]
  });

  serviceOrder.start();

  assert.equal(
    serviceOrder.partUsages[0].state,
    'PENDING'
  );
});

test('ServiceOrder - start dari WAITING_APPROVAL ditolak', () => {
  const serviceOrder = ServiceOrder.reconstruct({
    id: 1,
    motorId: 10,
    state: 'WAITING_APPROVAL',
    diagnosis: 'Mesin brebet',
    createdAt: new Date(),

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],

    works: [],
    partUsages: []
  });

  assert.throws(
    () => serviceOrder.start(),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );
});

test('ServiceOrder - start tidak mengubah Work yang sudah COMPLETED', () => {
  const serviceOrder = ServiceOrder.reconstruct({
    id: 1,
    motorId: 10,
    state: 'APPROVED',
    diagnosis: 'Mesin brebet',
    createdAt: new Date(),

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],

    works: [
      {
        id: 100,
        serviceId: 10,
        name: 'Ganti oli',
        quantity: 1,
        unitPrice: 50000,
        state: 'COMPLETED'
      }
    ],

    partUsages: []
  });

  serviceOrder.start();

  assert.equal(
    serviceOrder.works[0].state,
    'COMPLETED'
  );
});

test('ServiceOrder - start dari IN_PROGRESS ditolak', () => {
  const serviceOrder = ServiceOrder.reconstruct({
    id: 1,
    motorId: 10,
    state: 'IN_PROGRESS',
    diagnosis: 'Mesin brebet',
    createdAt: new Date(),

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],

    works: [],
    partUsages: []
  });

  assert.throws(
    () => serviceOrder.start(),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );
});

test('ServiceOrder - addEstimateService berhasil menambahkan Estimate ketika DRAFT', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateServiceIn = {
    serviceId: 10,
    name: 'Service Karbu',
    quantity: 1,
    unitPrice: 50000
  };

  const result = serviceOrder.addEstimateService(estimateServiceIn);

  assert.ok(result);
  assert.equal(result.state, 'PENDING');
  assert.equal(result.serviceId, estimateServiceIn.serviceId);
  assert.equal(result.name, estimateServiceIn.name);
  assert.equal(result.quantity, estimateServiceIn.quantity);
  assert.equal(result.unitPrice, estimateServiceIn.unitPrice);
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.strictEqual(result, serviceOrder.estimateServices[0]);
});

test('ServiceOrder - addEstimateService berhasil menambahkan Estimate ketika WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()

  const estimateServiceIn = {
    serviceId: 12,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  };

  const result = serviceOrder.addEstimateService(estimateServiceIn);

  assert.ok(result);
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(result.state, 'PENDING');
  assert.equal(result.serviceId, estimateServiceIn.serviceId);
  assert.equal(result.name, estimateServiceIn.name);
  assert.equal(result.quantity, estimateServiceIn.quantity);
  assert.equal(result.unitPrice, estimateServiceIn.unitPrice);
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.strictEqual(result, serviceOrder.estimateServices[0]);
});

test('ServiceOrder - addEstimateService menolak menambahkan Estimate ketika APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];

  serviceOrder.approve({
    approvedEstimateServiceIds: [1],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  const estimateServiceIn = {
    serviceId: 12,
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  };

  assert.throws(
    () => serviceOrder.addEstimateService(estimateServiceIn),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );

  assert.equal(serviceOrder.state, 'APPROVED');
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.strictEqual(
    serviceOrder.estimateServices[0],
    estimateService
  );
});

test('ServiceOrder - addEstimateWork berhasil menambahkan Estimate ketika DRAFT', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateWorkIn = {
    name: 'Modifikasi dudukan lampu',
    quantity: 1,
    unitPrice: 75000
  };

  const result = serviceOrder.addEstimateWork(estimateWorkIn);

  assert.ok(result);
  assert.equal(result.state, 'PENDING');
  assert.equal(result.name, estimateWorkIn.name);
  assert.equal(result.quantity, estimateWorkIn.quantity);
  assert.equal(result.unitPrice, estimateWorkIn.unitPrice);
  assert.equal(serviceOrder.estimateWorks.length, 1);
  assert.strictEqual(result, serviceOrder.estimateWorks[0]);
});

test('ServiceOrder - addEstimateWork berhasil menambahkan Estimate ketika WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()

  const estimateWorkIn = {
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  };

  const result = serviceOrder.addEstimateWork(estimateWorkIn);

  assert.ok(result);
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(result.state, 'PENDING');
  assert.equal(result.name, estimateWorkIn.name);
  assert.equal(result.quantity, estimateWorkIn.quantity);
  assert.equal(result.unitPrice, estimateWorkIn.unitPrice);
  assert.equal(serviceOrder.estimateWorks.length, 1);
  assert.strictEqual(result, serviceOrder.estimateWorks[0]);
});

test('ServiceOrder - addEstimateWork menolak menambahkan Estimate ketika APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];

  serviceOrder.approve({
    approvedEstimateServiceIds: [1],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  const estimateWorkIn = {
    name: 'Nambal Ban',
    quantity: 1,
    unitPrice: 15000
  };

  assert.throws(
    () => serviceOrder.addEstimateWork(estimateWorkIn),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );

  assert.equal(serviceOrder.state, 'APPROVED');
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.equal(serviceOrder.estimateWorks.length, 0);
  assert.strictEqual(
    serviceOrder.estimateServices[0],
    estimateService
  );
});

test('ServiceOrder - addEstimatePart berhasil menambahkan Estimate ketika DRAFT', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimatePartIn = {
    sparePartId: 5,
    name: 'Kampas Rem Depan',
    quantity: 1,
    unitPrice: 35000
  };

  const result = serviceOrder.addEstimatePart(estimatePartIn);

  assert.ok(result);
  assert.equal(result.state, 'PENDING');
  assert.equal(result.sparePartId, estimatePartIn.sparePartId)
  assert.equal(result.name, estimatePartIn.name);
  assert.equal(result.quantity, estimatePartIn.quantity);
  assert.equal(result.unitPrice, estimatePartIn.unitPrice);
  assert.equal(serviceOrder.estimateParts.length, 1);
  assert.strictEqual(result, serviceOrder.estimateParts[0]);
});

test('ServiceOrder - addEstimatePart berhasil menambahkan Estimate ketika WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()

  const estimatePartIn = {
    sparePartId: 5,
    name: 'Kampas Rem Depan',
    quantity: 1,
    unitPrice: 35000
  };

  const result = serviceOrder.addEstimatePart(estimatePartIn);

  assert.ok(result);
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(result.sparePartId, estimatePartIn.sparePartId)
  assert.equal(result.state, 'PENDING');
  assert.equal(result.name, estimatePartIn.name);
  assert.equal(result.quantity, estimatePartIn.quantity);
  assert.equal(result.unitPrice, estimatePartIn.unitPrice);
  assert.equal(serviceOrder.estimateParts.length, 1);
  assert.strictEqual(result, serviceOrder.estimateParts[0]);
});

test('ServiceOrder - addEstimatePart menolak menambahkan Estimate ketika APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 50000
  });

  estimateService.id = 1;

  serviceOrder.estimateServices = [estimateService];

  serviceOrder.approve({
    approvedEstimateServiceIds: [1],
    approvedEstimateWorkIds: [],
    approvedEstimatePartIds: []
  });

  const estimatePartIn = {
    sparePartId: 5,
    name: 'Kampas Rem Depan',
    quantity: 1,
    unitPrice: 15000
  };

  assert.throws(
    () => serviceOrder.addEstimatePart(estimatePartIn),
    {
      name: 'InvalidServiceOrderStateError'
    }
  );

  assert.equal(serviceOrder.state, 'APPROVED');
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.equal(serviceOrder.estimateParts.length, 0);
  assert.strictEqual(
    serviceOrder.estimateServices[0],
    estimateService
  );
});

test('ServiceOrder - updateEstimateService berhasil mengubah data ketika DRAFT', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  const result = serviceOrder.updateEstimateService(
    10,
    { unitPrice: 20000 }
  );

  assert.equal(result.unitPrice, 20000);
  assert.equal(serviceOrder.estimateServices[0].unitPrice, result.unitPrice);
});

test('ServiceOrder - updateEstimateService menolak mengubah data ketika WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.updateEstimateService(
      10,
      { unitPrice: 20000 }
    ),
    {
      name: 'InvalidServiceOrderStateError'
    }
  )

  assert.equal(estimateService.unitPrice, 15000);
});

test('ServiceOrder - updateEstimateService tidak menemukan estimateService', () => {
  const serviceOrder = new ServiceOrder(1);

  assert.throws(
    () => serviceOrder.updateEstimateService(
      10,
      { unitPrice: 20000 }
    ),
    {
      name: 'EstimateNotFoundError'
    }
  )

  assert.deepEqual(serviceOrder.estimateServices, []);
});

test('ServiceOrder - updateEstimateService menolak mengubah data ketika estimateService APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  estimateService.approve()

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.updateEstimateService(
      10,
      { unitPrice: 20000 }
    ),
    {
      name: 'InvalidEstimateStateError'
    }
  )

  assert.equal(estimateService.unitPrice, 15000);
  assert.equal(serviceOrder.estimateServices[0].state, 'APPROVED');
});

test('ServiceOrder - updateEstimateWork berhasil mengubah data ketika DRAFT', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateWork = new EstimateWork({
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.id = 10;

  serviceOrder.estimateWorks = [estimateWork];

  const result = serviceOrder.updateEstimateWork(
    10,
    { unitPrice: 20000 }
  );

  assert.equal(result.unitPrice, 20000);
  assert.equal(serviceOrder.estimateWorks[0].unitPrice, result.unitPrice);
  assert.equal(result, estimateWork);
});

test('ServiceOrder - updateEstimateWork menolak mengubah data ketika WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateWork = new EstimateWork({
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.id = 10;

  serviceOrder.estimateWorks = [estimateWork];

  assert.throws(
    () => serviceOrder.updateEstimateWork(
      10,
      { unitPrice: 20000 }
    ),
    {
      name: 'InvalidServiceOrderStateError'
    }
  )

  assert.equal(estimateWork.unitPrice, 15000);
});

test('ServiceOrder - updateEstimateWork tidak menemukan estimateWork', () => {
  const serviceOrder = new ServiceOrder(1);

  assert.throws(
    () => serviceOrder.updateEstimateWork(
      10,
      { unitPrice: 20000 }
    ),
    {
      name: 'EstimateNotFoundError'
    }
  )

  assert.deepEqual(serviceOrder.estimateWorks, []);
});

test('ServiceOrder - updateEstimateWork menolak mengubah data ketika estimateWork APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateWork = new EstimateWork({
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.id = 10;

  estimateWork.approve()

  serviceOrder.estimateWorks = [estimateWork];

  assert.throws(
    () => serviceOrder.updateEstimateWork(
      10,
      { unitPrice: 20000 }
    ),
    {
      name: 'InvalidEstimateStateError'
    }
  )

  assert.equal(estimateWork.unitPrice, 15000);
  assert.equal(serviceOrder.estimateWorks[0].state, 'APPROVED');
});

test('ServiceOrder - updateEstimatePart berhasil mengubah data ketika DRAFT', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimatePart.id = 10;

  serviceOrder.estimateParts = [estimatePart];

  const result = serviceOrder.updateEstimatePart(
    10,
    { unitPrice: 20000 }
  );

  assert.equal(result.unitPrice, 20000);
  assert.equal(serviceOrder.estimateParts[0].unitPrice, result.unitPrice);
  assert.equal(result, estimatePart);
});

test('ServiceOrder - updateEstimatePart menolak mengubah data ketika WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimatePart.id = 10;

  serviceOrder.estimateParts = [estimatePart];

  assert.throws(
    () => serviceOrder.updateEstimatePart(
      10,
      { unitPrice: 20000 }
    ),
    {
      name: 'InvalidServiceOrderStateError'
    }
  )

  assert.equal(estimatePart.unitPrice, 15000);
});

test('ServiceOrder - updateEstimatePart tidak menemukan estimatePart', () => {
  const serviceOrder = new ServiceOrder(1);

  assert.throws(
    () => serviceOrder.updateEstimatePart(
      10,
      { unitPrice: 20000 }
    ),
    {
      name: 'EstimateNotFoundError'
    }
  )

  assert.deepEqual(serviceOrder.estimateParts, []);
});

test('ServiceOrder - updateEstimatePart menolak mengubah data ketika estimatePart APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimatePart.id = 10;

  estimatePart.approve()

  serviceOrder.estimateParts = [estimatePart];

  assert.throws(
    () => serviceOrder.updateEstimatePart(
      10,
      { unitPrice: 20000 }
    ),
    {
      name: 'InvalidEstimateStateError'
    }
  )

  assert.equal(estimatePart.unitPrice, 15000);
  assert.equal(serviceOrder.estimateParts[0].state, 'APPROVED');
});

test('ServiceOrder - deleteEstimate berhasil menghapus estimateService', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  serviceOrder.deleteEstimate('service', 10)

  assert.deepEqual(serviceOrder.estimateServices, []);
  assert.equal(serviceOrder.estimateServices.length, 0);
  assert.equal(serviceOrder.estimateServices.includes(estimateService), false);
});

test('ServiceOrder - deleteEstimate jika serviceOrder bukan DRAFT', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()


  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.deleteEstimate('service', 10),
    {
      name: 'InvalidServiceOrderStateError'
    }
  )

  assert.deepEqual(serviceOrder.estimateServices, [estimateService]);
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - deleteEstimate jika type estimate tidak valid', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.deleteEstimate('ngawur', 10),
    {
      name: 'InvalidEstimateTypeError'
    }
  )

  assert.deepEqual(serviceOrder.estimateServices, [estimateService]);
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - deleteEstimate jika estimate tidak ditemukan', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.deleteEstimate('service', 999),
    {
      name: 'EstimateNotFoundError'
    }
  )

  assert.deepEqual(serviceOrder.estimateServices, [estimateService]);
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - deleteEstimate jika estimate APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  estimateService.approve()

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.deleteEstimate('service', 10),
    {
      name: 'InvalidEstimateStateError'
    }
  )

  assert.deepEqual(serviceOrder.estimateServices, [estimateService]);
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - deleteEstimate jika estimate REJECTED', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  estimateService.reject()

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.deleteEstimate('service', 10),
    {
      name: 'InvalidEstimateStateError'
    }
  )

  assert.deepEqual(serviceOrder.estimateServices, [estimateService]);
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - deleteEstimate jika estimate CANCELLED', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  estimateService.cancel()

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.deleteEstimate('service', 10),
    {
      name: 'InvalidEstimateStateError'
    }
  )

  assert.deepEqual(serviceOrder.estimateServices, [estimateService]);
  assert.equal(serviceOrder.estimateServices.length, 1);
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - deleteEstimate berhasil menghapus estimateWork', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateWork = new EstimateWork({
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.id = 10;

  serviceOrder.estimateWorks = [estimateWork];

  serviceOrder.deleteEstimate('work', 10)

  assert.deepEqual(serviceOrder.estimateWorks, []);
  assert.equal(serviceOrder.estimateWorks.length, 0);
  assert.equal(serviceOrder.estimateWorks.includes(estimateWork), false);
});

test('ServiceOrder - deleteEstimate berhasil menghapus estimatePart', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimatePart.id = 10;

  serviceOrder.estimateParts = [estimatePart];

  serviceOrder.deleteEstimate('part', 10)

  assert.deepEqual(serviceOrder.estimateParts, []);
  assert.equal(serviceOrder.estimateParts.length, 0);
  assert.equal(serviceOrder.estimateParts.includes(estimatePart), false);
});

test('ServiceOrder - cancelEstimate berhasil membatalkan estimateService', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  serviceOrder.cancelEstimate('service', 10);

  assert.equal(estimateService.state, 'CANCELLED');
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - cancelEstimate jika serviceOrder bukan WAITING_APPROVAL', () => {
  const serviceOrder = new ServiceOrder(1);

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.cancelEstimate('service', 10),
    {
      name: 'InvalidServiceOrderStateError'
    }
  )

  assert.equal(estimateService.state, 'PENDING');
  assert.equal(serviceOrder.state, 'DRAFT');
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - cancelEstimate jika type estimate tidak valid', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.cancelEstimate('ngawur', 10),
    {
      name: 'InvalidEstimateTypeError'
    }
  )

  assert.equal(estimateService.state, 'PENDING');
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - cancelEstimate jika estimate tidak ditemukan', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.cancelEstimate('service', 999),
    {
      name: 'EstimateNotFoundError'
    }
  )

  assert.equal(estimateService.state, 'PENDING');
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - cancelEstimate jika estimate APPROVED', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval()

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  estimateService.approve()

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.cancelEstimate('service', 10),
    {
      name: 'InvalidEstimateStateError'
    }
  )

  assert.equal(estimateService.state, 'APPROVED');
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - cancelEstimate jika estimate REJECTED', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  estimateService.reject()

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.cancelEstimate('service', 10),
    {
      name: 'InvalidEstimateStateError'
    }
  )

  assert.equal(estimateService.state, 'REJECTED');
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - cancelEstimate jika estimate CANCELLED', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateService = new EstimateService({
    serviceId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateService.id = 10;

  estimateService.cancel()

  serviceOrder.estimateServices = [estimateService];

  assert.throws(
    () => serviceOrder.cancelEstimate('service', 10),
    {
      name: 'InvalidEstimateStateError'
    }
  )

  assert.equal(estimateService.state, 'CANCELLED');
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(serviceOrder.estimateServices.includes(estimateService), true);
});

test('ServiceOrder - cancelEstimate berhasil membatalkan estimateWork', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimateWork = new EstimateWork({
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimateWork.id = 10;

  serviceOrder.estimateWorks = [estimateWork];

  serviceOrder.cancelEstimate('work', 10);

  assert.equal(estimateWork.state, 'CANCELLED');
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(serviceOrder.estimateWorks.includes(estimateWork), true);
});

test('ServiceOrder - cancelEstimate berhasil membatalkan estimatePart', () => {
  const serviceOrder = new ServiceOrder(1);

  serviceOrder.submitForApproval();

  const estimatePart = new EstimatePart({
    sparePartId: 1,
    name: 'Ganti kampas rem',
    quantity: 1,
    unitPrice: 15000
  });

  estimatePart.id = 10;

  serviceOrder.estimateParts = [estimatePart];

  serviceOrder.cancelEstimate('part', 10);

  assert.equal(estimatePart.state, 'CANCELLED');
  assert.equal(serviceOrder.state, 'WAITING_APPROVAL');
  assert.equal(serviceOrder.estimateParts.includes(estimatePart), true);
});




