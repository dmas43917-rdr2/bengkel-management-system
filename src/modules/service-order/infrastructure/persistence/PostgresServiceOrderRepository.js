import ServiceOrderRepository
  from '../../application/contracts/ServiceOrderRepository.js';

import ServiceOrder from '../../domain/ServiceOrder.js';

class PostgresServiceOrderRepository extends ServiceOrderRepository {
  constructor(db) {
    super();
    this.db = db;
  }

  async save(serviceOrder, tx) {
    const db = tx ?? this.db;

    if (serviceOrder.id !== null) {
      const result = await db.query(
        `
        UPDATE service_orders
        SET
          diagnosis = $1,
          state = $2
        WHERE id = $3
        RETURNING
          id,
          motor_id,
          diagnosis,
          state,
          created_at
      `,
        [
          serviceOrder.diagnosis,
          serviceOrder.state,
          serviceOrder.id
        ]
      );

      const row = result.rows[0];

      serviceOrder.id = row.id;
      serviceOrder.createdAt = row.created_at;

      for (const estimate of serviceOrder.estimateServices) {
        if (estimate.id === null) {
          const result = await db.query(
            `
            INSERT INTO estimate_services (
            service_order_id,
            service_id,
            name,
            quantity,
            unit_price,
            state
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING
            id,
            service_order_id,
            service_id,
            name,
            quantity,
            unit_price,
            state
            `,
            [
              serviceOrder.id,
              estimate.serviceId,
              estimate.name,
              estimate.quantity,
              estimate.unitPrice,
              estimate.state
            ]
          );

          estimate.id = result.rows[0].id;
        } else {
          await db.query(
            `
            UPDATE estimate_services
            SET state = $1
            WHERE id = $2 AND service_order_id = $3
            `,
            [
              estimate.state,
              estimate.id,
              serviceOrder.id
            ]
          );
        }
      }

      for (const estimate of serviceOrder.estimateWorks) {
        if (estimate.id === null) {
          const result = await db.query(
            `
            INSERT INTO estimate_works (
            service_order_id,
            name,
            quantity,
            unit_price,
            state
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING
            id,
            service_order_id,
            name,
            quantity,
            unit_price,
            state
            `,
            [
              serviceOrder.id,
              estimate.name,
              estimate.quantity,
              estimate.unitPrice,
              estimate.state
            ]
          );

          estimate.id = result.rows[0].id;
        } else {
          await db.query(
            `
            UPDATE estimate_works
            SET state = $1
            WHERE id = $2 AND service_order_id = $3
            `,
            [
              estimate.state,
              estimate.id,
              serviceOrder.id
            ]
          );
        }
      }

      for (const estimate of serviceOrder.estimateParts) {
        if (estimate.id === null) {
          const result = await db.query(
            `
            INSERT INTO estimate_parts (
            service_order_id,
            spare_part_id,
            name,
            quantity,
            unit_price,
            state
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING
            id,
            service_order_id,
            spare_part_id,
            name,
            quantity,
            unit_price,
            state
            `,
            [
              serviceOrder.id,
              estimate.sparePartId,
              estimate.name,
              estimate.quantity,
              estimate.unitPrice,
              estimate.state
            ]
          );

          estimate.id = result.rows[0].id;
        } else {
          await db.query(
            `
            UPDATE estimate_parts
            SET state = $1
            WHERE id = $2 AND service_order_id = $3
            `,
            [
              estimate.state,
              estimate.id,
              serviceOrder.id
            ]
          );
        }
      }

      for (const work of serviceOrder.works) {
        if (work.id === null) {
          const result = await db.query(
            `
          INSERT INTO works (
            service_order_id,
            service_id,
            name,
            quantity,
            unit_price,
            state
          )
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING
            id,
            service_order_id,
            service_id,
            name,
            quantity,
            unit_price,
            state
        `,
            [
              serviceOrder.id,
              work.serviceId,
              work.name,
              work.quantity,
              work.unitPrice,
              work.state
            ]
          );

          work.id = result.rows[0].id;
        } else {
          await db.query(
            `UPDATE works
            SET state = $1
            WHERE id = $2 AND service_order_id = $3
            `,
            [
              work.state,
              work.id,
              serviceOrder.id
            ]
          );
        }
      }

      for (const partUsage of serviceOrder.partUsages) {
        if (partUsage.id === null) {
          const result = await db.query(
            `
        INSERT INTO part_usages (
          service_order_id,
          sparepart_id,
          name,
          quantity,
          unit_price,
          state
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
          id,
          service_order_id,
          sparepart_id,
          name,
          quantity,
          unit_price,
          state
      `,
            [
              serviceOrder.id,
              partUsage.sparePartId,
              partUsage.name,
              partUsage.quantity,
              partUsage.unitPrice,
              partUsage.state
            ]
          );

          partUsage.id = result.rows[0].id;
        }
      }

      return serviceOrder;
    }

    const result = await db.query(
      `
          INSERT INTO service_orders (
            motor_id,
            diagnosis,
            state
          )
          VALUES ($1, $2, $3)
          RETURNING
            id,
            motor_id,
            diagnosis,
            state,
            created_at
        `,
      [
        serviceOrder.motorId,
        serviceOrder.diagnosis,
        serviceOrder.state
      ]
    );

    const row = result.rows[0];

    serviceOrder.id = row.id;
    serviceOrder.createdAt = row.created_at;

    return serviceOrder;
  }

