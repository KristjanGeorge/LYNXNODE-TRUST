'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, AlertCircle } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { authLib } from '@/lib/auth';

const REPORTS = [
  {
    id: 'bcch',
    title: 'Reporte BCCH (Banco Central)',
    description: 'Informe mensual de flujos de capital y transacciones en moneda extranjera según normativa del Banco Central de Chile.',
    endpoint: '/v1/reports/bcch',
    regulation: 'BCCH Compendio de Normas de Cambios Internacionales',
  },
  {
    id: 'uaf',
    title: 'Reporte UAF / SAR',
    description: 'Reporte de actividades sospechosas para la Unidad de Análisis Financiero. Incluye todos los casos SAR presentados en el período.',
    endpoint: '/v1/reports/uaf',
    regulation: 'Ley 19.913 — UAF Chile',
  },
  {
    id: 'cmf',
    title: 'Reporte CMF Circular 57/2021',
    description: 'Informe de tokens con valores inmobiliarios y de otra índole emitidos en el período, con datos de emisores y montos según Circular 57/2021.',
    endpoint: '/v1/reports/cmf',
    regulation: 'CMF Circular 57/2021',
  },
];

export default function ReportsPage() {
  const router = useRouter();
  const [period, setPeriod] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}`;
  });
  const [generating, setGenerating] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
  }, []);

  const BASE = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:7000';

  async function generate(endpoint: string, id: string) {
    setGenerating(id); setError('');
    try {
      const res = await fetch(`${BASE}${endpoint}?period=${period}`, {
        headers: { Authorization: `Bearer ${authLib.getToken()}` },
      });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${id}-${period}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGenerating(null);
    }
  }

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Reportes Regulatorios" />
        <main className="flex-1 p-6">
          <div className="flex items-center gap-4 mb-6">
            <label className="text-[#8BA3C7] text-sm">Período:</label>
            <input type="month" value={period} onChange={(e) => setPeriod(e.target.value)}
              className="bg-trust-700 border border-trust-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-accent" />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-4 bg-danger/10 border border-danger/20 rounded-xl mb-5 text-danger text-sm">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {REPORTS.map((r) => (
              <div key={r.id} className="bg-trust-800 border border-trust-600 rounded-xl p-6">
                <h3 className="text-white font-semibold mb-2">{r.title}</h3>
                <p className="text-[#8BA3C7] text-xs mb-3">{r.description}</p>
                <div className="bg-trust-700 rounded-lg px-3 py-2 mb-4">
                  <p className="text-[#8BA3C7] text-xs">Normativa: <span className="text-accent">{r.regulation}</span></p>
                </div>
                <button
                  onClick={() => generate(r.endpoint, r.id)}
                  disabled={generating === r.id}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-accent/10 hover:bg-accent/20 text-accent border border-accent/20 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  <Download size={15} />
                  {generating === r.id ? 'Generando...' : `Generar ${period}`}
                </button>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
