'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { AuditTable } from '@/components/AuditTable';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import type { TrustAction } from '@/types';

export default function AuditPage() {
  const router = useRouter();
  const [actions, setActions] = useState<TrustAction[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 25;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    setLoading(true);
    const offset = (page - 1) * limit;
    api.get<{ data: TrustAction[]; total: number }>(`/v1/audit?limit=${limit}&offset=${offset}`)
      .then((r) => { setActions(r.data); setTotal(r.total); })
      .finally(() => setLoading(false));
  }, [page]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Audit Log" />
        <main className="flex-1 p-6">
          <div className="bg-trust-800 border border-trust-600 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[#8BA3C7] text-xs">{total.toLocaleString()} registros totales</div>
              <div className="flex items-center gap-2 text-xs text-[#8BA3C7]">
                Página {page} de {totalPages || 1}
              </div>
            </div>
            {loading ? (
              <div className="text-center py-12 text-[#8BA3C7]">Cargando...</div>
            ) : (
              <AuditTable actions={actions} />
            )}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-4">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                  className="p-2 rounded-lg bg-trust-700 text-[#8BA3C7] hover:bg-trust-600 disabled:opacity-50 transition-colors">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="p-2 rounded-lg bg-trust-700 text-[#8BA3C7] hover:bg-trust-600 disabled:opacity-50 transition-colors">
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
