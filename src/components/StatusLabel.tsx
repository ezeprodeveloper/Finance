import { CheckCircle2, Clock, AlertCircle, CircleDot } from 'lucide-react';

interface StatusLabelProps {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'neutral';
}

export function StatusLabel({ label, tone }: StatusLabelProps) {
  const toneClasses: Record<StatusLabelProps['tone'], string> = {
    success: 'text-emerald-700 dark:text-emerald-400',
    warning: 'text-amber-700 dark:text-amber-400',
    danger: 'text-rose-700 dark:text-rose-400',
    neutral: 'text-slate-600 dark:text-slate-400',
  };

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
        ? Clock
        : tone === 'danger'
          ? AlertCircle
          : CircleDot;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${toneClasses[tone]}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
