import test from 'node:test';
import assert from 'node:assert/strict';

import AddEstimateWork from
    '../../../../src/modules/service-order/application/AddEstimateWork.js';

test('AddEstimateWork - meneruskan estimateWork ke Domain', async () => {
    const estimateWork = {
        name: 'Modifikasi dudukan plat',
        quantity: 1,
        unitPrice: 50000
    };

    let receivedEstimateWork;

    const serviceOrder = {
        addEstimateWork(data) {
            receivedEstimateWork = data;
            return {}
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return serviceOrder;
        },
        async save() {}
    };

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const addEstimateWork = new AddEstimateWork(
        serviceOrderRepository,
        transactionManager
    );

    await addEstimateWork.execute({
        serviceOrderId: 10,
        estimateWork
    });

    assert.equal(receivedEstimateWork, estimateWork);
});

test('AddEstimateWork - menyimpan ServiceOrder setelah EstimateWork ditambahkan', async () => {
    let saveCalled = false;
    let receivedServiceOrder;

    const serviceOrder = {
        addEstimateWork() {
            return {}
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return serviceOrder;
        },
        async save(serviceOrder, tx) {
            saveCalled = true;
            receivedServiceOrder = serviceOrder;
        }
    };

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const addEstimateWork = new AddEstimateWork(
        serviceOrderRepository,
        transactionManager
    );

    await addEstimateWork.execute({
        serviceOrderId: 10,
        estimateWork: {
            name: 'Modifikasi dudukan plat',
            quantity: 1,
            unitPrice: 50000
        }
    });

    assert.equal(saveCalled, true);
    assert.equal(receivedServiceOrder, serviceOrder);
});

test('AddEstimateWork - serviceOrder tidak ditemukan', async () => {
    let saveCalled = false;

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return null;
        },
        async save() {
            saveCalled = true;
        }
    };

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const addEstimateWork = new AddEstimateWork(
        serviceOrderRepository,
        transactionManager
    );

    await assert.rejects(
        addEstimateWork.execute({
            serviceOrderId: 10,
            estimateWork: {
                name: 'Modifikasi dudukan plat',
                quantity: 1,
                unitPrice: 50000
            }
        }),
        {
            name: 'ServiceOrderNotFoundError'
        }
    );

    assert.equal(saveCalled, false);
});

test('AddEstimateWork - mengembalikan DTO EstimateWork yang baru ditambahkan', async () => {
    const serviceOrder = {
        estimateWorks: [],

        addEstimateWork(estimateWorkIn) {
            const estimateWork = {
                id: null,
                name: estimateWorkIn.name,
                quantity: estimateWorkIn.quantity,
                unitPrice: estimateWorkIn.unitPrice,
                state: 'PENDING'
            };

            this.estimateWorks.push(estimateWork);

            return estimateWork;
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return serviceOrder;
        },

        async save(serviceOrder) {
            serviceOrder.estimateWorks[0].id = 30;
        }
    };

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const addEstimateWork = new AddEstimateWork(
        serviceOrderRepository,
        transactionManager
    );

    const result = await addEstimateWork.execute({
        serviceOrderId: 10,
        estimateWork: {
            name: 'Modifikasi dudukan plat',
            quantity: 1,
            unitPrice: 50000
        }
    });

    assert.deepEqual(result, {
        id: 30,
        name: 'Modifikasi dudukan plat',
        quantity: 1,
        unitPrice: 50000,
        state: 'PENDING'
    });
});
