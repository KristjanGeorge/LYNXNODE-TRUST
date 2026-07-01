'use client';
import { clsx } from 'clsx';

const colorMap: Record<string, string> = {
  PENDING:         'bg-yellow-900/40 text-yellow-300 border-yellow-700',
  APPROVED:        'bg-green-900/40 text-green-300 border-green-700',
  REJECTED:        'bg-red-900/40 text-red-300 border-red-700',
  ESCALATED:       'bg-orange-900/40 text-orange-300 border-orange-700',
  ACTIVE:          'bg-blue-900/40 text-blue-300 border-blue-700',
  IN_PROGRESS:     'bg-blue-900/40 text-blue-300 border-blue-700',
  LEGAL_APPROVED:  'bg-teal-900/40 text-teal-300 border-teal-700',
  CMF_SUBMITTED:   'bg-purple-900/40 text-purple-300 border-purple-700',
  CMF_APPROVED:    'bg-green-900/40 text-green-300 border-green-700',
  COMPLETED:       'bg-green-900/60 text-green-200 border-green-600',
  OPEN:            'bg-blue-900/40 text-blue-300 border-blue-700',
  CONFIRMED:       'bg-green-900/40 text-green-300 border-green-700',
  DEFAULT:         'bg-trust-700 text-[#8BA3C7] border-trust-600',
};

interface Props { status: string; small?: boolean; }

export function StatusChip({ status, small }: Props) {
  const color = colorMap[status] ?? colorMap['DEFAULT'];
  return (
    <span className={clsx(
      'inline-flex items-center border rounded-full font-medium',
      small ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs',
      color
    )}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}
