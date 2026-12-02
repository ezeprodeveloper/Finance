interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  onDark?: boolean;
  subtitle?: string;
}

export function BrandMark({ size = 'md', onDark = false, subtitle }: BrandMarkProps) {
  const boxSize =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-11 h-11 rounded-xl' : 'w-9 h-9 rounded-xl';
  const svgSize = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';
  const titleSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <span
        className={`${boxSize} bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 flex items-center justify-center shadow-md shadow-indigo-500/25 shrink-0`}
      >
        <svg
          viewBox="0 0 40 40"
          className={svgSize}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M20 4L34 9.5V20.5C34 28.8 28.1 34.9 20 37.2C11.9 34.9 6 28.8 6 20.5V9.5L20 4Z"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M14 14H26M14 20H23M14 26H26M14 14V26"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="26.5" cy="20" r="2.1" fill="#34D399" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${titleSize} ${
            onDark ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
        >
          E-Finance{' '}
          <span className="bg-gradient-to-r from-indigo-500 to-blue-500 bg-clip-text text-transparent">
            Rwanda
          </span>
        </span>
        {subtitle && (
          <span
            className={`text-[10px] font-medium mt-0.5 ${
              onDark ? 'text-indigo-200' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
