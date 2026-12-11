import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Loader2, Sparkles } from 'lucide-react';
import type {
  MascotCharacterId,
  MultipleMeaningItem,
  WordAssistantResponse,
  WordAssistantStyle,
  WordExplorationResult,
} from '../../shared/types';
import { MascotSprite } from '../AnimeMascotSystem';

interface ExpandableMeaningsProps {
  word: string;
  primaryWord: WordExplorationResult;
  mascotId: MascotCharacterId;
  activeHelperStyle: WordAssistantStyle | null;
  helperResponse: WordAssistantResponse | null;
  helperLoading: boolean;
  helperError: string;
  onSelectHelper: (style: WordAssistantStyle) => void;
  onSelectWord: (word: string) => void;
}

const GUIDE_MODES: { id: WordAssistantStyle; label: string }[] = [
  { id: 'simple', label: 'Simple' },
  { id: 'professor', label: 'Advanced' },
  { id: 'tamil', label: 'தமிழ்' },
  { id: 'tanglish', label: 'Tanglish' },
  { id: 'funny', label: 'Memory Trick' },
];

export const ExpandableMeanings: React.FC<ExpandableMeaningsProps> = ({
  word,
  primaryWord,
  mascotId,
  activeHelperStyle,
  helperResponse,
  helperLoading,
  helperError,
  onSelectHelper,
  onSelectWord,
}) => {
  const [otherMeaningsOpen, setOtherMeaningsOpen] = useState(false);
  const [wordDnaOpen, setWordDnaOpen] = useState(false);

  const secondaryMeanings: MultipleMeaningItem[] = (primaryWord.multipleMeanings || []).slice(1);
  const hasMultipleMeanings = secondaryMeanings.length > 0;

  const hasWordDna =
    Boolean(primaryWord.etymology) ||
    Boolean(primaryWord.wordRoots && primaryWord.wordRoots.length > 0) ||
    Boolean(primaryWord.prefixesAndSuffixes?.prefixes?.length) ||
    Boolean(primaryWord.prefixesAndSuffixes?.suffixes?.length) ||
    Boolean(primaryWord.wordFamily && primaryWord.wordFamily.length > 0) ||
    Boolean(primaryWord.collocations && primaryWord.collocations.length > 0) ||
    Boolean(primaryWord.commonMistakes) ||
    Boolean(primaryWord.usageNotes);

  // Instant simple preview values even before user taps Advanced / Tamil / Memory Trick
  const instantSimpleMeaning =
    primaryWord.englishMeaning?.trim() || `${word} (${primaryWord.partOfSpeech})`;
  const instantExample = primaryWord.examples?.[0]?.sentence || '';
  const instantTamilNote =
    primaryWord.tamilSimpleExplanation &&
    !/configure server ai key/i.test(primaryWord.tamilSimpleExplanation)
      ? primaryWord.tamilSimpleExplanation
      : primaryWord.tamilMeaning;

  const showAssistantData = Boolean(activeHelperStyle && helperResponse && !helperLoading);

  return (
    <div className="space-y-4">
      {/* 1. AI Word Guide (Simple default + Advanced / Tamil / Memory Trick toggles) */}
      <section
        aria-label="AI Word Guide"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-primary)]">
              Understand It Deeper
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Explanation mode">
            {GUIDE_MODES.map((mode) => {
              const isSelected =
                activeHelperStyle === mode.id || (!activeHelperStyle && mode.id === 'simple');
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onSelectHelper(mode.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {helperLoading ? (
          <div className="flex items-center gap-2 py-2 text-xs text-[var(--text-muted)]">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]" />
            <span>Preparing tailored guide for {word}...</span>
          </div>
        ) : helperError ? (
          <p className="text-xs text-[var(--text-muted)]">{helperError}</p>
        ) : showAssistantData && helperResponse ? (
          <div className="grid gap-3 sm:grid-cols-2 rounded-xl bg-[var(--bg-subtle)] p-4">
            <div className="space-y-1.5 sm:col-span-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                {helperResponse.title}
              </p>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed max-w-[65ch]">
                {helperResponse.simpleMeaning || helperResponse.content}
              </p>
              {helperResponse.simpleMeaning &&
                helperResponse.content &&
                helperResponse.content !== helperResponse.simpleMeaning && (
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
                    {helperResponse.content}
                  </p>
                )}
            </div>

            {helperResponse.tamilExplanation && (
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  தமிழ் விளக்கம்
                </p>
                <p className="font-tamil text-sm text-[var(--text-primary)] leading-relaxed">
                  {helperResponse.tamilExplanation}
                </p>
              </div>
            )}

            {helperResponse.memoryTrick && (
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Memory Trick
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {helperResponse.memoryTrick}
                </p>
              </div>
            )}

            {helperResponse.examples?.[0] && (
              <div className="sm:col-span-2 border-t border-[var(--border-subtle)] pt-2.5 text-xs text-[var(--text-secondary)]">
                <span className="font-bold text-[var(--text-primary)]">Example: </span>
                {helperResponse.examples[0]}
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 rounded-xl bg-[var(--bg-subtle)] p-4">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Simple Meaning
              </p>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                {instantSimpleMeaning}
              </p>
            </div>
            {instantTamilNote && (
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  தமிழ் விளக்கம்
                </p>
                <p className="font-tamil text-sm text-[var(--text-primary)] leading-relaxed">
                  {instantTamilNote}
                </p>
              </div>
            )}
            {instantExample && (
              <div className="sm:col-span-2 border-t border-[var(--border-subtle)] pt-2.5 text-xs text-[var(--text-secondary)]">
                <span className="font-bold text-[var(--text-primary)]">Clear Example: </span>
                &ldquo;{instantExample}&rdquo;
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Explore Other Meanings (Only when polysemous / multiple senses exist) */}
      {hasMultipleMeanings && (
        <section
          aria-label="Other meanings"
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setOtherMeaningsOpen((v) => !v)}
            aria-expanded={otherMeaningsOpen}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
              <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                Explore other meanings ({secondaryMeanings.length})
              </span>
            </div>
            {otherMeaningsOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            )}
          </button>

          {otherMeaningsOpen && (
            <div className="border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] px-5 py-2">
              {secondaryMeanings.map((sense, i) => (
                <div key={`${sense.senseLabel}-${i}`} className="py-3.5 space-y-1">
                  <p className="text-xs text-[var(--text-muted)]">
                    <span className="font-bold text-[var(--accent-primary)]">
                      {sense.senseLabel}
                    </span>{' '}
                    · <span className="capitalize">{sense.partOfSpeech}</span>
                  </p>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    {sense.englishMeaning}
                  </p>
                  {sense.tamilMeaning && !/verified english definition/i.test(sense.tamilMeaning) && (
                    <p className="font-tamil text-xs text-[var(--text-secondary)]">
                      {sense.tamilMeaning}
                    </p>
                  )}
                  {sense.example && (
                    <p className="text-xs italic text-[var(--text-muted)]">
                      &ldquo;{sense.example}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3. Word Origin, Family, Collocations & Common Mistakes (Only when verified data exists) */}
      {hasWordDna && (
        <section
          aria-label="Word DNA and usage notes"
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setWordDnaOpen((v) => !v)}
            aria-expanded={wordDnaOpen}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <div className="flex items-center gap-3">
              <MascotSprite
                character={mascotId}
                expression="explaining"
                pose="pointing"
                className="w-9 h-10 shrink-0"
              />
              <div>
                <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Word DNA, Family &amp; Usage Tips
                </span>
                <p className="text-xs text-[var(--text-muted)]">
                  Roots, common word pairs, and mistakes to avoid
                </p>
              </div>
            </div>
            {wordDnaOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            )}
          </button>

          {wordDnaOpen && (
            <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-5 py-5 space-y-5">
              {primaryWord.etymology && (
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Origin
                  </h4>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed max-w-[65ch]">
                    {primaryWord.etymology}
                  </p>
                </div>
              )}

              {((primaryWord.wordRoots && primaryWord.wordRoots.length > 0) ||
                (primaryWord.prefixesAndSuffixes?.prefixes?.length || 0) > 0 ||
                (primaryWord.prefixesAndSuffixes?.suffixes?.length || 0) > 0) && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0891B2]">
                    Root Breakdown
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(primaryWord.prefixesAndSuffixes?.prefixes || []).map((pre) => (
                      <div
                        key={`pre-${pre}`}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5"
                      >
                        <div className="text-[10px] font-bold uppercase text-[#0891B2]">Prefix</div>
                        <div className="text-xs font-bold text-[var(--text-primary)]">{pre}</div>
                      </div>
                    ))}
                    {(primaryWord.wordRoots || []).map((root) => (
                      <div
                        key={`root-${root}`}
                        className="rounded-xl border border-[var(--accent-primary)]/35 bg-[var(--accent-soft)] px-3 py-1.5"
                      >
                        <div className="text-[10px] font-bold uppercase text-[var(--accent-primary)]">
                          Root
                        </div>
                        <div className="text-xs font-bold text-[var(--text-primary)]">{root}</div>
                      </div>
                    ))}
                    {(primaryWord.prefixesAndSuffixes?.suffixes || []).map((suf) => (
                      <div
                        key={`suf-${suf}`}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5"
                      >
                        <div className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                          Suffix
                        </div>
                        <div className="text-xs font-bold text-[var(--text-primary)]">{suf}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {primaryWord.collocations && primaryWord.collocations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Common Phrases
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {primaryWord.collocations.map((col) => (
                      <span
                        key={col}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {primaryWord.wordFamily && primaryWord.wordFamily.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Word Family
                  </h4>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {primaryWord.wordFamily.map((wf) => (
                      <button
                        key={wf.form}
                        type="button"
                        onClick={() => onSelectWord(wf.form)}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-left hover:border-[var(--accent-primary)] transition-colors space-y-0.5"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                            {wf.form}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {wf.partOfSpeech}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">{wf.meaning}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(primaryWord.commonMistakes || primaryWord.usageNotes) && (
                <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Usage &amp; Common Mistakes
                  </h4>
                  {primaryWord.commonMistakes && (
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      {primaryWord.commonMistakes}
                    </p>
                  )}
                  {primaryWord.usageNotes && (
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {primaryWord.usageNotes}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
