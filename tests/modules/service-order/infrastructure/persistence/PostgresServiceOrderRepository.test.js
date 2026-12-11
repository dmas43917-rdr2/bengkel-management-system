import test from 'node:test';
import assert from 'node:assert/strict';

import PostgresServiceOrderRepository
  from '../../../../../src/modules/service-order/infrastructure/persistence/PostgresServiceOrderRepository.js';

import ServiceOrder from
  '../../../../../src/modules/service-order/domain/ServiceOrder.js';

import EstimateService from
  '../../../../../src/modules/service-order/domain/EstimateService.js';

import EstimateWork from
  '../../../../../src/modules/service-order/domain/EstimateWork.js';

import EstimatePart from
  '../../../../../src/modules/service-order/domain/EstimatePart.js';

test('PostgresServiceOrderRepository - findByIdForEstimateManagement menggunakan tx', async () => {
  const calls = [];

  const db = {
    query: async () => {
      throw new Error('this.db should not be used');
    }
  };

  const tx = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      if (calls.length === 1) {
        return {
          rows: [
            {
              id: 1,
              motor_id: 10,
              diagnosis: 'Mesin brebet',
              state: 'WAITING_APPROVAL',
              created_at: new Date()
            }
          ]
        };
      }

      return {
        rows: []
      };
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder =
    await repository.findByIdForEstimateManagement(1, tx);

  assert.ok(serviceOrder);
  assert.equal(calls.length, 4);

  for (const call of calls) {
    assert.equal(call.params[0], 1);
  }
});

test('PostgresServiceOrderRepository - findByIdForEstimateManagement mengembalikan Aggregate Domain', async () => {
  const db = {
    query: async () => {
      throw new Error('this.db should not be used');
    }
  };

  let queryNumber = 0;

  const tx = {
    query: async () => {
      queryNumber++;

      if (queryNumber === 1) {
        return {
          rows: [
            {
              id: 1,
              motor_id: 10,
              diagnosis: 'Mesin brebet',
              state: 'WAITING_APPROVAL',
              created_at: new Date()
            }
          ]
        };
      }

      if (queryNumber === 2) {
        return {
          rows: [
            {
              id: 1,
              service_order_id: 1,
              service_id: 10,
              name: 'Ganti oli',
              quantity: 1,
              unit_price: 50000,
              state: 'PENDING'
            }
          ]
        };
      }

      if (queryNumber === 3) {
        return {
          rows: [
            {
              id: 2,
              service_order_id: 1,
              name: 'Setting karburator',
              quantity: 1,
              unit_price: 30000,
              state: 'PENDING'
            }
          ]
        };
      }

      if (queryNumber === 4) {
        return {
          rows: [
            {
              id: 3,
              service_order_id: 1,
              sparepart_id: 20,
              name: 'Oli mesin',
              quantity: 1,
              unit_price: 50000,
              state: 'PENDING'
            }
          ]
        };
      }
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder =
    await repository.findByIdForEstimateManagement(1, tx);

  assert.ok(serviceOrder instanceof ServiceOrder);

  assert.ok(
    serviceOrder.estimateServices[0]
    instanceof EstimateService
  );

  assert.ok(
    serviceOrder.estimateWorks[0]
    instanceof EstimateWork
  );

  assert.ok(
    serviceOrder.estimateParts[0]
    instanceof EstimatePart
  );
});

test('PostgresServiceOrderRepository - save mengupdate ServiceOrder yang sudah ada', async () => {
  const calls = [];

  const db = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      return {
        rows: [
          {
            id: 1,
            motor_id: 10,
            diagnosis: 'Mesin brebet',
            state: 'APPROVED',
            created_at: new Date()
          }
        ]
      };
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder = {
    id: 1,
    motorId: 10,
    diagnosis: 'Mesin brebet',
    state: 'APPROVED',
    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],
    works: [],
    partUsages: []
  };

  await repository.save(serviceOrder);

  assert.equal(calls.length, 1);

  assert.match(
    calls[0].sql,
    /UPDATE\s+service_orders/i
  );

  assert.ok(
    calls[0].sql.includes('WHERE id = $3')
  );
});

test('PostgresServiceOrderRepository - save menggunakan tx jika diberikan', async () => {
  const calls = [];

  const db = {
    query: async () => {
      throw new Error('this.db should not be used');
    }
  };

  const tx = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      return {
        rows: [
          {
            id: 1,
            motor_id: 10,
            diagnosis: 'Mesin brebet',
            state: 'APPROVED',
            created_at: new Date()
          }
        ]
      };
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder = {
    id: 1,
    motorId: 10,
    diagnosis: 'Mesin brebet',
    state: 'APPROVED',
    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],
    works: [],
    partUsages: []
  };

  await repository.save(serviceOrder, tx);

  assert.equal(calls.length, 1);
});

