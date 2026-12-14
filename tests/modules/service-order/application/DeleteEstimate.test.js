import test from 'node:test';
import assert from 'node:assert/strict';

import DeleteEstimate from
    '../../../../src/modules/service-order/application/DeleteEstimate.js';
import InvalidEstimateStateError from '../../../../src/modules/service-order/domain/errors/InvalidEstimateStateError.js';

test('DeleteEstimate - meneruskan transaction dan serviceOrderId ke repository', async () => {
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
                deleteEstimate() {}
            }
        },
        async save() { }
    };

    const deleteEstimate =
        new DeleteEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await deleteEstimate.execute({
        serviceOrderId,
        type,
        estimateId
    });

    assert.equal(receivedServiceOrderId, serviceOrderId);
    assert.equal(receivedTx, tx);
});

test('DeleteEstimate - ServiceOrder tidak ditemukan', async () => {
    let saveCalled = false;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return null;
        },

        async save() {
            saveCalled = true;
        }
    };

    const deleteEstimate =
        new DeleteEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await assert.rejects(
        () =>
            deleteEstimate.execute({
                serviceOrderId,
                type,
                estimateId
            }),
        {
            name: 'ServiceOrderNotFoundError'
        }
    );

    assert.equal(saveCalled, false);
});

test('DeleteEstimate - meneruskan type dan estimateId ke Domain', async () => {
    let receivedEstimateId = null;
    let receivedType = null;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return {
                deleteEstimate(type, estimateId) {
                    receivedEstimateId = estimateId;
                    receivedType = type;
                }
            }
        },

        async save() { }
    };

    const deleteEstimate =
        new DeleteEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await deleteEstimate.execute({
        serviceOrderId,
        type,
        estimateId
    });

    assert.equal(estimateId, receivedEstimateId);
    assert.equal(type, receivedType);
});

test('DeleteEstimate - menyimpan ServiceOrder setelah penghapusan estimate di transaction yang sama', async () => {
    const tx = {};
    const executionOrder = [];

    let receivedTx1 = null;
    let receivedTx2 = null;
    let saveCalled = false;
    let receivedServiceOrder = null;
    let estimateDeleted = false;
    

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrder = {
        deleteEstimate() {
            estimateDeleted = true;
            executionOrder.push('delete');
        }
    };


    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            receivedTx1 = transaction;
            return serviceOrder;
        },

        async save(serviceOrder, transaction) {
            receivedTx2 = transaction;
            saveCalled = true;
            receivedServiceOrder = serviceOrder
            executionOrder.push('save');
        }
    };

    const deleteEstimate =
        new DeleteEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await deleteEstimate.execute({
        serviceOrderId,
        type,
        estimateId
    });

    assert.equal(receivedServiceOrder, serviceOrder);
    assert.equal(saveCalled, true);
    assert.equal(estimateDeleted, true);
    assert.equal(receivedTx1, tx);
    assert.equal(receivedTx2, tx);
    assert.deepEqual(executionOrder, ['delete', 'save']);
});

test('DeleteEstimate - domain gagal menghapus estimate', async () => {
    let saveCalled = false;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return {
                deleteEstimate() {
                    throw new InvalidEstimateStateError
                }
            }
        },

        async save() {
            saveCalled = true;
        }
    };

    const deleteEstimate =
        new DeleteEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await assert.rejects(
        () =>
            deleteEstimate.execute({
                serviceOrderId,
                type,
                estimateId
            }),
        {
            name: 'InvalidEstimateStateError'
        }
    );

    assert.equal(saveCalled, false);
});