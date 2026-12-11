import React from 'react';
import type { AntonymItem, SmartAlternativeWord } from '../../shared/types';

interface RelatedWordsProps {
  antonyms: AntonymItem[];
  hasDirectAntonyms: boolean;
  antonymsNote?: string;
  relatedWords?: string[];
  synonymWords?: string[];
  alternatives?: SmartAlternativeWord[];
  spellingSuggestions?: { word: string; hint: string }[];
  onSelectWord: (word: string) => void;
}

export const RelatedWords: React.FC<RelatedWordsProps> = ({
  antonyms,
  hasDirectAntonyms,
  antonymsNote,
  relatedWords = [],
  synonymWords = [],
  alternatives = [],
  spellingSuggestions = [],
  onSelectWord,
}) => {
  const uniqueAntonyms = antonyms
    .filter(
      (item, idx, arr) =>
        arr.findIndex((other) => other.word.toLowerCase() === item.word.toLowerCase()) === idx
    )
    .slice(0, 6);

  const excludeSet = new Set([
    ...synonymWords.map((w) => w.toLowerCase()),
    ...uniqueAntonyms.map((a) => a.word.toLowerCase()),
  ]);

  const cleanRelated = Array.from(new Set(relatedWords))
    .filter((w) => w && !excludeSet.has(w.toLowerCase()))
    .slice(0, 6);

  const hasOpposites = uniqueAntonyms.length > 0;
  const hasAlternatives = alternatives.length > 0 || spellingSuggestions.length > 0;

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#FF5A5F]">
          Opposite Words
        </h3>

        {hasOpposites ? (
          <div className="flex flex-wrap gap-2">
            {uniqueAntonyms.map((ant) => (
              <button
                key={ant.word}
                type="button"
                title={ant.differenceNote || ant.tamilMeaning || `Explore ${ant.word}`}
                onClick={() => onSelectWord(ant.word)}
                className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#FF5A5F] hover:text-[#FF5A5F] transition-colors"
              >
                {ant.word}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {hasDirectAntonyms === false || !antonymsNote
              ? 'No direct single-word opposite.'
              : antonymsNote}
          </p>
        )}
      </div>

      {cleanRelated.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Related Concepts
          </h3>
          <div className="flex flex-wrap gap-2">
            {cleanRelated.map((rel) => (
              <button
                key={rel}
                type="button"
                onClick={() => onSelectWord(rel)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
              >
                {rel}
              </button>
            ))}
          </div>
        </div>
      )}

      {hasAlternatives && (
        <div className="space-y-2.5 pt-1">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Other Words You Might Mean
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {alternatives.slice(0, 4).map((alt) => (
              <button
                key={alt.word}
                type="button"
                onClick={() => onSelectWord(alt.word)}
                className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-left hover:border-[var(--accent-primary)] transition-colors space-y-1"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {alt.word}
                  </span>
                  {alt.partOfSpeech && (
                    <span className="text-[11px] text-[var(--text-muted)]">{alt.partOfSpeech}</span>
                  )}
                </div>
                {alt.tamilMeaning && (
                  <p className="font-tamil text-xs font-medium text-[var(--accent-primary)]">
                    {alt.tamilMeaning}
                  </p>
                )}
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                  {alt.differenceNote}
                </p>
              </button>
            ))}

            {spellingSuggestions.slice(0, 2).map((sp) => (
              <button
                key={`sp-${sp.word}`}
                type="button"
                onClick={() => onSelectWord(sp.word)}
                className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-left hover:border-[var(--accent-primary)] transition-colors space-y-0.5"
              >
                <span className="font-display text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  {sp.word}
                </span>
                <p className="text-xs text-[var(--text-muted)]">{sp.hint}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
