import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowLeft, Eye, EyeOff, KeyRound, MailCheck, ShieldCheck } from 'lucide-react';
import { ADMIN_EMAILS, ALLOWED_ADMIN_LOGINS } from '../../data/defaults';
import type { PageRoute } from '../../types/school';
import { sendAdminEmailVerification, sendAdminPasswordReset, signInWithEmail } from '../../lib/firebase';
import { SchoolLogo } from '../SchoolLogo';
import { PastelRainbowBar } from '../IndianMotifs';

function GoogleMark() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export interface AdminIdSession {
  token: string;
  adminId: string;
  expiresAt: number;
  mode: 'env' | 'claimed';
}

interface AdminLoginGateProps {
  user: User | null;
  emailAuthorized: boolean;
  authError: string;
  onGoogleSignIn: (loginHint: string) => Promise<void>;
  onEmailSignOut: () => Promise<void>;
  onEmailVerifiedRefresh: () => Promise<void>;
  onAdminIdAuthenticated: (session: AdminIdSession) => void;
  onNavigate: (route: PageRoute) => void;
}

const isAllowedGoogleEmail = (raw: string) => ADMIN_EMAILS.includes(raw.trim().toLowerCase());
const isAllowedPasswordLogin = (raw: string) =>
  ALLOWED_ADMIN_LOGINS.map((item) => item.toLowerCase()).includes(raw.trim().toLowerCase());

