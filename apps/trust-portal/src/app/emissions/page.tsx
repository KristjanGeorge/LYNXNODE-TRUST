'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { StatusChip } from '@/components/StatusChip';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import { formatDate, formatNcn } from '@/lib/format';
import type { EmissionReview } from '@/types';

export default function EmissionsPage() {
  const router = useRouter();
  const [emissions, setEmissions] = useState<EmissionReview[]>([]);
  const [filter, setFilter] = useState('IN_PROGRESS');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    setLoading(true);
    api.get<EmissionReview[]>(`/v1/emissions?status=${filter}`)
      .then(setEmissions).finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Emisiones de Tokens" />
        <main className="flex-1 p-6">
          <div className="flex gap-2 mb-5">
            {['IN_PROGRESS','LEGAL_APPROVED','CMF_SUBMITTED','COMPLETED','REJECTED'].map((s) => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filter === s ? 'bg-accent text-black' : 'bg-trust-700 text-[#8BA3C7] hover:bg-trust-600'
                }`}>
                {s.replace(/_/g,' ')}
              </button>
            ))}
          </div>

          <div className="bg-trust-800 border border-trust-600 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-trust-600 text-[#8BA3C7] text-left">
                  <th className="px-5 py-3 font-medium">ID Emisión</th>
                  <th className="px-5 py-3 font-medium">Activo</th>
                  <th className="px-5 py-3 font-medium">Tipo</th>
                  <th className="px-5 py-3 font-medium">Monto (NCN)</th>
                  <th className="px-5 py-3 font-medium">Paso Actual</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3 font-medium">Fecha</th>
                  <th className="px-5 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-trust-700">
                {loading ? (
                  <tr><td colSpan={8} className="px-5 py-10 text-center text-[#8BA3C7]">Cargando...</td></tr>
                ) : emissions.length === 0 ? (
                  <tr><td colSpan={8} className="px-5 py-10 text-center text-[#8BA3C7]">No hay emisiones con estado {filter}.</td></tr>
                ) : emissions.map((e) => (
                  <tr key={e.id} className="hover:bg-trust-700/30 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-white">{e.id.slice(0, 8)}...</td>
                    <td className="px-5 py-3 text-white text-xs">{e.asset_name}</td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs">{e.asset_type}</td>
                    <td className="px-5 py-3 text-accent">{formatNcn(e.total_amount_micros)}</td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs">{e.current_step.replace(/_/g,' ')}</td>
                    <td className="px-5 py-3"><StatusChip status={e.status} small /></td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs whitespace-nowrap">{formatDate(e.requested_at)}</td>
                    <td className="px-5 py-3">
                      <a href={`/emissions/${e.id}`}
                        className="px-3 py-1.5 bg-accent/10 hover:bg-accent/20 text-accent border border-accent/20 rounded-lg text-xs transition-colors">
                        Gestionar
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
