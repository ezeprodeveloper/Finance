import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

const PALETTE = [
  { text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50/80 dark:bg-indigo-950/50', border: 'border-indigo-200/80 dark:border-indigo-800/70' },
  { text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50/80 dark:bg-blue-950/50', border: 'border-blue-200/80 dark:border-blue-800/70' },
  { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50/80 dark:bg-emerald-950/50', border: 'border-emerald-200/80 dark:border-emerald-800/70' },
  { text: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50/80 dark:bg-violet-950/50', border: 'border-violet-200/80 dark:border-violet-800/70' },
  { text: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50/80 dark:bg-sky-950/50', border: 'border-sky-200/80 dark:border-sky-800/70' },
];

interface ColorChangingClockProps {
  darkSurface?: boolean;
}

export function ColorChangingClock({ darkSurface = false }: ColorChangingClockProps) {
  const [now, setNow] = useState(() => new Date());
  const [colorIdx, setColorIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = new Date();
      setNow(next);
      if (next.getSeconds() % 3 === 0) {
        setColorIdx((prev) => (prev + 1) % PALETTE.length);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const kigaliTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Kigali',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  const kigaliDate = new Intl.DateTimeFormat('en-RW', {
    timeZone: 'Africa/Kigali',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(now);

  const tone = PALETTE[colorIdx];

  if (darkSurface) {
    return (
      <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs">
        <Clock className="w-4 h-4 clock-color-cycle shrink-0" />
        <div className="leading-tight">
          <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums clock-color-cycle block">
            {kigaliTime} CAT
          </span>
          <span className="text-[10px] text-slate-300 hidden sm:block">{kigaliDate}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-colors duration-700 ${tone.bg} ${tone.border}`}
      aria-live="off"
    >
      <Clock className={`w-4 h-4 shrink-0 transition-colors duration-700 ${tone.text}`} />
      <div className="leading-tight">
        <span className={`font-mono text-xs sm:text-sm font-semibold tabular-nums block transition-colors duration-700 ${tone.text}`}>
          {kigaliTime} CAT
        </span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block">{kigaliDate}</span>
      </div>
    </div>
  );
}
