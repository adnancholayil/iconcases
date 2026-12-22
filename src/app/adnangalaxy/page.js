'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { adminFetch, getAdminToken, setAdminToken } from '@/lib/adminApi';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getAdminToken();
    if (!token) return;
    adminFetch('/auth/me')
      .then((res) => {
        if (res.data?.role === 'admin') {
          router.replace('/adnangalaxy/dashboard');
        }
      })
      .catch(() => setAdminToken(''));
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await adminFetch('/auth/login', {
        method: 'POST',
        body: { email, password },
        token: '',
      });
      setAdminToken(res.data.token, remember);
      router.replace('/adnangalaxy/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e2419] flex items-center justify-center p-5 relative overflow-hidden">
      {/* Subtle architectural rings */}
      <div className="pointer-events-none absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full border border-[#e7f991]/10" />
      <div className="pointer-events-none absolute -bottom-48 -left-48 w-[620px] h-[620px] rounded-full border border-white/5" />

      <div className="relative w-full max-w-[420px] bg-white rounded-[20px] shadow-2xl p-8 sm:p-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="font-serif text-[36px] leading-none text-[#123123]">
              icon
            </p>
            <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#6d7a6c] font-semibold mt-1.5">
              Restricted Console
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#eef2ec] text-[#123123] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <h1 className="font-serif text-[28px] leading-tight text-[#111311] mb-1">
          Administrator sign in
        </h1>
        <p className="text-xs text-[#6b736a] mb-6">
          Authorized personnel only. All sessions are protected with encrypted JWT tokens and brute-force rate limiting.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#b94a3e]/10 border border-[#b94a3e]/20 text-[#9c372d] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#3b433b] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full h-11 px-4 rounded-xl border border-[#d1d8cf] text-sm focus:outline-none focus:border-[#123123]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3b433b] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full h-11 pl-4 pr-11 rounded-xl border border-[#d1d8cf] text-sm focus:outline-none focus:border-[#123123]"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b736a] hover:text-[#123123]"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#545d53] cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="accent-[#123123] rounded"
            />
            Keep session active on this device
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-[#123123] hover:bg-[#1b4733] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 mt-2"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{submitting ? 'Verifying...' : 'Sign In Securely'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