test('PostgresServiceOrderRepository - save menyimpan state estimate', async () => {
  const calls = [];

  const db = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      return {
        rows: [
          {
            id: 1,
            motor_id: 10,
            diagnosis: 'Mesin brebet',
            state: 'APPROVED',
            created_at: new Date()
          }
        ]
      };
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder = {
    id: 1,
    motorId: 10,
    diagnosis: 'Mesin brebet',
    state: 'APPROVED',

    estimateServices: [
      {
        id: 10,
        state: 'APPROVED'
      }
    ],

    estimateWorks: [
      {
        id: 20,
        state: 'REJECTED'
      }
    ],

    estimateParts: [
      {
        id: 30,
        state: 'APPROVED'
      }
    ],

    works: [],
    partUsages: []
  };

  await repository.save(serviceOrder);

  assert.ok(
    calls.some(call =>
      call.sql.includes('UPDATE estimate_services')
    )
  );

  assert.ok(
    calls.some(call =>
      call.sql.includes('UPDATE estimate_works')
    )
  );

  assert.ok(
    calls.some(call =>
      call.sql.includes('UPDATE estimate_parts')
    )
  );

  const estimateServiceUpdate = calls.find(call =>
    call.sql.includes('UPDATE estimate_services')
  );

  assert.deepEqual(estimateServiceUpdate.params, [
    'APPROVED',
    10,
    1
  ]);

  const estimateWorkUpdate = calls.find(call =>
    call.sql.includes('UPDATE estimate_works')
  );

  assert.deepEqual(estimateWorkUpdate.params, [
    'REJECTED',
    20,
    1
  ]);

  const estimatePartUpdate = calls.find(call =>
    call.sql.includes('UPDATE estimate_parts')
  );

  assert.deepEqual(estimatePartUpdate.params, [
    'APPROVED',
    30,
    1
  ]);
});

test('PostgresServiceOrderRepository - save menyimpan Work', async () => {
  const calls = [];

  const db = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      return {
        rows: [
          {
            id: 1,
            motor_id: 10,
            diagnosis: 'Mesin brebet',
            state: 'APPROVED',
            created_at: new Date()
          }
        ]
      };
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder = {
    id: 1,
    motorId: 10,
    diagnosis: 'Mesin brebet',
    state: 'APPROVED',

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],
    partUsages: [],

    works: [
      {
        id: null,
        serviceId: 10,
        name: 'Ganti oli',
        quantity: 1,
        unitPrice: 50000,
        state: 'PENDING'
      }
    ]
  };

  await repository.save(serviceOrder);

  assert.ok(
    calls.some(call =>
      call.sql.includes('INSERT INTO works')
    )
  );
});

test('PostgresServiceOrderRepository - save menyimpan PartUsage', async () => {
  const calls = [];

  const db = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      return {
        rows: [
          {
            id: 1,
            motor_id: 10,
            diagnosis: 'Mesin brebet',
            state: 'APPROVED',
            created_at: new Date()
          }
        ]
      };
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder = {
    id: 1,
    motorId: 10,
    diagnosis: 'Mesin brebet',
    state: 'APPROVED',

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [],

    works: [],

    partUsages: [
      {
        id: null,
        sparePartId: 20,
        name: 'Oli mesin',
        quantity: 1,
        unitPrice: 50000,
        state: 'PENDING'
      }
    ]
  };

  await repository.save(serviceOrder);

  const partUsageInsert = calls.find(call =>
    call.sql.includes('INSERT INTO part_usages')
  );

  assert.ok(partUsageInsert);

  assert.deepEqual(partUsageInsert.params, [
    1,
    20,
    'Oli mesin',
    1,
    50000,
    'PENDING'
  ]);
});

