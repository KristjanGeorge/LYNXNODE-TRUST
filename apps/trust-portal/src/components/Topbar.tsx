'use client';
import { Bell, User } from 'lucide-react';
import { authLib } from '@/lib/auth';

interface Props { title: string }

export function Topbar({ title }: Props) {
  const op = authLib.getOperator();
  return (
    <header className="h-14 bg-trust-800 border-b border-trust-600 flex items-center justify-between px-6">
      <h1 className="text-white font-semibold text-base">{title}</h1>
      <div className="flex items-center gap-4">
        <button className="text-[#8BA3C7] hover:text-white transition-colors">
          <Bell size={18} />
        </button>
        <div className="flex items-center gap-2 text-sm text-[#8BA3C7]">
          <div className="w-7 h-7 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center">
            <User size={14} className="text-accent" />
          </div>
          <span>{op?.name ?? 'Operador'}</span>
          <span className="text-xs bg-trust-700 px-2 py-0.5 rounded text-[#8BA3C7]">{op?.role ?? ''}</span>
        </div>
      </div>
    </header>
  );
}