  async findByIdForEstimateManagement(serviceOrderId, tx) {
    const db = tx ?? this.db;

    const result = await db.query(
      `
        SELECT
          id,
          motor_id,
          diagnosis,
          state,
          created_at
        FROM service_orders
        WHERE id = $1
        FOR UPDATE
      `,
      [serviceOrderId]
    );

    if (result.rows.length === 0) return null;

    const serviceOrderRow = result.rows[0];

    const estimateServicesResult = await db.query(
      `
        SELECT
          id,
          service_order_id,
          service_id,
          name,
          quantity,
          unit_price,
          state
        FROM estimate_services
        WHERE service_order_id = $1
      `,
      [serviceOrderId]
    );

    const estimateWorksResult = await db.query(
      `
        SELECT
          id,
          service_order_id,
          name,
          quantity,
          unit_price,
          state
        FROM estimate_works
        WHERE service_order_id = $1
      `,
      [serviceOrderId]
    );

    const estimatePartsResult = await db.query(
      `
        SELECT
          id,
          service_order_id,
          sparepart_id,
          name,
          quantity,
          unit_price,
          state
        FROM estimate_parts
        WHERE service_order_id = $1
      `,
      [serviceOrderId]
    );

    return ServiceOrder.reconstruct({
      id: serviceOrderRow.id,
      motorId: serviceOrderRow.motor_id,
      diagnosis: serviceOrderRow.diagnosis,
      state: serviceOrderRow.state,
      createdAt: serviceOrderRow.created_at,

      estimateServices: estimateServicesResult.rows,
      estimateWorks: estimateWorksResult.rows,
      estimateParts: estimatePartsResult.rows,
      works: [],
      partUsages: []
    });

  }

  async findByIdForStart(serviceOrderId, tx) {
    const db = tx ?? this.db;

    const result = await db.query(
      `
        SELECT
          id,
          motor_id,
          diagnosis,
          state,
          created_at
        FROM service_orders
        WHERE id = $1
        FOR UPDATE
      `,
      [serviceOrderId]
    );

    if (result.rows.length === 0) return null;

    const serviceOrderRow = result.rows[0];

    const worksResult = await db.query(
      `
        SELECT
          id,
          service_order_id,
          service_id,
          name,
          quantity,
          unit_price,
          state
        FROM works
        WHERE service_order_id = $1
      `,
      [serviceOrderId]
    );

    const partUsagesResult = await db.query(
      `
        SELECT
          id,
          service_order_id,
          sparepart_id,
          name,
          quantity,
          unit_price,
          state
        FROM part_usages
        WHERE service_order_id = $1
      `,
      [serviceOrderId]
    );

    return ServiceOrder.reconstruct({
      id: serviceOrderRow.id,
      motorId: serviceOrderRow.motor_id,
      diagnosis: serviceOrderRow.diagnosis,
      state: serviceOrderRow.state,
      createdAt: serviceOrderRow.created_at,

      estimateServices: [],
      estimateWorks: [],
      estimateParts: [],

      works: worksResult.rows,
      partUsages: partUsagesResult.rows
    });
  }
}

export default PostgresServiceOrderRepository;