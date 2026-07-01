'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { authLib } from '@/lib/auth';

const BASE = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:7000';

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState('trust@lynxnode.io');
  const [password, setPassword] = useState('');
  const [totp, setTotp] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await fetch(`${BASE}/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, totpToken: totp || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Login failed');
      authLib.setToken(data.token);
      authLib.setOperator(data.operator);
      router.push('/');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-trust-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 mb-4">
            <Lock size={26} className="text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-white">LynxNode Trust Portal</h1>
          <p className="text-[#8BA3C7] text-sm mt-1">Acceso restringido — Operadores autorizados</p>
        </div>

        <form onSubmit={login} className="bg-trust-800 border border-trust-600 rounded-2xl p-7 space-y-4">
          <div>
            <label className="text-xs text-[#8BA3C7] block mb-1.5">Email institucional</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="text-xs text-[#8BA3C7] block mb-1.5">Contraseña</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'} value={password}
                onChange={(e) => setPassword(e.target.value)} required
                className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm pr-10 focus:outline-none focus:border-accent"
              />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8BA3C7] hover:text-white">
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs text-[#8BA3C7] block mb-1.5">Código TOTP (opcional)</label>
            <input
              type="text" value={totp} onChange={(e) => setTotp(e.target.value)}
              maxLength={6} placeholder="123456"
              className="w-full bg-trust-700 border border-trust-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent"
            />
          </div>

          {error && <p className="text-danger text-xs">{error}</p>}

          <button
            type="submit" disabled={loading}
            className="w-full bg-accent hover:bg-sky-400 text-black font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {loading ? 'Autenticando...' : 'Iniciar sesión'}
          </button>

          <p className="text-center text-[#8BA3C7] text-xs">
            Dev: trust@lynxnode.io / LynxNode2026!
          </p>
        </form>
      </div>
    </div>
  );
}
