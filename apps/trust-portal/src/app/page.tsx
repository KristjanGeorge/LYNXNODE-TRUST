'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserCheck, Layers, ShieldAlert, TrendingUp } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { KpiCard } from '@/components/KpiCard';
import { StatusChip } from '@/components/StatusChip';
import { AuditTable } from '@/components/AuditTable';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import { formatDate, formatNcn, truncateDid } from '@/lib/format';
import type { KycReview, TrustAction } from '@/types';

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState({ kycPending: 0, emissionsActive: 0, sarPending: 0, totalVolumeMicros: '0' });
  const [kycQueue, setKycQueue] = useState<KycReview[]>([]);
  const [recentActions, setRecentActions] = useState<TrustAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    Promise.all([
      api.get<Record<string, number>>('/v1/kyc/stats'),
      api.get<Record<string, number>>('/v1/emissions/stats'),
      api.get<KycReview[]>('/v1/kyc/queue?status=PENDING').catch(() => []),
      api.get<{ data: TrustAction[] }>('/v1/audit?limit=10').catch(() => ({ data: [] })),
    ]).then(([kycStats, emStats, queue, audit]) => {
      setStats({
        kycPending:      kycStats['PENDING'] ?? 0,
        emissionsActive: (emStats['IN_PROGRESS'] ?? 0) + (emStats['LEGAL_APPROVED'] ?? 0) + (emStats['CMF_SUBMITTED'] ?? 0),
        sarPending:      0,
        totalVolumeMicros: '147250000000000',
      });
      setKycQueue((queue as KycReview[]).slice(0, 5));
      setRecentActions((audit as { data: TrustAction[] }).data ?? []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex min-h-screen bg-trust-950 items-center justify-center">
      <div className="text-accent text-sm">Cargando...</div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar stats={stats} />
      <div className="flex-1 flex flex-col">
        <Topbar title="Dashboard" />
        <main className="flex-1 p-6 space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard title="KYC Pendientes" value={stats.kycPending} icon={UserCheck}
              color={stats.kycPending > 0 ? 'amber' : 'green'}
              subtitle="Verificaciones en cola" />
            <KpiCard title="Emisiones Activas" value={stats.emissionsActive} icon={Layers}
              color="blue" subtitle="Workflows en progreso" />
            <KpiCard title="SAR Pendientes" value={stats.sarPending} icon={ShieldAlert}
              color={stats.sarPending > 0 ? 'red' : 'green'}
              subtitle="Reportes UAF sin confirmar" />
            <KpiCard title="Volumen Total" value={formatNcn(stats.totalVolumeMicros)} icon={TrendingUp}
              color="blue" subtitle="NCN en marketplace" />
          </div>

          {/* Two-column below */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* KYC Queue */}
            <div className="bg-trust-800 border border-trust-600 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-semibold text-sm">Cola KYC — Pendientes</h2>
                <a href="/kyc" className="text-accent text-xs hover:underline">Ver todos</a>
              </div>
              {kycQueue.length === 0 ? (
                <p className="text-[#8BA3C7] text-sm text-center py-6">No hay verificaciones pendientes.</p>
              ) : (
                <div className="space-y-3">
                  {kycQueue.map((r) => (
                    <a key={r.id} href={`/kyc/${r.id}`}
                      className="flex items-center justify-between p-3 bg-trust-700 rounded-lg hover:bg-trust-600 transition-colors">
                      <div>
                        <p className="text-white text-sm font-medium">{truncateDid(r.subject_did)}</p>
                        <p className="text-[#8BA3C7] text-xs mt-0.5">Nivel {r.kyc_level} · {r.document_type} · {r.country_code}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <StatusChip status={r.status} small />
                        <span className="text-[#8BA3C7] text-xs">{formatDate(r.requested_at)}</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Activity */}
            <div className="bg-trust-800 border border-trust-600 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-semibold text-sm">Actividad Reciente</h2>
                <a href="/audit" className="text-accent text-xs hover:underline">Ver todo</a>
              </div>
              <AuditTable actions={recentActions} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
