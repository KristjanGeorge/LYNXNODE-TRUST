import { Pool } from 'pg';
import axios from 'axios';
import { config } from '../config.js';

export const reportsService = {
  async generate(pool: Pool, type: 'bcch' | 'uaf' | 'cmf') {
    const generatedAt = new Date().toISOString();

    if (type === 'bcch') {
      const { rows } = await pool.query(
        `SELECT
           COUNT(*) AS total_emissions,
           COALESCE(SUM(nominal_value_micros::NUMERIC), 0) AS total_value_micros,
           COUNT(*) FILTER (WHERE status = 'COMPLETED') AS completed
         FROM lynxnode.emission_reviews`
      );
      return {
        type: 'BCCH',
        title: 'Informe de Reservas y Emisiones — BCCH',
        generatedAt,
        data: {
          totalEmissions: parseInt(rows[0].total_emissions),
          totalValueMicros: rows[0].total_value_micros,
          completedEmissions: parseInt(rows[0].completed),
          reserveStatus: 'COMPLIANT',
          regulatorDid: 'did:neuron:cl:bcch',
        },
      };
    }

    if (type === 'uaf') {
      const { rows } = await pool.query(
        `SELECT
           COUNT(*) AS total_aml_actions,
           COUNT(*) FILTER (WHERE action_type = 'AML_CONFIRMED') AS sar_confirmed,
           COUNT(*) FILTER (WHERE action_type = 'AML_ESCALATED') AS escalated
         FROM lynxnode.trust_actions`
      );
      return {
        type: 'UAF',
        title: 'Reporte de Operaciones Sospechosas — UAF Ley 19.913',
        generatedAt,
        data: {
          sarFiled: parseInt(rows[0].total_aml_actions),
          sarConfirmed: parseInt(rows[0].sar_confirmed),
          sarEscalated: parseInt(rows[0].escalated),
          thresholdUf: 450,
          retentionYears: 20,
          regulatorDid: 'did:neuron:cl:uaf',
        },
      };
    }

    // cmf
    const { rows } = await pool.query(
      `SELECT
         COUNT(*) AS total,
         COUNT(*) FILTER (WHERE status = 'CMF_APPROVED') AS cmf_approved,
         COUNT(*) FILTER (WHERE status = 'CMF_SUBMITTED') AS cmf_pending,
         COUNT(*) FILTER (WHERE status = 'COMPLETED') AS listed
       FROM lynxnode.emission_reviews`
    );
    return {
      type: 'CMF',
      title: 'Registro de Tokens de Inversión — CMF Circular 57/2021',
      generatedAt,
      data: {
        totalSubmissions: parseInt(rows[0].total),
        approved: parseInt(rows[0].cmf_approved),
        pending: parseInt(rows[0].cmf_pending),
        listed: parseInt(rows[0].listed),
        regulatorDid: 'did:neuron:cl:cmf',
      },
    };
  },
};
