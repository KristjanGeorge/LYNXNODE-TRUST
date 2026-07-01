'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { StatusChip } from '@/components/StatusChip';
import { ConfirmActionModal } from '@/components/ConfirmActionModal';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import { formatDate, truncateDid } from '@/lib/format';
import type { KycReview } from '@/types';

const KYC_LEVEL_DESC: Record<number, string> = {
  1: 'Documento de identidad + verificación de vida. Accede a mercado secundario y transferencias < UF 100/mes.',
  2: 'Nivel 1 + prueba de ingresos. Accede a mercado primario.',
  3: 'Nivel 2 + origen de fondos + verificación PEP. Inversiones > UF 1.000 y emisores corporativos.',
};

export default function KycDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [review, setReview] = useState<KycReview | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    api.get<KycReview>(`/v1/kyc/${id}`).then((r) => { setReview(r); setLoading(false); });
  }, [id]);

  async function approve() {
    await api.post(`/v1/kyc/${id}/approve`, { notes });
    router.push('/kyc');
  }

  async function reject() {
    await api.post(`/v1/kyc/${id}/reject`, { notes });
    router.push('/kyc');
  }

  if (loading || !review) return (
    <div className="flex min-h-screen bg-trust-950 items-center justify-center">
      <span className="text-accent text-sm">Cargando...</span>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Revisión KYC" />
        <main className="flex-1 p-6">
          <button onClick={() => router.back()}
            className="flex items-center gap-2 text-[#8BA3C7] hover:text-white text-sm mb-5 transition-colors">
            <ArrowLeft size={15} /> Volver
          </button>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Identity data */}
            <div className="bg-trust-800 border border-trust-600 rounded-xl p-6">
              <h2 className="text-white font-semibold mb-5">Datos de identidad</h2>

              {review.selfie_url && (
                <div className="mb-5">
                  <img src={review.selfie_url} alt="Selfie biométrica"
                    className="w-32 h-32 rounded-xl object-cover border-2 border-accent/30" />
                </div>
              )}

              <dl className="space-y-3 text-sm">
                {[
                  ['DID', truncateDid(review.subject_did)],
                  ['Nivel KYC', `Nivel ${review.kyc_level}`],
                  ['Tipo documento', review.document_type],
                  ['Hash documento', `${review.document_hash.slice(0, 20)}...`],
                  ['País', review.country_code],
                  ['Estado', ''],
                  ['Solicitado', formatDate(review.requested_at)],
                  ...(review.reviewed_at ? [['Revisado', formatDate(review.reviewed_at)]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <dt className="text-[#8BA3C7]">{k}</dt>
                    <dd className="text-white font-mono text-xs">
                      {k === 'Estado' ? <StatusChip status={review.status} small /> : v}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 p-3 bg-trust-700 rounded-lg">
                <p className="text-xs text-[#8BA3C7]">{KYC_LEVEL_DESC[review.kyc_level]}</p>
              </div>
            </div>

            {/* Review form */}
            <div className="bg-trust-800 border border-trust-600 rounded-xl p-6">
              <h2 className="text-white font-semibold mb-5">Decisión de revisión</h2>

              {review.status !== 'PENDING' ? (
                <div className="p-4 bg-trust-700 rounded-lg">
                  <p className="text-[#8BA3C7] text-sm">Esta solicitud ya fue procesada.</p>
                  {review.reviewer_notes && (
                    <p className="text-white text-sm mt-2">{review.reviewer_notes}</p>
                  )}
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <label className="text-xs text-[#8BA3C7] block mb-1.5">Notas del revisor</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={5}
                      placeholder="Observaciones, condiciones o motivo de rechazo..."
                      className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm resize-none focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="flex gap-3">
                    <ConfirmActionModal
                      title="Aprobar verificación KYC"
                      description={`Confirmas que el solicitante ${truncateDid(review.subject_did)} cumple los requisitos para Nivel ${review.kyc_level}.`}
                      confirmLabel="Aprobar KYC"
                      onConfirm={approve}
                    >
                      <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-success/10 hover:bg-success/20 text-success border border-success/20 rounded-lg text-sm font-medium transition-colors">
                        <CheckCircle size={16} /> Aprobar
                      </button>
                    </ConfirmActionModal>

                    <ConfirmActionModal
                      title="Rechazar verificación KYC"
                      description="El solicitante será notificado del rechazo. Asegúrate de incluir notas con el motivo."
                      confirmLabel="Rechazar KYC"
                      danger
                      onConfirm={reject}
                    >
                      <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/20 rounded-lg text-sm font-medium transition-colors">
                        <XCircle size={16} /> Rechazar
                      </button>
                    </ConfirmActionModal>
                  </div>
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
