import test from 'node:test';
import assert from 'node:assert/strict';

import AddEstimateService from
    '../../../../src/modules/service-order/application/AddEstimateService.js';

test('AddEstimateService - meneruskan transaction ke repository', async () => {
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
                addEstimateService() {
                    return {};
                }
            }
        },
        async save() { }
    };

    const addEstimateService =
        new AddEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateService = {};

    await addEstimateService.execute({
        serviceOrderId,
        estimateService
    });

    assert.equal(receivedTx, tx);
});

test('AddEstimateService - serviceOrderId diteruskan  ke repository', async () => {
    const tx = {};

    let receivedServiceOrderId = null;

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            receivedServiceOrderId = serviceOrderId;
            return {
                addEstimateService() {
                    return {};
                }
            }
        },

        async save() { }
    };

    const addEstimateService =
        new AddEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateService = {};

    await addEstimateService.execute({
        serviceOrderId,
        estimateService
    });

    assert.equal(receivedServiceOrderId, serviceOrderId);
});

test('AddEstimateService - ServiceOrder tidak ditemukan', async () => {
    const tx = {};

    let saveCalled = false;

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            return null
        },

        async save() {
            saveCalled = true
        }
    };

    const addEstimateService =
        new AddEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateService = {};

    await assert.rejects(
        () =>
            addEstimateService.execute({
                serviceOrderId,
                estimateService
            }),
        {
            name: 'ServiceOrderNotFoundError'
        }
    );

    assert.equal(saveCalled, false);
});

test('AddEstimateService - meneruskan estimateService ke Domain', async () => {
    const tx = {};

    let receivedArguments = null;

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrder = {
        addEstimateService(argumentFromUsecase) {
            receivedArguments = argumentFromUsecase;
            return {};
        }
    };


    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            return serviceOrder
        },

        async save() { }
    };

    const addEstimateService =
        new AddEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateService = {};

    await addEstimateService.execute({
        serviceOrderId,
        estimateService
    });

    assert.deepEqual(estimateService, receivedArguments);
});

test('AddEstimateService - menyimpan ServiceOrder setelah EstimateService ditambahkan', async () => {
    const tx = {};

    let saveCalled = false;
    let receivedServiceOrder = null;
    let estimateServiceAdded = false;

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrder = {
        addEstimateService() {
            estimateServiceAdded = true;
            return {};
        }
    };


    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            return serviceOrder
        },

        async save(serviceOrder) {
            saveCalled = true;
            receivedServiceOrder = serviceOrder
        }
    };

    const addEstimateService =
        new AddEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateService = {};

    await addEstimateService.execute({
        serviceOrderId,
        estimateService
    });

    assert.equal(receivedServiceOrder, serviceOrder);
    assert.equal(saveCalled, true);
    assert.equal(estimateServiceAdded, true);
});

test('AddEstimateService -  mengembalikan DTO EstimateService yang baru ditambahkan', async () => {
    const tx = {};

    const transactionManager = {
        async run(callback) {
            return callback(tx);
        }
    };

    const serviceOrder = {
        estimateServices: [],

        addEstimateService(estimateService) {
            const estimate = {
                id: null,
                serviceId: estimateService.serviceId,
                name: estimateService.name,
                quantity: estimateService.quantity,
                unitPrice: estimateService.unitPrice,
                state: 'PENDING'
            };

            this.estimateServices.push(estimate);

            return estimate;
        }
    };

    const serviceOrderRepository = {
        async findByIdForEstimateManagement(serviceOrderId, transaction) {
            return serviceOrder
        },

        async save(serviceOrder) {
            serviceOrder.estimateServices[0].id = 25;
        }
    };

    const addEstimateService =
        new AddEstimateService(
            serviceOrderRepository,
            transactionManager
        );

    const serviceOrderId = 1;
    const estimateService = {
        serviceId: 2,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000
    };

    const result = await addEstimateService.execute({
        serviceOrderId,
        estimateService
    });

    assert.deepEqual(result, {
        id: 25,
        serviceId: 2,
        name: 'Nambal Ban',
        quantity: 1,
        unitPrice: 15000,
        state: 'PENDING'
    })
});

