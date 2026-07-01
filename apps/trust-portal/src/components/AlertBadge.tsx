'use client';
interface Props { count: number; color?: 'amber' | 'red' | 'blue'; }
export function AlertBadge({ count, color = 'amber' }: Props) {
  if (!count) return null;
  const cls = {
    amber: 'bg-yellow-500 text-black',
    red:   'bg-red-500 text-white',
    blue:  'bg-accent text-black',
  }[color];
  return (
    <span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] font-bold px-1 ${cls}`}>
      {count > 99 ? '99+' : count}
    </span>
  );
}
