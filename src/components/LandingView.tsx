import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Globe,
  HandCoins,
  Megaphone,
  Menu,
  PiggyBank,
  PlayCircle,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import featureCreatorVideosImg from '../assets/images/feature_creator_videos_1796197713276.jpg';
import featureRwandaSavingsImg from '../assets/images/feature_rwanda_savings_1796197712851.jpg';
import heroWalletImg from '../assets/images/hero_wallet_showcase_1796197711766.jpg';
import { ThemeToggle } from '../contexts/ThemeContext';
import { AdminPromotion, SystemSettings } from '../types/finance';
import { formatShortDate } from '../utils/formatters';
import { BrandMark } from './BrandMark';

interface LandingViewProps {
  promotions: AdminPromotion[];
  settings: SystemSettings;
  totalActiveVideos: number;
  totalActiveTasks: number;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'How do I create and start using an E-Finance Rwanda account?',
    a: 'Complete the fast single-step Create Account form with your full name, email address, Rwanda (+250) phone number, and a strong password. Your member dashboard opens immediately with zero waiting for manual registration approval.',
  },
  {
    q: 'How do Savings, Loans, and Rwanda KYC work?',
    a: 'After completing Rwanda KYC verification inside your member portal, you can lock funds in your RWF or USDT Savings Vault, earn structured returns, or submit loan requests with transparent repayment terms.',
  },
  {
    q: 'How are Video Views and Verified Tasks rewarded?',
    a: 'Videos play directly inside E-Finance Rwanda with timed duration tracking enforced on our server. Custom tasks verify your submitted proof before releasing rewards—ensuring fair payouts with no duplicate claims.',
  },
  {
    q: 'Can I send money, buy airtime, and withdraw to Mobile Money?',
    a: 'Yes. Verified members can send RWF peer-to-peer (with transparent 10% platform tax calculation), top up MTN/Airtel airtime & data, convert RWF/USD/USDT, and request MTN Mobile Money or Airtel Money payouts.',
  },
  {
    q: 'How do I recover my password if I normally sign in with my phone number?',
    a: 'Click "Sign In" and choose "Forgot Password?". Enter the email address registered on your E-Finance account to receive a secure Firebase password reset link.',
  },
  {
    q: 'Is my data and balance protected?',
    a: 'All balances, approvals, KYC statuses, and financial transactions are stored in Cloud Firestore and protected by strict Firebase Security Rules and server-side validation.',
  },
];

