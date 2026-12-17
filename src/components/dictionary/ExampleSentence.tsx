import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, Plus, Volume2 } from 'lucide-react';
import { playAudioOrSpeak } from '../../lib/speech';
import type { ExampleSentenceItem } from '../../shared/types';
import { highlightTargetWord } from './highlightWord';

interface ExampleSentenceProps {
  word: string;
  examples: ExampleSentenceItem[];
  enriching?: boolean;
  moreExamplesLoading: boolean;
  examplesNotice?: string;
  onLoadMoreExamples: () => void;
}

export const ExampleSentence: React.FC<ExampleSentenceProps> = ({
  word,
  examples,
  enriching,
  moreExamplesLoading,
  examplesNotice,
  onLoadMoreExamples,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (examples.length === 0) {
    return (
      <section aria-label="Example Sentence" className="theme-surface-card p-5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Example
          </h3>
          <button
            type="button"
            disabled={moreExamplesLoading}
            onClick={onLoadMoreExamples}
            className="text-xs font-bold text-[var(--accent-primary)] hover:underline disabled:opacity-50"
          >
            {moreExamplesLoading ? 'Creating...' : '+ Generate example'}
          </button>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          Tap &ldquo;+ Generate example&rdquo; to see {word} used naturally in a sentence.
        </p>
      </section>
    );
  }

  const primaryExample = examples[0];
  const secondaryExamples = examples.slice(1, 6);

  return (
    <section
      aria-label="Example Sentence"
      className="theme-surface-card p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Example in Context
          </h3>
          {enriching && (
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--accent-primary)]">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Refining</span>
            </span>
          )}
        </div>
        {secondaryExamples.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
          >
            <span>
              {expanded
                ? 'Show fewer'
                : `Show ${secondaryExamples.length} more`}
            </span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      {/* Primary Hero Example */}
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-base sm:text-lg font-medium text-[var(--text-primary)] leading-relaxed">
            &ldquo;{highlightTargetWord(primaryExample.sentence, word)}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => void playAudioOrSpeak(primaryExample.sentence, undefined, { rate: 'normal' })}
            aria-label="Listen to primary example sentence"
            title="Listen to sentence"
            className="theme-control inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
        </div>
        {(primaryExample.tamilTranslation || primaryExample.usageExplanation) && (
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            <span className="font-semibold text-[var(--accent-primary)]">Meaning: </span>
            {primaryExample.tamilTranslation ? (
              <span className="font-tamil">{primaryExample.tamilTranslation}</span>
            ) : (
              primaryExample.usageExplanation
            )}
          </p>
        )}
      </div>

      {/* Progressive Disclosure Additional Examples */}
      {expanded && (
        <div className="border-t border-[var(--border-subtle)] pt-4 space-y-3.5">
          {secondaryExamples.map((ex, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
                  <span className="mr-2 font-mono text-xs text-[var(--text-muted)]">0{idx + 2}.</span>
                  {highlightTargetWord(ex.sentence, word)}
                </p>
                <button
                  type="button"
                  onClick={() => void playAudioOrSpeak(ex.sentence, undefined, { rate: 'normal' })}
                  aria-label={`Listen to example sentence ${idx + 2}`}
                  title="Listen to sentence"
                  className="theme-control inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
                >
                  <Volume2 className="h-3 w-3" />
                </button>
              </div>
              {ex.tamilTranslation && (
                <p className="pl-7 font-tamil text-xs text-[var(--accent-primary)] leading-relaxed">
                  {ex.tamilTranslation}
                </p>
              )}
            </div>
          ))}

          <div className="pt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={moreExamplesLoading}
              onClick={onLoadMoreExamples}
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{moreExamplesLoading ? 'Adding sentence...' : 'Load fresh sentence'}</span>
            </button>
            {examplesNotice && <span className="text-xs text-[var(--text-muted)]">{examplesNotice}</span>}
          </div>
        </div>
      )}
    </section>
  );
};
