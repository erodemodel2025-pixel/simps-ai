import React, { useState } from 'react';
import type { SynonymItem } from '../../shared/types';

interface SynonymListProps {
  synonyms: SynonymItem[];
  onSelectWord: (word: string) => void;
}

export const SynonymList: React.FC<SynonymListProps> = ({ synonyms, onSelectWord }) => {
  const [showNuance, setShowNuance] = useState(false);

  // Deduplicate and display 3-5 clean curated synonyms
  const uniqueSynonyms = synonyms.filter(
    (item, idx, arr) =>
      arr.findIndex((other) => other.word.toLowerCase() === item.word.toLowerCase()) === idx
  );

  if (uniqueSynonyms.length === 0) return null;

  const visible = uniqueSynonyms.slice(0, 5);
  const hasRealDistinctions = visible.some(
    (s) =>
      s.usageDifference &&
      !/check sentence context before swapping directly/i.test(s.usageDifference)
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
          Similar Words
        </h3>
        {hasRealDistinctions && (
          <button
            type="button"
            onClick={() => setShowNuance((v) => !v)}
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            {showNuance ? 'Hide notes' : 'Show differences'}
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {visible.map((syn) => (
          <button
            key={syn.word}
            type="button"
            title={syn.usageDifference || syn.tamilMeaning || `Explore ${syn.word}`}
            onClick={() => onSelectWord(syn.word)}
            className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
          >
            {syn.word}
          </button>
        ))}
      </div>

      {showNuance && (
        <ul className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-xs text-[var(--text-secondary)]">
          {visible.map((syn) => (
            <li key={syn.word}>
              <span className="font-bold text-[var(--text-primary)]">{syn.word}:</span>{' '}
              {syn.tamilMeaning ? `${syn.tamilMeaning} — ` : ''}
              {syn.usageDifference}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
