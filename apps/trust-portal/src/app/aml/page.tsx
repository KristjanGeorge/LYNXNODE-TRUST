'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { StatusChip } from '@/components/StatusChip';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import { formatDate, formatNcn, truncateDid } from '@/lib/format';
import type { AmlCase } from '@/types';

export default function AmlPage() {
  const router = useRouter();
  const [cases, setCases] = useState<AmlCase[]>([]);
  const [filter, setFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    setLoading(true);
    api.get<AmlCase[]>(`/v1/aml/queue?status=${filter}`)
      .then(setCases).finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="AML / Reportes SAR" />
        <main className="flex-1 p-6">
          <div className="bg-red-900/10 border border-red-800/30 rounded-xl p-4 mb-5 text-sm text-[#8BA3C7]">
            <strong className="text-warning">Ley 19.913 UAF Chile</strong> — Umbral de reporte: UF 450 / USD 15.000.
            Los SAR deben confirmarse dentro de 48 horas hábiles. Retención documental: P20Y.
          </div>

          <div className="flex gap-2 mb-5">
            {['PENDING','UNDER_REVIEW','SAR_FILED','CLEARED','ESCALATED'].map((s) => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filter === s ? 'bg-danger text-white' : 'bg-trust-700 text-[#8BA3C7] hover:bg-trust-600'
                }`}>
                {s.replace(/_/g,' ')}
              </button>
            ))}
          </div>

          <div className="bg-trust-800 border border-trust-600 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-trust-600 text-[#8BA3C7] text-left">
                  <th className="px-5 py-3 font-medium">Sujeto</th>
                  <th className="px-5 py-3 font-medium">Tipo</th>
                  <th className="px-5 py-3 font-medium">Monto</th>
                  <th className="px-5 py-3 font-medium">Riesgo</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3 font-medium">Detectado</th>
                  <th className="px-5 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-trust-700">
                {loading ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8BA3C7]">Cargando...</td></tr>
                ) : cases.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8BA3C7]">No hay casos con estado {filter}.</td></tr>
                ) : cases.map((c) => (
                  <tr key={c.id} className="hover:bg-trust-700/30 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-white">{truncateDid(c.subject_did)}</td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs">{c.alert_type.replace(/_/g,' ')}</td>
                    <td className="px-5 py-3 text-accent">{formatNcn(c.amount_micros)} NCN</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-medium ${
                        c.risk_score >= 80 ? 'text-danger' : c.risk_score >= 50 ? 'text-warning' : 'text-success'
                      }`}>{c.risk_score}/100</span>
                    </td>
                    <td className="px-5 py-3"><StatusChip status={c.status} small /></td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs">{formatDate(c.detected_at)}</td>
                    <td className="px-5 py-3">
                      <a href={`/aml/${c.id}`}
                        className="px-3 py-1.5 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/20 rounded-lg text-xs transition-colors">
                        Revisar
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