export function AdminLoginGate({
  user,
  emailAuthorized,
  authError,
  onGoogleSignIn,
  onEmailSignOut,
  onEmailVerifiedRefresh,
  onAdminIdAuthenticated,
  onNavigate,
}: AdminLoginGateProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [serverApiAvailable, setServerApiAvailable] = useState(true);

  const [selectedEmail, setSelectedEmail] = useState<string>('LONDONKIDSADMIN');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState<string | null>(null);
  const [localError, setLocalError] = useState('');
  const [localInfo, setLocalInfo] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          return { available: false as const, needsSetup: false };
        }
        const json = (await res.json()) as { needsSetup?: boolean };
        return { available: true as const, needsSetup: Boolean(json?.needsSetup) };
      })
      .then((result) => {
        if (!active) return;
        setServerApiAvailable(result.available);
        setNeedsSetup(result.needsSetup);
      })
      .catch(() => {
        if (!active) return;
        setServerApiAvailable(false);
        setNeedsSetup(false);
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const tryServerLogin = async (adminId: string, pass: string, isSetup: boolean) => {
    const endpoint = isSetup ? '/api/admin/setup' : '/api/admin/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminId, password: pass }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      adminId?: string;
      expiresAt?: number;
      mode?: 'env' | 'claimed';
      error?: string;
    };
    return { ok: res.ok && Boolean(json.ok && json.token && json.adminId), status: res.status, json };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalInfo('');

    const selected = selectedEmail.trim();
    const isEmailAccount = isAllowedGoogleEmail(selected);
    const normalizedLogin = isEmailAccount ? selected.toLowerCase() : selected.toUpperCase();

    if (!isAllowedPasswordLogin(normalizedLogin)) {
      setLocalError(`Only ${ALLOWED_ADMIN_LOGINS.join(', ')} are allowed to sign in.`);
      return;
    }
    if (!password) {
      setLocalError('Please enter your password.');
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
      // Server Admin ID (LONDONKIDSADMIN) authenticates directly via server scrypt / env secret.
      if (!isEmailAccount) {
        if (!serverApiAvailable) {
          setLocalError(
            'LONDONKIDSADMIN login needs the backend server. On www.lkpreschoollohegaon.in, sign in with Google using kunal363kr@gmail.com or vikasmogadpalli@gmail.com (make sure "www.lkpreschoollohegaon.in" is added in Firebase Authorized Domains).',
          );
          return;
        }
        const serverResult = await tryServerLogin(normalizedLogin, password, needsSetup).catch(() => null);
        if (serverResult?.ok && serverResult.json.token && serverResult.json.adminId) {
          if (!isAllowedPasswordLogin(serverResult.json.adminId)) {
            setLocalError(`Only ${ALLOWED_ADMIN_LOGINS.join(', ')} are allowed to sign in.`);
            return;
          }
          setPassword('');
          setConfirmPassword('');
          onAdminIdAuthenticated({
            token: serverResult.json.token,
            adminId: serverResult.json.adminId,
            expiresAt: serverResult.json.expiresAt || Date.now() + 8 * 60 * 60 * 1000,
            mode: serverResult.json.mode || 'claimed',
          });
          return;
        }
        setLocalError(serverResult?.json?.error || 'Invalid Admin ID or password.');
        if (serverResult?.status === 409) {
          setNeedsSetup(false);
        }
        return;
      }

      // First try Firebase Email/Password auth so verified cloud edits unlock immediately if enabled.
      try {
        const cred = await signInWithEmail(normalizedLogin, password);
        const signedInEmail = cred.user.email?.toLowerCase() ?? '';
        if (!isAllowedGoogleEmail(signedInEmail)) {
          await onEmailSignOut();
          setLocalError(`Only ${ALLOWED_ADMIN_LOGINS.join(', ')} are allowed to sign in.`);
          return;
        }
        setPassword('');
        setConfirmPassword('');
        return;
      } catch (err) {
        const code = (err as { code?: string })?.code || '';

        // Fall back to server-verified scrypt password strictly for the three allowed logins.
        const serverResult = await tryServerLogin(normalizedLogin, password, needsSetup).catch(() => null);
        if (serverResult?.ok && serverResult.json.token && serverResult.json.adminId) {
          if (!isAllowedPasswordLogin(serverResult.json.adminId)) {
            setLocalError(`Only ${ALLOWED_ADMIN_LOGINS.join(', ')} are allowed to sign in.`);
            return;
          }
          setPassword('');
          setConfirmPassword('');
          onAdminIdAuthenticated({
            token: serverResult.json.token,
            adminId: serverResult.json.adminId,
            expiresAt: serverResult.json.expiresAt || Date.now() + 8 * 60 * 60 * 1000,
            mode: serverResult.json.mode || 'claimed',
          });
          return;
        }

        if (code === 'auth/too-many-requests') {
          setLocalError('Too many failed attempts. Please wait a few minutes and try again.');
        } else if (serverResult?.json?.error) {
          setLocalError(serverResult.json.error);
        } else if (code === 'auth/operation-not-allowed') {
          setLocalError('Use the Google Sign-In button above for your authorized email, or set a password after enabling Email/Password in Firebase Console.');
        } else {
          setLocalError('Invalid email or password.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setLocalError('');
    setLocalInfo('');
    const normalizedEmail = selectedEmail.trim().toLowerCase();
    if (!isAllowedGoogleEmail(normalizedEmail)) {
      setLocalError('Password reset is only available for authorized email accounts.');
      return;
    }
    try {
      await sendAdminPasswordReset(normalizedEmail);
      setLocalInfo(`If ${normalizedEmail} is enabled for email/password sign-in, a reset link has been sent.`);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setLocalError('Email/Password reset is not enabled in Firebase Console. Please sign in with Google above.');
      } else {
        setLocalInfo(`If ${normalizedEmail} is enabled for email/password sign-in, a reset link has been sent.`);
      }
    }
  };

  const handleResendVerification = async () => {
    if (!user || !isAllowedGoogleEmail(user.email || '')) return;
    setLocalError('');
    setLocalInfo('');
    try {
      await sendAdminEmailVerification(user);
      setLocalInfo(`Verification email sent to ${user.email}. Click the link in your inbox, then refresh below.`);
    } catch {
      setLocalError('Could not send verification email right now. Please wait a minute and try again.');
    }
  };

  const isEmailUnverified = Boolean(user && isAllowedGoogleEmail(user.email || '') && !user.emailVerified);
  const isWrongAccount = Boolean(user && !isAllowedGoogleEmail(user.email || ''));
  const selectedIsEmail = isAllowedGoogleEmail(selectedEmail);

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
            {/* Strict Two-Email Google Sign-In Only */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-school-navy">
                <ShieldCheck className="w-4 h-4 text-lk-sky-deep shrink-0" aria-hidden="true" />
                <h2 className="font-display text-base font-bold">Sign in with Google (Authorized Only)</h2>
              </div>

              <div className="space-y-2">
                {ADMIN_EMAILS.map((email) => (
                  <button
                    key={email}
                    type="button"
                    disabled={googleBusy !== null || submitting}
                    onClick={async () => {
                      setLocalError('');
                      setLocalInfo('');
                      setSelectedEmail(email);
                      setGoogleBusy(email);
                      try {
                        await onGoogleSignIn(email);
                      } finally {
                        setGoogleBusy(null);
                      }
                    }}
                    className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white text-school-navy text-sm font-bold hover:bg-lk-sky-soft/60 disabled:opacity-60 transition-colors cursor-pointer flex items-center justify-center gap-2.5 shadow-xs"
                  >
                    <GoogleMark />
                    <span className="truncate">
                      {googleBusy === email ? 'Opening Google...' : email}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative flex items-center">
              <div className="flex-1 border-t border-slate-200" />
              <span className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                or use password
              </span>
              <div className="flex-1 border-t border-slate-200" />
            </div>

            <div className="flex items-center gap-2 text-school-navy">
              <KeyRound className="w-4 h-4 text-lk-sky-deep shrink-0" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold">Password Sign-In (3 Authorized Logins)</h3>
            </div>

            {isEmailUnverified && (
              <div role="alert" className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                <p className="font-bold flex items-center gap-1.5">
                  <MailCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Verify your email to open Admin Panel
                </p>
                <p>Signed in as {user?.email}. Please verify your email address before managing school records.</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    className="px-3 py-1.5 rounded-lg bg-school-navy text-white font-semibold cursor-pointer"
                  >
                    Send Verification Email
                  </button>
                  <button
                    type="button"
                    onClick={onEmailVerifiedRefresh}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-amber-900 font-semibold cursor-pointer"
                  >
                    I&apos;ve Verified · Refresh
                  </button>
                  <button
                    type="button"
                    onClick={onEmailSignOut}
                    className="underline font-semibold cursor-pointer px-1"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}

            {(isWrongAccount || (user && user.emailVerified && !emailAuthorized)) && (
              <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-1.5">
                <p className="font-bold">Access Denied</p>
                <p>Only {ADMIN_EMAILS.join(' and ')} are allowed to access the Admin Panel.</p>
                <button type="button" onClick={() => onEmailSignOut()} className="underline font-semibold cursor-pointer">
                  Sign out
                </button>
              </div>
            )}

            {localInfo && (
              <div role="status" className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                {localInfo}
              </div>
            )}

            {(localError || authError) && (
              <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {localError || authError}
              </div>
            )}

            {statusLoading ? (
              <p className="py-6 text-center text-sm text-slate-500">Checking admin login status...</p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {needsSetup && serverApiAvailable && (
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 leading-relaxed">
                    <p className="font-bold">First-Time Setup for {selectedEmail}</p>
                    <p className="mt-0.5">
                      Enter and confirm your chosen password below to activate this login right away. To keep it permanently saved across server restarts, set <span className="font-mono font-semibold">ADMIN_ID</span> and <span className="font-mono font-semibold">ADMIN_PASSWORD</span> in Settings → Secrets.
                    </p>
                  </div>
                )}
                <div className="space-y-1.5">
                  <label htmlFor="admin-email-select" className="block text-xs font-bold text-school-navy">
                    Authorized Admin Email / ID
                  </label>
                  <select
                    id="admin-email-select"
                    value={selectedEmail}
                    onChange={(e) => setSelectedEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-lk-border bg-white text-sm font-medium text-school-navy focus:outline-none focus:ring-2 focus:ring-lk-sky"
                  >
                    {ALLOWED_ADMIN_LOGINS.map((login) => (
                      <option key={login} value={login}>
                        {login}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="admin-password-input" className="block text-xs font-bold text-school-navy">
                      {needsSetup ? 'Create Password' : 'Password'}
                    </label>
                    {!needsSetup && selectedIsEmail && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-[11px] font-semibold text-lk-sky-deep hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="admin-password-input"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={needsSetup ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={needsSetup ? 'Set password (min 8 characters)' : 'Enter password'}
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
                  disabled={submitting || googleBusy !== null}
                  className="w-full py-3 px-5 rounded-xl bg-lk-yellow text-school-navy text-sm font-bold hover:bg-[#F7C23B] disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
                >
                  {submitting ? 'Signing In...' : needsSetup ? 'Set Password & Sign In' : 'Sign In with Password'}
                </button>
              </form>
            )}

            <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5 pt-1 text-center">
              <ShieldCheck className="w-4 h-4 text-lk-mint-deep shrink-0" aria-hidden="true" />
              Only these 3 admin logins can sign in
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
