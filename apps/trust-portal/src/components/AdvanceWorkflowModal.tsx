'use client';
import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { api } from '@/lib/api';

const NEXT_STEPS: Record<string, string[]> = {
  INITIATED:        ['KYC_PENDING'],
  KYC_PENDING:      ['LEGAL_APPROVED'],
  LEGAL_APPROVED:   ['CMF_REGISTRATION'],
  CMF_REGISTRATION: ['TOKEN_MINTED'],
  TOKEN_MINTED:     ['MARKET_LISTED'],
  MARKET_LISTED:    ['COMPLETED'],
};

interface Props {
  emissionId: string;
  currentStep: string;
  onAdvanced: () => void;
}

export function AdvanceWorkflowModal({ emissionId, currentStep, onAdvanced }: Props) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState('');
  const [notes, setNotes] = useState('');
  const [cmfRef, setCmfRef] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const options = NEXT_STEPS[currentStep] ?? [];

  async function submit() {
    if (!step) { setError('Selecciona el próximo paso'); return; }
    setLoading(true);
    setError('');
    try {
      await api.post(`/v1/emissions/${emissionId}/advance`, { step, notes, cmfRef: cmfRef || undefined });
      setOpen(false);
      onAdvanced();
    } catch (e: any) {
      setError(e.message ?? 'Error al avanzar');
    } finally {
      setLoading(false);
    }
  }

  if (!options.length) return null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-sky-400 text-black text-sm font-medium rounded-lg transition-colors"
      >
        <ArrowRight size={15} /> Avanzar paso
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-trust-800 border border-trust-600 rounded-xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-white font-semibold">Avanzar workflow de emisión</h3>
              <button onClick={() => setOpen(false)} className="text-[#8BA3C7] hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-[#8BA3C7] block mb-1.5">Próximo paso</label>
                <select
                  value={step}
                  onChange={(e) => setStep(e.target.value)}
                  className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {options.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              </div>

              {step === 'CMF_REGISTRATION' && (
                <div>
                  <label className="text-xs text-[#8BA3C7] block mb-1.5">Referencia CMF</label>
                  <input
                    value={cmfRef}
                    onChange={(e) => setCmfRef(e.target.value)}
                    placeholder="CMF-2026-XXX"
                    className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm"
                  />
                </div>
              )}

              <div>
                <label className="text-xs text-[#8BA3C7] block mb-1.5">Notas del revisor</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Observaciones de LynxNode Trust..."
                  className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm resize-none"
                />
              </div>

              {error && <p className="text-danger text-xs">{error}</p>}

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 rounded-lg border border-trust-600 text-[#8BA3C7] hover:bg-trust-700 text-sm"
                >
                  Cancelar
                </button>
                <button
                  onClick={submit}
                  disabled={loading}
                  className="px-4 py-2 rounded-lg bg-accent hover:bg-sky-400 text-black text-sm font-medium disabled:opacity-50"
                >
                  {loading ? 'Firmando...' : 'Firmar y avanzar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
