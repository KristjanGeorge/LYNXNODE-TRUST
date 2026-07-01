'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, ExternalLink } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { api } from '@/lib/api';
import { authLib } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import type { TrustDocument } from '@/types';

const TYPE_LABELS: Record<string, string> = {
  LEGAL_TITLE: 'Título Legal', CMF_CERTIFICATE: 'Certificado CMF',
  DUE_DILIGENCE: 'Due Diligence', VALUATION: 'Valuación',
  ENVIRONMENTAL: 'Ambiental', INSURANCE: 'Seguros', OTHER: 'Otro',
};

export default function DocumentsPage() {
  const router = useRouter();
  const [docs, setDocs] = useState<TrustDocument[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLib.isAuthenticated()) { router.push('/auth'); return; }
    setLoading(true);
    api.get<TrustDocument[]>(`/v1/documents${filter ? `?type=${filter}` : ''}`)
      .then(setDocs).finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Repositorio de Documentos" />
        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setFilter('')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  !filter ? 'bg-accent text-black' : 'bg-trust-700 text-[#8BA3C7] hover:bg-trust-600'
                }`}>
                Todos
              </button>
              {Object.keys(TYPE_LABELS).map((t) => (
                <button key={t} onClick={() => setFilter(t)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    filter === t ? 'bg-accent text-black' : 'bg-trust-700 text-[#8BA3C7] hover:bg-trust-600'
                  }`}>
                  {TYPE_LABELS[t]}
                </button>
              ))}
            </div>
            <a href="/documents/upload"
              className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-sky-400 text-black text-sm font-medium rounded-lg transition-colors">
              <Upload size={15} /> Subir documento
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {loading ? (
              <div className="col-span-3 text-center py-12 text-[#8BA3C7]">Cargando...</div>
            ) : docs.length === 0 ? (
              <div className="col-span-3 text-center py-12 text-[#8BA3C7]">No hay documentos.</div>
            ) : docs.map((d) => (
              <div key={d.id} className="bg-trust-800 border border-trust-600 rounded-xl p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{d.filename}</p>
                    <p className="text-[#8BA3C7] text-xs mt-0.5">{TYPE_LABELS[d.doc_type] ?? d.doc_type}</p>
                  </div>
                  {d.minio_url && (
                    <a href={d.minio_url} target="_blank" rel="noreferrer"
                      className="text-[#8BA3C7] hover:text-accent ml-2">
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
                <div className="text-xs text-[#8BA3C7] space-y-1">
                  <p>Subido: {formatDate(d.uploaded_at)}</p>
                  {d.mime_type && <p>Tipo: {d.mime_type}</p>}
                  {d.archive_until && <p className="text-warning">Retención hasta: {formatDate(d.archive_until)}</p>}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
