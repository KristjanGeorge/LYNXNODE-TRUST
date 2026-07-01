'use client';
import { clsx } from 'clsx';
import { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: 'blue' | 'green' | 'amber' | 'red';
  subtitle?: string;
}

const colorMap = {
  blue:  { bg: 'bg-blue-900/20',  border: 'border-blue-800',  icon: 'text-accent',   val: 'text-accent' },
  green: { bg: 'bg-green-900/20', border: 'border-green-800', icon: 'text-success',  val: 'text-success' },
  amber: { bg: 'bg-yellow-900/20',border: 'border-yellow-800',icon: 'text-warning',  val: 'text-warning' },
  red:   { bg: 'bg-red-900/20',   border: 'border-red-800',   icon: 'text-danger',   val: 'text-danger' },
};

export function KpiCard({ title, value, icon: Icon, color = 'blue', subtitle }: Props) {
  const c = colorMap[color];
  return (
    <div className={clsx('rounded-xl border p-5', c.bg, c.border)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#8BA3C7] mb-1">{title}</p>
          <p className={clsx('text-3xl font-bold', c.val)}>{value}</p>
          {subtitle && <p className="text-xs text-[#8BA3C7] mt-1">{subtitle}</p>}
        </div>
        <div className={clsx('p-3 rounded-lg', c.bg)}>
          <Icon size={22} className={c.icon} />
        </div>
      </div>
    </div>
  );
}
