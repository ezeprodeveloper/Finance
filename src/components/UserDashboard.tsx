import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Banknote,
  Brain,
  CalendarCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  Gift,
  History,
  Info,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  PhoneCall,
  PiggyBank,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  User as UserIcon,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import { ThemeToggle } from '../contexts/ThemeContext';
import {
  AirtimeRequest,
  BetSession,
  CustomTask,
  FxExchangeRecord,
  InvestmentPlanTier,
  LoanRequest,
  P2PTransfer,
  PlatformNotification,
  RegisteredUser,
  RwandaKycData,
  SavingsGoal,
  ShortVideoCampaign,
  SpinHistoryRecord,
  SystemSettings,
  TaskSubmission,
  TransactionRecord,
  UsdtRequest,
  UserInvestment,
  UserPortalSection,
  VideoWatchSessionRecord,
  WalletAddressRecord,
  WithdrawalRequest,
} from '../types/finance';
import {
  buildUssdFullCode,
  buildUssdTelHref,
  formatDateTime,
  formatRwf,
  formatUsd,
  formatUsdt,
} from '../utils/formatters';
import { BrandMark } from './BrandMark';
import { ColorChangingClock } from './ColorChangingClock';
import { NotificationsBell } from './NotificationsBell';
import { StatusLabel } from './StatusLabel';
import { InvestmentPlansView } from './user/InvestmentPlansView';
import { LuckySpinWheel } from './user/LuckySpinWheel';
import { QuizBetArena } from './user/QuizBetArena';
import {
  UserKycView,
  UserLoansView,
  UserSavingsView,
  UserWithdrawalsView,
} from './user/UserFinancePanels';
import {
  UserAirtimeView,
  UserExchangeUsdtView,
  UserSendMoneyView,
} from './user/UserServicesPanels';
import { UserTasksView, UserVideosView } from './user/UserVideoTasksPanel';

interface UserDashboardProps {
  user: RegisteredUser;
  referredUsersCount: number;
  settings: SystemSettings;
  savingsGoals: SavingsGoal[];
  loans: LoanRequest[];
  investments: UserInvestment[];
  spinHistory: SpinHistoryRecord[];
  withdrawals: WithdrawalRequest[];
  videoCampaigns: ShortVideoCampaign[];
  customTasks: CustomTask[];
  taskSubmissions: TaskSubmission[];
  betSessions: BetSession[];
  airtimeRequests: AirtimeRequest[];
  p2pTransfers: P2PTransfer[];
  fxExchanges: FxExchangeRecord[];
  usdtRequests: UsdtRequest[];
  transactions: TransactionRecord[];
  videoWatchSessions: VideoWatchSessionRecord[];
  getAuthToken: () => Promise<string | null>;
  onSubmitActivationPayment: (phone: string, ref: string) => Promise<string | null> | void;
  onDailyCheckIn: () => Promise<string | null> | void;
  onSubmitKyc: (data: RwandaKycData) => Promise<string | null> | void;
  onCreateSavingsGoal: (title: string, planType: SavingsGoal['planType'], targetRwf: number, targetDate: string) => Promise<string | null> | void;
  onDepositToSavings: (goalId: string, amountRwf: number) => Promise<string | null> | void;
  onWithdrawFromSavings: (goalId: string, amountRwf: number) => Promise<string | null> | void;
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
  onPurchasePlan: (tier: InvestmentPlanTier, paymentRef: string) => Promise<string | null> | void;
  onCompleteSpin: (rewardRwf: number) => Promise<string | null> | void;
  onStartQuizBet: (stakeRwf: number) => Promise<string | null> | void;
  onFinishQuizBet: (session: BetSession) => Promise<string | null> | void;
  onRequestAirtime: (payload: {
    network: 'MTN Rwanda' | 'Airtel Rwanda';
    serviceType: 'Airtime' | 'Internet Bundle';
    phoneNumber: string;
    amountRwf: number;
    bundleLabel?: string;
  }) => Promise<string | null> | void;
  onLookupWalletAddress: (address: string) => Promise<WalletAddressRecord | null>;
  onSendP2P: (payload: {
    receiverId: string;
    receiverName: string;
    receiverAddress: string;
    grossAmountRwf: number;
    note?: string;
  }) => Promise<string | null>;
  onFxExchange: (
    direction: FxExchangeRecord['direction'],
    fromAmount: number,
  ) => Promise<string | null> | string | null;
  onUsdtSavingsMove: (
    action: 'deposit' | 'withdraw',
    amountUsdt: number,
  ) => Promise<string | null> | string | null;
  onCreateUsdtRequest: (payload: {
    actionType: UsdtRequest['actionType'];
    amountUsdt: number;
    network: UsdtRequest['network'];
    destinationOrTxRef: string;
    note?: string;
  }) => Promise<string | null> | string | null;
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
  onWatchVideoComplete: (campaignId: string, verificationSignature?: string) => Promise<string | null>;
  onCreateVideoCampaign: (payload: {
    title: string;
    description: string;
    videoUrl: string;
    videoFile?: File | null;
    requiredWatchSeconds: number;
    rewardPerViewRwf: number;
    targetViewers: number;
    paymentRef: string;
    onUploadProgress?: (percent: number, stage: string) => void;
  }) => Promise<string | null>;
  onSubmitTaskProof: (payload: {
    taskId: string;
    proofText: string;
    proofUrl?: string;
    verificationSignature?: string;
  }) => Promise<string | null>;
  onCreateCustomTask: (payload: {
    title: string;
    requirements: string;
    videoUrl?: string;
    videoFile?: File | null;
    requiredWatchSeconds?: number;
    rewardPerCompletionRwf: number;
    targetCompletions: number;
    paymentRef: string;
    onUploadProgress?: (percent: number, stage: string) => void;
  }) => Promise<string | null>;
  notifications?: PlatformNotification[];
  onMarkNotificationRead?: (id: string) => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{
  id: UserPortalSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'quiz_bet', label: 'Quiz Bet (10s)', icon: Brain },
  { id: 'send_money', label: 'Send Money', icon: Send },
  { id: 'airtime', label: 'Airtime & Data', icon: Smartphone },
  { id: 'exchange_usdt', label: 'FX USD & USDT', icon: ArrowLeftRight },
  { id: 'invest', label: 'Investment Plans', icon: TrendingUp },
  { id: 'spin', label: 'Lucky Spin & Referrals', icon: Sparkles },
  { id: 'kyc', label: 'Rwanda KYC', icon: ShieldCheck },
  { id: 'savings', label: 'Save Money', icon: PiggyBank },
  { id: 'loans', label: 'Borrow / Loans', icon: Banknote },
  { id: 'withdrawals', label: 'Withdraw', icon: ArrowUpRight },
  { id: 'videos', label: 'Short Videos', icon: Video },
  { id: 'tasks', label: 'Paid Tasks', icon: ClipboardCheck },
  { id: 'transactions', label: 'History', icon: History },
  { id: 'profile', label: 'My Profile', icon: UserIcon },
];

