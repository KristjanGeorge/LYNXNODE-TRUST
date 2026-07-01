import Fastify from 'fastify';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import { Pool } from 'pg';
import { config } from './config.js';
import { authRoutes } from './routes/auth.routes.js';
import { kycRoutes } from './routes/kyc.routes.js';
import { emissionsRoutes } from './routes/emissions.routes.js';
import { amlRoutes } from './routes/aml.routes.js';
import { documentsRoutes } from './routes/documents.routes.js';
import { escrowRoutes } from './routes/escrow.routes.js';
import { auditRoutes } from './routes/audit.routes.js';
import { reportsRoutes } from './routes/reports.routes.js';

const app = Fastify({ logger: true });

export const pool = new Pool({ connectionString: config.databaseUrl });

async function main() {
  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, { origin: true });
  await app.register(rateLimit, { max: 300, timeWindow: '1 minute' });
  await app.register(jwt, { secret: config.jwtSecret });
  await app.register(multipart, { limits: { fileSize: 20 * 1024 * 1024 } });

  app.get('/health', async () => ({
    status: 'ok',
    service: 'trust-service',
    version: '1.0.0',
    did: config.lynxnodeTrustDid,
  }));

  await app.register(authRoutes, { prefix: '/v1/auth' });
  await app.register(kycRoutes, { prefix: '/v1/kyc' });
  await app.register(emissionsRoutes, { prefix: '/v1/emissions' });
  await app.register(amlRoutes, { prefix: '/v1/aml' });
  await app.register(documentsRoutes, { prefix: '/v1/documents' });
  await app.register(escrowRoutes, { prefix: '/v1/escrow' });
  await app.register(auditRoutes, { prefix: '/v1/audit' });
  await app.register(reportsRoutes, { prefix: '/v1/reports' });

  await app.listen({ port: config.port, host: '0.0.0.0' });
  app.log.info(`trust-service listening on port ${config.port}`);
}

main().catch((err) => { console.error(err); process.exit(1); });
