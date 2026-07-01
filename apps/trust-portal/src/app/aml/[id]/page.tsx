'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, FileWarning, CheckCircle } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { StatusChip } from '@/components/StatusChip';
import { ConfirmActionModal } from '@/components/ConfirmActionModal';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import { formatDate, formatNcn, truncateDid } from '@/lib/format';
import type { AmlCase } from '@/types';

export default function AmlDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [aml, setAml] = useState<AmlCase | null>(null);
  const [notes, setNotes] = useState('');
  const [uafRef, setUafRef] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    api.get<AmlCase>(`/v1/aml/${id}`).then((c) => { setAml(c); setLoading(false); });
  }, [id]);

  async function fileSar() {
    await api.post(`/v1/aml/${id}/confirm`, { action: 'SAR_FILED', uafRef, notes });
    router.push('/aml');
  }

  async function clear() {
    await api.post(`/v1/aml/${id}/confirm`, { action: 'CLEARED', notes });
    router.push('/aml');
  }

  if (loading || !aml) return (
    <div className="flex min-h-screen bg-trust-950 items-center justify-center">
      <span className="text-accent text-sm">Cargando...</span>
    </div>
  );

  const canAct = ['PENDING','UNDER_REVIEW'].includes(aml.status);

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Caso AML" />
        <main className="flex-1 p-6">
          <button onClick={() => router.back()}
            className="flex items-center gap-2 text-[#8BA3C7] hover:text-white text-sm mb-5 transition-colors">
            <ArrowLeft size={15} /> Volver
          </button>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Case data */}
            <div className="bg-trust-800 border border-trust-600 rounded-xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-white font-semibold">Detalles del caso</h2>
                <StatusChip status={aml.status} />
              </div>

              <dl className="space-y-3 text-sm">
                {[
                  ['Sujeto DID', truncateDid(aml.subject_did)],
                  ['Tipo de alerta', aml.alert_type.replace(/_/g,' ')],
                  ['Monto involucrado', formatNcn(aml.amount_micros) + ' NCN'],
                  ['Score de riesgo', `${aml.risk_score}/100`],
                  ['Detectado', formatDate(aml.detected_at)],
                  ...(aml.uaf_ref ? [['Referencia UAF', aml.uaf_ref]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <dt className="text-[#8BA3C7]">{k}</dt>
                    <dd className={`text-white font-mono text-xs ${k === 'Score de riesgo' && aml.risk_score >= 80 ? 'text-danger' : ''}`}>{v}</dd>
                  </div>
                ))}
              </dl>

              {aml.description && (
                <div className="mt-4 p-3 bg-trust-700 rounded-lg">
                  <p className="text-xs text-[#8BA3C7]">{aml.description}</p>
                </div>
              )}
            </div>

            {/* Decision */}
            <div className="bg-trust-800 border border-trust-600 rounded-xl p-6">
              <h2 className="text-white font-semibold mb-5">Decisión del analista</h2>

              {!canAct ? (
                <div className="p-4 bg-trust-700 rounded-lg">
                  <p className="text-[#8BA3C7] text-sm">Este caso ya fue procesado.</p>
                  {aml.analyst_notes && <p className="text-white text-sm mt-2">{aml.analyst_notes}</p>}
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-[#8BA3C7] block mb-1.5">Referencia UAF (si aplica)</label>
                    <input value={uafRef} onChange={(e) => setUafRef(e.target.value)}
                      placeholder="UAF-2026-XXXXXX"
                      className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent" />
                  </div>
                  <div>
                    <label className="text-xs text-[#8BA3C7] block mb-1.5">Análisis del caso</label>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={5}
                      placeholder="Justificación de la decisión, evidencia analizada..."
                      className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm resize-none focus:outline-none focus:border-accent" />
                  </div>

                  <div className="flex gap-3">
                    <ConfirmActionModal
                      title="Presentar SAR a UAF"
                      description="Se registrará un Reporte de Actividad Sospechosa ante la UAF Chile. Esta acción es irreversible."
                      confirmLabel="Presentar SAR"
                      danger
                      onConfirm={fileSar}
                    >
                      <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/20 rounded-lg text-sm font-medium transition-colors">
                        <FileWarning size={16} /> Presentar SAR
                      </button>
                    </ConfirmActionModal>

                    <ConfirmActionModal
                      title="Desestimar alerta"
                      description="La alerta se marcará como CLEARED. Asegúrate de documentar el análisis."
                      confirmLabel="Desestimar"
                      onConfirm={clear}
                    >
                      <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-success/10 hover:bg-success/20 text-success border border-success/20 rounded-lg text-sm font-medium transition-colors">
                        <CheckCircle size={16} /> Desestimar
                      </button>
                    </ConfirmActionModal>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
