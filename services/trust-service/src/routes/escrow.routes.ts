import { FastifyInstance } from 'fastify';
import { pool } from '../index.js';
import { auditService } from '../services/audit.service.js';

export async function escrowRoutes(app: FastifyInstance) {
  const auth = { onRequest: [app.authenticate] };

  // Operaciones de escrow pendientes de autorización TrustProvider
  app.get('/pending', auth, async () => {
    // Queries smartlab for emissions needing mint authorization
    const { rows } = await pool.query(
      `SELECT * FROM lynxnode.emission_reviews
       WHERE status IN ('CMF_APPROVED') AND current_step = 'CMF_REGISTRATION'
       ORDER BY updated_at ASC`
    );
    return rows;
  });

  app.get('/summary', auth, async () => {
    const { rows } = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'CMF_APPROVED') AS pending_mint,
         COUNT(*) FILTER (WHERE status = 'COMPLETED') AS minted,
         COALESCE(SUM(nominal_value_micros::NUMERIC) FILTER (WHERE status = 'COMPLETED'), 0) AS total_minted_micros
       FROM lynxnode.emission_reviews`
    );
    return rows[0];
  });

  app.post('/:id/authorize', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const { notes } = req.body as { notes?: string };
    const operator = req.user as { sub: string };

    const { rows } = await pool.query(
      `UPDATE lynxnode.emission_reviews
       SET status = 'COMPLETED', current_step = 'TOKEN_MINTED', updated_at = NOW(), reviewer_id = $2
       WHERE id = $1 RETURNING *`,
      [id, operator.sub]
    );

    if (!rows.length) return reply.code(404).send({ error: 'Emission review not found' });

    await auditService.log(pool, {
      operatorId: operator.sub,
      actionType: 'ESCROW_AUTHORIZED',
      subjectRef: rows[0].workflow_id,
      detail: { emissionId: id, notes },
      ipAddress: req.ip,
    });

    return rows[0];
  });
}
