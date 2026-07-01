'use client';
import { CheckCircle, Circle, Clock, XCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { formatDate } from '@/lib/format';

const STEPS = [
  { key: 'INITIATED',        label: 'Iniciado' },
  { key: 'KYC_PENDING',      label: 'KYC Pendiente' },
  { key: 'LEGAL_APPROVED',   label: 'Revisión Legal' },
  { key: 'CMF_REGISTRATION', label: 'Registro CMF' },
  { key: 'TOKEN_MINTED',     label: 'Token Acuñado' },
  { key: 'MARKET_LISTED',    label: 'Listado en Mercado' },
  { key: 'COMPLETED',        label: 'Completado' },
];

const STEP_ORDER = STEPS.map((s) => s.key);

interface Props {
  currentStep: string;
  status: string;
  timestamps?: Record<string, string>;
}

export function EmissionTimeline({ currentStep, status, timestamps = {} }: Props) {
  const currentIdx = STEP_ORDER.indexOf(currentStep);
  const failed = status === 'REJECTED';

  return (
    <ol className="relative space-y-0">
      {STEPS.map((step, idx) => {
        const done = idx < currentIdx || status === 'COMPLETED';
        const active = step.key === currentStep && !failed;
        const ts = timestamps[step.key];

        return (
          <li key={step.key} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className={clsx(
                'w-8 h-8 rounded-full flex items-center justify-center z-10',
                done   ? 'bg-green-900/40 border-2 border-success'
                : active ? 'bg-accent/20 border-2 border-accent'
                : failed && idx === currentIdx ? 'bg-red-900/40 border-2 border-danger'
                : 'bg-trust-700 border-2 border-trust-600'
              )}>
                {done
                  ? <CheckCircle size={16} className="text-success" />
                  : active
                    ? <Clock size={16} className="text-accent" />
                    : failed && idx === currentIdx
                      ? <XCircle size={16} className="text-danger" />
                      : <Circle size={16} className="text-[#8BA3C7]" />
                }
              </div>
              {idx < STEPS.length - 1 && (
                <div className={clsx(
                  'w-0.5 h-10 mt-1',
                  done ? 'bg-success/40' : 'bg-trust-600'
                )} />
              )}
            </div>
            <div className="pb-8 flex-1">
              <p className={clsx(
                'text-sm font-medium',
                done ? 'text-success' : active ? 'text-accent' : 'text-[#8BA3C7]'
              )}>
                {step.label}
              </p>
              {ts && <p className="text-xs text-[#8BA3C7] mt-0.5">{formatDate(ts)}</p>}
              {active && <p className="text-xs text-accent mt-0.5">En proceso...</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
