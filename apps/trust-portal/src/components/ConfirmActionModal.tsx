'use client';
import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface Props {
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => Promise<void>;
  children: React.ReactNode;
}

export function ConfirmActionModal({
  title, description, confirmLabel = 'Confirmar', danger = false, onConfirm, children
}: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handle() {
    setLoading(true);
    try { await onConfirm(); setOpen(false); }
    finally { setLoading(false); }
  }

  return (
    <>
      <span onClick={() => setOpen(true)}>{children}</span>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-trust-800 border border-trust-600 rounded-xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle size={22} className={danger ? 'text-danger mt-0.5' : 'text-warning mt-0.5'} />
              <div className="flex-1">
                <h3 className="text-white font-semibold text-base">{title}</h3>
                <p className="text-[#8BA3C7] text-sm mt-1">{description}</p>
              </div>
              <button onClick={() => setOpen(false)} className="text-[#8BA3C7] hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setOpen(false)}
                className="px-4 py-2 rounded-lg border border-trust-600 text-[#8BA3C7] hover:bg-trust-700 text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handle}
                disabled={loading}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  danger
                    ? 'bg-danger hover:bg-red-600 text-white'
                    : 'bg-accent hover:bg-sky-400 text-black'
                } disabled:opacity-50`}
              >
                {loading ? 'Procesando...' : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
