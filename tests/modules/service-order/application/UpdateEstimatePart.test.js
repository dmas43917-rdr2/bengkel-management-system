import test from 'node:test';
import assert from 'node:assert/strict';

import UpdateEstimatePart from
    '../../../../src/modules/service-order/application/UpdateEstimatePart.js';

test('UpdateEstimatePart - meneruskan transaction dan serviceOrderId ke repository', async () => {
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
                updateEstimatePart() {
                    return {};
                }
            }
        },
        async save() { }
    };

    const updateEstimatePart =
        new UpdateEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePartId = 2;
    const changes = {}

    await updateEstimatePart.execute({
        serviceOrderId,
        estimatePartId,
        changes
    });

    assert.equal(receivedServiceOrderId, serviceOrderId);
    assert.equal(receivedTx, tx);
});

test('UpdateEstimatePart - ServiceOrder tidak ditemukan', async () => {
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

    const updateEstimatePart =
        new UpdateEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePartId = 2
    const changes = {};

    await assert.rejects(
        () =>
            updateEstimatePart.execute({
                serviceOrderId,
                estimatePartId,
                changes
            }),
        {
            name: 'ServiceOrderNotFoundError'
        }
    );

    assert.equal(saveCalled, false);
});

test('UpdateEstimatePart - meneruskan estimatePartId dan changes ke Domain', async () => {
    let receivedEstimatePartId = null;
    let receivedChanges = null;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return {
                updateEstimatePart(estimatePartId, changes) {
                    receivedEstimatePartId = estimatePartId;
                    receivedChanges = changes;
                    return {};
                }
            }
        },

        async save() { }
    };

    const updateEstimatePart =
        new UpdateEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePartId = 2;
    const changes = { unitPrice: 2000 }

    await updateEstimatePart.execute({
        serviceOrderId,
        estimatePartId,
        changes
    });

    assert.equal(estimatePartId, receivedEstimatePartId);
    assert.deepEqual(changes, receivedChanges)
});

test('UpdateEstimatePart - menyimpan ServiceOrder setelah perubahan estimatePart di transaction yang sama', async () => {
    const tx = {};
    const executionOrder = [];

    let receivedTx1 = null;
    let receivedTx2 = null;
    let saveCalled = false;
    let receivedServiceOrder = null;
    let estimatePartUpdated = false;
    

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrder = {
        updateEstimatePart() {
            estimatePartUpdated = true;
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

    const updateEstimatePart =
        new UpdateEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePartId = 2;
    const changes = { unitPrice: 20000}

    await updateEstimatePart.execute({
        serviceOrderId,
        estimatePartId,
        changes
    });

    assert.equal(receivedServiceOrder, serviceOrder);
    assert.equal(saveCalled, true);
    assert.equal(estimatePartUpdated, true);
    assert.equal(receivedTx1, tx)
    assert.equal(receivedTx2, tx)
    assert.deepEqual(executionOrder, ['update', 'save']);
});

test('UpdateEstimatePart -  mengembalikan DTO EstimatePart terbaru', async () => {
    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrder = {
        estimateParts: [],

        updateEstimatePart(estimatePartId, changes) {
            const estimate = {
                id: 2,
                sparePartId: changes.sparePartId ?? 10,
                name: changes.name ?? 'Nambal Ban',
                quantity: changes.quantity ?? 1,
                unitPrice: changes.unitPrice ?? 20000,
                state: 'PENDING'
            };

            this.estimateParts.push(estimate);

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

    const updateEstimatePart =
        new UpdateEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePartId = 2;
    const changes = {
        unitPrice: 35000,
        name: 'Ganti Ban'
    };

    const result = await updateEstimatePart.execute({
        serviceOrderId,
        estimatePartId,
        changes
    });

    assert.deepEqual(result, {
        id: 2,
        sparePartId: 10,
        name: 'Ganti Ban',
        quantity: 1,
        unitPrice: 35000,
        state: 'PENDING'
    })
});

