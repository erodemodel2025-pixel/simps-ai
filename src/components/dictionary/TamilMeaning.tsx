import React from 'react';

interface TamilMeaningProps {
  tamilMeaning: string;
  tamilSimpleExplanation?: string;
  tamilNeedsReview?: boolean;
}

export const TamilMeaning: React.FC<TamilMeaningProps> = ({
  tamilMeaning,
  tamilSimpleExplanation,
  tamilNeedsReview,
}) => {
  if (!tamilMeaning) return null;

  const cleanPrimaryTamil = tamilMeaning
    .trim()
    .replace(/^\d+\.\s*/, '')
    .split(/\s*·\s*2\.\s*/)[0]
    .trim();

  const showExplanation =
    Boolean(tamilSimpleExplanation) &&
    !/configure server ai key/i.test(tamilSimpleExplanation || '') &&
    tamilSimpleExplanation!.trim() !== cleanPrimaryTamil;

  return (
    <section
      aria-label="Tamil Meaning"
      className="border-y border-[var(--border-subtle)] bg-[var(--bg-subtle)]/45 px-4 sm:px-5 py-4 space-y-1.5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
          தமிழ் பொருள் · Tamil Meaning
        </h3>
        {tamilNeedsReview && (
          <span className="text-[11px] text-amber-700 dark:text-amber-300">
            Contextual Tamil equivalent
          </span>
        )}
      </div>

      <p className="font-tamil text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
        {cleanPrimaryTamil}
      </p>

      {showExplanation && (
        <p className="font-tamil text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
          {tamilSimpleExplanation}
        </p>
      )}
    </section>
  );
};
