import test from 'node:test';
import assert from 'node:assert/strict';

import UpdateEstimateService from
    '../../../../src/modules/service-order/application/UpdateEstimateService.js';

test('UpdateEstimateService - meneruskan transaction dan serviceOrderId ke repository', async () => {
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
                updateEstimateService() {
                    return {};
                }
            }
        },
        async save() { }
    };

    const updateEstimateService =
        new UpdateEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateServiceId = 2;
    const changes = {}

    await updateEstimateService.execute({
        serviceOrderId,
        estimateServiceId,
        changes
    });

    assert.equal(receivedServiceOrderId, serviceOrderId);
    assert.equal(receivedTx, tx);
});

test('UpdateEstimateService - ServiceOrder tidak ditemukan', async () => {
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

    const updateEstimateService =
        new UpdateEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateServiceId = 2
    const changes = {};

    await assert.rejects(
        () =>
            updateEstimateService.execute({
                serviceOrderId,
                estimateServiceId,
                changes
            }),
        {
            name: 'ServiceOrderNotFoundError'
        }
    );

    assert.equal(saveCalled, false);
});

test('UpdateEstimateService - meneruskan estimateServiceId dan changes ke Domain', async () => {
    let receivedEstimateServiceId = null;
    let receivedChanges = null;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return {
                updateEstimateService(estimateServiceId, changes) {
                    receivedEstimateServiceId = estimateServiceId;
                    receivedChanges = changes;
                    return {};
                }
            }
        },

        async save() { }
    };

    const updateEstimateService =
        new UpdateEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateServiceId = 2;
    const changes = { unitPrice: 2000 }

    await updateEstimateService.execute({
        serviceOrderId,
        estimateServiceId,
        changes
    });

    assert.equal(estimateServiceId, receivedEstimateServiceId);
    assert.deepEqual(changes, receivedChanges)
});

test('UpdateEstimateService - menyimpan ServiceOrder setelah perubahan estimateService di transaction yang sama', async () => {
    const tx = {};
    const executionOrder = [];

    let receivedTx1 = null;
    let receivedTx2 = null;
    let saveCalled = false;
    let receivedServiceOrder = null;
    let estimateServiceUpdated = false;
    

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrder = {
        updateEstimateService() {
            estimateServiceUpdated = true;
            executionOrder.push('update');
            return {};
        }
    };


    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            receivedTx1 = transaction;
            return serviceOrder
        },

        async save(serviceOrder, receivedTx1) {
            receivedTx2 = receivedTx1;
            saveCalled = true;
            receivedServiceOrder = serviceOrder
            executionOrder.push('save');
        }
    };

    const updateEstimateService =
        new UpdateEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateServiceId = 2;
    const changes = { unitPrice: 20000}

    await updateEstimateService.execute({
        serviceOrderId,
        estimateServiceId,
        changes
    });

    assert.equal(receivedServiceOrder, serviceOrder);
    assert.equal(saveCalled, true);
    assert.equal(estimateServiceUpdated, true);
    assert.equal(receivedTx1, tx)
    assert.equal(receivedTx2, tx)
    assert.deepEqual(executionOrder, ['update', 'save']);
});

test('UpdateEstimateService -  mengembalikan DTO EstimateService terbaru', async () => {
    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrder = {
        estimateServices: [],

        updateEstimateService(estimateServiceId, changes) {
            const estimate = {
                id: 2,
                serviceId: changes.serviceId ?? 10,
                name: changes.name ?? 'Nambal Ban',
                quantity: changes.quantity ?? 1,
                unitPrice: changes.unitPrice ?? 20000,
                state: 'PENDING'
            };

            this.estimateServices.push(estimate);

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

    const updateEstimateService =
        new UpdateEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateServiceId = 2;
    const changes = {
        unitPrice: 35000,
        name: 'Ganti Ban'
    };

    const result = await updateEstimateService.execute({
        serviceOrderId,
        estimateServiceId,
        changes
    });

    assert.deepEqual(result, {
        id: 2,
        serviceId: 10,
        name: 'Ganti Ban',
        quantity: 1,
        unitPrice: 35000,
        state: 'PENDING'
    })
});