test('PostgresServiceOrderRepository - findByIdForStart menggunakan tx dan mengambil Work serta PartUsage', async () => {
  const calls = [];

  const db = {
    query: async () => {
      throw new Error('this.db should not be used');
    }
  };

  const tx = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      if (calls.length === 1) {
        return {
          rows: [
            {
              id: 1,
              motor_id: 10,
              diagnosis: 'Mesin brebet',
              state: 'APPROVED',
              created_at: new Date()
            }
          ]
        };
      }

      if (calls.length === 2) {
        return {
          rows: [
            {
              id: 100,
              service_order_id: 1,
              service_id: 10,
              name: 'Ganti oli',
              quantity: 1,
              unit_price: 50000,
              state: 'PENDING'
            }
          ]
        };
      }

      if (calls.length === 3) {
        return {
          rows: [
            {
              id: 200,
              service_order_id: 1,
              sparepart_id: 20,
              name: 'Oli mesin',
              quantity: 1,
              unit_price: 50000,
              state: 'PENDING'
            }
          ]
        };
      }

      return { rows: [] };
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder =
    await repository.findByIdForStart(1, tx);

  assert.ok(serviceOrder);

  assert.equal(calls.length, 3);

  for (const call of calls) {
    assert.equal(call.params[0], 1);
  }

  assert.match(calls[0].sql, /FOR UPDATE/i);
});

test('PostgresServiceOrderRepository - save mengupdate state Work yang sudah ada', async () => {
  const calls = [];

  const db = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      if (sql.includes('UPDATE service_orders')) {
        return {
          rows: [
            {
              id: 1,
              motor_id: 10,
              diagnosis: 'Mesin brebet',
              state: 'IN_PROGRESS',
              created_at: new Date()
            }
          ]
        };
      }

      return { rows: [] };
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder = {
    id: 1,
    motorId: 10,
    diagnosis: 'Mesin brebet',
    state: 'IN_PROGRESS',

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
        state: 'IN_PROGRESS'
      }
    ],

    partUsages: []
  };

  await repository.save(serviceOrder);

  const workUpdate = calls.find(call =>
    /UPDATE\s+works/i.test(call.sql)
  );

  assert.ok(workUpdate);

  assert.ok(
    workUpdate.sql.includes('WHERE id = $2')
  );

  assert.ok(
    workUpdate.params.includes('IN_PROGRESS')
  );

  assert.deepEqual(workUpdate.params, [
    'IN_PROGRESS',
    100,
    1
  ]);
});

test('PostgresServiceOrderRepository - save menyimpan estimateService baru', async () => {
  const calls = [];

  const db = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      if (sql.includes('UPDATE service_orders')) {
        return {
          rows: [
            {
              id: 1,
              motor_id: 10,
              diagnosis: 'Mesin brebet',
              state: 'APPROVED',
              created_at: new Date()
            }
          ]
        };
      }

      if (sql.includes('INSERT INTO estimate_services')) {
        return {
          rows: [
            {
              id: 20,
              service_order_id: 1,
              service_id: 2,
              name: 'Nambal Ban',
              quantity: 1,
              unit_price: 15000,
              state: 'PENDING'
            }
          ]
        };
      }
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder = {
    id: 1,
    motorId: 10,
    diagnosis: 'Mesin brebet',
    state: 'APPROVED',

    estimateServices: [
      {
        id: null,
        serviceId: 2,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000,
        state: 'PENDING'
      }
    ],
    estimateWorks: [],
    estimateParts: [],
    partUsages: [],
    works: []
  };

  await repository.save(serviceOrder);

  const estimateServiceInsert = calls.find(call =>
    call.sql.includes('INSERT INTO estimate_services')
  );

  assert.deepEqual(estimateServiceInsert.params, [
    1,
    2,
    'Nambal Ban',
    1,
    15000,
    'PENDING'
  ]);

  assert.ok(
    calls.some(call =>
      call.sql.includes('UPDATE service_orders')
    )
  );
  assert.ok(
    calls.some(call =>
      call.sql.includes('INSERT INTO estimate_services')
    )
  );
  assert.equal(serviceOrder.estimateServices[0].id, 20);
});


