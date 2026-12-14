import test from 'node:test';
import assert from 'node:assert/strict';

import CancelEstimate from
    '../../../../src/modules/service-order/application/CancelEstimate.js';
import InvalidEstimateStateError from '../../../../src/modules/service-order/domain/errors/InvalidEstimateStateError.js';

test('CancelEstimate - meneruskan transaction dan serviceOrderId ke repository', async () => {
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
                cancelEstimate() {}
            }
        },
        async save() { }
    };

    const cancelEstimate =
        new CancelEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await cancelEstimate.execute({
        serviceOrderId,
        type,
        estimateId
    });

    assert.equal(receivedServiceOrderId, serviceOrderId);
    assert.equal(receivedTx, tx);
});

test('CancelEstimate - ServiceOrder tidak ditemukan', async () => {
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

    const cancelEstimate =
        new CancelEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await assert.rejects(
        () =>
            cancelEstimate.execute({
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

test('CancelEstimate - meneruskan type dan estimateId ke Domain', async () => {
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
                cancelEstimate(type, estimateId) {
                    receivedEstimateId = estimateId;
                    receivedType = type;
                }
            }
        },

        async save() { }
    };

    const cancelEstimate =
        new CancelEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await cancelEstimate.execute({
        serviceOrderId,
        type,
        estimateId
    });

    assert.equal(estimateId, receivedEstimateId);
    assert.equal(type, receivedType);
});

test('CancelEstimate - menyimpan ServiceOrder setelah pembatalan estimate di transaction yang sama', async () => {
    const tx = {};
    const executionOrder = [];

    let receivedTx1 = null;
    let receivedTx2 = null;
    let saveCalled = false;
    let receivedServiceOrder = null;
    let estimateCancelled = false;
    

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrder = {
        cancelEstimate() {
            estimateCancelled = true;
            executionOrder.push('cancel');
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

    const cancelEstimate =
        new CancelEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await cancelEstimate.execute({
        serviceOrderId,
        type,
        estimateId
    });

    assert.equal(receivedServiceOrder, serviceOrder);
    assert.equal(saveCalled, true);
    assert.equal(estimateCancelled, true);
    assert.equal(receivedTx1, tx);
    assert.equal(receivedTx2, tx);
    assert.deepEqual(executionOrder, ['cancel', 'save']);
});

test('CancelEstimate - domain gagal menghapus estimate', async () => {
    let saveCalled = false;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return {
                cancelEstimate() {
                    throw new InvalidEstimateStateError('cancel', 'APPROVED' )
                }
            }
        },

        async save() {
            saveCalled = true;
        }
    };

    const cancelEstimate =
        new CancelEstimate(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const type = 'service';
    const estimateId = 2;

    await assert.rejects(
        () =>
            cancelEstimate.execute({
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