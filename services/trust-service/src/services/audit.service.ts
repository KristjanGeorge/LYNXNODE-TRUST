import { Pool } from 'pg';

interface AuditEntry {
  operatorId?: string;
  actionType: string;
  subjectRef?: string;
  detail: Record<string, unknown>;
  ipAddress?: string;
}

export const auditService = {
  async log(pool: Pool, entry: AuditEntry): Promise<void> {
    await pool.query(
      `INSERT INTO lynxnode.trust_actions
         (operator_id, action_type, subject_ref, detail, ip_address)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        entry.operatorId ?? null,
        entry.actionType,
        entry.subjectRef ?? null,
        JSON.stringify(entry.detail),
        entry.ipAddress ?? null,
      ]
    );
  },

  async getRecent(pool: Pool, limit = 10) {
    const { rows } = await pool.query(
      `SELECT ta.*, o.full_name AS operator_name
       FROM lynxnode.trust_actions ta
       LEFT JOIN lynxnode.operators o ON o.id = ta.operator_id
       ORDER BY ta.created_at DESC LIMIT $1`,
      [limit]
    );
    return rows;
  },
};