const MOBILE_DOCK_ITEMS: Array<{
  id: UserPortalSection;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'videos', shortLabel: 'Videos', icon: Video },
  { id: 'tasks', shortLabel: 'Tasks', icon: ClipboardCheck },
  { id: 'withdrawals', shortLabel: 'Withdraw', icon: ArrowUpRight },
  { id: 'send_money', shortLabel: 'Send', icon: Send },
];

function getInitials(firstName: string, secondName: string): string {
  const a = firstName.trim()[0] ?? '';
  const b = secondName.trim()[0] ?? '';
  return (a + b).toUpperCase() || 'EF';
}

export function UserDashboard(props: UserDashboardProps) {
  const { user, settings } = props;
  const [section, setSection] = useState<UserPortalSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [bonusPanelExpanded, setBonusPanelExpanded] = useState(false);

  const handleSelectSection = (next: UserPortalSection) => {
    if (next === section) return;
    setSection(next);
  };

  // Optional welcome bonus submission state
  const [actPhone, setActPhone] = useState(user.phone);
  const [actRef, setActRef] = useState('');
  const [submittingAct, setSubmittingAct] = useState(false);
  const [actError, setActError] = useState<string | null>(null);
  const [actSuccess, setActSuccess] = useState<string | null>(null);

  // Check-in & clipboard state
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkInError, setCheckInError] = useState<string | null>(null);
  const [copiedActCode, setCopiedActCode] = useState(false);
  const [copiedWalletAddr, setCopiedWalletAddr] = useState(false);

  // Transactions filter
  const [txSearch, setTxSearch] = useState('');
  const [txCat, setTxCat] = useState<string>('All');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const lastCheckInMs = user.lastCheckInAt ? Date.parse(user.lastCheckInAt) : 0;
  const msRemainingForCheckIn = lastCheckInMs > 0 ? Math.max(0, lastCheckInMs + 86400000 - nowMs) : 0;
  const checkInAvailable = msRemainingForCheckIn === 0;

  useEffect(() => {
    if (checkInAvailable) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [checkInAvailable]);

  const formatCountdown = (ms: number): string => {
    const totalSec = Math.ceil(ms / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
  };

  const fullName = `${user.firstName} ${user.secondName}`.trim() || 'E-Finance Member';
  const initials = getInitials(user.firstName, user.secondName);

  const userSavings = props.savingsGoals.filter((g) => g.userId === user.id);
  const userLoans = props.loans.filter((l) => l.userId === user.id);
  const userInvestments = props.investments.filter((inv) => inv.userId === user.id);
  const userSpins = props.spinHistory.filter((s) => s.userId === user.id);
  const userWithdrawals = props.withdrawals.filter((w) => w.userId === user.id);
  const userTransactions = props.transactions.filter((t) => t.userId === user.id);

  const activeLoanBalanceRwf = userLoans
    .filter((l) => l.status === 'approved')
    .reduce((sum, l) => sum + Math.max(0, l.totalRepayableRwf - l.repaidRwf), 0);

  const activeInvestmentsPrincipal = userInvestments
    .filter((inv) => inv.status === 'active' || inv.status === 'completed')
    .reduce((sum, inv) => sum + inv.depositRwf, 0);

  const totalInvestmentRoiEarned = userInvestments.reduce(
    (sum, inv) => sum + (inv.totalEarnedRwf || 0),
    0,
  );

  const totalPortfolioRwf =
    user.walletBalanceRwf + user.savingsBalanceRwf + activeInvestmentsPrincipal;

  const activeLockedBonus =
    !user.hasCompletedFirstWithdrawal && user.bonusBalanceRwf > 0
      ? Math.min(user.walletBalanceRwf, user.bonusBalanceRwf)
      : 0;
  const earnedDepositedRwf = Math.max(0, user.walletBalanceRwf - activeLockedBonus);

  // Real 7-day Wallet Activity chart computed directly from userTransactions
  const activitySeries = useMemo(() => {
    const days: Array<{ key: string; label: string; credits: number; debits: number }> = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(now.getTime() - offset * 86400000);
      const key = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Kigali',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(d);
      const label = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Africa/Kigali',
        weekday: 'short',
      }).format(d);
      days.push({ key, label, credits: 0, debits: 0 });
    }
    const dayMap = new Map(days.map((d) => [d.key, d]));
    for (const tx of userTransactions) {
      const parsed = Date.parse(tx.timestamp);
      if (Number.isNaN(parsed)) continue;
      const key = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Kigali',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date(parsed));
      const bucket = dayMap.get(key);
      if (!bucket) continue;
      if (tx.direction === 'credit') {
        bucket.credits += tx.amountRwf;
      } else {
        bucket.debits += tx.amountRwf;
      }
    }
    const maxVal = Math.max(
      100,
      ...days.map((d) => Math.max(d.credits, d.debits)),
    );
    return { days, maxVal };
  }, [userTransactions]);

  const filteredTransactions = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return userTransactions.filter((tx) => {
      if (txCat !== 'All' && tx.category !== txCat) return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.channel.toLowerCase().includes(q)
      );
    });
  }, [userTransactions, txSearch, txCat]);

  const handleExportCsv = () => {
    const headers = ['Reference', 'Timestamp', 'Title', 'Category', 'Channel', 'Direction', 'Amount RWF', 'Fee RWF', 'Status'];
    const rows = filteredTransactions.map((tx) => [
      tx.reference,
      tx.timestamp,
      `"${tx.title.replace(/"/g, '""')}"`,
      tx.category,
      `"${tx.channel.replace(/"/g, '""')}"`,
      tx.direction,
      String(tx.amountRwf),
      String(tx.feeRwf ?? 0),
      tx.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `efinance-${user.accountNumber}-history.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const bonusStatus: NonNullable<RegisteredUser['bonusActivationStatus']> =
    user.bonusBalanceRwf > 0
      ? 'credited'
      : user.bonusActivationStatus === 'payment_submitted' || user.accountStatus === 'payment_submitted'
        ? 'payment_submitted'
        : user.bonusActivationStatus === 'rejected'
          ? 'rejected'
          : 'not_started';

  const activationCode = buildUssdFullCode(settings.momoPayCode, settings.activationFeeRwf);
  const activationHref = buildUssdTelHref(settings.momoPayCode, settings.activationFeeRwf);
  const activeNav = NAV_ITEMS.find((n) => n.id === section) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-shifting-soft text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-slate-900 dark:bg-slate-950 text-white border-r border-slate-800/80 shrink-0">
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <BrandMark size="sm" onDark />
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Member navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                className={`w-full h-10 px-3 rounded-xl text-sm font-medium flex items-center gap-3 transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 text-white font-semibold shadow-md shadow-indigo-500/20'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-2.5">
            {user.photoDataUrl ? (
              <img
                src={user.photoDataUrl}
                alt={fullName}
                className="w-9 h-9 rounded-xl object-cover border border-white/20 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0 text-xs">
              <p className="font-semibold text-white truncate">{fullName}</p>
              <p className="font-mono text-slate-400 truncate">{user.accountNumber}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={props.onSignOut}
            className="w-full h-9 px-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-full bg-slate-900 dark:bg-slate-950 text-white h-full flex flex-col z-10 border-r border-slate-800">
            <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
              <BrandMark size="sm" onDark />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 inline-flex items-center justify-center rounded-xl hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      handleSelectSection(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full h-10 px-3 rounded-xl text-sm font-medium flex items-center gap-3 ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-semibold'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={props.onSignOut}
                className="w-full h-10 bg-white/15 hover:bg-white/25 rounded-xl text-xs font-semibold text-white"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Welcome back, {user.firstName || 'Member'}
              </p>
              <h1 className="font-display text-base sm:text-lg font-bold text-slate-950 dark:text-white truncate">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle />
            {props.notifications && props.onMarkNotificationRead && (
              <NotificationsBell
                notifications={props.notifications}
                onMarkRead={props.onMarkNotificationRead}
              />
            )}
            <div className="hidden sm:block">
              <ColorChangingClock />
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8 max-w-[1260px] w-full mx-auto">
          {section === 'overview' && (
            <div className="space-y-6">
              {/* Deluxiam-Inspired Portfolio Hero + Account Status */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <section className="xl:col-span-8 bg-shifting-aurora text-white rounded-3xl p-6 sm:p-7 shadow-xl flex flex-col justify-between relative overflow-hidden">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-100">
                        <span className="font-semibold text-emerald-300 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Active Member Account
                        </span>
                        <span>·</span>
                        <span className="font-mono">{user.accountNumber}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(user.accountNumber);
                              setCopiedWalletAddr(true);
                              setTimeout(() => setCopiedWalletAddr(false), 1800);
                            } catch {
                              // ignore
                            }
                          }}
                          className="inline-flex items-center gap-1 text-white/90 hover:text-white bg-white/10 px-2 py-0.5 rounded-lg text-[11px] cursor-pointer"
                        >
                          {copiedWalletAddr ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedWalletAddr ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      <p className="text-xs uppercase tracking-wider text-indigo-200 pt-2">
                        Total Portfolio Balance (RWF)
                      </p>
                      <h2 className="font-mono text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
                        {formatRwf(totalPortfolioRwf)}
                      </h2>
                      <p className="text-xs text-indigo-100/90 tabular-nums">
                        Available Wallet: <strong>{formatRwf(user.walletBalanceRwf)}</strong> · Saved:{' '}
                        <strong>{formatRwf(user.savingsBalanceRwf)}</strong> · Invested:{' '}
                        <strong>{formatRwf(activeInvestmentsPrincipal)}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setDepositModalOpen(true)}
                        className="h-10 px-4 bg-white text-slate-950 hover:bg-indigo-50 text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                      >
                        <ArrowDownLeft className="w-4 h-4 text-indigo-600" />
                        <span>Deposit / Fund</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSection('withdrawals')}
                        className="h-10 px-4 bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                        <span>Withdraw</span>
                      </button>
                    </div>
                  </div>

                  {/* Multi-Currency Strip inside Hero */}
                  <div className="mt-6 pt-4 border-t border-white/15 grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-indigo-200 block">USD Wallet</span>
                      <span className="font-mono text-sm sm:text-base font-bold tabular-nums">
                        {formatUsd(user.walletBalanceUsd ?? 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-indigo-200 block">USDT Wallet</span>
                      <span className="font-mono text-sm sm:text-base font-bold text-emerald-300 tabular-nums">
                        {formatUsdt(user.usdtBalance ?? 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-indigo-200 block">USDT Vault</span>
                      <span className="font-mono text-sm sm:text-base font-bold text-amber-300 tabular-nums">
                        {formatUsdt(user.usdtSavingsBalance ?? 0)}
                      </span>
                    </div>
                  </div>
                </section>

                {/* Account & KYC Verification Status Card */}
                <section className="xl:col-span-4 ef-card p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                        Account &amp; KYC Status
                      </h3>
                      <StatusLabel label="Active" tone="success" />
                    </div>

                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Rwanda KYC</span>
                        <StatusLabel
                          label={
                            user.kycStatus === 'approved'
                              ? 'Verified'
                              : user.kycStatus === 'pending'
                                ? 'Under Review'
                                : user.kycStatus === 'rejected'
                                  ? 'Resubmit Required'
                                  : 'Not Submitted'
                          }
                          tone={
                            user.kycStatus === 'approved'
                              ? 'success'
                              : user.kycStatus === 'pending'
                                ? 'warning'
                                : 'danger'
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Earned / Deposited</span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                          {formatRwf(earnedDepositedRwf)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Active Loan Due</span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                          {formatRwf(activeLoanBalanceRwf)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {user.kycStatus !== 'approved' ? (
                      <button
                        type="button"
                        onClick={() => handleSelectSection('kyc')}
                        className="w-full h-10 btn-ef-primary text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        {user.kycStatus === 'pending' ? 'View KYC Submission' : 'Verify Rwanda KYC →'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSelectSection('loans')}
                        className="w-full h-10 btn-ef-secondary text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Loans &amp; Credit ({userLoans.length}) →
                      </button>
                    )}
                  </div>
                </section>
              </div>

              {/* 4 Key Wallet Breakdown Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="ef-card p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Available Balance
                    </span>
                    <span className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="font-mono text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
                    {formatRwf(user.walletBalanceRwf)}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatRwf(earnedDepositedRwf)} with 0% promotional fee
                  </p>
                </div>

                <div className="ef-card p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Bonus Balance
                    </span>
                    <span className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <Gift className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="font-mono text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                    {formatRwf(user.bonusBalanceRwf)}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {bonusStatus === 'credited'
                        ? user.hasCompletedFirstWithdrawal
                          ? 'Bonus used · Credited'
                          : `${settings.withdrawalFeePercent}% fee on 1st bonus payout`
                        : bonusStatus === 'payment_submitted'
                          ? 'Pending admin verification'
                          : `Optional ${formatRwf(settings.welcomeBonusRwf)} bonus`}
                    </span>
                    {bonusStatus !== 'credited' && (
                      <button
                        type="button"
                        onClick={() => setBonusPanelExpanded(true)}
                        className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0 cursor-pointer"
                      >
                        Details
                      </button>
                    )}
                  </div>
                </div>

                <div className="ef-card p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Savings Balance
                    </span>
                    <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <PiggyBank className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {formatRwf(user.savingsBalanceRwf)}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectSection('savings')}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    {userSavings.length} savings plan{userSavings.length === 1 ? '' : 's'} →
                  </button>
                </div>

                <div className="ef-card p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Investment Balance
                    </span>
                    <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="font-mono text-2xl font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                    {formatRwf(activeInvestmentsPrincipal)}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectSection('invest')}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    ROI earned: {formatRwf(totalInvestmentRoiEarned)} →
                  </button>
                </div>
              </div>

              {/* Optional Promotional Welcome Bonus & Transparency Card */}
              {bonusStatus !== 'credited' && (
                <section className="ef-card p-5 sm:p-6 border-indigo-200/80 dark:border-indigo-500/30 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1.5">
                        <Gift className="w-4 h-4" />
                        <span>Optional Promotional Welcome Bonus ({formatRwf(settings.welcomeBonusRwf)})</span>
                      </p>
                      <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                        {bonusStatus === 'payment_submitted'
                          ? 'Bonus Verification Submitted — Admin Review Pending'
                          : `Claim an optional ${formatRwf(settings.welcomeBonusRwf)} promotional bonus`}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        Your account is already active. If you choose to activate the promotional Welcome Bonus, a one-time verification fee of{' '}
                        <strong>{formatRwf(settings.activationFeeRwf)}</strong> is paid to{' '}
                        <strong>E-Finance Rwanda ({settings.momoPayCode})</strong> and verified by an administrator before the{' '}
                        <strong>{formatRwf(settings.welcomeBonusRwf)}</strong> bonus is credited. Promotional bonus payouts carry a{' '}
                        <strong>{settings.withdrawalFeePercent}%</strong> bonus withdrawal fee (0% bonus fee applies to your own earned or deposited funds).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBonusPanelExpanded((p) => !p)}
                      className="h-9 px-3.5 btn-ef-secondary text-xs font-semibold rounded-xl shrink-0 cursor-pointer"
                    >
                      {bonusPanelExpanded
                        ? 'Hide Details'
                        : bonusStatus === 'payment_submitted'
                          ? 'View Receipt'
                          : 'View Bonus Terms & Activate'}
                    </button>
                  </div>

                  {bonusStatus === 'payment_submitted' && (
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold">
                          Pending Confirmation · Ref:{' '}
                          <span className="font-mono">{user.activationPaymentRef || '—'}</span> · Phone:{' '}
                          <span className="font-mono">{user.activationPaidPhone || user.phone}</span>
                        </p>
                        <p className="mt-0.5 text-amber-800 dark:text-amber-300">
                          Bonus funds will appear in your wallet once E-Finance Admin confirms the MoMo transfer.
                        </p>
                      </div>
                      <StatusLabel label="Pending Verification" tone="warning" />
                    </div>
                  )}

                  {bonusStatus === 'rejected' && (
                    <div className="rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 p-3 text-xs text-red-800 dark:text-red-300">
                      Previous promotional bonus payment reference could not be verified. Your account stays fully active; you may submit a verified MoMo transaction ID below if you still wish to apply.
                    </div>
                  )}

                  {bonusPanelExpanded && bonusStatus !== 'payment_submitted' && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-3 text-xs">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                          <span>Payment &amp; Eligibility Disclosure</span>
                        </div>
                        <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                          <li>
                            • <strong>Recipient:</strong> E-Finance Rwanda (MoMo Pay Code <span className="font-mono">{settings.momoPayCode}</span>)
                          </li>
                          <li>
                            • <strong>Fee Amount:</strong> {formatRwf(settings.activationFeeRwf)} (one-time optional bonus activation)
                          </li>
                          <li>
                            • <strong>Bonus Reward:</strong> {formatRwf(settings.welcomeBonusRwf)} credited after manual confirmation
                          </li>
                          <li>
                            • <strong>Referrer Reward:</strong> Gives your referrer +1 Lucky Spin &amp; commission upon confirmation
                          </li>
                        </ul>
                        <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-2">
                          <a
                            href={activationHref}
                            className="h-9 px-3.5 btn-ef-primary rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span>Dial {activationCode}</span>
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(activationCode);
                                setCopiedActCode(true);
                                setTimeout(() => setCopiedActCode(false), 1800);
                              } catch {
                                // ignore
                              }
                            }}
                            className="h-9 px-3 btn-ef-secondary rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{copiedActCode ? 'Copied' : 'Copy Code'}</span>
                          </button>
                        </div>
                      </div>

                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          setActError(null);
                          setActSuccess(null);
                          if (actRef.trim().length < 4) {
                            setActError('Enter a valid Mobile Money transaction reference (at least 4 characters).');
                            return;
                          }
                          setSubmittingAct(true);
                          try {
                            const err = await props.onSubmitActivationPayment(actPhone.trim(), actRef.trim());
                            if (err) {
                              setActError(err);
                            } else {
                              setActSuccess('Payment reference submitted for admin verification.');
                              setActRef('');
                            }
                          } finally {
                            setSubmittingAct(false);
                          }
                        }}
                        className="lg:col-span-7 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="bonus-act-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                              MoMo Phone Used *
                            </label>
                            <input
                              id="bonus-act-phone"
                              type="tel"
                              value={actPhone}
                              onChange={(e) => setActPhone(e.target.value)}
                              required
                              className="w-full h-10 px-3 text-sm font-mono ef-input"
                            />
                          </div>
                          <div>
                            <label htmlFor="bonus-act-ref" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                              MoMo Transaction ID / Ref *
                            </label>
                            <input
                              id="bonus-act-ref"
                              type="text"
                              value={actRef}
                              onChange={(e) => setActRef(e.target.value)}
                              placeholder="e.g. MP260411..."
                              required
                              className="w-full h-10 px-3 text-sm font-mono ef-input"
                            />
                          </div>
                        </div>
                        {actError && <p className="text-xs font-medium text-red-700 dark:text-red-300">{actError}</p>}
                        {actSuccess && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{actSuccess}</p>}
                        <button
                          type="submit"
                          disabled={submittingAct}
                          className="h-10 px-5 btn-ef-primary disabled:opacity-50 text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          {submittingAct
                            ? 'Submitting Reference…'
                            : `Submit ${formatRwf(settings.activationFeeRwf)} Payment Reference`}
                        </button>
                      </form>
                    </div>
                  )}
                </section>
              )}

              {/* Quick Actions Grid */}
              <div className="ef-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    Quick Financial Actions
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {user.spinCredits} Lucky Spin{user.spinCredits === 1 ? '' : 's'} available
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {[
                    { id: 'send_money' as const, label: 'Send Money', icon: Send },
                    { id: 'airtime' as const, label: 'Airtime & Data', icon: Smartphone },
                    { id: 'exchange_usdt' as const, label: 'FX USD & USDT', icon: ArrowLeftRight },
                    { id: 'invest' as const, label: 'Invest Plans', icon: TrendingUp },
                    { id: 'videos' as const, label: 'Watch Videos', icon: Video },
                    { id: 'quiz_bet' as const, label: '10s Quiz Bet', icon: Brain },
                  ].map((qa) => {
                    const Icon = qa.icon;
                    return (
                      <button
                        key={qa.id}
                        type="button"
                        onClick={() => handleSelectSection(qa.id)}
                        className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 flex flex-col items-start gap-2 text-left transition-all cursor-pointer"
                      >
                        <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-xs font-semibold text-slate-900 dark:text-white">
                          {qa.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wallet Activity Chart (Real 7-Day Ledger SVG) + Daily Check-In */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-7 ef-card p-6 flex flex-col justify-between space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-950 dark:text-white">
                        7-Day Wallet Activity
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Live credits and debits from your Firestore transaction history
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-medium">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                        <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                        Credits
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400">
                        <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500 inline-block" />
                        Debits
                      </span>
                    </div>
                  </div>

                  {userTransactions.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                      Your 7-day wallet activity chart will populate automatically as you earn check-ins, watch videos, save, or send money.
                    </div>
                  ) : (
                    <div className="w-full overflow-x-auto">
                      <svg
                        viewBox="0 0 420 150"
                        className="w-full h-40 overflow-visible"
                        role="img"
                        aria-label="7-day credits and debits chart"
                      >
                        {[0, 0.5, 1].map((ratio) => {
                          const y = 12 + (1 - ratio) * 108;
                          return (
                            <line
                              key={ratio}
                              x1={0}
                              y1={y}
                              x2={420}
                              y2={y}
                              stroke="currentColor"
                              className="text-slate-200 dark:text-slate-800"
                              strokeDasharray="3 3"
                              strokeWidth={1}
                            />
                          );
                        })}
                        {activitySeries.days.map((day, idx) => {
                          const groupX = idx * 60 + 14;
                          const creditH = Math.max(
                            day.credits > 0 ? 4 : 0,
                            Math.round((day.credits / activitySeries.maxVal) * 104),
                          );
                          const debitH = Math.max(
                            day.debits > 0 ? 4 : 0,
                            Math.round((day.debits / activitySeries.maxVal) * 104),
                          );
                          return (
                            <g key={day.key}>
                              <rect
                                x={groupX}
                                y={120 - creditH}
                                width={13}
                                height={creditH}
                                rx={3}
                                className="fill-emerald-500"
                              >
                                <title>{`${day.label} Credits: ${formatRwf(day.credits)}`}</title>
                              </rect>
                              <rect
                                x={groupX + 16}
                                y={120 - debitH}
                                width={13}
                                height={debitH}
                                rx={3}
                                className="fill-indigo-500"
                              >
                                <title>{`${day.label} Debits: ${formatRwf(day.debits)}`}</title>
                              </rect>
                              <text
                                x={groupX + 15}
                                y={138}
                                textAnchor="middle"
                                className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                              >
                                {day.label}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  )}
                </section>

                <section className="lg:col-span-5 bg-shifting-aurora text-white rounded-2xl p-6 flex flex-col justify-between shadow-lg">
                  <div>
                    <p className="text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5">
                      <CalendarCheck className="w-4 h-4" />
                      <span>Daily 24-Hour Check-In · Streak {user.checkInStreak}</span>
                    </p>
                    <h2 className="font-display text-xl font-bold mt-2">
                      Claim your {formatRwf(settings.dailyCheckInRwf)} every 24 hours
                    </h2>
                    <p className="text-xs text-indigo-100 mt-1.5 leading-relaxed">
                      Every 24 hours you can claim {formatRwf(settings.dailyCheckInRwf)} directly to your Available Wallet balance.
                    </p>
                  </div>
                  <div className="mt-6">
                    {!checkInAvailable ? (
                      <div className="w-full h-11 px-4 bg-white/15 rounded-xl text-xs font-semibold inline-flex items-center justify-between gap-2 text-emerald-300">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Check-In Claimed</span>
                        </span>
                        <span className="font-mono text-white tabular-nums">
                          Next in {formatCountdown(msRemainingForCheckIn)}
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {checkInError && (
                          <p className="text-xs font-medium text-red-200 bg-red-950/50 border border-red-400/40 rounded-xl px-3 py-2">
                            {checkInError}
                          </p>
                        )}
                        <button
                          type="button"
                          disabled={checkingIn}
                          onClick={async () => {
                            setCheckInError(null);
                            setCheckingIn(true);
                            try {
                              const err = await props.onDailyCheckIn();
                              if (err) {
                                setCheckInError(err);
                                return;
                              }
                              setNowMs(Date.now());
                            } finally {
                              setCheckingIn(false);
                            }
                          }}
                          className="w-full h-11 px-4 bg-white text-slate-950 hover:bg-indigo-50 disabled:opacity-60 rounded-xl text-sm font-bold transition-colors cursor-pointer"
                        >
                          {checkingIn ? 'Claiming Check-In...' : `Claim ${formatRwf(settings.dailyCheckInRwf)} Now`}
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* Recent Transactions */}
              <section className="ef-card overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Recent Transactions
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleSelectSection('transactions')}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Full ledger &amp; CSV →
                  </button>
                </div>
                {userTransactions.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No transactions recorded yet. Claim your daily check-in, watch an approved video, or start an investment plan to see real-time ledger updates.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {userTransactions.slice(0, 6).map((tx) => (
                      <div key={tx.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {tx.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                            {tx.reference} · {tx.category} · {formatDateTime(tx.timestamp)}
                          </p>
                        </div>
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                            tx.direction === 'credit'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {tx.direction === 'credit' ? '+' : '-'}
                          {formatRwf(tx.amountRwf)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {section === 'quiz_bet' && (
            <QuizBetArena
              user={user}
              betSessions={props.betSessions}
              onStartBet={props.onStartQuizBet}
              onFinishBet={props.onFinishQuizBet}
            />
          )}

          {section === 'airtime' && (
            <UserAirtimeView
              user={user}
              requests={props.airtimeRequests}
              onRequestAirtime={props.onRequestAirtime}
            />
          )}

          {section === 'send_money' && (
            <UserSendMoneyView
              user={user}
              settings={settings}
              transfers={props.p2pTransfers}
              onLookupAddress={props.onLookupWalletAddress}
              onSendMoney={props.onSendP2P}
            />
          )}

          {section === 'exchange_usdt' && (
            <UserExchangeUsdtView
              user={user}
              settings={settings}
              fxExchanges={props.fxExchanges}
              usdtRequests={props.usdtRequests}
              onFxExchange={props.onFxExchange}
              onUsdtSavingsMove={props.onUsdtSavingsMove}
              onCreateUsdtRequest={props.onCreateUsdtRequest}
            />
          )}

          {section === 'invest' && (
            <InvestmentPlansView
              settings={settings}
              investments={userInvestments}
              onPurchasePlan={props.onPurchasePlan}
            />
          )}

          {section === 'spin' && (
            <LuckySpinWheel
              user={user}
              referredUsersCount={props.referredUsersCount}
              referralCommissionPercent={settings.referralCommissionPercent}
              spinHistory={userSpins}
              onCompleteSpin={props.onCompleteSpin}
            />
          )}

          {section === 'kyc' && (
            <UserKycView user={user} onSubmitKyc={props.onSubmitKyc} />
          )}

          {section === 'savings' && (
            <UserSavingsView
              user={user}
              goals={userSavings}
              onGoToKyc={() => handleSelectSection('kyc')}
              onCreateGoal={props.onCreateSavingsGoal}
              onDepositToSavings={props.onDepositToSavings}
              onWithdrawFromSavings={props.onWithdrawFromSavings}
            />
          )}

          {section === 'loans' && (
            <UserLoansView
              user={user}
              loans={userLoans}
              onGoToSavings={() => handleSelectSection('savings')}
              onRequestLoan={props.onRequestLoan}
              onRepayLoan={props.onRepayLoan}
            />
          )}

          {section === 'withdrawals' && (
            <UserWithdrawalsView
              user={user}
              settings={settings}
              withdrawals={userWithdrawals}
              onGoToKyc={() => handleSelectSection('kyc')}
              onRequestWithdrawal={props.onRequestWithdrawal}
            />
          )}

          {section === 'videos' && (
            <UserVideosView
              user={user}
              settings={settings}
              campaigns={props.videoCampaigns}
              videoWatchSessions={props.videoWatchSessions}
              getAuthToken={props.getAuthToken}
              onWatchComplete={props.onWatchVideoComplete}
              onCreateVideoCampaign={props.onCreateVideoCampaign}
            />
          )}

          {section === 'tasks' && (
            <UserTasksView
              user={user}
              settings={settings}
              tasks={props.customTasks}
              submissions={props.taskSubmissions}
              videoWatchSessions={props.videoWatchSessions}
              getAuthToken={props.getAuthToken}
              onSubmitTaskProof={props.onSubmitTaskProof}
              onCreateCustomTask={props.onCreateCustomTask}
            />
          )}

          {section === 'transactions' && (
            <div className="space-y-5">
              <div className="ef-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'All',
                    'Bonus',
                    'Check-In',
                    'Savings',
                    'Loan',
                    'Quiz Bet',
                    'Quiz Win',
                    'Airtime & Data',
                    'Transfer Sent',
                    'Transfer Received',
                    'Currency Exchange',
                    'USDT Deposit',
                    'USDT Savings',
                    'USDT Send / Withdraw',
                    'Investment ROI',
                    'Investment Deposit',
                    'Spin Win',
                    'Referral Commission',
                    'Withdrawal',
                    'Video Reward',
                    'Task Reward',
                    'Campaign Payment',
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTxCat(cat)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                        txCat === cat
                          ? 'btn-ef-primary border-transparent'
                          : 'btn-ef-secondary'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                      placeholder="Search ledger..."
                      className="h-9 pl-9 pr-3 text-xs ef-input"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredTransactions.length === 0}
                    className="h-9 px-3 btn-ef-secondary rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="ef-card overflow-hidden">
                {filteredTransactions.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No matching transactions found.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                          <th className="py-2.5 px-4">Reference</th>
                          <th className="py-2.5 px-4">Operation</th>
                          <th className="py-2.5 px-4">Category</th>
                          <th className="py-2.5 px-4">Status</th>
                          <th className="py-2.5 px-4">Date</th>
                          <th className="py-2.5 px-4 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                        {filteredTransactions.map((tx) => (
                          <tr key={tx.id}>
                            <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                              {tx.reference}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-slate-900 dark:text-white">{tx.title}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{tx.channel}</p>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                              {tx.category}
                            </td>
                            <td className="py-3 px-4">
                              <StatusLabel
                                label={tx.status}
                                tone={
                                  tx.status === 'Completed'
                                    ? 'success'
                                    : tx.status === 'Rejected'
                                      ? 'danger'
                                      : 'warning'
                                }
                              />
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              {formatDateTime(tx.timestamp)}
                            </td>
                            <td
                              className={`py-3 px-4 text-right font-mono font-semibold tabular-nums ${
                                tx.direction === 'credit'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {tx.direction === 'credit' ? '+' : '-'}
                              {formatRwf(tx.amountRwf)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'profile' && (
            <div className="ef-card p-6 max-w-3xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  {user.photoDataUrl ? (
                    <img
                      src={user.photoDataUrl}
                      alt={fullName}
                      className="w-20 h-20 rounded-2xl object-cover border border-slate-300 dark:border-slate-700"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white text-xl font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                  )}
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                      {fullName}
                    </h2>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {user.accountNumber} · Ref: {user.referralCode}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 px-3 py-1.5 rounded-xl">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Identity Fields Protected (Admin Verified)</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">Email</span>
                  <span className="font-medium text-slate-900 dark:text-white">{user.email}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">Phone Number</span>
                  <span className="font-mono text-slate-900 dark:text-white">{user.phone}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    Gender &amp; Date of Birth
                  </span>
                  <span className="text-slate-900 dark:text-white">
                    {user.dateOfBirth ? `${user.gender} · ${user.dateOfBirth}` : 'Not provided (optional until KYC)'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    National ID Number
                  </span>
                  <span className="font-mono text-slate-900 dark:text-white">
                    {user.kycData?.nationalId || user.idNumber || 'Complete via Rwanda KYC'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    Education Background
                  </span>
                  <span className="text-slate-900 dark:text-white">
                    {user.education?.institutionName
                      ? `${user.education.type} — ${user.education.institutionName} (${user.education.levelOrClass || '—'}, ${user.education.facultyOrCombination || '—'})`
                      : 'Not provided'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    Place of Birth &amp; Residence
                  </span>
                  <span className="text-slate-900 dark:text-white">
                    {user.kycData
                      ? `${user.kycData.province} · ${user.kycData.akarere} / ${user.kycData.umurenge}`
                      : user.residence?.akarere
                        ? `Born: ${user.residence.placeOfBirth || 'Rwanda'} · ${user.residence.akarere} / ${user.residence.umurenge ?? '-'}`
                        : user.residence?.placeOfBirth || 'Rwanda'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Compact Mobile Sticky Quick-Dock */}
        <nav
          aria-label="Quick member navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5"
        >
          {MOBILE_DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Real Funding & Deposit Channels Modal */}
      {depositModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deposit-channels-title"
        >
          <div className="ef-card max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 id="deposit-channels-title" className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Fund &amp; Grow Your Wallet
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Select a verified E-Finance Rwanda deposit or earning channel
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDepositModalOpen(false)}
                aria-label="Close deposit channels"
                className="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  title: 'Investment Plan Deposit (MoMo)',
                  desc: `Activate a verified daily-ROI investment tier using MoMo code ${settings.momoPayCode}.`,
                  target: 'invest' as const,
                  icon: TrendingUp,
                },
                {
                  title: 'USDT Deposit via Binance',
                  desc: 'Submit a USDT BEP20/TRC20 deposit reference and convert to RWF anytime.',
                  target: 'exchange_usdt' as const,
                  icon: ArrowLeftRight,
                },
                {
                  title: 'Earn via Short Videos & Paid Tasks',
                  desc: 'Watch approved videos in-app or complete creator tasks for instant RWF.',
                  target: 'videos' as const,
                  icon: Video,
                },
                {
                  title: 'Receive P2P Wallet Transfer',
                  desc: `Share your wallet address (${user.accountNumber}) to receive RWF from any member.`,
                  target: 'send_money' as const,
                  icon: Plus,
                },
              ].map((ch) => {
                const Icon = ch.icon;
                return (
                  <button
                    key={ch.target}
                    type="button"
                    onClick={() => {
                      setDepositModalOpen(false);
                      handleSelectSection(ch.target);
                    }}
                    className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-indigo-400 dark:hover:border-indigo-500/60 flex items-start gap-3 text-left cursor-pointer transition-colors"
                  >
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{ch.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {ch.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
