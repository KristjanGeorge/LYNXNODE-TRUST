import { FastifyInstance } from 'fastify';
import { pool } from '../index.js';

export async function auditRoutes(app: FastifyInstance) {
  const auth = { onRequest: [app.authenticate] };

  app.get('/', auth, async (req) => {
    const { page = '1', limit = '50', actionType, operatorId } = req.query as {
      page?: string; limit?: string; actionType?: string; operatorId?: string;
    };

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (actionType) { params.push(actionType); conditions.push(`ta.action_type = $${params.length}`); }
    if (operatorId) { params.push(operatorId); conditions.push(`ta.operator_id = $${params.length}`); }

    params.push(parseInt(limit));
    params.push(offset);
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const { rows } = await pool.query(
      `SELECT ta.*, o.full_name AS operator_name, o.email AS operator_email
       FROM lynxnode.trust_actions ta
       LEFT JOIN lynxnode.operators o ON o.id = ta.operator_id
       ${where}
       ORDER BY ta.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const countParams = conditions.length
      ? params.slice(0, params.length - 2)
      : [];
    const { rows: countRows } = await pool.query(
      `SELECT COUNT(*) FROM lynxnode.trust_actions ta ${where}`,
      countParams
    );

    return {
      data: rows,
      total: parseInt(countRows[0].count),
      page: parseInt(page),
      limit: parseInt(limit),
    };
  });
}
