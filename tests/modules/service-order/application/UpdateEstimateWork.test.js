import test from 'node:test';
import assert from 'node:assert/strict';

import UpdateEstimateWork from
    '../../../../src/modules/service-order/application/UpdateEstimateWork.js';

test('UpdateEstimateWork - meneruskan transaction dan serviceOrderId ke repository', async () => {
    const tx = {};

    let receivedTx = null;
    let receivedServiceOrderId = null;

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            receivedServiceOrderId = serviceOrderId;
            receivedTx = transaction;
            return {
                updateEstimateWork() {
                    return {};
                }
            }
        },
        async save() { }
    };

    const updateEstimateWork =
        new UpdateEstimateWork(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateWorkId = 2;
    const changes = {}

    await updateEstimateWork.execute({
        serviceOrderId,
        estimateWorkId,
        changes
    });

    assert.equal(receivedServiceOrderId, serviceOrderId);
    assert.equal(receivedTx, tx);
});

test('UpdateEstimateWork - ServiceOrder tidak ditemukan', async () => {
    let saveCalled = false;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return null
        },

        async save() {
            saveCalled = true
        }
    };

    const updateEstimateWork =
        new UpdateEstimateWork(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateWorkId = 2
    const changes = {};

    await assert.rejects(
        () =>
            updateEstimateWork.execute({
                serviceOrderId,
                estimateWorkId,
                changes
            }),
        {
            name: 'ServiceOrderNotFoundError'
        }
    );

    assert.equal(saveCalled, false);
});

test('UpdateEstimateWork - meneruskan estimateWorkId dan changes ke Domain', async () => {
    let receivedEstimateWorkId = null;
    let receivedChanges = null;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return {
                updateEstimateWork(estimateWorkId, changes) {
                    receivedEstimateWorkId = estimateWorkId;
                    receivedChanges = changes;
                    return {};
                }
            }
        },

        async save() { }
    };

    const updateEstimateWork =
        new UpdateEstimateWork(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateWorkId = 2;
    const changes = { unitPrice: 2000 }

    await updateEstimateWork.execute({
        serviceOrderId,
        estimateWorkId,
        changes
    });

    assert.equal(estimateWorkId, receivedEstimateWorkId);
    assert.deepEqual(changes, receivedChanges)
});

test('UpdateEstimateWork - menyimpan ServiceOrder setelah perubahan estimateWork di transaction yang sama', async () => {
    const tx = {};
    const executionOrder = [];

    let receivedTx1 = null;
    let receivedTx2 = null;
    let saveCalled = false;
    let receivedServiceOrder = null;
    let estimateWorkUpdated = false;
    

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrder = {
        updateEstimateWork() {
            estimateWorkUpdated = true;
            executionOrder.push('update');
            return {};
        }
    };


    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            receivedTx1 = transaction;
            return serviceOrder
        },

        async save(serviceOrder, transaction) {
            receivedTx2 = transaction;
            saveCalled = true;
            receivedServiceOrder = serviceOrder
            executionOrder.push('save');
        }
    };

    const updateEstimateWork =
        new UpdateEstimateWork(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateWorkId = 2;
    const changes = { unitPrice: 20000}

    await updateEstimateWork.execute({
        serviceOrderId,
        estimateWorkId,
        changes
    });

    assert.equal(receivedServiceOrder, serviceOrder);
    assert.equal(saveCalled, true);
    assert.equal(estimateWorkUpdated, true);
    assert.equal(receivedTx1, tx)
    assert.equal(receivedTx2, tx)
    assert.deepEqual(executionOrder, ['update', 'save']);
});

test('UpdateEstimateWork -  mengembalikan DTO EstimateWork terbaru', async () => {
    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrder = {
        estimateWorks: [],

        updateEstimateWork(estimateWorkId, changes) {
            const estimate = {
                id: 2,
                name: changes.name ?? 'Modif Ban',
                quantity: changes.quantity ?? 1,
                unitPrice: changes.unitPrice ?? 20000,
                state: 'PENDING'
            };

            this.estimateWorks.push(estimate);

            return estimate;
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return serviceOrder
        },

        async save(serviceOrder) {
            
        }
    };

    const updateEstimateWork =
        new UpdateEstimateWork(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateWorkId = 2;
    const changes = {
        unitPrice: 35000,
        name: 'Ganti Ban'
    };

    const result = await updateEstimateWork.execute({
        serviceOrderId,
        estimateWorkId,
        changes
    });

    assert.deepEqual(result, {
        id: 2,
        name: 'Ganti Ban',
        quantity: 1,
        unitPrice: 35000,
        state: 'PENDING'
    })
});

