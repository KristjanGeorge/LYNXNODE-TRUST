'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, ArrowLeft } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { authLib } from '@/lib/auth';

const BASE = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:7000';

const DOC_TYPES = [
  'LEGAL_TITLE','CMF_CERTIFICATE','DUE_DILIGENCE','VALUATION','ENVIRONMENTAL','INSURANCE','OTHER'
];

export default function DocumentUploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState('LEGAL_TITLE');
  const [subjectRef, setSubjectRef] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) { setError('Selecciona un archivo'); return; }
    setUploading(true); setError('');
    const form = new FormData();
    form.append('file', file);
    form.append('docType', docType);
    if (subjectRef) form.append('subjectRef', subjectRef);

    try {
      const res = await fetch(`${BASE}/v1/documents/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authLib.getToken()}` },
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      router.push('/documents');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-trust-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title="Subir Documento" />
        <main className="flex-1 p-6 max-w-2xl">
          <button onClick={() => router.back()}
            className="flex items-center gap-2 text-[#8BA3C7] hover:text-white text-sm mb-5 transition-colors">
            <ArrowLeft size={15} /> Volver
          </button>

          <div className="bg-trust-800 border border-trust-600 rounded-xl p-6">
            <h2 className="text-white font-semibold mb-5">Cargar documento legal</h2>

            <form onSubmit={submit} className="space-y-5">
              <div>
                <label className="text-xs text-[#8BA3C7] block mb-1.5">Tipo de documento</label>
                <select value={docType} onChange={(e) => setDocType(e.target.value)}
                  className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm">
                  {DOC_TYPES.map((t) => (
                    <option key={t} value={t}>{t.replace(/_/g,' ')}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-[#8BA3C7] block mb-1.5">Referencia (DID o ID de emisión)</label>
                <input value={subjectRef} onChange={(e) => setSubjectRef(e.target.value)}
                  placeholder="did:neuron:cl:... o uuid"
                  className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm" />
              </div>

              <div>
                <label className="text-xs text-[#8BA3C7] block mb-1.5">Archivo</label>
                <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-trust-600 rounded-xl cursor-pointer hover:border-accent/50 transition-colors bg-trust-700/30">
                  <Upload size={24} className="text-[#8BA3C7] mb-2" />
                  {file ? (
                    <p className="text-white text-sm">{file.name}</p>
                  ) : (
                    <p className="text-[#8BA3C7] text-sm">Arrastra o haz clic para seleccionar</p>
                  )}
                  <p className="text-[#8BA3C7] text-xs mt-1">PDF, DOCX, PNG, JPG — máx. 20 MB</p>
                  <input type="file" className="hidden" accept=".pdf,.docx,.png,.jpg,.jpeg"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                </label>
              </div>

              {error && <p className="text-danger text-xs">{error}</p>}

              <button type="submit" disabled={uploading}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-accent hover:bg-sky-400 text-black font-medium rounded-lg text-sm transition-colors disabled:opacity-50">
                <Upload size={16} />
                {uploading ? 'Subiendo...' : 'Subir documento'}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
