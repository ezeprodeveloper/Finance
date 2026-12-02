import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Gift,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { RegisteredUser } from '../types/finance';
import {
  generateAccountNumber,
  generateReferralCode,
  isValidRwandaPhone,
  normalizeRwandaPhoneE164,
  validateStrongPassword,
} from '../utils/formatters';
import { BrandMark } from './BrandMark';

interface RegisterWizardProps {
  isOpen: boolean;
  existingUsers: RegisteredUser[];
  onClose: () => void;
  onComplete: (
    newUser: RegisteredUser,
    rawPassword: string,
    referralCodeInput: string,
  ) => Promise<string | null>;
  onSwitchToLogin: () => void;
}

function splitFullName(fullName: string): { firstName: string; secondName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: '', secondName: '' };
  if (parts.length === 1) return { firstName: parts[0], secondName: '' };
  if (parts[0].length < 2 && parts.length >= 2) {
    return {
      firstName: `${parts[0]} ${parts[1]}`.trim(),
      secondName: parts.slice(2).join(' '),
    };
  }
  return {
    firstName: parts[0],
    secondName: parts.slice(1).join(' '),
  };
}

export function RegisterWizard({
  isOpen,
  existingUsers,
  onClose,
  onComplete,
  onSwitchToLogin,
}: RegisterWizardProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [showReferralInput, setShowReferralInput] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');
    if (refParam) {
      setReferralCodeInput(refParam.trim().toUpperCase());
      setShowReferralInput(true);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const strength = validateStrongPassword(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const strengthColor =
    strength.score <= 1
      ? 'bg-red-500'
      : strength.score === 2
        ? 'bg-amber-500'
        : strength.score === 3
          ? 'bg-blue-500'
          : 'bg-emerald-500';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { firstName, secondName } = splitFullName(fullName);
    if (fullName.trim().length < 2 || firstName.length < 2) {
      setError('Enter your full name (at least 2 characters).');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    if (existingUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      setError('An account with this email address already exists.');
      return;
    }

    if (!isValidRwandaPhone(phone)) {
      setError('Enter a valid Rwanda phone number starting with 7 (e.g. +250 788 123 456).');
      return;
    }

    const normalizedPhone = normalizeRwandaPhoneE164(phone);
    const phoneDigits = normalizedPhone.replace(/\D/g, '');
    if (existingUsers.some((u) => u.phone.replace(/\D/g, '') === phoneDigits)) {
      setError('An account with this phone number already exists.');
      return;
    }

    if (!strength.valid) {
      setError(
        'Password must be at least 8 characters and include uppercase, lowercase, and a number or symbol.',
      );
      return;
    }

    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const accountNumber = generateAccountNumber();
      const ownReferralCode = generateReferralCode(firstName);

      const newUser: RegisteredUser = {
        id: `usr-${Date.now()}`,
        firstName,
        secondName,
        email: normalizedEmail,
        phone: normalizedPhone,
        gender: 'Other',
        dateOfBirth: '',
        idNumber: '',
        photoDataUrl: '',
        education: {
          type: 'University',
          institutionName: '',
          levelOrClass: '',
          facultyOrCombination: '',
        },
        residence: {
          placeOfBirth: 'Rwanda',
        },
        accountNumber,
        referralCode: ownReferralCode,
        spinCredits: 0,
        hasCompletedFirstWithdrawal: false,
        accountStatus: 'active',
        bonusActivationStatus: 'not_started',
        walletBalanceRwf: 0,
        bonusBalanceRwf: 0,
        savingsBalanceRwf: 0,
        walletBalanceUsd: 0,
        usdtBalance: 0,
        usdtSavingsBalance: 0,
        lastCheckInAt: null,
        checkInStreak: 0,
        kycStatus: 'not_submitted',
        createdAt: new Date().toISOString(),
      };

      const err = await onComplete(newUser, password, referralCodeInput.trim().toUpperCase());
      if (err) {
        setError(err);
      }
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Registration failed. Please verify your details.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';
  const inputClass =
    'w-full h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col">
        {/* Top Accent Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 px-6 py-5 text-white flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5">
            <div className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/95">
              <BrandMark size="sm" />
            </div>
            <h2 id="register-modal-title" className="font-display text-xl font-bold tracking-tight pt-1">
              Create Your Account
            </h2>
            <p className="text-xs text-indigo-100">
              Instant access to your E-Finance Rwanda wallet &amp; dashboard.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close registration modal"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 inline-flex items-center justify-center text-white cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {/* Full Name */}
          <div>
            <label htmlFor="reg-full-name" className={labelClass}>
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-full-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setError(null);
                }}
                placeholder="e.g. Jean Claude Habimana"
                autoComplete="name"
                required
                className={`${inputClass} pl-10 pr-3.5`}
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label htmlFor="reg-email" className={labelClass}>
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className={`${inputClass} pl-10 pr-3.5`}
              />
            </div>
          </div>

          {/* Rwanda Phone Number (+250) */}
          <div>
            <label htmlFor="reg-phone" className={labelClass}>
              Phone Number (Rwanda)
            </label>
            <div className="flex items-stretch h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500 overflow-hidden transition-colors">
              <div className="px-3 bg-slate-50 dark:bg-slate-800/80 border-r border-slate-200 dark:border-slate-700 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0 select-none">
                <Phone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span className="font-mono">+250</span>
              </div>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setError(null);
                }}
                placeholder="788 123 456"
                autoComplete="tel"
                required
                className="flex-1 px-3.5 bg-transparent text-sm font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Enter MTN or Airtel Rwanda digits (e.g. 788123456 or +250788123456).
            </p>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="reg-password" className={labelClass}>
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Create a strong password"
                autoComplete="new-password"
                required
                className={`${inputClass} pl-10 pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password strength bar & checklist */}
            <div className="mt-2 space-y-2">
              <div className="grid grid-cols-4 gap-1.5 h-1.5">
                {[1, 2, 3, 4].map((idx) => (
                  <div
                    key={idx}
                    className={`rounded-full transition-colors ${
                      password.length > 0 && strength.score >= idx
                        ? strengthColor
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                {[
                  { ok: strength.checks.minLength, label: '8+ characters' },
                  { ok: strength.checks.hasUpper, label: 'Uppercase (A-Z)' },
                  { ok: strength.checks.hasLower, label: 'Lowercase (a-z)' },
                  { ok: strength.checks.hasNumberOrSymbol, label: 'Number or symbol' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-1.5 ${
                      item.ok
                        ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="reg-confirm-password" className={labelClass}>
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                required
                className={`${inputClass} pl-10 pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((p) => !p)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword.length > 0 && (
              <p
                className={`text-[11px] mt-1 font-medium ${
                  passwordsMatch
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {passwordsMatch ? 'Passwords match.' : 'Passwords do not match yet.'}
              </p>
            )}
          </div>

          {/* Optional Referral Code */}
          <div>
            {!showReferralInput ? (
              <button
                type="button"
                onClick={() => setShowReferralInput(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Have a referral code? (Optional)</span>
              </button>
            ) : (
              <div>
                <label htmlFor="reg-referral" className={labelClass}>
                  Referral Code (Optional)
                </label>
                <input
                  id="reg-referral"
                  type="text"
                  value={referralCodeInput}
                  onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                  placeholder="e.g. EF-JEA102"
                  className={`${inputClass} px-3.5 font-mono`}
                />
              </div>
            )}
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 px-3.5 py-2.5 flex items-start gap-2.5 text-[11px] text-slate-600 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Your member account activates automatically right away. Rwanda KYC is only required later when locking Savings or requesting withdrawals.
            </span>
          </div>

          {error && (
            <div
              role="alert"
              className="text-xs font-medium text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl px-3.5 py-2.5"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 btn-ef-primary disabled:opacity-60 text-sm font-semibold rounded-xl cursor-pointer transition-all"
          >
            {submitting ? 'Creating Account…' : 'Create Account'}
          </button>

          <p className="text-center text-xs text-slate-600 dark:text-slate-400 pt-1">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Sign In
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
