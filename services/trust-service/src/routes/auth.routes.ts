import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { pool } from '../index.js';
import { auditService } from '../services/audit.service.js';

export async function authRoutes(app: FastifyInstance) {
  app.post('/login', async (req, reply) => {
    const { email, password, totpToken } = req.body as {
      email: string; password: string; totpToken?: string;
    };

    const { rows } = await pool.query(
      'SELECT * FROM lynxnode.operators WHERE email = $1 AND active = true',
      [email]
    );

    if (!rows.length) return reply.code(401).send({ error: 'Invalid credentials' });
    const op = rows[0];

    const valid = await bcrypt.compare(password, op.password_hash);
    if (!valid) return reply.code(401).send({ error: 'Invalid credentials' });

    if (op.totp_secret && totpToken) {
      const speakeasy = await import('speakeasy');
      const verified = speakeasy.default.totp.verify({
        secret: op.totp_secret,
        encoding: 'base32',
        token: totpToken,
        window: 1,
      });
      if (!verified) return reply.code(401).send({ error: 'Invalid TOTP token' });
    }

    await pool.query(
      'UPDATE lynxnode.operators SET last_login_at = NOW() WHERE id = $1',
      [op.id]
    );

    await auditService.log(pool, {
      operatorId: op.id,
      actionType: 'LOGIN',
      subjectRef: op.did,
      detail: { email: op.email },
      ipAddress: req.ip,
    });

    const token = app.jwt.sign({
      sub: op.id,
      did: op.did,
      role: op.role,
      email: op.email,
      name: op.full_name,
    }, { expiresIn: '8h' });

    return { token, operator: { id: op.id, email: op.email, name: op.full_name, role: op.role, did: op.did } };
  });

  app.post('/logout', { onRequest: [app.authenticate] }, async (req, reply) => {
    const payload = req.user as { sub: string };
    await auditService.log(pool, {
      operatorId: payload.sub,
      actionType: 'LOGOUT',
      detail: {},
      ipAddress: req.ip,
    });
    return { ok: true };
  });

  app.get('/me', { onRequest: [app.authenticate] }, async (req) => {
    const payload = req.user as { sub: string };
    const { rows } = await pool.query(
      'SELECT id, email, full_name, role, did, last_login_at FROM lynxnode.operators WHERE id = $1',
      [payload.sub]
    );
    return rows[0] ?? null;
  });
}

declare module 'fastify' {
  interface FastifyInstance { authenticate: (req: any, reply: any) => Promise<void>; }
}
