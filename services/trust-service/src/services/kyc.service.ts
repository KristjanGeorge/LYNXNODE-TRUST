import { Pool } from 'pg';
import axios from 'axios';
import { config } from '../config.js';

export const kycService = {
  async approve(pool: Pool, id: string, reviewerId: string, notes?: string) {
    const { rows: reviewRows } = await pool.query(
      'SELECT * FROM lynxnode.kyc_reviews WHERE id = $1', [id]
    );
    if (!reviewRows.length) return null;
    const review = reviewRows[0];

    // Notify SmartLab
    try {
      await axios.post(`${config.smartlabServiceUrl}/v1/compliance/kyc`, {
        subjectDid: review.subject_did,
        kycLevel: review.kyc_level,
        documentType: review.document_type,
        documentHash: review.document_hash,
        countryCode: review.country_code,
        validUntil: new Date(Date.now() + 2 * 365 * 24 * 3600 * 1000).toISOString(),
      });
    } catch (e) {
      // SmartLab may not be running in dev; log and continue
      console.warn('SmartLab KYC notification failed:', (e as Error).message);
    }

    const { rows } = await pool.query(
      `UPDATE lynxnode.kyc_reviews
       SET status = 'APPROVED', reviewer_id = $2, reviewer_notes = $3, reviewed_at = NOW()
       WHERE id = $1 RETURNING *`,
      [id, reviewerId, notes ?? null]
    );
    return rows[0];
  },

  async reject(pool: Pool, id: string, reviewerId: string, notes: string) {
    const { rows } = await pool.query(
      `UPDATE lynxnode.kyc_reviews
       SET status = 'REJECTED', reviewer_id = $2, reviewer_notes = $3, reviewed_at = NOW()
       WHERE id = $1 RETURNING *`,
      [id, reviewerId, notes]
    );
    return rows[0] ?? null;
  },
};
