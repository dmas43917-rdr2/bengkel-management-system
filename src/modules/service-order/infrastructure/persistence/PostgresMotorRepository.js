import MotorRepository from '../../application/contracts/MotorRepository.js';

class PostgresMotorRepository extends MotorRepository {
  constructor(db) {
    super();
    this.db = db;
  }

  async findById(motorId) {
  const result = await this.db.query(
    `
      SELECT
        id,
        customer_id,
        model,
        plate_number
      FROM motors
      WHERE id = $1
    `,
    [motorId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0];

  }
}

export default PostgresMotorRepository;