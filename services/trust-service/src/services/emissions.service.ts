import { Pool } from 'pg';
import axios from 'axios';
import { config } from '../config.js';

const STEP_TO_STATUS: Record<string, string> = {
  KYC_PENDING:       'IN_PROGRESS',
  KYC_APPROVED:      'IN_PROGRESS',
  LEGAL_APPROVED:    'LEGAL_APPROVED',
  CMF_REGISTERED:    'CMF_SUBMITTED',
  CMF_APPROVED:      'CMF_APPROVED',
  TOKEN_MINTED:      'CMF_APPROVED',
  MARKET_LISTED:     'COMPLETED',
  COMPLETED:         'COMPLETED',
};

export const emissionsService = {
  async getSmartLabWorkflow(workflowId: string) {
    const { data } = await axios.get(
      `${config.smartlabServiceUrl}/v1/token/workflow/${workflowId}`
    );
    return data;
  },

  async advanceStep(
    pool: Pool,
    id: string,
    step: string,
    notes?: string,
    cmfRef?: string,
    reviewerId?: string
  ) {
    const { rows: reviewRows } = await pool.query(
      'SELECT * FROM lynxnode.emission_reviews WHERE id = $1', [id]
    );
    if (!reviewRows.length) return null;
    const review = reviewRows[0];

    // Call SmartLab to advance workflow
    try {
      await axios.post(
        `${config.smartlabServiceUrl}/v1/token/workflow/${review.workflow_id}/advance`,
        { newStep: step, metadata: { notes, cmfRef, reviewedBy: config.lynxnodeTrustDid } }
      );
    } catch (e) {
      console.warn('SmartLab advance failed:', (e as Error).message);
    }

    const newStatus = STEP_TO_STATUS[step] ?? 'IN_PROGRESS';
    const cmfParams = cmfRef ? [cmfRef, reviewerId ?? null, id, newStatus, step, notes ?? null]
                             : [null,   reviewerId ?? null, id, newStatus, step, notes ?? null];

    const { rows } = await pool.query(
      `UPDATE lynxnode.emission_reviews
       SET current_step = $5, status = $4, reviewer_id = $2,
           cmf_submission_ref = COALESCE($1, cmf_submission_ref),
           legal_review_notes = COALESCE($6, legal_review_notes),
           cmf_approved_at = CASE WHEN $4 = 'CMF_APPROVED' THEN NOW() ELSE cmf_approved_at END,
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      cmfParams
    );
    return rows[0] ?? null;
  },
};
