import React from 'react';
import academyWarmImg from '../assets/images/anime_academy_warm_1796997511077.jpg';
import floatingLibraryImg from '../assets/images/anime_floating_library_1796997510363.jpg';
import languageStudioImg from '../assets/images/anime_language_studio_1796997511688.jpg';
import type { MascotCharacterId } from '../shared/types';
import { MascotSprite } from './AnimeMascotSystem';

export type WorkspaceEnvironment =
  | 'discover'
  | 'dictionary'
  | 'grammar'
  | 'vocabulary'
  | 'speaking'
  | 'writing'
  | 'library';

const ENV_META: Record<
  WorkspaceEnvironment,
  {
    image: string;
    tintClass: string;
    accentHex: string;
    secondaryHex: string;
    alt: string;
  }
> = {
  discover: {
    image: academyWarmImg,
    tintClass: 'from-[#FFFDF7]/92 via-[#FFFDF7]/85 to-[#FFFDF7] dark:from-[#0F1221]/92 dark:via-[#0F1221]/85 dark:to-[#0F1221]',
    accentHex: '#FF5A5F',
    secondaryHex: '#FFB703',
    alt: 'Serene Japanese academy courtyard at warm golden hour',
  },
  dictionary: {
    image: floatingLibraryImg,
    tintClass: 'from-[#F5F3FF]/92 via-[#FFFDF7]/88 to-[#FFFDF7] dark:from-[#121028]/92 dark:via-[#0F1221]/88 dark:to-[#0F1221]',
    accentHex: '#6D28D9',
    secondaryHex: '#A78BFA',
    alt: 'Floating twilight library illuminated with warm study lamps',
  },
  grammar: {
    image: languageStudioImg,
    tintClass: 'from-[#F5F3FF]/94 via-[#FFFDF7]/90 to-[#FFFDF7] dark:from-[#0F1326]/92 dark:via-[#0F1221]/88 dark:to-[#0F1221]',
    accentHex: '#6D28D9',
    secondaryHex: '#06B6D4',
    alt: 'Interactive twilight language laboratory window view',
  },
  vocabulary: {
    image: academyWarmImg,
    tintClass: 'from-[#FFF1F2]/88 via-[#FFFDF7]/90 to-[#FFFDF7] dark:from-[#1A1221]/90 dark:via-[#0F1221]/88 dark:to-[#0F1221]',
    accentHex: '#FF5A5F',
    secondaryHex: '#10B981',
    alt: 'Floating word garden bathed in warm sunlit air',
  },
  speaking: {
    image: languageStudioImg,
    tintClass: 'from-[#ECFEFF]/90 via-[#FFFDF7]/90 to-[#FFFDF7] dark:from-[#0C1926]/92 dark:via-[#0F1221]/88 dark:to-[#0F1221]',
    accentHex: '#0891B2',
    secondaryHex: '#06B6D4',
    alt: 'Peaceful twilight conversation study corner',
  },
  writing: {
    image: languageStudioImg,
    tintClass: 'from-[#FDF2F8]/90 via-[#FFFDF7]/90 to-[#FFFDF7] dark:from-[#1D1126]/92 dark:via-[#0F1221]/88 dark:to-[#0F1221]',
    accentHex: '#DB2777',
    secondaryHex: '#8B5CF6',
    alt: 'Creative study desk overlooking evening city lights',
  },
  library: {
    image: floatingLibraryImg,
    tintClass: 'from-[#FFFBEB]/88 via-[#FFFDF7]/90 to-[#FFFDF7] dark:from-[#161329]/90 dark:via-[#0F1221]/88 dark:to-[#0F1221]',
    accentHex: '#D97706',
    secondaryHex: '#6D28D9',
    alt: 'Magical collection of floating bookshelves and lanterns',
  },
};

/**
 * Ambient atmospheric backdrop layer for any SIMPS AI workspace.
 * Always keeps text contrast crystal clear and yields automatically in minimal mode.
 */
