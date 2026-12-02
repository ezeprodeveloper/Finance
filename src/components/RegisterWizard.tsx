import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Upload, X } from 'lucide-react';
import {
  EducationType,
  Gender,
  RegisteredUser,
} from '../types/finance';
import {
  generateAccountNumber,
  generateReferralCode,
  isValidRwandaId,
  isValidRwandaPhone,
  readFileAsDataUrl,
} from '../utils/formatters';
import { BrandMark } from './BrandMark';
import { RwandaLocationSelector } from './RwandaLocationSelector';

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

export function RegisterWizard({
  isOpen,
  existingUsers,
  onClose,
  onComplete,
  onSwitchToLogin,
}: RegisterWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Personal Identification
  const [firstName, setFirstName] = useState('');
  const [secondName, setSecondName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<Gender>('Male');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoFileName, setPhotoFileName] = useState('');

  // Step 2: Education Background
  const [eduType, setEduType] = useState<EducationType>('University');
  const [institutionName, setInstitutionName] = useState('');
  const [levelOrClass, setLevelOrClass] = useState('');
  const [facultyOrCombination, setFacultyOrCombination] = useState('');

  // Step 3: Place of Birth, Residence, Referral & Password
  const [placeOfBirth, setPlaceOfBirth] = useState('');
  const [province, setProvince] = useState('');
  const [akarere, setAkarere] = useState('');
  const [umurenge, setUmurenge] = useState('');
  const [akagari, setAkagari] = useState('');
  const [umudugudu, setUmudugudu] = useState('');
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');
    if (refParam) {
      setReferralCodeInput(refParam.trim().toUpperCase());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPG, PNG, or WebP).');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file, 3);
      if (dataUrl.length > 450000) {
        setError('Identification photo exceeds 450 KB after compression. Please select a smaller photo.');
        return;
      }
      setPhotoDataUrl(dataUrl);
      setPhotoFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read uploaded photo.');
    }
  };

  const validateStep1 = (): boolean => {
    if (firstName.trim().length < 2 || secondName.trim().length < 2) {
      setError('Enter both your first name and second name.');
      return false;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      return false;
    }
    if (existingUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      setError('An account with this email already exists.');
      return false;
    }
    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!isValidRwandaPhone(phone)) {
      setError('Enter a valid Rwanda phone number (e.g. +250 788 123 456 or 0788123456).');
      return false;
    }
    if (existingUsers.some((u) => u.phone.replace(/[\s-]/g, '') === cleanPhone)) {
      setError('An account with this phone number already exists.');
      return false;
    }
    if (!dateOfBirth) {
      setError('Select your date of birth.');
      return false;
    }
    const cleanId = idNumber.replace(/\s/g, '');
    if (!isValidRwandaId(idNumber)) {
      setError('Enter a valid 16-digit Rwanda National ID number.');
      return false;
    }
    if (existingUsers.some((u) => u.idNumber === cleanId)) {
      setError('An account with this National ID number already exists.');
      return false;
    }
    if (!photoDataUrl) {
      setError('Upload your profile identification photo (cannot be modified by user after submission).');
      return false;
    }
    if (photoDataUrl.length > 450000) {
      setError('Profile identification photo exceeds 450 KB limit. Please upload a smaller image.');
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    if (institutionName.trim().length < 2) {
      setError(eduType === 'University' ? 'Enter your university name.' : 'Enter your school name.');
      return false;
    }
    if (levelOrClass.trim().length < 1) {
      setError(eduType === 'University' ? 'Enter your university level.' : 'Enter your A-Level class.');
      return false;
    }
    if (facultyOrCombination.trim().length < 2) {
      setError(
        eduType === 'University' ? 'Enter the faculty you study.' : 'Enter your A-Level combination.',
      );
      return false;
    }
    return true;
  };

  const handleNext = () => {
    setError(null);
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (placeOfBirth.trim().length < 2) {
      setError('Enter your place of birth.');
      return;
    }
    if (password.length < 8) {
      setError('Create a login password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const cleanRef = referralCodeInput.trim().toUpperCase();
    const referrer = cleanRef
      ? existingUsers.find((u) => u.referralCode.toUpperCase() === cleanRef)
      : undefined;

    setSubmitting(true);
    try {
      const newUser: RegisteredUser = {
        id: `usr-${Date.now()}`,
        firstName: firstName.trim(),
        secondName: secondName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        gender,
        dateOfBirth,
        idNumber: idNumber.replace(/\s/g, ''),
        photoDataUrl,
        education: {
          type: eduType,
          institutionName: institutionName.trim(),
          levelOrClass: levelOrClass.trim(),
          facultyOrCombination: facultyOrCombination.trim(),
        },
        residence: {
          placeOfBirth: placeOfBirth.trim(),
          province: province.trim() || undefined,
          akarere: akarere.trim() || undefined,
          umurenge: umurenge.trim() || undefined,
          akagari: akagari.trim() || undefined,
          umudugudu: umudugudu.trim() || undefined,
        },
        accountNumber: generateAccountNumber(),
        referralCode: generateReferralCode(firstName.trim()),
        referredByUserId: referrer?.id,
        spinCredits: 0,
        hasCompletedFirstWithdrawal: false,
        accountStatus: 'pending_approval',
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
      const regError = await onComplete(newUser, password, cleanRef);
      if (regError) {
        setError(regError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1';
  const inputClass = 'w-full h-10 px-3 text-sm ef-input';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reg-title"
    >
      <div className="relative w-full max-w-2xl ef-card p-6 sm:p-8 shadow-2xl my-8">
        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            if (!submitting) onClose();
          }}
          aria-label="Close registration"
          className="absolute right-4 top-4 w-10 h-10 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 space-y-3">
          <div className="flex items-center justify-between pr-10">
            <BrandMark size="sm" />
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Step {step} of 3
            </span>
          </div>
          <div>
            <h2 id="reg-title" className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              {step === 1 && 'Personal Identification'}
              {step === 2 && 'Education Background'}
              {step === 3 && 'Residence, Referral & Password'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              After submitting, E-Finance reviews your registration before you activate your account.
            </p>
          </div>
        </div>

        {/* Modern Step Progress Bar */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {[
            { num: 1, label: '01. Personal ID' },
            { num: 2, label: '02. Education' },
            { num: 3, label: '03. Residence & Security' },
          ].map((item) => (
            <div
              key={item.num}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                step === item.num
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-transparent shadow-sm'
                  : step > item.num
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                    : 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              {item.label}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-fname" className={labelClass}>
                    First Name (F-Name) *
                  </label>
                  <input
                    id="reg-fname"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="reg-sname" className={labelClass}>
                    Second Name (S-Name) *
                  </label>
                  <input
                    id="reg-sname"
                    type="text"
                    value={secondName}
                    onChange={(e) => setSecondName(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-email" className={labelClass}>
                    Email Address *
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="reg-phone" className={labelClass}>
                    Phone Number (Rwanda) *
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+250 788 000 000"
                    required
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="reg-gender" className={labelClass}>
                    Gender *
                  </label>
                  <select
                    id="reg-gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender)}
                    className={inputClass}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-dob" className={labelClass}>
                    Date of Birth *
                  </label>
                  <input
                    id="reg-dob"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    required
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label htmlFor="reg-nid" className={labelClass}>
                    National ID Number (16 digits) *
                  </label>
                  <input
                    id="reg-nid"
                    type="text"
                    maxLength={16}
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="1199XXXXXXXXXXXX"
                    required
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              {/* Photo upload - locked after registration */}
              <div className="border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 bg-slate-50/80 dark:bg-slate-800/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Identification Photo Upload *</span>
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Once uploaded, this photo is locked on your account and can only be modified by E-Finance Admin.
                    </p>
                  </div>
                  <label className="cursor-pointer min-h-11 px-4 btn-ef-secondary rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{photoFileName ? 'Replace before submit' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                {photoDataUrl && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center gap-3">
                    <img
                      src={photoDataUrl}
                      alt="Uploaded member identification preview"
                      className="w-14 h-14 rounded-xl object-cover border border-slate-300 dark:border-slate-600"
                    />
                    <div className="text-xs">
                      <p className="font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Photo ready: {photoFileName}</span>
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">Locked to profile after submission.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Select your current education track *
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {(['University', 'A-Level'] as const).map((track) => (
                    <button
                      key={track}
                      type="button"
                      onClick={() => {
                        setEduType(track);
                        setError(null);
                      }}
                      className={`h-11 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                        eduType === track
                          ? 'btn-ef-primary border-transparent'
                          : 'btn-ef-secondary'
                      }`}
                    >
                      {track}
                    </button>
                  ))}
                </div>
              </div>

              {eduType === 'University' ? (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="edu-uni" className={labelClass}>
                      University Name *
                    </label>
                    <input
                      id="edu-uni"
                      type="text"
                      value={institutionName}
                      onChange={(e) => setInstitutionName(e.target.value)}
                      placeholder="e.g. University of Rwanda, AUCA, ULK, INES..."
                      required
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="edu-level" className={labelClass}>
                        Level *
                      </label>
                      <input
                        id="edu-level"
                        type="text"
                        value={levelOrClass}
                        onChange={(e) => setLevelOrClass(e.target.value)}
                        placeholder="e.g. Year 1, Year 2, Year 3, Year 4, Masters"
                        required
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-faculty" className={labelClass}>
                        Faculty to Study *
                      </label>
                      <input
                        id="edu-faculty"
                        type="text"
                        value={facultyOrCombination}
                        onChange={(e) => setFacultyOrCombination(e.target.value)}
                        placeholder="e.g. Computer Science, Finance, Economics"
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="edu-school" className={labelClass}>
                      School&apos;s Name *
                    </label>
                    <input
                      id="edu-school"
                      type="text"
                      value={institutionName}
                      onChange={(e) => setInstitutionName(e.target.value)}
                      placeholder="Enter your secondary school name"
                      required
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="edu-class" className={labelClass}>
                        Class *
                      </label>
                      <input
                        id="edu-class"
                        type="text"
                        value={levelOrClass}
                        onChange={(e) => setLevelOrClass(e.target.value)}
                        placeholder="e.g. S4, S5, S6"
                        required
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-comb" className={labelClass}>
                        Combination to Study *
                      </label>
                      <input
                        id="edu-comb"
                        type="text"
                        value={facultyOrCombination}
                        onChange={(e) => setFacultyOrCombination(e.target.value)}
                        placeholder="e.g. PCM, MCB, MEG, MPC, HEG"
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="reg-pob" className={labelClass}>
                  Place of Birth *
                </label>
                <input
                  id="reg-pob"
                  type="text"
                  value={placeOfBirth}
                  onChange={(e) => setPlaceOfBirth(e.target.value)}
                  placeholder="e.g. Kigali, Huye, Musanze, Rubavu..."
                  required
                  className={inputClass}
                />
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Current Residence (All 5 Provinces, 30 Districts &amp; 416 Sectors — Optional)
                </p>
                <RwandaLocationSelector
                  province={province}
                  akarere={akarere}
                  umurenge={umurenge}
                  akagari={akagari}
                  umudugudu={umudugudu}
                  onChange={(loc) => {
                    setProvince(loc.province);
                    setAkarere(loc.akarere);
                    setUmurenge(loc.umurenge);
                    setAkagari(loc.akagari);
                    setUmudugudu(loc.umudugudu);
                  }}
                />
              </div>

              <div>
                <label htmlFor="reg-referral" className={labelClass}>
                  Referral Code (Optional)
                </label>
                <input
                  id="reg-referral"
                  type="text"
                  value={referralCodeInput}
                  onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                  placeholder="e.g. EF-RW102"
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-password" className={labelClass}>
                    Create Login Password *
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      required
                      className="w-full h-10 pl-3 pr-10 text-sm ef-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-confirm-password" className={labelClass}>
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <input
                      id="reg-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      required
                      className="w-full h-10 pl-3 pr-10 text-sm ef-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="pt-3 flex items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep((prev) => (prev === 3 ? 2 : 1));
                }}
                className="h-10 px-4 btn-ef-secondary text-sm font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Already registered? Log in
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="h-10 px-5 btn-ef-primary text-sm font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Continue to Step {step + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="h-10 px-5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white text-sm font-semibold rounded-xl inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>{submitting ? 'Creating Account...' : 'Submit Registration'}</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
