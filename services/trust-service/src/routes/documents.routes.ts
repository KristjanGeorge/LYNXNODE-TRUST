import { FastifyInstance } from 'fastify';
import { pool } from '../index.js';
import { documentsService } from '../services/documents.service.js';
import { auditService } from '../services/audit.service.js';

export async function documentsRoutes(app: FastifyInstance) {
  const auth = { onRequest: [app.authenticate] };

  app.get('/', auth, async (req) => {
    const { tokenId, workflowId, type } = req.query as {
      tokenId?: string; workflowId?: string; type?: string;
    };
    const conditions: string[] = [];
    const params: string[] = [];
    if (tokenId)    { params.push(tokenId);    conditions.push(`token_id = $${params.length}`); }
    if (workflowId) { params.push(workflowId); conditions.push(`workflow_id = $${params.length}`); }
    if (type)       { params.push(type);       conditions.push(`type = $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await pool.query(
      `SELECT d.*, o.full_name AS uploaded_by_name
       FROM lynxnode.documents d
       LEFT JOIN lynxnode.operators o ON o.id = d.uploaded_by
       ${where} ORDER BY d.created_at DESC`,
      params
    );
    return rows;
  });

  app.get('/:id', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const { rows } = await pool.query('SELECT * FROM lynxnode.documents WHERE id = $1', [id]);
    if (!rows.length) return reply.code(404).send({ error: 'Document not found' });
    const doc = rows[0];
    const downloadUrl = await documentsService.getPresignedUrl(doc.storage_key);
    return { ...doc, downloadUrl };
  });

  app.post('/upload', auth, async (req, reply) => {
    const operator = req.user as { sub: string };
    const data = await req.file();
    if (!data) return reply.code(400).send({ error: 'No file provided' });

    const fields = data.fields as Record<string, { value: string }>;
    const tokenId    = fields['tokenId']?.value ?? null;
    const workflowId = fields['workflowId']?.value ?? null;
    const subjectDid = fields['subjectDid']?.value ?? null;
    const type       = fields['type']?.value ?? 'OTHER';
    const title      = fields['title']?.value ?? data.filename;

    const result = await documentsService.upload(pool, {
      file: data,
      tokenId,
      workflowId,
      subjectDid,
      type,
      title,
      uploadedBy: operator.sub,
    });

    await auditService.log(pool, {
      operatorId: operator.sub,
      actionType: 'DOCUMENT_UPLOADED',
      subjectRef: tokenId ?? workflowId ?? subjectDid ?? undefined,
      detail: { documentId: result.id, title, type, hash: result.content_hash },
      ipAddress: req.ip,
    });

    return result;
  });

  app.delete('/:id', auth, async (req, reply) => {
    const { id } = req.params as { id: string };
    const operator = req.user as { sub: string };
    const { rows } = await pool.query(
      'DELETE FROM lynxnode.documents WHERE id = $1 RETURNING *', [id]
    );
    if (!rows.length) return reply.code(404).send({ error: 'Not found' });

    await auditService.log(pool, {
      operatorId: operator.sub,
      actionType: 'DOCUMENT_DELETED',
      subjectRef: id,
      detail: { title: rows[0].title },
      ipAddress: req.ip,
    });
    return { ok: true };
  });
}
