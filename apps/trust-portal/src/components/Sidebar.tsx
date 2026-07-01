'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import {
  LayoutDashboard, UserCheck, Layers, ShieldAlert,
  FileText, Coins, Lock, ScrollText, BarChart3, LogOut,
} from 'lucide-react';
import { AlertBadge } from './AlertBadge';
import { authLib } from '@/lib/auth';
import { useRouter } from 'next/navigation';

const navItems = [
  { href: '/',            label: 'Dashboard',      icon: LayoutDashboard },
  { href: '/kyc',         label: 'KYC',            icon: UserCheck,      badge: 'kycPending' },
  { href: '/emissions',   label: 'Emisiones',      icon: Layers },
  { href: '/aml',         label: 'AML / SAR',      icon: ShieldAlert,    badge: 'sarPending' },
  { href: '/documents',   label: 'Documentos',     icon: FileText },
  { href: '/tokens',      label: 'Token Registry', icon: Coins },
  { href: '/escrow',      label: 'Escrow',         icon: Lock },
  { href: '/audit',       label: 'Audit Log',      icon: ScrollText },
  { href: '/reports',     label: 'Reportes',       icon: BarChart3 },
];

interface Props { stats?: Record<string, number> }

export function Sidebar({ stats }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    authLib.clearToken();
    router.push('/auth');
  }

  return (
    <aside className="w-60 flex-shrink-0 bg-trust-900 border-r border-trust-600 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-trust-600">
        <div className="text-accent font-bold text-lg tracking-wide">LynxNode Trust</div>
        <div className="text-[#8BA3C7] text-xs mt-0.5">Trust Provider Portal</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          const badgeCount = badge && stats ? (stats[badge] ?? 0) : 0;
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                active
                  ? 'bg-accent/10 text-accent border border-accent/20'
                  : 'text-[#8BA3C7] hover:bg-trust-700 hover:text-white'
              )}
            >
              <Icon size={17} />
              <span className="flex-1">{label}</span>
              {badgeCount > 0 && (
                <AlertBadge count={badgeCount} color={badge === 'sarPending' ? 'red' : 'amber'} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-5 border-t border-trust-600 pt-4">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[#8BA3C7] hover:bg-trust-700 hover:text-danger w-full transition-colors"
        >
          <LogOut size={17} />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
