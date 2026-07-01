'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { StatusChip } from '@/components/StatusChip';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import { formatDate, truncateDid } from '@/lib/format';
import type { KycReview } from '@/types';

export default function KycPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<KycReview[]>([]);
  const [filter, setFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    setLoading(true);
    api.get<KycReview[]>(`/v1/kyc/queue?status=${filter}`)
      .then(setReviews).finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Verificaciones KYC" />
        <main className="flex-1 p-6">
          {/* Filters */}
          <div className="flex gap-2 mb-5">
            {['PENDING','APPROVED','REJECTED','ESCALATED'].map((s) => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filter === s
                    ? 'bg-accent text-black'
                    : 'bg-trust-700 text-[#8BA3C7] hover:bg-trust-600'
                }`}>
                {s}
              </button>
            ))}
          </div>

          <div className="bg-trust-800 border border-trust-600 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-trust-600 text-[#8BA3C7] text-left">
                  <th className="px-5 py-3 font-medium">Solicitante</th>
                  <th className="px-5 py-3 font-medium">Nivel</th>
                  <th className="px-5 py-3 font-medium">Documento</th>
                  <th className="px-5 py-3 font-medium">País</th>
                  <th className="px-5 py-3 font-medium">Solicitado</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3 font-medium">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-trust-700">
                {loading ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8BA3C7]">Cargando...</td></tr>
                ) : reviews.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8BA3C7]">No hay verificaciones con estado {filter}.</td></tr>
                ) : reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-trust-700/30 transition-colors">
                    <td className="px-5 py-3">
                      <span className="text-white font-mono text-xs">{truncateDid(r.subject_did)}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="bg-accent/10 text-accent border border-accent/20 rounded-full px-2.5 py-0.5 text-xs">
                        Nivel {r.kyc_level}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[#8BA3C7]">{r.document_type}</td>
                    <td className="px-5 py-3 text-[#8BA3C7]">{r.country_code}</td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs whitespace-nowrap">{formatDate(r.requested_at)}</td>
                    <td className="px-5 py-3"><StatusChip status={r.status} small /></td>
                    <td className="px-5 py-3">
                      <a href={`/kyc/${r.id}`}
                        className="px-3 py-1.5 bg-accent/10 hover:bg-accent/20 text-accent border border-accent/20 rounded-lg text-xs transition-colors">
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
