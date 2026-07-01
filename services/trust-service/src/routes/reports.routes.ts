import { FastifyInstance } from 'fastify';
import { pool } from '../index.js';
import { reportsService } from '../services/reports.service.js';

export async function reportsRoutes(app: FastifyInstance) {
  const auth = { onRequest: [app.authenticate] };

  app.get('/:type', auth, async (req, reply) => {
    const { type } = req.params as { type: string };
    if (!['bcch', 'uaf', 'cmf'].includes(type)) {
      return reply.code(400).send({ error: 'Invalid report type. Use: bcch, uaf, cmf' });
    }
    const report = await reportsService.generate(pool, type as 'bcch' | 'uaf' | 'cmf');
    return report;
  });

  app.get('/', auth, async () => {
    const [bcch, uaf, cmf] = await Promise.all([
      reportsService.generate(pool, 'bcch'),
      reportsService.generate(pool, 'uaf'),
      reportsService.generate(pool, 'cmf'),
    ]);
    return { bcch, uaf, cmf, generatedAt: new Date().toISOString() };
  });
}
