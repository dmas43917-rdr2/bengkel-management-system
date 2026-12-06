import test from 'node:test';
import assert from 'node:assert/strict';

import errorHandler
  from '../../../../../src/modules/service-order/interfaces/http/errorHandler.js';

const createMockResponse = () => {
    const res = {
      statusCode: null,
      body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    }
    };

    return res;
  };

test('errorHandler - InvalidEstimateIdError respons http 400', () => {
  const error = new Error('Invalid estimate ID');
  error.name = 'InvalidEstimateIdError';

  const res = createMockResponse();

  errorHandler(error, {}, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, {
     message: 'Invalid estimate ID'
  });
});

test('errorHandler - InvalidEstimateError respons http 400', () => {
  const error = new Error('Invalid estimate');
  error.name = 'InvalidEstimateError';

  const res = createMockResponse();

  errorHandler(error, {}, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, {
     message: 'Invalid estimate'
  });
});

test('errorHandler - NoApprovedEstimateError respons http 400', () => {
  const error = new Error('No approved estimate');
  error.name = 'NoApprovedEstimateError';

  const res = createMockResponse();

  errorHandler(error, {}, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, {
     message: 'No approved estimate'
  });
});

test('errorHandler - InvalidEstimateStateError respons http 400', () => {
  const error = new Error('estimate state error');
  error.name = 'InvalidEstimateStateError';

  const res = createMockResponse();

  errorHandler(error, {}, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, {
     message: 'estimate state error'
  });
});

test('errorHandler - error tidak dikenal respons http 500 ', () => {
  const error = new Error('Internal server error');

  const res = createMockResponse();

  errorHandler(error, {}, res, () => {});

  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, {
     message: 'Internal server error'
  });
});