test('PostgresServiceOrderRepository - save menyimpan estimateWork baru', async () => {
  const calls = [];

  const db = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      if (sql.includes('UPDATE service_orders')) {
        return {
          rows: [
            {
              id: 1,
              motor_id: 10,
              diagnosis: 'Mesin brebet',
              state: 'APPROVED',
              created_at: new Date()
            }
          ]
        };
      }

      if (sql.includes('INSERT INTO estimate_works')) {
        return {
          rows: [
            {
              id: 20,
              service_order_id: 1,
              name: 'Setting karburator',
              quantity: 1,
              unit_price: 30000,
              state: 'PENDING'
            }
          ]
        };
      }
    }
  }
  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder = {
    id: 1,
    motorId: 10,
    diagnosis: 'Mesin brebet',
    state: 'APPROVED',

    estimateServices: [],
    estimateWorks: [
      {
        id: null,
        name: 'Setting karburator',
        quantity: 1,
        unitPrice: 30000,
        state: 'PENDING'
      }
    ],
    estimateParts: [],
    partUsages: [],

    works: []
  };

  await repository.save(serviceOrder);

  const estimateWorkInsert = calls.find(call =>
    call.sql.includes('INSERT INTO estimate_works')
  );

  assert.deepEqual(estimateWorkInsert.params, [
    1,
    'Setting karburator',
    1,
    30000,
    'PENDING'
  ]);

  assert.ok(
    calls.some(call =>
      call.sql.includes('UPDATE service_orders')
    )
  );
  assert.ok(
    calls.some(call =>
      call.sql.includes('INSERT INTO estimate_works')
    )
  );
  assert.equal(serviceOrder.estimateWorks[0].id, 20);
});

test('PostgresServiceOrderRepository - save menyimpan estimatePart baru', async () => {
  const calls = [];

  const db = {
    query: async (sql, params) => {
      calls.push({ sql, params });

      if (sql.includes('UPDATE service_orders')) {
        return {
          rows: [
            {
              id: 1,
              motor_id: 10,
              diagnosis: 'Mesin brebet',
              state: 'APPROVED',
              created_at: new Date()
            }
          ]
        };
      }

      if (sql.includes('INSERT INTO estimate_parts')) {
        return {
          rows: [
            {
              id: 20,
              service_order_id: 1,
              spare_part_id: 2,
              name: 'Kampas Rem Depan',
              quantity: 1,
              unit_price: 30000,
              state: 'PENDING'
            }
          ]
        };
      }
    }
  };

  const repository =
    new PostgresServiceOrderRepository(db);

  const serviceOrder = {
    id: 1,
    motorId: 10,
    diagnosis: 'Mesin brebet',
    state: 'APPROVED',

    estimateServices: [],
    estimateWorks: [],
    estimateParts: [
      {
        id: null,
        sparePartId: 2,
        name: 'Kampas Rem Depan',
        quantity: 1,
        unitPrice: 30000,
        state: 'PENDING'
      }
    ],
    partUsages: [],

    works: []
  };

  await repository.save(serviceOrder);

  const estimatePartInsert = calls.find(call =>
    call.sql.includes('INSERT INTO estimate_parts')
  );

  assert.deepEqual(estimatePartInsert.params, [
    1,
    2,
    'Kampas Rem Depan',
    1,
    30000,
    'PENDING'
  ]);

  assert.ok(
    calls.some(call =>
      call.sql.includes('UPDATE service_orders')
    )
  );
  assert.ok(
    calls.some(call =>
      call.sql.includes('INSERT INTO estimate_parts')
    )
  );
  assert.equal(serviceOrder.estimateParts[0].id, 20);
});

