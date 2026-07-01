'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { StatusChip } from '@/components/StatusChip';
import { EmissionTimeline } from '@/components/EmissionTimeline';
import { AdvanceWorkflowModal } from '@/components/AdvanceWorkflowModal';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import { formatDate, formatNcn } from '@/lib/format';
import type { EmissionReview } from '@/types';

export default function EmissionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [emission, setEmission] = useState<EmissionReview | null>(null);
  const [loading, setLoading] = useState(true);

  function load() {
    api.get<EmissionReview>(`/v1/emissions/${id}`).then((e) => { setEmission(e); setLoading(false); });
  }

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    load();
  }, [id]);

  if (loading || !emission) return (
    <div className="flex min-h-screen bg-trust-950 items-center justify-center">
      <span className="text-accent text-sm">Cargando...</span>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Gestión de Emisión" />
        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-5">
            <button onClick={() => router.back()}
              className="flex items-center gap-2 text-[#8BA3C7] hover:text-white text-sm transition-colors">
              <ArrowLeft size={15} /> Volver
            </button>
            {emission.status === 'IN_PROGRESS' && (
              <AdvanceWorkflowModal
                emissionId={emission.id}
                currentStep={emission.current_step}
                onAdvanced={load}
              />
            )}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Emission Data */}
            <div className="xl:col-span-2 bg-trust-800 border border-trust-600 rounded-xl p-6">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-white font-semibold text-lg">{emission.asset_name}</h2>
                  <p className="text-[#8BA3C7] text-sm mt-0.5">{emission.asset_type} · {emission.country_code}</p>
                </div>
                <StatusChip status={emission.status} />
              </div>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {[
                  ['ID Emisión', emission.id.slice(0, 16) + '...'],
                  ['Emisor DID', emission.issuer_did.slice(0, 24) + '...'],
                  ['Monto Total', formatNcn(emission.total_amount_micros) + ' NCN'],
                  ['Precio por Token', formatNcn(emission.token_price_micros) + ' NCN'],
                  ['Referencia CMF', emission.cmf_ref ?? '—'],
                  ['Solicitado', formatDate(emission.requested_at)],
                  ...(emission.completed_at ? [['Completado', formatDate(emission.completed_at)]] : []),
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[#8BA3C7] text-xs">{k}</dt>
                    <dd className="text-white font-mono text-xs mt-0.5">{v}</dd>
                  </div>
                ))}
              </dl>

              {emission.description && (
                <div className="mt-5 p-4 bg-trust-700 rounded-lg">
                  <p className="text-sm text-[#8BA3C7]">{emission.description}</p>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="bg-trust-800 border border-trust-600 rounded-xl p-6">
              <h3 className="text-white font-semibold mb-5 text-sm">Progreso del Workflow</h3>
              <EmissionTimeline
                currentStep={emission.current_step}
                status={emission.status}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
