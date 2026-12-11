import test from 'node:test';
import assert from 'node:assert/strict';

import AddEstimatePart from
    '../../../../src/modules/service-order/application/AddEstimatePart.js';

test('AddEstimatePart - meneruskan transaction ke repository', async () => {
    const tx = {};

    let receivedTx = null;

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            receivedTx = transaction;
            return {
                addEstimatePart() {
                    return {};
                }
            }
        },
        async save() { }
    };

    const addEstimatePart =
        new AddEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePart = {};

    await addEstimatePart.execute({
        serviceOrderId,
        estimatePart
    });

    assert.equal(receivedTx, tx);
});

test('AddEstimatePart - serviceOrderId diteruskan  ke repository', async () => {
    let receivedServiceOrderId = null;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId) {
            receivedServiceOrderId = serviceOrderId;
            return {
                addEstimatePart() {
                    return {};
                }
            }
        },

        async save() { }
    };

    const addEstimatePart =
        new AddEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePart = {};

    await addEstimatePart.execute({
        serviceOrderId,
        estimatePart
    });

    assert.equal(receivedServiceOrderId, serviceOrderId);
});

test('AddEstimatePart - ServiceOrder tidak ditemukan', async () => {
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

    const addEstimatePart =
        new AddEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePart = {};

    await assert.rejects(
        () =>
            addEstimatePart.execute({
                serviceOrderId,
                estimatePart
            }),
        {
            name: 'ServiceOrderNotFoundError'
        }
    );

    assert.equal(saveCalled, false);
});

test('AddEstimatePart - meneruskan estimatePart ke Domain', async () => {
    let receivedArguments = null;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return {
                addEstimatePart(argumentFromUsecase) {
                    receivedArguments = argumentFromUsecase;
                    return {};
                }
            }
        },

        async save() { }
    };

    const addEstimatePart =
        new AddEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePart = {};

    await addEstimatePart.execute({
        serviceOrderId,
        estimatePart
    });

    assert.equal(estimatePart, receivedArguments);
});

test('AddEstimatePart - menyimpan ServiceOrder setelah EstimatePart ditambahkan', async () => {
    let saveCalled = false;
    let receivedServiceOrder = null;
    let estimatePartAdded = false;

    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrder = {
        addEstimatePart() {
            estimatePartAdded = true;
            return {};
        }
    };


    const serviceOrderRepository = {
        async findByIdForEstimateManagement() {
            return serviceOrder
        },

        async save(serviceOrder) {
            saveCalled = true;
            receivedServiceOrder = serviceOrder
        }
    };

    const addEstimatePart =
        new AddEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePart = {};

    await addEstimatePart.execute({
        serviceOrderId,
        estimatePart
    });

    assert.equal(receivedServiceOrder, serviceOrder);
    assert.equal(saveCalled, true);
    assert.equal(estimatePartAdded, true);
});

test('AddEstimatePart -  mengembalikan DTO EstimatePart yang baru ditambahkan', async () => {
    const transactionManager = {
        async run(callback) {
            return callback({});
        }
    };

    const serviceOrder = {
        estimateParts: [],

        addEstimatePart(estimatePart) {
            const estimate = {
                id: null,
                sparePartId: estimatePart.sparePartId,
                name: estimatePart.name,
                quantity: estimatePart.quantity,
                unitPrice: estimatePart.unitPrice,
                state: 'PENDING'
            };

            this.estimateParts.push(estimate);

            return estimate;
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            return serviceOrder
        },

        async save(serviceOrder) {
            serviceOrder.estimateParts[0].id = 25;
        }
    };

    const addEstimatePart =
        new AddEstimatePart(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimatePart = {
        sparePartId: 2,
        name: 'Kampas Rem Depan',
        quantity: 1,
        unitPrice: 35000
    };

    const result = await addEstimatePart.execute({
        serviceOrderId,
        estimatePart
    });

    assert.deepEqual(result, {
        id: 25,
        sparePartId: 2,
        name: 'Kampas Rem Depan',
        quantity: 1,
        unitPrice: 35000,
        state: 'PENDING'
    })
});

