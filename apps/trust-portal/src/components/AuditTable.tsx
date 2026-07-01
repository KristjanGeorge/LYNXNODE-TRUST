'use client';
import { TrustAction } from '@/types';
import { StatusChip } from './StatusChip';
import { formatDate, truncateDid } from '@/lib/format';

interface Props { actions: TrustAction[] }

export function AuditTable({ actions }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-trust-600 text-[#8BA3C7] text-left">
            <th className="pb-3 pr-4 font-medium">Fecha</th>
            <th className="pb-3 pr-4 font-medium">Operador</th>
            <th className="pb-3 pr-4 font-medium">Acción</th>
            <th className="pb-3 pr-4 font-medium">Referencia</th>
            <th className="pb-3 font-medium">IP</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-trust-700">
          {actions.map((a) => (
            <tr key={a.id} className="hover:bg-trust-700/30 transition-colors">
              <td className="py-3 pr-4 text-[#8BA3C7] whitespace-nowrap">{formatDate(a.created_at)}</td>
              <td className="py-3 pr-4 text-white">{a.operator_name ?? '—'}</td>
              <td className="py-3 pr-4"><StatusChip status={a.action_type} small /></td>
              <td className="py-3 pr-4 text-[#8BA3C7] font-mono text-xs">
                {a.subject_ref ? truncateDid(a.subject_ref) : '—'}
              </td>
              <td className="py-3 text-[#8BA3C7] text-xs">{a.ip_address ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!actions.length && (
        <div className="text-center py-12 text-[#8BA3C7]">No hay acciones registradas.</div>
      )}
    </div>
  );
}
