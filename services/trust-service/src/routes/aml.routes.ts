import { FastifyInstance } from 'fastify';
import { pool } from '../index.js';
import { amlService } from '../services/aml.service.js';
import { auditService } from '../services/audit.service.js';

export async function amlRoutes(app: FastifyInstance) {
  const auth = { onRequest: [app.authenticate] };

  // SAR pendientes de confirmación UAF (sar_filed=true, uaf_report_ref=null)
  app.get('/queue', auth, async () => {
    const records = await amlService.getPendingQueue(pool);
    return records;
  });

  app.get('/stats', auth, async () => {
    const stats = await amlService.getStats(pool);
    return stats;
  });

  app.get('/:id', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const record = await amlService.getById(pool, id);
    if (!record) return reply.code(404).send({ error: 'AML record not found' });
    return record;
  });

  app.post('/:id/confirm', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const { uafRef } = req.body as { uafRef: string };
    const operator = req.user as { sub: string };

    const record = await amlService.confirmSar(pool, id, uafRef);
    if (!record) return reply.code(404).send({ error: 'AML record not found' });

    await auditService.log(pool, {
      operatorId: operator.sub,
      actionType: 'AML_CONFIRMED',
      subjectRef: record.transaction_id,
      detail: { amlId: id, uafRef },
      ipAddress: req.ip,
    });

    return record;
  });

  app.post('/:id/escalate', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const { notes } = req.body as { notes: string };
    const operator = req.user as { sub: string };

    await auditService.log(pool, {
      operatorId: operator.sub,
      actionType: 'AML_ESCALATED',
      subjectRef: id,
      detail: { amlId: id, notes },
      ipAddress: req.ip,
    });

    return { ok: true, amlId: id, escalated: true };
  });
}