export const AnimeEnvironmentLayer: React.FC<{
  environment: WorkspaceEnvironment;
  className?: string;
}> = ({ environment, className = '' }) => {
  const meta = ENV_META[environment] || ENV_META.discover;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden [.theme-minimal_&]:hidden ${className}`}
    >
      <img
        src={meta.image}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover opacity-20 dark:opacity-25 [.theme-anime_&]:opacity-32 transition-opacity duration-500"
      />
      <div className={`absolute inset-0 bg-gradient-to-b ${meta.tintClass}`} />
      <svg
        viewBox="0 0 800 320"
        fill="none"
        className="absolute inset-x-0 top-0 w-full h-56 opacity-45"
        preserveAspectRatio="none"
      >
        <circle cx="110" cy="70" r="68" fill={meta.accentHex} fillOpacity="0.08" />
        <circle cx="690" cy="85" r="84" fill={meta.secondaryHex} fillOpacity="0.08" />
        <circle cx="240" cy="54" r="3" fill={meta.accentHex} className="simps-float-slow" />
        <circle cx="560" cy="48" r="3.5" fill={meta.secondaryHex} className="simps-float-slow" />
        <path
          d="M420 26L422 31L427 33L422 35L420 40L418 35L413 33L418 31L420 26Z"
          fill={meta.secondaryHex}
          fillOpacity="0.5"
          className="simps-petal-drift"
        />
      </svg>
    </div>
  );
};

export const SimpsLoadingState: React.FC<{
  headline?: string;
  subtitle?: string;
  mascot?: MascotCharacterId;
  accentHex?: string;
}> = ({
  headline = 'Preparing your word discovery...',
  subtitle = 'Gathering verified meaning, Tamil nuance, pronunciation, and real examples.',
  mascot = 'word_explorer',
  accentHex = '#6D28D9',
}) => {
  return (
    <section
      aria-live="polite"
      className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-6 py-10 flex flex-col items-center text-center gap-4"
    >
      <div className="relative flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-20"
          style={{ backgroundColor: accentHex }}
        />
        <MascotSprite
          character={mascot}
          expression="thinking"
          pose="reading"
          animationState="think"
          className="relative w-24 h-28"
        />
      </div>

      {/* Assembling word tokens shimmer */}
      <div className="flex items-center justify-center gap-2" aria-hidden="true">
        {[0, 1, 2, 3].map((idx) => (
          <span
            key={idx}
            className="h-1.5 w-6 rounded-full simps-wave-bar"
            style={{
              backgroundColor: idx % 2 === 0 ? accentHex : '#FF5A5F',
              animationDelay: `${idx * 140}ms`,
              opacity: 0.78,
            }}
          />
        ))}
      </div>

      <div className="space-y-1 max-w-md">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{headline}</h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{subtitle}</p>
      </div>
    </section>
  );
};

export type EmptySceneVariant =
  | 'bookshelf'
  | 'magnifying_glass'
  | 'quiet_library'
  | 'begin_journey';

export const SimpsEmptyState: React.FC<{
  variant: EmptySceneVariant;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ variant, title, description, action }) => {
  const mascotByVariant: Record<
    EmptySceneVariant,
    { id: MascotCharacterId; pose: 'reading' | 'pointing' | 'holding_book' | 'celebrating'; expr: 'happy' | 'thinking' | 'explaining' }
  > = {
    bookshelf: { id: 'story_weaver', pose: 'holding_book', expr: 'happy' },
    magnifying_glass: { id: 'word_explorer', pose: 'pointing', expr: 'explaining' },
    quiet_library: { id: 'simps_sensei', pose: 'reading', expr: 'thinking' },
    begin_journey: { id: 'curious_scholar', pose: 'celebrating', expr: 'happy' },
  };
  const cfg = mascotByVariant[variant];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 sm:p-10 text-center">
      <div className="mx-auto max-w-lg flex flex-col items-center gap-4">
        <div className="relative flex items-center justify-center gap-3">
          {variant === 'bookshelf' && (
            <svg viewBox="0 0 90 90" className="w-16 h-16 shrink-0" aria-hidden="true">
              <rect x="10" y="14" width="70" height="62" rx="10" fill="var(--bg-subtle)" stroke="var(--border-subtle)" strokeWidth="2.5" />
              <line x1="16" y1="42" x2="74" y2="42" stroke="var(--border-subtle)" strokeWidth="2.5" />
              <line x1="16" y1="64" x2="74" y2="64" stroke="var(--border-subtle)" strokeWidth="2.5" />
              <rect x="20" y="21" width="9" height="21" rx="2" fill="#6D28D9" />
              <rect x="31" y="24" width="8" height="18" rx="2" fill="#FF5A5F" />
              <path d="M58 20L60 25L65 27L60 29L58 34L56 29L51 27L56 25L58 20Z" fill="#FFB703" />
            </svg>
          )}
          {variant === 'magnifying_glass' && (
            <svg viewBox="0 0 90 90" className="w-16 h-16 shrink-0" aria-hidden="true">
              <circle cx="40" cy="40" r="22" fill="var(--accent-soft)" stroke="#6D28D9" strokeWidth="4" />
              <line x1="56" y1="56" x2="74" y2="74" stroke="#141933" strokeWidth="6" strokeLinecap="round" />
              <path d="M32 38H48M32 45H43" stroke="#6D28D9" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          )}
          <MascotSprite
            character={cfg.id}
            expression={cfg.expr}
            pose={cfg.pose}
            animationState={variant === 'begin_journey' ? 'wave' : 'idle'}
            className="w-24 h-28"
          />
        </div>

        <div className="space-y-1.5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            {title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
        </div>

        {action && <div className="pt-1 flex flex-wrap justify-center gap-2.5">{action}</div>}
      </div>
    </section>
  );
};
