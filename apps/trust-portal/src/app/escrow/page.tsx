'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { StatusChip } from '@/components/StatusChip';
import { ConfirmActionModal } from '@/components/ConfirmActionModal';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import { formatDate, formatNcn, truncateDid } from '@/lib/format';

interface EscrowRequest {
  id: string;
  subject_did: string;
  escrow_bank_did: string;
  amount_micros: string;
  request_type: string;
  status: string;
  requested_at: string;
}

export default function EscrowPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<EscrowRequest[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    api.get<EscrowRequest[]>('/v1/escrow/queue').then(setRequests).finally(() => setLoading(false));
  }

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    load();
  }, []);

  async function authorize(id: string) {
    await api.post(`/v1/escrow/${id}/authorize`, { notes: 'Autorizado por LynxNode Trust' });
    load();
  }

  async function deny(id: string) {
    await api.post(`/v1/escrow/${id}/deny`, { notes: 'Denegado por LynxNode Trust' });
    load();
  }

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Autorización Escrow" />
        <main className="flex-1 p-6">
          <div className="bg-trust-800 border border-trust-600 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-trust-600 text-[#8BA3C7] text-left">
                  <th className="px-5 py-3 font-medium">Solicitante</th>
                  <th className="px-5 py-3 font-medium">Banco Escrow</th>
                  <th className="px-5 py-3 font-medium">Tipo</th>
                  <th className="px-5 py-3 font-medium">Monto</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3 font-medium">Solicitado</th>
                  <th className="px-5 py-3 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-trust-700">
                {loading ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8BA3C7]">Cargando...</td></tr>
                ) : requests.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8BA3C7]">No hay solicitudes pendientes.</td></tr>
                ) : requests.map((r) => (
                  <tr key={r.id} className="hover:bg-trust-700/30 transition-colors">
                    <td className="px-5 py-3 text-white font-mono text-xs">{truncateDid(r.subject_did)}</td>
                    <td className="px-5 py-3 text-[#8BA3C7] font-mono text-xs">{truncateDid(r.escrow_bank_did)}</td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs">{r.request_type.replace(/_/g,' ')}</td>
                    <td className="px-5 py-3 text-accent">{formatNcn(r.amount_micros)} NCN</td>
                    <td className="px-5 py-3"><StatusChip status={r.status} small /></td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs">{formatDate(r.requested_at)}</td>
                    <td className="px-5 py-3">
                      {r.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <ConfirmActionModal
                            title="Autorizar operación escrow"
                            description={`Autoriza la operación de ${formatNcn(r.amount_micros)} NCN para ${truncateDid(r.subject_did)}.`}
                            confirmLabel="Autorizar"
                            onConfirm={() => authorize(r.id)}
                          >
                            <button className="px-3 py-1.5 bg-success/10 hover:bg-success/20 text-success border border-success/20 rounded-lg text-xs transition-colors">
                              Autorizar
                            </button>
                          </ConfirmActionModal>
                          <ConfirmActionModal
                            title="Denegar operación escrow"
                            description="La operación será rechazada."
                            confirmLabel="Denegar"
                            danger
                            onConfirm={() => deny(r.id)}
                          >
                            <button className="px-3 py-1.5 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/20 rounded-lg text-xs transition-colors">
                              Denegar
                            </button>
                          </ConfirmActionModal>
                        </div>
                      )}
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
