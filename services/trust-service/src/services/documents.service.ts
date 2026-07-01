import { Pool } from 'pg';
import { createHash } from 'crypto';
import { Client as MinioClient } from 'minio';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config.js';

const minio = new MinioClient({
  endPoint: config.minioEndpoint,
  port: config.minioPort,
  useSSL: false,
  accessKey: config.minioAccessKey,
  secretKey: config.minioSecretKey,
});

async function ensureBucket() {
  const exists = await minio.bucketExists(config.minioBucket);
  if (!exists) await minio.makeBucket(config.minioBucket, 'us-east-1');
}

export const documentsService = {
  async upload(pool: Pool, opts: {
    file: any; tokenId: string | null; workflowId: string | null;
    subjectDid: string | null; type: string; title: string; uploadedBy: string;
  }) {
    await ensureBucket();

    const chunks: Buffer[] = [];
    for await (const chunk of opts.file.file) chunks.push(chunk as Buffer);
    const buffer = Buffer.concat(chunks);

    const hash = createHash('sha256').update(buffer).digest('hex');
    const storageKey = `${opts.type.toLowerCase()}/${uuidv4()}-${opts.file.filename}`;

    await minio.putObject(config.minioBucket, storageKey, buffer, buffer.length, {
      'Content-Type': opts.file.mimetype,
    });

    const { rows } = await pool.query(
      `INSERT INTO lynxnode.documents
         (token_id, workflow_id, subject_did, type, title, storage_key, content_hash, file_size_bytes, uploaded_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [opts.tokenId, opts.workflowId, opts.subjectDid, opts.type, opts.title,
       storageKey, hash, buffer.length, opts.uploadedBy]
    );
    return rows[0];
  },

  async getPresignedUrl(storageKey: string): Promise<string> {
    try {
      return await minio.presignedGetObject(config.minioBucket, storageKey, 3600);
    } catch {
      return '';
    }
  },
};
