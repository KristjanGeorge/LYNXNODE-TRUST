import { FastifyInstance } from 'fastify';
import { pool } from '../index.js';
import { emissionsService } from '../services/emissions.service.js';
import { auditService } from '../services/audit.service.js';

export async function emissionsRoutes(app: FastifyInstance) {
  const auth = { onRequest: [app.authenticate] };

  app.get('/', auth, async (req) => {
    const { status } = req.query as { status?: string };
    const query = status
      ? `SELECT * FROM lynxnode.emission_reviews WHERE status = $1 ORDER BY created_at DESC`
      : `SELECT * FROM lynxnode.emission_reviews ORDER BY created_at DESC`;
    const { rows } = await pool.query(query, status ? [status] : []);
    return rows;
  });

  app.get('/stats', auth, async () => {
    const { rows } = await pool.query(
      `SELECT status, COUNT(*) AS count FROM lynxnode.emission_reviews GROUP BY status`
    );
    const stats: Record<string, number> = {};
    rows.forEach((r) => { stats[r.status] = parseInt(r.count); });
    return stats;
  });

  app.get('/:id', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const { rows } = await pool.query(
      `SELECT er.*, o.full_name AS reviewer_name
       FROM lynxnode.emission_reviews er
       LEFT JOIN lynxnode.operators o ON o.id = er.reviewer_id
       WHERE er.id = $1`,
      [id]
    );
    if (!rows.length) return reply.code(404).send({ error: 'Not found' });

    const emission = rows[0];
    // Fetch live workflow from SmartLab
    try {
      const workflow = await emissionsService.getSmartLabWorkflow(emission.workflow_id);
      return { ...emission, smartlab_workflow: workflow };
    } catch {
      return emission;
    }
  });

  app.post('/:id/advance', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const { step, notes, cmfRef } = req.body as {
      step: string; notes?: string; cmfRef?: string;
    };
    const operator = req.user as { sub: string };

    const result = await emissionsService.advanceStep(pool, id, step, notes, cmfRef, operator.sub);
    if (!result) return reply.code(404).send({ error: 'Emission review not found' });

    await auditService.log(pool, {
      operatorId: operator.sub,
      actionType: 'EMISSION_STEP_ADVANCED',
      subjectRef: result.workflow_id,
      detail: { emissionId: id, step, notes, cmfRef },
      ipAddress: req.ip,
    });

    return result;
  });

  app.post('/register', auth, async (req) => {
    const body = req.body as {
      workflowId: string; issuerDid: string; assetType: string;
      assetReference?: string; nominalValueMicros: string;
    };
    const { rows } = await pool.query(
      `INSERT INTO lynxnode.emission_reviews
         (workflow_id, issuer_did, asset_type, asset_reference, nominal_value_micros, current_step)
       VALUES ($1,$2,$3,$4,$5,'INITIATED')
       ON CONFLICT (workflow_id) DO UPDATE SET updated_at = NOW()
       RETURNING *`,
      [body.workflowId, body.issuerDid, body.assetType, body.assetReference ?? null, body.nominalValueMicros]
    );
    return rows[0];
  });
}
