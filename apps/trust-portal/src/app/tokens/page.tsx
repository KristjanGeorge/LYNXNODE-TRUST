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

export default function TokensPage() {
  const router = useRouter();
  const [tokens, setTokens] = useState<EmissionReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    api.get<EmissionReview[]>('/v1/emissions?status=COMPLETED')
      .then(setTokens).finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Token Registry" />
        <main className="flex-1 p-6">
          <div className="bg-trust-800 border border-trust-600 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-trust-600 text-[#8BA3C7] text-left">
                  <th className="px-5 py-3 font-medium">Token</th>
                  <th className="px-5 py-3 font-medium">Tipo de Activo</th>
                  <th className="px-5 py-3 font-medium">Monto Total (NCN)</th>
                  <th className="px-5 py-3 font-medium">Precio/Token (NCN)</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3 font-medium">Completado</th>
                  <th className="px-5 py-3 font-medium">Ref. CMF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-trust-700">
                {loading ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8BA3C7]">Cargando...</td></tr>
                ) : tokens.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8BA3C7]">No hay tokens en el registro.</td></tr>
                ) : tokens.map((t) => (
                  <tr key={t.id} className="hover:bg-trust-700/30 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-white font-medium text-sm">{t.asset_name}</p>
                      <p className="text-[#8BA3C7] text-xs font-mono">{t.id.slice(0,8)}...</p>
                    </td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs">{t.asset_type}</td>
                    <td className="px-5 py-3 text-accent">{formatNcn(t.total_amount_micros)}</td>
                    <td className="px-5 py-3 text-[#8BA3C7]">{formatNcn(t.token_price_micros)}</td>
                    <td className="px-5 py-3"><StatusChip status={t.status} small /></td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs">{t.completed_at ? formatDate(t.completed_at) : '—'}</td>
                    <td className="px-5 py-3 text-[#8BA3C7] text-xs font-mono">{t.cmf_ref ?? '—'}</td>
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