export function LandingView({
  promotions,
  settings,
  totalActiveVideos,
  totalActiveTasks,
  onOpenLogin,
  onOpenRegister,
}: LandingViewProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [videoImgFailed, setVideoImgFailed] = useState(false);
  const [savingsImgFailed, setSavingsImgFailed] = useState(false);

  const visiblePromotions = promotions.filter((p) => p.active);

  const coreServices = [
    {
      icon: PiggyBank,
      title: 'Savings Vault',
      desc: 'Build disciplined RWF and USDT savings balances protected by Rwanda KYC verification.',
      accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15',
    },
    {
      icon: HandCoins,
      title: 'Flexible Loans',
      desc: 'Apply for structured member loans with clear approval workflows and repayment tracking.',
      accent: 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/15',
    },
    {
      icon: Video,
      title: 'Short Videos',
      desc: 'Watch approved in-app promotional videos to earn RWF or launch campaigns to reach viewers.',
      accent: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/15',
    },
    {
      icon: ShieldCheck,
      title: 'Verified Tasks',
      desc: 'Complete creator & partner tasks with proof verification and guaranteed anti-duplicate payouts.',
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15',
    },
    {
      icon: Smartphone,
      title: 'Airtime & Data',
      desc: 'Purchase MTN Rwanda and Airtel Rwanda airtime or bundles directly from your RWF wallet.',
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15',
    },
    {
      icon: TrendingUp,
      title: 'Investment Plans',
      desc: 'Grow capital through verified investment tiers tracked transparently inside your ledger.',
      accent: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/15',
    },
    {
      icon: Send,
      title: 'P2P Send Money',
      desc: 'Transfer RWF to fellow E-Finance members instantly using their account number or phone.',
      accent: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-shifting-soft text-slate-900 dark:text-slate-100">
      {/* Sticky Modern Fintech Header */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="shrink-0">
            <BrandMark size="md" />
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
            aria-label="Primary"
          >
            <a
              href="#services"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap"
            >
              Services
            </a>
            <a
              href="#features"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap"
            >
              Features
            </a>
            <a
              href="#announcements"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap"
            >
              Announcements
            </a>
            <a
              href="#faq"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden sm:inline-flex items-center justify-center h-10 px-4 text-sm font-semibold rounded-xl btn-ef-secondary whitespace-nowrap cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onOpenRegister}
              className="hidden sm:inline-flex items-center justify-center h-10 px-4 text-sm font-semibold rounded-xl btn-ef-primary whitespace-nowrap cursor-pointer"
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((p) => !p)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-3 shadow-xl">
            <nav className="flex flex-col space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
              <a
                href="#services"
                onClick={() => setMobileNavOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                Services
              </a>
              <a
                href="#features"
                onClick={() => setMobileNavOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                Features
              </a>
              <a
                href="#announcements"
                onClick={() => setMobileNavOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                Announcements
              </a>
              <a
                href="#faq"
                onClick={() => setMobileNavOpen(false)}
                className="py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                FAQ
              </a>
            </nav>
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onOpenLogin();
                }}
                className="h-11 rounded-xl btn-ef-secondary text-sm font-semibold"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onOpenRegister();
                }}
                className="h-11 rounded-xl btn-ef-primary text-sm font-semibold"
              >
                Create Account
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>E-Finance Rwanda · Digital Financial &amp; Creator Network</span>
              </div>

              <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-extrabold tracking-tight leading-[1.06] text-slate-950 dark:text-white text-balance">
                Your Money.{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 dark:from-indigo-400 dark:via-violet-400 dark:to-blue-400 bg-clip-text text-transparent">
                  Your Opportunities.
                </span>{' '}
                Your Future.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Save, borrow, promote videos, complete verified tasks, and earn in Rwandan Francs.
                <span className="block mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                  {settings.platformTagline}
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="h-12 px-7 rounded-xl btn-ef-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="h-12 px-6 rounded-xl btn-ef-secondary text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  Sign In
                </button>
              </div>

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Rwanda KYC Protected</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>MTN MoMo &amp; Airtel Money</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Full RWF Ledger &amp; CSV</span>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase Card */}
            <div className="lg:col-span-5">
              <div className="ef-card overflow-hidden p-3 sm:p-4 bg-white/95 dark:bg-slate-900/95">
                <div className="relative rounded-xl overflow-hidden bg-shifting-aurora aspect-[4/3]">
                  {!heroImgFailed ? (
                    <img
                      src={heroWalletImg}
                      alt="E-Finance Rwanda digital wallet and savings overview"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center">
                      <Wallet className="w-12 h-12 mb-3 text-indigo-200" />
                      <p className="font-display font-bold text-lg">E-Finance Rwanda Wallet</p>
                      <p className="text-xs text-indigo-100 mt-1">
                        Unified RWF, USD, USDT, Savings &amp; Creator Payouts
                      </p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
                    <div>
                      <p className="text-[11px] font-medium text-indigo-200">
                        Live Platform Inventory
                      </p>
                      <p className="font-display text-sm sm:text-base font-bold">
                        Real-Time Creator &amp; Finance Hub
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-semibold">
                      Live
                    </span>
                  </div>
                </div>

                {/* Live Firestore Inventory Metrics */}
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <PlayCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Active Videos</span>
                    </div>
                    <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {totalActiveVideos}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>Verified Tasks</span>
                    </div>
                    <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {totalActiveTasks}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Services Grid (7 Services) */}
        <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                Unified Financial Ecosystem
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                Seven core tools built for Rwandan savers &amp; creators
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenRegister}
              className="self-start md:self-auto text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Open your account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {coreServices.map((svc) => {
              const Icon = svc.icon;
              return (
                <article
                  key={svc.title}
                  className="ef-card p-6 hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${svc.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {svc.desc}
                    </p>
                  </div>
                </article>
              );
            })}

            {/* CTA Accent Card in 8th slot */}
            <article className="rounded-2xl p-6 bg-shifting-aurora text-white flex flex-col justify-between shadow-lg">
              <div>
                <Globe className="w-6 h-6 text-indigo-200 mb-3" />
                <h3 className="font-display text-lg font-bold">Multi-Currency &amp; QuizBet</h3>
                <p className="mt-2 text-sm text-indigo-100/90 leading-relaxed">
                  Convert RWF, USD, and USDT, spin daily referral rewards, and compete in academic quiz challenges.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenRegister}
                className="mt-5 h-10 px-4 rounded-xl bg-white text-slate-950 hover:bg-indigo-50 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Get Started Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          </div>
        </section>

        {/* Visual Feature Spotlights */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="ef-card overflow-hidden grid sm:grid-cols-12">
              <div className="sm:col-span-5 relative min-h-[210px] bg-slate-900">
                {!videoImgFailed ? (
                  <img
                    src={featureCreatorVideosImg}
                    alt="In-app creator video playback and task verification"
                    referrerPolicy="no-referrer"
                    onError={() => setVideoImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-shifting-aurora flex items-center justify-center text-white">
                    <Video className="w-10 h-10" />
                  </div>
                )}
              </div>
              <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    Creator &amp; Viewer Engine
                  </span>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1.5">
                    In-App Timed Video &amp; Task Verification
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Creators upload videos or submit task links with custom target watch durations. Viewers watch directly inside E-Finance Rwanda and claim verified rewards only after real countdown completion.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Server-verified watch sessions · Zero duplicate claims
                </div>
              </div>
            </div>

            <div className="ef-card overflow-hidden grid sm:grid-cols-12">
              <div className="sm:col-span-5 relative min-h-[210px] bg-slate-900">
                {!savingsImgFailed ? (
                  <img
                    src={featureRwandaSavingsImg}
                    alt="Rwanda KYC savings vault and Mobile Money transfers"
                    referrerPolicy="no-referrer"
                    onError={() => setSavingsImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-shifting-aurora flex items-center justify-center text-white">
                    <Wallet className="w-10 h-10" />
                  </div>
                )}
              </div>
              <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    Trusted Rwanda Infrastructure
                  </span>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1.5">
                    Protected Savings, Loans &amp; MoMo Payouts
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Every savings lock, loan application, airtime purchase, and Mobile Money cashout is secured by Rwanda KYC rules and recorded in your downloadable financial ledger.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs font-medium text-indigo-700 dark:text-indigo-400">
                  Full CSV statements · Cloud Firestore persistence
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Firestore Announcements & Promotions */}
        <section id="announcements" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
          <div className="ef-card p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1.5">
                  <Megaphone className="w-4 h-4" />
                  <span>E-Finance Updates &amp; Promotions</span>
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  Current announcements &amp; platform opportunities
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenRegister}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Register to participate →
              </button>
            </div>

            {visiblePromotions.length === 0 ? (
              <p className="py-8 text-sm text-slate-500 dark:text-slate-400">
                No public announcements posted yet.
              </p>
            ) : (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                {visiblePromotions.map((promo) => (
                  <article
                    key={promo.id}
                    className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50/80 dark:bg-slate-800/50 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        {promo.category} · {formatShortDate(promo.createdAt)}
                      </p>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">
                        {promo.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {promo.summary}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Onboarding Lifecycle */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
          <div className="ef-card p-6 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Getting Started
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                Account onboarding &amp; verification lifecycle
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  num: '01',
                  title: 'Instant Account Setup',
                  desc: 'Create your account in one simple step with your full name, email, Rwanda phone (+250), and password.',
                },
                {
                  num: '02',
                  title: 'Direct Wallet Access',
                  desc: 'Sign straight into your dashboard to check in daily, watch verified short videos, complete tasks, and manage FX.',
                },
                {
                  num: '03',
                  title: 'Transparent Welcome Bonus',
                  desc: 'Optional promotional welcome bonus clearly shows all fee rules, eligibility terms, and verification status upfront.',
                },
                {
                  num: '04',
                  title: 'Rwanda KYC & Payouts',
                  desc: 'Verify Rwanda KYC inside your portal to unlock protected Savings Vault, Loans, and Mobile Money payouts.',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 bg-slate-50/70 dark:bg-slate-800/40"
                >
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-blue-600 text-white font-mono text-xs font-bold">
                    {step.num}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-3">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Expandable FAQ Section */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 pb-20">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Frequently Asked Questions
            </p>
            <h2 className="font-display text-3xl font-bold text-slate-950 dark:text-white mt-1.5">
              Answers about E-Finance Rwanda
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q} className="ef-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Rich Multi-Column Fintech Footer */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-200 dark:border-slate-800">
            <div className="md:col-span-5 space-y-3">
              <BrandMark size="md" subtitle="Digital Financial & Creator Platform" />
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
                Save, borrow, promote videos, complete verified tasks, and earn in Rwandan Francs from one trusted member workspace.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-display font-bold text-slate-900 dark:text-white">Platform</p>
              <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                <li>
                  <a href="#services" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                    Core Services
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                    Video &amp; Task Verification
                  </a>
                </li>
                <li>
                  <a href="#announcements" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                    Announcements
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                    Help &amp; FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3 text-sm">
              <p className="font-display font-bold text-slate-900 dark:text-white">
                Member Access
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Kigali, Rwanda · All RWF wallets, savings vaults, loans, and verified payouts synced in real time.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="h-9 px-4 rounded-xl btn-ef-primary text-xs font-semibold cursor-pointer"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="h-9 px-4 rounded-xl btn-ef-secondary text-xs font-semibold cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} E-Finance Rwanda. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <a href="#top" className="hover:text-slate-900 dark:hover:text-white">
                Back to Top
              </a>
              <span aria-hidden="true">·</span>
              <span>Kigali · CAT (UTC+2)</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
