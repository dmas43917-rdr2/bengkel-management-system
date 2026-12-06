import TransactionManager from
  '../../../modules/service-order/application/contracts/TransactionManager.js';

class PostgresTransactionManager extends TransactionManager {
  constructor(pool) {
    super();
    this.pool = pool;
  }

  async run(callback) {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      const result = await callback(client);

      await client.query('COMMIT');

      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export default PostgresTransactionManager;