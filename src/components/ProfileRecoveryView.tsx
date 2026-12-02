import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, ShieldAlert } from 'lucide-react';
import { ThemeToggle } from '../contexts/ThemeContext';
import { firestoreService, type MemberProfileDraft } from '../services/firestoreService';
import { isValidRwandaPhone, normalizeRwandaPhoneE164 } from '../utils/formatters';
import { BrandMark } from './BrandMark';

interface ProfileRecoveryViewProps {
  uid: string;
  email: string;
  mode: 'missing' | 'error';
  errorMessage: string | null;
  onRecover: (draft: MemberProfileDraft) => Promise<string | null>;
  onRetry: () => Promise<void>;
  onSignOut: () => Promise<void>;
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

export function ProfileRecoveryView({
  uid,
  email,
  mode,
  errorMessage,
  onRecover,
  onRetry,
  onSignOut,
}: ProfileRecoveryViewProps) {
  const pendingDraft = firestoreService.getPendingProfileDraft();
  const initialFullName = pendingDraft
    ? `${pendingDraft.firstName} ${pendingDraft.secondName}`.trim()
    : '';

  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(pendingDraft?.phone ?? '');
  const [referralCodeInput, setReferralCodeInput] = useState(pendingDraft?.referralCodeInput ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSyncPendingDraft = async () => {
    if (!pendingDraft) return;
    setLocalError(null);
    setSubmitting(true);
    try {
      const err = await onRecover(pendingDraft);
      if (err) setLocalError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleManualRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const { firstName, secondName } = splitFullName(fullName);
    if (fullName.trim().length < 2 || firstName.length < 2) {
      setLocalError('Enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidRwandaPhone(phone)) {
      setLocalError('Enter a valid Rwanda phone number (e.g. +250 788 123 456).');
      return;
    }

    setSubmitting(true);
    try {
      const err = await onRecover({
        firstName,
        secondName,
        email,
        phone: normalizeRwandaPhoneE164(phone),
        gender: pendingDraft?.gender ?? 'Other',
        dateOfBirth: pendingDraft?.dateOfBirth ?? '',
        idNumber: pendingDraft?.idNumber ?? '',
        photoDataUrl: pendingDraft?.photoDataUrl ?? '',
        education: pendingDraft?.education ?? {
          type: 'University',
          institutionName: '',
          levelOrClass: '',
          facultyOrCombination: '',
        },
        residence: pendingDraft?.residence ?? { placeOfBirth: 'Rwanda' },
        referralCodeInput: referralCodeInput.trim().toUpperCase(),
      });
      if (err) setLocalError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';
  const inputClass = 'w-full h-11 px-3.5 text-sm ef-input';

  if (mode === 'error') {
    return (
      <div className="min-h-screen bg-shifting-soft flex items-center justify-center p-4">
        <div className="w-full max-w-md ef-card p-7 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <BrandMark size="sm" />
            <ThemeToggle />
          </div>
          <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <h1 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Temporarily Unable to Load Profile
            </h1>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Your Firebase authentication session for <strong>{email}</strong> is active, but Firestore could not load your profile right now. Your account has not been deleted.
          </p>
          {errorMessage && (
            <p className="text-xs text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl p-3">
              {errorMessage}
            </p>
          )}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void onRetry()}
              className="flex-1 h-10 px-4 btn-ef-primary text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Loading Profile</span>
            </button>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="h-10 px-4 btn-ef-secondary text-xs font-semibold rounded-xl cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-shifting-soft flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md ef-card p-6 sm:p-8 shadow-2xl my-8 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-2">
            <BrandMark size="sm" />
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Account Profile Sync</span>
            </p>
            <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Finish Creating Your Profile
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Signed in as <strong>{email}</strong> (<span className="font-mono">{uid.slice(0, 8)}…</span>). Save your details below to open your dashboard immediately.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
          </div>
        </div>

        {errorMessage && (
          <p className="text-xs font-medium text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 rounded-xl px-4 py-3">
            {errorMessage}
          </p>
        )}

        {pendingDraft && (
          <div className="bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-emerald-950 dark:text-emerald-200">
              <p className="font-semibold">Unsynced registration details ready</p>
              <p className="text-emerald-800 dark:text-emerald-300 mt-0.5">
                Sync your saved registration profile in one click.
              </p>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSyncPendingDraft}
              className="h-10 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white text-xs font-semibold rounded-xl shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Syncing...' : 'Sync Saved Profile'}</span>
            </button>
          </div>
        )}

        <form onSubmit={handleManualRecover} className="space-y-4">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Jean Claude Habimana"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Phone Number (Rwanda +250) *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+250788123456"
              required
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label className={labelClass}>Referral Code (Optional)</label>
            <input
              type="text"
              value={referralCodeInput}
              onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
              placeholder="e.g. EF-JEA102"
              className={`${inputClass} font-mono`}
            />
          </div>

          {localError && (
            <p className="text-xs font-medium text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl px-3.5 py-2.5">
              {localError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void onRetry()}
                className="h-10 px-3 btn-ef-secondary text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="h-10 px-3 btn-ef-secondary text-xs font-semibold rounded-xl cursor-pointer"
              >
                Sign Out
              </button>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-5 btn-ef-primary disabled:opacity-60 text-xs font-semibold rounded-xl cursor-pointer"
            >
              {submitting ? 'Saving...' : 'Open Dashboard'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
