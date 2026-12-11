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
      className="rounded-2xl bg-[var(--accent-soft)]/55 border border-[var(--accent-primary)]/20 p-5 sm:p-6 space-y-2"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
          தமிழ் பொருள்
        </h3>
        {tamilNeedsReview && (
          <span className="text-[11px] text-amber-700 dark:text-amber-300">
            Contextual Tamil equivalent
          </span>
        )}
      </div>

      <p className="font-tamil text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-snug">
        {cleanPrimaryTamil}
      </p>

      {showExplanation && (
        <p className="font-tamil text-sm text-[var(--text-secondary)] leading-relaxed max-w-[60ch]">
          {tamilSimpleExplanation}
        </p>
      )}
    </section>
  );
};
