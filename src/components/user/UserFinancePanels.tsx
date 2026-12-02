import React, { useMemo, useState } from 'react';
import { ShieldAlert, Upload } from 'lucide-react';
import {
  LoanRequest,
  RegisteredUser,
  RwandaKycData,
  SavingsGoal,
  SystemSettings,
  WithdrawalRequest,
} from '../../types/finance';
import {
  formatRwf,
  formatShortDate,
  isValidRwandaId,
  isValidRwandaPhone,
  readFileAsDataUrl,
} from '../../utils/formatters';
import { RwandaLocationSelector } from '../RwandaLocationSelector';
import { StatusLabel } from '../StatusLabel';

/* -------------------------------------------------------------------------- */
/* 1. Rwanda KYC Verification View                                            */
/* -------------------------------------------------------------------------- */

interface UserKycViewProps {
  user: RegisteredUser;
  onSubmitKyc: (data: RwandaKycData) => Promise<string | null> | void;
}

export function UserKycView({ user, onSubmitKyc }: UserKycViewProps) {
  const [nationalId, setNationalId] = useState(user.kycData?.nationalId ?? user.idNumber);
  const [idIssueDistrict, setIdIssueDistrict] = useState(user.kycData?.idIssueDistrict ?? '');
  const [province, setProvince] = useState(user.kycData?.province ?? 'Kigali City');
  const [akarere, setAkarere] = useState(user.kycData?.akarere ?? user.residence.akarere ?? '');
  const [umurenge, setUmurenge] = useState(user.kycData?.umurenge ?? user.residence.umurenge ?? '');
  const [akagari, setAkagari] = useState(user.kycData?.akagari ?? user.residence.akagari ?? '');
  const [umudugudu, setUmudugudu] = useState(user.kycData?.umudugudu ?? user.residence.umudugudu ?? '');
  const [occupation, setOccupation] = useState(user.kycData?.occupation ?? '');
  const [nextOfKinName, setNextOfKinName] = useState(user.kycData?.nextOfKinName ?? '');
  const [nextOfKinPhone, setNextOfKinPhone] = useState(user.kycData?.nextOfKinPhone ?? '');
  const [docPhoto, setDocPhoto] = useState(user.kycData?.idDocumentPhotoDataUrl ?? '');
  const [selfiePhoto, setSelfiePhoto] = useState(user.kycData?.selfiePhotoDataUrl ?? '');
  const [docName, setDocName] = useState('');
  const [selfieName, setSelfieName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handlePhoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void,
    nameSetter: (val: string) => void,
  ) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Upload a valid image file (JPG, PNG, WebP).');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file, 3);
      setter(dataUrl);
      nameSetter(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!isValidRwandaId(nationalId)) {
      setError('Enter a valid 16-digit Rwanda National ID.');
      return;
    }
    if (!akarere || !umurenge || !akagari || !umudugudu) {
      setError('Select Akarere, Umurenge, Akagari, and Umudugudu for Rwanda KYC.');
      return;
    }
    if (!isValidRwandaPhone(nextOfKinPhone)) {
      setError('Enter a valid Rwanda phone number for Next of Kin.');
      return;
    }
    if (!docPhoto || !selfiePhoto) {
      setError('Upload both your Rwanda National ID photo and selfie verification proof.');
      return;
    }

    setSubmitting(true);
    try {
      const err = await onSubmitKyc({
        nationalId: nationalId.replace(/\s/g, ''),
        idIssueDistrict: idIssueDistrict.trim(),
        province,
        akarere,
        umurenge,
        akagari,
        umudugudu,
        occupation: occupation.trim(),
        nextOfKinName: nextOfKinName.trim(),
        nextOfKinPhone: nextOfKinPhone.trim(),
        idDocumentPhotoDataUrl: docPhoto,
        selfiePhotoDataUrl: selfiePhoto,
        submittedAt: new Date().toISOString(),
      });
      if (err) {
        setError(err);
        return;
      }
      setNotice('Rwanda KYC submitted for Admin verification.');
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1';
  const inputClass = 'w-full h-10 px-3 text-sm ef-input';

  return (
    <div className="ef-card p-6 max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Rwanda KYC Verification
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Required before making Savings deposits or Mobile Money Withdrawals.
          </p>
        </div>
        <StatusLabel
          label={
            user.kycStatus === 'approved'
              ? 'VERIFIED'
              : user.kycStatus === 'pending'
                ? 'PENDING'
                : user.kycStatus === 'rejected'
                  ? 'REJECTED'
                  : 'UNVERIFIED'
          }
          tone={
            user.kycStatus === 'approved'
              ? 'success'
              : user.kycStatus === 'pending'
                ? 'warning'
                : user.kycStatus === 'rejected'
                  ? 'danger'
                  : 'neutral'
          }
        />
      </div>

      {user.kycData?.reviewNote && (
        <div className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200">
          <strong>Review Note:</strong> {user.kycData.reviewNote}
        </div>
      )}

      {user.kycStatus === 'approved' ? (
        <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
          <p className="text-emerald-700 dark:text-emerald-400 font-medium">
            Your Rwanda KYC is verified. Saving Money and Withdrawals are unlocked on your account.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">National ID</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {user.kycData?.nationalId}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Location</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {user.kycData?.akarere} / {user.kycData?.umurenge}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Cell / Village</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {user.kycData?.akagari} / {user.kycData?.umudugudu}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="kyc-nid" className={labelClass}>
                Rwanda National ID (16 digits) *
              </label>
              <input
                id="kyc-nid"
                type="text"
                maxLength={16}
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ''))}
                required
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label htmlFor="kyc-issue" className={labelClass}>
                Place / District of ID Issue *
              </label>
              <input
                id="kyc-issue"
                type="text"
                value={idIssueDistrict}
                onChange={(e) => setIdIssueDistrict(e.target.value)}
                required
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="kyc-prov" className={labelClass}>
                Province *
              </label>
              <select
                id="kyc-prov"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className={inputClass}
              >
                <option value="Kigali City">Kigali City</option>
                <option value="Northern Province">Northern Province</option>
                <option value="Southern Province">Southern Province</option>
                <option value="Eastern Province">Eastern Province</option>
                <option value="Western Province">Western Province</option>
              </select>
            </div>
            <div>
              <label htmlFor="kyc-occ" className={labelClass}>
                Occupation / Source of Income *
              </label>
              <input
                id="kyc-occ"
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                required
                className={inputClass}
              />
            </div>
          </div>

          <RwandaLocationSelector
            province={province}
            akarere={akarere}
            umurenge={umurenge}
            akagari={akagari}
            umudugudu={umudugudu}
            required
            onChange={(loc) => {
              setProvince(loc.province);
              setAkarere(loc.akarere);
              setUmurenge(loc.umurenge);
              setAkagari(loc.akagari);
              setUmudugudu(loc.umudugudu);
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="kyc-nok-name" className={labelClass}>
                Next of Kin Full Name *
              </label>
              <input
                id="kyc-nok-name"
                type="text"
                value={nextOfKinName}
                onChange={(e) => setNextOfKinName(e.target.value)}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="kyc-nok-phone" className={labelClass}>
                Next of Kin Phone *
              </label>
              <input
                id="kyc-nok-phone"
                type="tel"
                value={nextOfKinPhone}
                onChange={(e) => setNextOfKinPhone(e.target.value)}
                required
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  National ID Card Photo *
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {docName || (docPhoto ? 'Uploaded' : 'Front/Back ID image')}
                </p>
              </div>
              <label className="cursor-pointer h-9 px-3 btn-ef-secondary rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhoto(e, setDocPhoto, setDocName)}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Selfie Verification Proof *
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {selfieName || (selfiePhoto ? 'Uploaded' : 'Clear selfie with ID')}
                </p>
              </div>
              <label className="cursor-pointer h-9 px-3 btn-ef-secondary rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhoto(e, setSelfiePhoto, setSelfieName)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl px-3 py-2">
              {error}
            </p>
          )}
          {notice && (
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 rounded-xl px-3 py-2">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || user.kycStatus === 'pending'}
            className="h-10 px-5 btn-ef-primary disabled:opacity-50 text-sm font-semibold rounded-xl cursor-pointer"
          >
            {submitting
              ? 'Submitting KYC...'
              : user.kycStatus === 'pending'
                ? 'KYC Pending Review'
                : 'Submit Rwanda KYC'}
          </button>
        </form>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Savings View (KYC Required)                                             */
/* -------------------------------------------------------------------------- */

interface UserSavingsViewProps {
  user: RegisteredUser;
  goals: SavingsGoal[];
  onGoToKyc: () => void;
  onCreateGoal: (title: string, planType: SavingsGoal['planType'], targetRwf: number, targetDate: string) => Promise<string | null> | void;
  onDepositToSavings: (goalId: string, amountRwf: number) => Promise<string | null> | void;
  onWithdrawFromSavings: (goalId: string, amountRwf: number) => Promise<string | null> | void;
}

export function UserSavingsView({
  user,
  goals,
  onGoToKyc,
  onCreateGoal,
  onDepositToSavings,
  onWithdrawFromSavings,
}: UserSavingsViewProps) {
  const [title, setTitle] = useState('');
  const [planType, setPlanType] = useState<SavingsGoal['planType']>('Flexible');
  const [target, setTarget] = useState('50000');
  const [targetDate, setTargetDate] = useState('2027-06-30');
  const [selectedGoalId, setSelectedGoalId] = useState(goals[0]?.id ?? '');
  const [moveAmount, setMoveAmount] = useState('500');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (user.kycStatus !== 'approved') {
    return (
      <div className="ef-card p-6 max-w-xl space-y-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Rwanda KYC required for Savings
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Before you can save funds in E-Finance Rwanda, you must submit your full Rwanda KYC details and receive verification approval.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoToKyc}
          className="h-10 px-4 btn-ef-primary text-xs font-semibold rounded-xl cursor-pointer"
        >
          Complete Rwanda KYC Now
        </button>
      </div>
    );
  }

  const activeGoalId = goals.some((g) => g.id === selectedGoalId) ? selectedGoalId : goals[0]?.id ?? '';

  return (
    <div className="space-y-6">
      <div className="ef-card grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Available Wallet Balance</p>
          <p className="font-mono text-2xl font-bold text-slate-950 dark:text-white mt-1 tabular-nums">
            {formatRwf(user.walletBalanceRwf)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Saved Balance</p>
          <p className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            {formatRwf(user.savingsBalanceRwf)}
          </p>
        </div>
      </div>

      {notice && (
        <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 rounded-xl px-4 py-2.5">
          {notice}
        </p>
      )}
      {error && (
        <p className="text-xs font-medium text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 ef-card divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Your savings plans
            </h2>
          </div>
          {goals.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Create your first savings plan to begin saving RWF anytime.
            </div>
          ) : (
            goals.map((g) => {
              const pct = Math.min(100, Math.round((g.currentRwf / Math.max(1, g.targetRwf)) * 100));
              return (
                <div key={g.id} className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {g.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {g.planType} · Target {formatShortDate(g.targetDate)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedGoalId(g.id)}
                      className={`px-3 py-1 text-xs font-semibold rounded-lg border cursor-pointer ${
                        activeGoalId === g.id
                          ? 'btn-ef-primary border-transparent'
                          : 'btn-ef-secondary'
                      }`}
                    >
                      Select
                    </button>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-xs font-mono tabular-nums">
                    <span className="text-slate-900 dark:text-white">{formatRwf(g.currentRwf)} saved</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {pct}% of {formatRwf(g.targetRwf)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </section>

        <div className="lg:col-span-5 space-y-6">
          {goals.length > 0 && (
            <section className="ef-card p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Save or retrieve anytime
              </h2>
              <div>
                <label htmlFor="sav-move-amt" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Amount (RWF)
                </label>
                <input
                  id="sav-move-amt"
                  type="number"
                  min={50}
                  value={moveAmount}
                  onChange={(e) => setMoveAmount(e.target.value)}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums ef-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={async () => {
                    setError(null);
                    setNotice(null);
                    if (!activeGoalId) {
                      setError('Create or select a savings plan first.');
                      return;
                    }
                    const amt = Number(moveAmount);
                    if (!Number.isFinite(amt) || amt < 50) {
                      setError('Enter at least 50 RWF.');
                      return;
                    }
                    if (amt > user.walletBalanceRwf) {
                      setError('Insufficient wallet balance.');
                      return;
                    }
                    setSubmitting(true);
                    try {
                      const err = await onDepositToSavings(activeGoalId, Math.round(amt));
                      if (err) {
                        setError(err);
                        return;
                      }
                      setNotice(`Saved ${formatRwf(amt)} from your wallet.`);
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  className="h-10 px-3 btn-ef-primary disabled:opacity-50 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  {submitting ? 'Processing...' : 'Save to Plan'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={async () => {
                    setError(null);
                    setNotice(null);
                    if (!activeGoalId) {
                      setError('Create or select a savings plan first.');
                      return;
                    }
                    const amt = Number(moveAmount);
                    const targetGoal = goals.find((g) => g.id === activeGoalId);
                    if (!targetGoal || !Number.isFinite(amt) || amt < 50) {
                      setError('Enter a valid amount.');
                      return;
                    }
                    if (amt > targetGoal.currentRwf) {
                      setError('Amount exceeds plan saved balance.');
                      return;
                    }
                    setSubmitting(true);
                    try {
                      const err = await onWithdrawFromSavings(activeGoalId, Math.round(amt));
                      if (err) {
                        setError(err);
                        return;
                      }
                      setNotice(`Moved ${formatRwf(amt)} back to wallet balance.`);
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  className="h-10 px-3 btn-ef-secondary disabled:opacity-50 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Move to Wallet
                </button>
              </div>
            </section>
          )}

          <section className="ef-card p-6 space-y-3.5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Create savings plan
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                setNotice(null);
                if (title.trim().length < 2) {
                  setError('Enter a plan title.');
                  return;
                }
                setSubmitting(true);
                try {
                  const err = await onCreateGoal(
                    title.trim(),
                    planType,
                    Math.max(1000, Number(target) || 1000),
                    targetDate,
                  );
                  if (err) {
                    setError(err);
                    return;
                  }
                  setTitle('');
                  setNotice('Savings plan created.');
                } finally {
                  setSubmitting(false);
                }
              }}
              className="space-y-3"
            >
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Savings plan name"
                required
                className="w-full h-10 px-3 text-sm ef-input"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={planType}
                  onChange={(e) => setPlanType(e.target.value as SavingsGoal['planType'])}
                  className="h-10 px-3 text-sm ef-input"
                >
                  <option value="Flexible">Flexible</option>
                  <option value="Goal-Based">Goal-Based</option>
                  <option value="Long-Term">Long-Term</option>
                </select>
                <input
                  type="number"
                  min={1000}
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="h-10 px-3 text-sm font-mono ef-input"
                />
              </div>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono ef-input"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-10 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                {submitting ? 'Creating...' : 'Create Plan'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Loans / Request Money View                                              */
/* -------------------------------------------------------------------------- */

interface UserLoansViewProps {
  user: RegisteredUser;
  loans: LoanRequest[];
  onGoToSavings?: () => void;
  onRequestLoan: (payload: {
    product: string;
    reason: string;
    principalRwf: number;
    termMonths: number;
    annualRatePercent: number;
    monthlyPaymentRwf: number;
    totalRepayableRwf: number;
  }) => Promise<string | null> | void;
  onRepayLoan: (loanId: string, amountRwf: number) => Promise<string | null> | void;
}

export function UserLoansView({
  user,
  loans,
  onGoToSavings,
  onRequestLoan,
  onRepayLoan,
}: UserLoansViewProps) {
  const [product, setProduct] = useState('Personal Emergency Credit');
  const [principal, setPrincipal] = useState('10000');
  const [termMonths, setTermMonths] = useState(3);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [repayingId, setRepayingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const annualRate = 12;
  const principalNum = Math.max(1000, Number(principal) || 1000);
  const meetsSavingsRequirement = user.savingsBalanceRwf > principalNum;

  const calc = useMemo(() => {
    const totalRepayable = Math.round(principalNum * (1 + (annualRate / 100) * (termMonths / 12)));
    const monthly = Math.round(totalRepayable / termMonths);
    return { totalRepayable, monthly };
  }, [principalNum, termMonths]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (user.savingsBalanceRwf <= principalNum) {
      setError(
        `Your Savings Vault balance (${formatRwf(user.savingsBalanceRwf)}) must be strictly greater than your requested loan amount (${formatRwf(principalNum)}).`,
      );
      return;
    }
    if (reason.trim().length < 5) {
      setError('State the purpose of your loan request.');
      return;
    }
    setSubmitting(true);
    try {
      const err = await onRequestLoan({
        product,
        reason: reason.trim(),
        principalRwf: Math.round(principalNum),
        termMonths,
        annualRatePercent: annualRate,
        monthlyPaymentRwf: calc.monthly,
        totalRepayableRwf: calc.totalRepayable,
      });
      if (err) {
        setError(err);
        return;
      }
      setReason('');
      setNotice(
        `Submitted request for ${formatRwf(principalNum)}. E-Finance will review and disburse to your balance.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1';
  const inputClass = 'w-full h-10 px-3 text-sm ef-input';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className="lg:col-span-5 ef-card p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
          Request / Borrow money from E-Finance
        </h2>
        <div
          className={`mt-4 px-3.5 py-2.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
            meetsSavingsRequirement
              ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200'
          }`}
        >
          <div>
            <span className="font-semibold">Eligibility Rule:</span> Your Savings Vault balance (
            <strong className="font-mono tabular-nums">{formatRwf(user.savingsBalanceRwf)}</strong>) must be greater than your requested loan.
          </div>
          {!meetsSavingsRequirement && onGoToSavings && (
            <button
              type="button"
              onClick={onGoToSavings}
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0 cursor-pointer"
            >
              Go to Save Money →
            </button>
          )}
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="ln-prod" className={labelClass}>
              Loan category
            </label>
            <select
              id="ln-prod"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className={inputClass}
            >
              <option value="Personal Emergency Credit">Personal Emergency Credit (12% APR)</option>
              <option value="Student Support Credit">Student Support Credit (12% APR)</option>
              <option value="Business Working Capital">Business Working Capital (12% APR)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ln-amt" className={labelClass}>
                Amount needed (RWF)
              </label>
              <input
                id="ln-amt"
                type="number"
                min={1000}
                step={500}
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                required
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label htmlFor="ln-term" className={labelClass}>
                Term (Months)
              </label>
              <select
                id="ln-term"
                value={termMonths}
                onChange={(e) => setTermMonths(Number(e.target.value))}
                className={inputClass}
              >
                {[1, 2, 3, 6, 12].map((m) => (
                  <option key={m} value={m}>
                    {m} month{m > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="ln-reason" className={labelClass}>
              Purpose / Reason *
            </label>
            <textarea
              id="ln-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full p-3 text-sm ef-input"
            />
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Est. Monthly</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                {formatRwf(calc.monthly)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Total Repayable</span>
              <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-400 tabular-nums">
                {formatRwf(calc.totalRepayable)}
              </span>
            </div>
          </div>

          {error && <p className="text-xs text-red-700 dark:text-red-400 font-medium">{error}</p>}
          {notice && <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">{notice}</p>}

          <button
            type="submit"
            disabled={!meetsSavingsRequirement || submitting}
            className="w-full h-10 btn-ef-primary disabled:opacity-45 text-sm font-semibold rounded-xl cursor-pointer"
          >
            {submitting
              ? 'Submitting Loan...'
              : meetsSavingsRequirement
                ? 'Submit Loan Request'
                : 'Increase Savings Above Requested Loan'}
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 ef-card overflow-hidden h-fit">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Your loan requests &amp; repayments
          </h2>
        </div>
        {loans.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No loan requests submitted yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {loans.map((ln) => {
              const remaining = Math.max(0, ln.totalRepayableRwf - ln.repaidRwf);
              return (
                <div key={ln.id} className="p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {ln.product}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {ln.termMonths} mo · Requested {formatShortDate(ln.createdAt)}
                      </p>
                    </div>
                    <StatusLabel
                      label={
                        ln.status === 'approved'
                          ? 'Disbursed'
                          : ln.status === 'repaid'
                            ? 'Repaid'
                            : ln.status === 'rejected'
                              ? 'Rejected'
                              : 'Pending Review'
                      }
                      tone={
                        ln.status === 'approved' || ln.status === 'repaid'
                          ? 'success'
                          : ln.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                      }
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block font-sans">Principal</span>
                      <span className="text-slate-900 dark:text-slate-100">{formatRwf(ln.principalRwf)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block font-sans">Repaid</span>
                      <span className="text-slate-900 dark:text-slate-100">{formatRwf(ln.repaidRwf)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block font-sans">Remaining</span>
                      <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                        {formatRwf(remaining)}
                      </span>
                    </div>
                  </div>
                  {ln.status === 'approved' && remaining > 0 && (
                    <button
                      type="button"
                      disabled={user.walletBalanceRwf <= 0 || repayingId === ln.id}
                      onClick={async () => {
                        setError(null);
                        setNotice(null);
                        const payAmt = Math.min(remaining, user.walletBalanceRwf, ln.monthlyPaymentRwf);
                        if (payAmt > 0) {
                          setRepayingId(ln.id);
                          try {
                            const err = await onRepayLoan(ln.id, payAmt);
                            if (err) {
                              setError(err);
                              return;
                            }
                            setNotice(`Repaid ${formatRwf(payAmt)} toward ${ln.product}.`);
                          } finally {
                            setRepayingId(null);
                          }
                        }
                      }}
                      className="h-8 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {repayingId === ln.id
                        ? 'Processing Repayment...'
                        : `Repay ${formatRwf(Math.min(remaining, Math.max(0, user.walletBalanceRwf), ln.monthlyPaymentRwf))} from Wallet`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Withdrawals View (KYC Required + First 25% Bonus Fee + 1k-5k Limits)    */
/* -------------------------------------------------------------------------- */

interface UserWithdrawalsViewProps {
  user: RegisteredUser;
  settings: SystemSettings;
  withdrawals: WithdrawalRequest[];
  onGoToKyc: () => void;
  onRequestWithdrawal: (payload: {
    network: 'MTN Rwanda' | 'Airtel / Tigo Rwanda';
    destinationType: 'Phone Number' | 'MoMo Pay Code';
    destinationValue: string;
    accountRegisteredNames: string;
    grossAmountRwf: number;
    feePercent: number;
    feeRwf: number;
    netAmountRwf: number;
    isFirstBonusWithdrawal: boolean;
  }) => Promise<string | null> | void;
}

export function UserWithdrawalsView({
  user,
  settings,
  withdrawals,
  onGoToKyc,
  onRequestWithdrawal,
}: UserWithdrawalsViewProps) {
  const activeBonusRwf =
    !user.hasCompletedFirstWithdrawal && user.bonusBalanceRwf > 0
      ? Math.min(user.walletBalanceRwf, user.bonusBalanceRwf)
      : 0;
  const earnedDepositedRwf = Math.max(0, user.walletBalanceRwf - activeBonusRwf);
  const canUseBonusOnFirst = activeBonusRwf > 0;

  const [network, setNetwork] = useState<'MTN Rwanda' | 'Airtel / Tigo Rwanda'>('MTN Rwanda');
  const [destinationType, setDestinationType] = useState<'Phone Number' | 'MoMo Pay Code'>('Phone Number');
  const [destinationValue, setDestinationValue] = useState(user.phone);
  const [registeredNames, setRegisteredNames] = useState(
    `${user.firstName} ${user.secondName}`.trim(),
  );
  const [amount, setAmount] = useState(
    earnedDepositedRwf >= settings.subsequentMinWithdrawalRwf
      ? String(settings.subsequentMinWithdrawalRwf)
      : canUseBonusOnFirst
        ? String(activeBonusRwf)
        : String(settings.subsequentMinWithdrawalRwf),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (user.kycStatus !== 'approved') {
    return (
      <div className="ef-card p-6 max-w-xl space-y-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Rwanda KYC required before withdrawing
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Submit your Rwanda KYC details and receive verification approval before requesting a Mobile Money withdrawal.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoToKyc}
          className="h-10 px-4 btn-ef-primary text-xs font-semibold rounded-xl cursor-pointer"
        >
          Complete Rwanda KYC Now
        </button>
      </div>
    );
  }

  const gross = Math.max(0, Math.round(Number(amount) || 0));
  const bonusPortionUsedRwf = Math.max(0, gross - earnedDepositedRwf);
  const earnedPortionUsedRwf = Math.max(0, gross - bonusPortionUsedRwf);
  const usesBonusPortion = bonusPortionUsedRwf > 0;
  const appliedFeePercent = usesBonusPortion ? settings.withdrawalFeePercent : 0;
  const feeRwf = usesBonusPortion
    ? Math.round((bonusPortionUsedRwf * settings.withdrawalFeePercent) / 100)
    : 0;
  const netRwf = Math.max(0, gross - feeRwf);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (network === 'Airtel / Tigo Rwanda' || destinationType === 'Phone Number') {
      if (!isValidRwandaPhone(destinationValue)) {
        setError('Enter a valid Rwanda mobile phone number (078/079/072/073).');
        return;
      }
    } else if (destinationValue.trim().length < 4) {
      setError('Enter a valid MTN MoMo Pay Code.');
      return;
    }

    if (registeredNames.trim().length < 3) {
      setError('Enter the registered Mobile Money account names.');
      return;
    }

    if (usesBonusPortion) {
      if (gross < 100) {
        setError('Minimum withdrawal when using promotional bonus funds is 100 RWF.');
        return;
      }
    } else {
      if (gross < settings.subsequentMinWithdrawalRwf) {
        setError(
          `Minimum withdrawal from earned/deposited balance is ${formatRwf(settings.subsequentMinWithdrawalRwf)}.`,
        );
        return;
      }
      if (gross > settings.subsequentMaxWithdrawalRwf) {
        setError(
          `Maximum withdrawal per transaction is ${formatRwf(settings.subsequentMaxWithdrawalRwf)}.`,
        );
        return;
      }
    }

    if (gross > user.walletBalanceRwf) {
      setError(`Insufficient balance (${formatRwf(user.walletBalanceRwf)} available).`);
      return;
    }

    setSubmitting(true);
    try {
      const err = await onRequestWithdrawal({
        network,
        destinationType: network === 'Airtel / Tigo Rwanda' ? 'Phone Number' : destinationType,
        destinationValue: destinationValue.trim(),
        accountRegisteredNames: registeredNames.trim(),
        grossAmountRwf: gross,
        feePercent: appliedFeePercent,
        feeRwf,
        netAmountRwf: netRwf,
        isFirstBonusWithdrawal: usesBonusPortion,
      });
      if (err) {
        setError(err);
        return;
      }
      setNotice(
        `Withdrawal submitted for ${formatRwf(gross)} via ${network} (${destinationValue.trim()}). Net payout: ${formatRwf(netRwf)}.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1';
  const inputClass = 'w-full h-10 px-3 text-sm ef-input';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className="lg:col-span-5 ef-card p-6">
        <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Withdraw to Mobile Money
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Total wallet:{' '}
            <strong className="font-mono text-slate-950 dark:text-white tabular-nums">
              {formatRwf(user.walletBalanceRwf)}
            </strong>{' '}
            ({formatRwf(earnedDepositedRwf)} earned/deposited · {formatRwf(activeBonusRwf)} active bonus)
          </p>
        </div>

        <div className="mt-4 px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-1">
          <p className="font-semibold text-slate-900 dark:text-white">
            Transparent Withdrawal Fee Rules
          </p>
          <p>
            • <strong>Earned &amp; Deposited Balance:</strong> 0% promotional fee (limits{' '}
            {formatRwf(settings.subsequentMinWithdrawalRwf)} – {formatRwf(settings.subsequentMaxWithdrawalRwf)}).
          </p>
          {activeBonusRwf > 0 && (
            <p>
              • <strong>Promotional Welcome Bonus ({formatRwf(activeBonusRwf)}):</strong> Only the bonus portion used carries a one-time {settings.withdrawalFeePercent}% fee (min 100 RWF).
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Rwanda Network *
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['MTN Rwanda', 'Airtel / Tigo Rwanda'] as const).map((net) => (
                <button
                  key={net}
                  type="button"
                  onClick={() => {
                    setNetwork(net);
                    if (net === 'Airtel / Tigo Rwanda') setDestinationType('Phone Number');
                  }}
                  className={`h-10 px-3 text-xs font-semibold rounded-xl border cursor-pointer ${
                    network === net ? 'btn-ef-primary border-transparent' : 'btn-ef-secondary'
                  }`}
                >
                  {net}
                </button>
              ))}
            </div>
          </div>

          {network === 'MTN Rwanda' && (
            <div>
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                MTN Payout Destination *
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['Phone Number', 'MoMo Pay Code'] as const).map((dtype) => (
                  <button
                    key={dtype}
                    type="button"
                    onClick={() => {
                      setDestinationType(dtype);
                      setDestinationValue(dtype === 'Phone Number' ? user.phone : '');
                    }}
                    className={`h-9 px-3 text-xs font-semibold rounded-xl border cursor-pointer ${
                      destinationType === dtype
                        ? 'btn-ef-primary border-transparent'
                        : 'btn-ef-secondary'
                    }`}
                  >
                    {dtype}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="wd-dest" className={labelClass}>
              {network === 'MTN Rwanda' && destinationType === 'MoMo Pay Code'
                ? 'MTN MoMo Pay Code *'
                : `${network} Phone Number *`}
            </label>
            <input
              id="wd-dest"
              type="text"
              value={destinationValue}
              onChange={(e) => setDestinationValue(e.target.value)}
              placeholder={
                network === 'MTN Rwanda' && destinationType === 'MoMo Pay Code'
                  ? 'e.g. 1880554'
                  : '+250 788 000 000'
              }
              required
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label htmlFor="wd-names" className={labelClass}>
              Registered Account Names *
            </label>
            <input
              id="wd-names"
              type="text"
              value={registeredNames}
              onChange={(e) => setRegisteredNames(e.target.value)}
              placeholder="Exact names registered on Mobile Money"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="wd-amt" className={labelClass}>
              Withdrawal amount (RWF) *
            </label>
            <input
              id="wd-amt"
              type="number"
              min={canUseBonusOnFirst ? 100 : settings.subsequentMinWithdrawalRwf}
              max={usesBonusPortion ? undefined : settings.subsequentMaxWithdrawalRwf}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className={`${inputClass} font-mono tabular-nums`}
            />
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Earned / Deposited Portion (0% fee)</span>
              <span className="font-mono tabular-nums">{formatRwf(earnedPortionUsedRwf)}</span>
            </div>
            {usesBonusPortion && (
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Promotional Bonus Portion</span>
                <span className="font-mono tabular-nums">{formatRwf(bonusPortionUsedRwf)}</span>
              </div>
            )}
            <div className="flex justify-between text-amber-700 dark:text-amber-400">
              <span>
                {usesBonusPortion
                  ? `Bonus Fee (${settings.withdrawalFeePercent}% of ${formatRwf(bonusPortionUsedRwf)})`
                  : 'Promotional Bonus Fee (0%)'}
              </span>
              <span className="font-mono tabular-nums">-{formatRwf(feeRwf)}</span>
            </div>
            <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400 pt-1.5 border-t border-slate-200 dark:border-slate-700">
              <span>Net Mobile Money Payout</span>
              <span className="font-mono tabular-nums">{formatRwf(netRwf)}</span>
            </div>
          </div>

          {error && <p className="text-xs font-medium text-red-700 dark:text-red-400">{error}</p>}
          {notice && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{notice}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 btn-ef-primary disabled:opacity-50 text-sm font-semibold rounded-xl cursor-pointer"
          >
            {submitting ? 'Submitting Withdrawal...' : 'Confirm & Request Withdrawal'}
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 ef-card overflow-hidden h-fit">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Your withdrawal requests
          </h2>
        </div>
        {withdrawals.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No withdrawal requests yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {withdrawals.map((wd) => (
              <div key={wd.id} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {wd.network} · {wd.destinationType}: {wd.destinationValue}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Names: {wd.accountRegisteredNames}
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    Gross {formatRwf(wd.grossAmountRwf)} · Fee ({wd.feePercent}%) {formatRwf(wd.feeRwf)} · Net{' '}
                    {formatRwf(wd.netAmountRwf)}
                  </p>
                </div>
                <StatusLabel
                  label={wd.status === 'paid' ? 'Paid' : wd.status === 'rejected' ? 'Rejected' : 'Pending Review'}
                  tone={wd.status === 'paid' ? 'success' : wd.status === 'rejected' ? 'danger' : 'warning'}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
