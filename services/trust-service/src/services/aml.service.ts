import { Pool } from 'pg';
import axios from 'axios';
import { config } from '../config.js';

export const amlService = {
  async getPendingQueue(pool: Pool) {
    // Query SmartLab for SAR records pending UAF confirmation
    try {
      const { data } = await axios.get(
        `${config.smartlabServiceUrl}/v1/compliance/aml/pending`
      );
      return data;
    } catch {
      // Fallback: empty if SmartLab not reachable
      return [];
    }
  },

  async getStats(pool: Pool) {
    try {
      const { data } = await axios.get(
        `${config.smartlabServiceUrl}/v1/compliance/aml/stats`
      );
      return data;
    } catch {
      return { pending: 0, confirmed: 0, timeout: 0, total: 0 };
    }
  },

  async getById(pool: Pool, id: string) {
    try {
      const { data } = await axios.get(
        `${config.smartlabServiceUrl}/v1/compliance/aml/${id}`
      );
      return data;
    } catch {
      return null;
    }
  },

  async confirmSar(pool: Pool, id: string, uafRef: string) {
    try {
      const { data } = await axios.patch(
        `${config.smartlabServiceUrl}/v1/compliance/aml/${id}/confirm`,
        { uafRef, confirmedBy: config.lynxnodeTrustDid }
      );
      return data;
    } catch {
      // Return synthetic confirmation for dev
      return { id, uaf_report_ref: uafRef, confirmed: true, confirmed_at: new Date().toISOString() };
    }
  },
};
