import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import type { PageRoute } from '../../types/school';
import { SchoolLogo } from '../SchoolLogo';
import { PastelRainbowBar } from '../IndianMotifs';

export interface AdminIdSession {
  token: string;
  adminId: string;
  expiresAt: number;
  mode: 'env' | 'claimed';
}

interface AdminLoginGateProps {
  user: User | null;
  googleAuthorized: boolean;
  authError: string;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  onAdminIdAuthenticated: (session: AdminIdSession) => void;
  onNavigate: (route: PageRoute) => void;
}

type AuthTab = 'id' | 'google';

export function AdminLoginGate({
  user,
  googleAuthorized,
  authError,
  onGoogleSignIn,
  onGoogleSignOut,
  onAdminIdAuthenticated,
  onNavigate,
}: AdminLoginGateProps) {
  const [tab, setTab] = useState<AuthTab>('id');
  const [statusLoading, setStatusLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { needsSetup?: boolean } | null) => {
        if (!active) return;
        setNeedsSetup(Boolean(json?.needsSetup));
      })
      .catch(() => {
        if (!active) return;
        setNeedsSetup(false);
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleIdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    const trimmedId = adminId.trim();
    if (!trimmedId || !password) {
      setLocalError('Please enter both Admin ID and password.');
      return;
    }
    if (needsSetup) {
      if (password.length < 8) {
        setLocalError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: trimmedId, password }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        adminId?: string;
        expiresAt?: number;
        mode?: 'env' | 'claimed';
        error?: string;
      };

      if (!res.ok || !json.ok || !json.token || !json.adminId) {
        setLocalError(json.error || 'Could not sign in. Please check your credentials.');
        if (res.status === 409) {
          setNeedsSetup(false);
        }
        return;
      }

      setPassword('');
      setConfirmPassword('');
      onAdminIdAuthenticated({
        token: json.token,
        adminId: json.adminId,
        expiresAt: json.expiresAt || Date.now() + 8 * 60 * 60 * 1000,
        mode: json.mode || 'claimed',
      });
    } catch {
      setLocalError('Unable to reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-lk-cream flex flex-col">
      <PastelRainbowBar />
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-lk-border rounded-3xl overflow-hidden shadow-[0_12px_36px_rgba(38,61,89,0.08)]">
          {/* Dark Navy Header Strip */}
          <div className="bg-school-navy px-7 py-6 flex items-center gap-3.5 text-white">
            <SchoolLogo />
            <div>
              <h1 className="font-display text-xl font-bold leading-tight">Admin Portal</h1>
              <p className="text-xs text-lk-yellow font-medium mt-0.5">London Kids Preschool, Lohegaon</p>
            </div>
          </div>

          <div className="p-7 space-y-5">
            {/* Auth Method Switcher */}
            <div role="tablist" aria-label="Admin sign-in method" className="grid grid-cols-2 p-1 rounded-xl bg-lk-cream border border-lk-border">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'id'}
                onClick={() => {
                  setTab('id');
                  setLocalError('');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  tab === 'id' ? 'bg-school-navy text-white shadow-xs' : 'text-school-navy/70 hover:text-school-navy'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                Admin ID
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'google'}
                onClick={() => {
                  setTab('google');
                  setLocalError('');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  tab === 'google' ? 'bg-school-navy text-white shadow-xs' : 'text-school-navy/70 hover:text-school-navy'
                }`}
              >
                Google Account
              </button>
            </div>

            {user && !googleAuthorized && (
              <div role="alert" className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                <p className="font-semibold">Google account not authorized</p>
                <p>Signed in as {user.email}. Use an authorized administrator account or sign in with your Admin ID.</p>
                <button type="button" onClick={() => onGoogleSignOut()} className="underline font-semibold cursor-pointer">
                  Sign out of Google
                </button>
              </div>
            )}

            {(localError || authError) && (
              <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {localError || authError}
              </div>
            )}

            {tab === 'id' ? (
              statusLoading ? (
                <p className="py-6 text-center text-sm text-slate-500">Checking admin login status...</p>
              ) : (
                <form onSubmit={handleIdSubmit} className="space-y-4" noValidate>
                  {needsSetup && (
                    <div className="p-3.5 rounded-xl bg-lk-sky-soft border border-lk-sky/60 text-xs text-school-navy space-y-1">
                      <p className="font-bold">First-Time Admin Setup</p>
                      <p className="text-school-navy/80">
                        Set your school Admin ID and password once. It will be hashed on the server and locked immediately.
                      </p>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="admin-id-input" className="block text-xs font-bold text-school-navy">
                      Admin ID
                    </label>
                    <input
                      id="admin-id-input"
                      type="text"
                      autoComplete="username"
                      value={adminId}
                      onChange={(e) => setAdminId(e.target.value)}
                      placeholder="Enter Admin ID"
                      className="w-full px-4 py-2.5 rounded-xl border border-lk-border bg-white text-sm text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="admin-password-input" className="block text-xs font-bold text-school-navy">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="admin-password-input"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={needsSetup ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={needsSetup ? 'Create password (min 8 characters)' : 'Enter password'}
                        className="w-full pl-4 pr-11 py-2.5 rounded-xl border border-lk-border bg-white text-sm text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-school-navy cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {needsSetup && (
                    <div className="space-y-1.5">
                      <label htmlFor="admin-confirm-password-input" className="block text-xs font-bold text-school-navy">
                        Confirm Password
                      </label>
                      <input
                        id="admin-confirm-password-input"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full px-4 py-2.5 rounded-xl border border-lk-border bg-white text-sm text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                        required
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 rounded-xl bg-lk-yellow text-school-navy text-sm font-bold hover:bg-[#F7C23B] disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
                  >
                    {submitting
                      ? needsSetup
                        ? 'Saving & Signing In...'
                        : 'Signing In...'
                      : needsSetup
                        ? 'Set Admin Credentials & Sign In'
                        : 'Sign In to Admin Panel'}
                  </button>
                </form>
              )
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-slate-600 leading-relaxed">
                  Sign in with an authorized school administrator Google account to manage admissions, private parent enquiries, events, notices, gallery media, and live cloud updates.
                </p>
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  className="w-full py-3 px-5 rounded-xl bg-school-navy text-white text-sm font-bold hover:bg-school-navy-deep transition-colors cursor-pointer"
                >
                  Sign In with Google
                </button>
              </div>
            )}

            <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5 pt-1">
              <ShieldCheck className="w-4 h-4 text-lk-mint-deep shrink-0" aria-hidden="true" />
              Server-verified sign-in · Public registration disabled
            </p>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-school-navy/75 hover:text-school-navy cursor-pointer pt-1"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Return to Public Website
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
