import { FastifyInstance } from 'fastify';
import { pool } from '../index.js';
import { kycService } from '../services/kyc.service.js';
import { auditService } from '../services/audit.service.js';

export async function kycRoutes(app: FastifyInstance) {
  const auth = { onRequest: [app.authenticate] };

  app.get('/queue', auth, async (req) => {
    const { status } = req.query as { status?: string };
    const st = status ?? 'PENDING';
    const { rows } = await pool.query(
      `SELECT kr.*, o.full_name AS reviewer_name
       FROM lynxnode.kyc_reviews kr
       LEFT JOIN lynxnode.operators o ON o.id = kr.reviewer_id
       WHERE kr.status = $1
       ORDER BY kr.requested_at ASC`,
      [st]
    );
    return rows;
  });

  app.get('/stats', auth, async () => {
    const { rows } = await pool.query(
      `SELECT status, COUNT(*) AS count FROM lynxnode.kyc_reviews GROUP BY status`
    );
    const stats: Record<string, number> = {};
    rows.forEach((r) => { stats[r.status] = parseInt(r.count); });
    return stats;
  });

  app.get('/:id', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const { rows } = await pool.query(
      `SELECT kr.*, o.full_name AS reviewer_name
       FROM lynxnode.kyc_reviews kr
       LEFT JOIN lynxnode.operators o ON o.id = kr.reviewer_id
       WHERE kr.id = $1`,
      [id]
    );
    if (!rows.length) return reply.code(404).send({ error: 'Not found' });
    return rows[0];
  });

  app.post('/:id/approve', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const { notes } = req.body as { notes?: string };
    const operator = req.user as { sub: string };

    const review = await kycService.approve(pool, id, operator.sub, notes);
    if (!review) return reply.code(404).send({ error: 'Review not found' });

    await auditService.log(pool, {
      operatorId: operator.sub,
      actionType: 'KYC_APPROVED',
      subjectRef: review.subject_did,
      detail: { kycReviewId: id, kyc_level: review.kyc_level, notes },
      ipAddress: req.ip,
    });

    return review;
  });

  app.post('/:id/reject', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const { notes } = req.body as { notes: string };
    const operator = req.user as { sub: string };

    const review = await kycService.reject(pool, id, operator.sub, notes);
    if (!review) return reply.code(404).send({ error: 'Review not found' });

    await auditService.log(pool, {
      operatorId: operator.sub,
      actionType: 'KYC_REJECTED',
      subjectRef: review.subject_did,
      detail: { kycReviewId: id, notes },
      ipAddress: req.ip,
    });

    return review;
  });

  app.post('/submit', auth, async (req) => {
    const body = req.body as {
      subjectDid: string; kycLevel: number; documentType: string;
      documentHash: string; countryCode: string; selfieUrl?: string;
    };
    const { rows } = await pool.query(
      `INSERT INTO lynxnode.kyc_reviews
         (subject_did, kyc_level, document_type, document_hash, country_code, selfie_url)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [body.subjectDid, body.kycLevel, body.documentType, body.documentHash, body.countryCode, body.selfieUrl ?? null]
    );
    return rows[0];
  });
}
