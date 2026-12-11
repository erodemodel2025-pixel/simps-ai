import React, { useId } from 'react';

interface SimpsMarkProps {
  className?: string;
  animated?: boolean;
}

export const SimpsMark: React.FC<SimpsMarkProps> = ({ className = 'w-9 h-9', animated = false }) => {
  const gradId = useId();
  const sparkGradId = useId();

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="18" fill="#141933" />
      <rect
        x="2.5"
        y="2.5"
        width="59"
        height="59"
        rx="15.5"
        stroke="white"
        strokeOpacity="0.1"
        strokeWidth="1.5"
      />
      {/* Fluid S-ribbon combining book spine & spark path */}
      <path
        d="M42.5 18.5C42.5 14.9 37.8 12.5 31.8 12.5C24.8 12.5 20 16.3 20 21.4C20 27.1 25.7 29.4 32.5 31.4C39.2 33.4 44 35.8 44 41.8C44 47.4 38.4 51.5 30.8 51.5C23.8 51.5 19.2 48.3 18.5 43.8"
        stroke={`url(#${gradId})`}
        strokeWidth="6.5"
        strokeLinecap="round"
        className={animated ? 'transition-transform duration-500' : ''}
      />
      {/* Four-point linguistic spark */}
      <path
        d="M47 12.5L49.2 18L54.7 20.2L49.2 22.4L47 27.9L44.8 22.4L39.3 20.2L44.8 18L47 12.5Z"
        fill={`url(#${sparkGradId})`}
      />
      <circle cx="17" cy="48" r="3" fill="#10B981" />
      <defs>
        <linearGradient id={gradId} x1="18" y1="13" x2="45" y2="51" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF5A5F" />
          <stop offset="0.52" stopColor="#6D28D9" />
          <stop offset="1" stopColor="#06B6D4" />
        </linearGradient>
        <linearGradient id={sparkGradId} x1="40" y1="12" x2="54" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFB703" />
          <stop offset="1" stopColor="#FFEDD5" />
        </linearGradient>
      </defs>
    </svg>
  );
};

interface SimpsLogoProps {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
  showTagline?: boolean;
}

export const SimpsLogo: React.FC<SimpsLogoProps> = ({
  size = 'md',
  light = false,
  showTagline = false,
}) => {
  const markSize = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-8 h-8';
  const textSize =
    size === 'sm'
      ? 'text-base sm:text-lg'
      : size === 'lg'
        ? 'text-2xl sm:text-3xl'
        : 'text-lg sm:text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <SimpsMark className={`${markSize} shrink-0`} />
      <span className="inline-flex flex-col leading-none text-left">
        <span
          className={`font-display font-extrabold tracking-tight whitespace-nowrap ${textSize} ${
            light ? 'text-white' : 'text-[#141933] dark:text-white'
          }`}
        >
          SIMPS{' '}
          <span className="text-[#6D28D9] dark:text-[#A78BFA]">AI</span>
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 text-[10px] font-medium tracking-wide whitespace-nowrap ${
              light ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            There is a word for that.
          </span>
        )}
      </span>
    </span>
  );
};
