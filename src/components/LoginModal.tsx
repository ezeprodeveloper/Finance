import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  User,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';

interface LoginModalProps {
  isOpen: boolean;
  initialView?: 'login' | 'forgot';
  onClose: () => void;
  onAuthenticate: (
    identifier: string,
    password: string,
  ) => Promise<{ error: string | null; needsAdminSetup?: boolean }>;
  onClaimAdminPassword: (email: string, password: string) => Promise<string | null>;
  onRequestPasswordReset: (email: string) => Promise<string | null>;
  onSwitchToRegister: () => void;
}

const RESEND_COOLDOWN_SECONDS = 60;

export function LoginModal({
  isOpen,
  initialView = 'login',
  onClose,
  onAuthenticate,
  onClaimAdminPassword,
  onRequestPasswordReset,
  onSwitchToRegister,
}: LoginModalProps) {
  const [view, setView] = useState<'login' | 'forgot'>(initialView);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmAdminPass, setConfirmAdminPass] = useState('');
  const [showConfirmAdminPass, setShowConfirmAdminPass] = useState(false);
  const [adminSetupMode, setAdminSetupMode] = useState(false);

  // Forgot Password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setView(initialView);
      setError(null);
    } else {
      setError(null);
      setAdminSetupMode(false);
      setConfirmAdminPass('');
      setShowPassword(false);
      setShowConfirmAdminPass(false);
      setResetSentTo(null);
      setView('login');
    }
  }, [isOpen, initialView]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  if (!isOpen) return null;

  const openForgotPassword = () => {
    setError(null);
    setAdminSetupMode(false);
    setResetSentTo(null);
    if (identifier.includes('@') && !resetEmail) {
      setResetEmail(identifier.trim().toLowerCase());
    }
    setView('forgot');
  };

  const backToLogin = () => {
    setError(null);
    setResetSentTo(null);
    setView('login');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (adminSetupMode) {
        if (password.length < 8) {
          setError('Choose a password with at least 8 characters.');
          return;
        }
        if (password !== confirmAdminPass) {
          setError('Passwords do not match.');
          return;
        }
        const claimErr = await onClaimAdminPassword(identifier, password);
        if (claimErr) {
          setError(claimErr);
          return;
        }
        setIdentifier('');
        setPassword('');
        setConfirmAdminPass('');
        setAdminSetupMode(false);
        return;
      }

      const result = await onAuthenticate(identifier, password);
      if (result.needsAdminSetup) {
        setAdminSetupMode(true);
        setError(result.error);
        return;
      }
      if (result.error) {
        setError(result.error);
        return;
      }
      setIdentifier('');
      setPassword('');
      setConfirmAdminPass('');
      setAdminSetupMode(false);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalized = resetEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError('Enter a valid email address.');
      return;
    }
    if (cooldownSeconds > 0) {
      setError(`Please wait ${cooldownSeconds} seconds before requesting another reset email.`);
      return;
    }

    setLoading(true);
    try {
      const err = await onRequestPasswordReset(normalized);
      if (err) {
        setError(err);
        return;
      }
      setResetSentTo(normalized);
      setCooldownSeconds(RESEND_COOLDOWN_SECONDS);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="relative w-full max-w-md ef-card p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={() => {
            setAdminSetupMode(false);
            setError(null);
            onClose();
          }}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 w-10 h-10 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {view === 'forgot' ? (
          <div>
            <div className="mb-6 space-y-3">
              <BrandMark size="sm" />
              <div>
                <h2 id="login-modal-title" className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                  Forgot your password?
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Enter the email address registered on your account to receive a secure password reset link.
                </p>
              </div>
            </div>

            <div className="mb-4 rounded-xl border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 px-3.5 py-2.5 text-xs text-indigo-950 dark:text-indigo-200 leading-relaxed">
              If you usually sign in with your Rwanda phone number, enter the{' '}
              <strong>email address</strong> associated with your E-Finance account.
            </div>

            {resetSentTo && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  If an account is associated with <strong>{resetSentTo}</strong>, a password reset link has been sent. Please check your inbox and spam folder.
                </span>
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="forgot-email"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    autoComplete="email"
                    className="w-full h-11 pl-10 pr-3.5 text-sm ef-input"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-medium text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl px-3.5 py-2.5 leading-relaxed">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || cooldownSeconds > 0}
                className="w-full h-11 px-5 btn-ef-primary disabled:opacity-60 text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>
                  {loading
                    ? 'Sending Reset Link...'
                    : cooldownSeconds > 0
                      ? `Resend available in ${cooldownSeconds}s`
                      : resetSentTo
                        ? 'Send Another Reset Email'
                        : 'Send Password Reset Email'}
                </span>
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={backToLogin}
                className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:underline cursor-pointer"
              >
                Create Account →
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6 space-y-3">
              <BrandMark size="sm" />
              <div>
                <h2 id="login-modal-title" className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                  {adminSetupMode ? 'First-Run Admin Account Setup' : 'Welcome back'}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {adminSetupMode
                    ? 'Create your Firebase administrator account below.'
                    : 'Sign in with your registered email address or phone number.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-id" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address or Phone Number
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-id"
                    type="text"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (adminSetupMode) setAdminSetupMode(false);
                    }}
                    placeholder="name@example.com or 0788..."
                    required
                    readOnly={adminSetupMode}
                    autoComplete="username"
                    className="w-full h-11 pl-10 pr-3.5 text-sm ef-input"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-pass" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {adminSetupMode ? 'Create Admin Password' : 'Password'}
                  </label>
                  {!adminSetupMode && (
                    <button
                      type="button"
                      onClick={openForgotPassword}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    autoComplete="current-password"
                    className="w-full h-11 pl-10 pr-11 text-sm ef-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {adminSetupMode && (
                <div>
                  <label htmlFor="login-pass-confirm" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Confirm Admin Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-pass-confirm"
                      type={showConfirmAdminPass ? 'text' : 'password'}
                      value={confirmAdminPass}
                      onChange={(e) => setConfirmAdminPass(e.target.value)}
                      placeholder="Repeat password"
                      required
                      className="w-full h-11 pl-10 pr-11 text-sm ef-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmAdminPass((prev) => !prev)}
                      aria-label={showConfirmAdminPass ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {showConfirmAdminPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs font-medium text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl px-3.5 py-2.5 leading-relaxed">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 px-5 btn-ef-primary disabled:opacity-60 text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {adminSetupMode && <Lock className="w-4 h-4" />}
                <span>
                  {loading
                    ? 'Verifying...'
                    : adminSetupMode
                      ? 'Create Admin Account'
                      : 'Sign In'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">New to E-Finance Rwanda?</span>
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Create Account →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
