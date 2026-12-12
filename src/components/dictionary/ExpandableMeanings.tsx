import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  GitBranch,
  History,
  Layers,
  Loader2,
  Mic,
  ShieldCheck,
} from 'lucide-react';
import type {
  MultipleMeaningItem,
  WordAssistantResponse,
  WordAssistantStyle,
  WordExplorationResult,
} from '../../shared/types';

interface ExpandableMeaningsProps {
  word: string;
  primaryWord: WordExplorationResult;
  section?: 'additional' | 'advanced' | 'all';
  activeHelperStyle?: WordAssistantStyle | null;
  helperResponse?: WordAssistantResponse | null;
  helperLoading?: boolean;
  helperError?: string;
  onSelectHelper?: (style: WordAssistantStyle) => void;
  onSelectWord: (word: string) => void;
  onOpenPronunciationStudio?: () => void;
}

const GUIDE_MODES: { id: WordAssistantStyle; label: string }[] = [
  { id: 'simple', label: 'Simple' },
  { id: 'professor', label: 'Advanced' },
  { id: 'tamil', label: 'தமிழ்' },
  { id: 'tanglish', label: 'Tanglish' },
  { id: 'funny', label: 'Memory Trick' },
];

const CONTEXT_DOMAIN_FILTERS = [
  'All Contexts',
  'Conversational English',
  'Academic English',
  'Business English',
  'Scientific English',
  'Literary English',
] as const;

export const ExpandableMeanings: React.FC<ExpandableMeaningsProps> = ({
  word,
  primaryWord,
  section = 'all',
  activeHelperStyle = null,
  helperResponse = null,
  helperLoading = false,
  helperError = '',
  onSelectHelper,
  onSelectWord,
  onOpenPronunciationStudio,
}) => {
  const [otherMeaningsOpen, setOtherMeaningsOpen] = useState(
    (primaryWord.multipleMeanings?.length || 0) > 1 && (primaryWord.multipleMeanings?.length || 0) <= 3
  );
  const [collocationsOpen, setCollocationsOpen] = useState(false);
  const [etymologyOpen, setEtymologyOpen] = useState(false);
  const [relatedOpen, setRelatedOpen] = useState(false);
  const [aiGuideOpen, setAiGuideOpen] = useState(false);
  const [selectedContextFilter, setSelectedContextFilter] = useState<string>('All Contexts');

  const secondaryMeanings: MultipleMeaningItem[] = (primaryWord.multipleMeanings || []).slice(1);
  const hasAdditionalPos = (primaryWord.allPartsOfSpeech || []).length > 1;
  const hasMultipleMeanings = secondaryMeanings.length > 0 || hasAdditionalPos;

  const contextualList = primaryWord.contextualMeanings || [];
  const filteredContextual =
    selectedContextFilter === 'All Contexts'
      ? contextualList
      : contextualList.filter((c) =>
          c.context.toLowerCase().includes(selectedContextFilter.split(' ')[0].toLowerCase())
        );

  const hasCollocationsAndUsage =
    Boolean(primaryWord.collocations?.length) ||
    Boolean(primaryWord.registerInfo) ||
    Boolean(primaryWord.regionalVariations?.length) ||
    Boolean(primaryWord.usageLabels?.length) ||
    contextualList.length > 0 ||
    Boolean(primaryWord.commonMistakes) ||
    Boolean(primaryWord.usageNotes);

  const hasEtymology = Boolean(primaryWord.etymology?.trim());

  const hasRelatedAndMorphology =
    Boolean(primaryWord.wordFamily?.length) ||
    Boolean(primaryWord.wordRoots?.length) ||
    Boolean(primaryWord.prefixesAndSuffixes?.prefixes?.length) ||
    Boolean(primaryWord.prefixesAndSuffixes?.suffixes?.length) ||
    Boolean(primaryWord.derivedWords?.length) ||
    Boolean(primaryWord.confusedWords?.length) ||
    Boolean(primaryWord.commonSpellingMistakes?.length);

  const instantSimpleMeaning =
    primaryWord.englishMeaning?.trim() || `${word} (${primaryWord.partOfSpeech})`;
  const instantTamilNote =
    primaryWord.tamilSimpleExplanation &&
    !/configure server ai key/i.test(primaryWord.tamilSimpleExplanation)
      ? primaryWord.tamilSimpleExplanation
      : primaryWord.tamilMeaning;

  const showAssistantData = Boolean(activeHelperStyle && helperResponse && !helperLoading);

  const showAdditionalSection = section === 'all' || section === 'additional';
  const showAdvancedSections = section === 'all' || section === 'advanced';

  const provenanceLabel =
    primaryWord.sourceTiers?.providerTier === 'oxford_verified'
      ? 'Oxford Verified Data (Oxford Dictionaries API — distinct from OED)'
      : primaryWord.sourceTiers?.providerTier === 'simps_ai'
        ? 'SIMPS AI Explanation'
        : 'Verified Dictionary Data';

  return (
    <div className="space-y-4">
      {/* #8: Additional Meanings (Strict Hero Order Item 8) */}
      {showAdditionalSection && hasMultipleMeanings && (
        <section
          aria-label="Additional meanings"
          className="theme-surface-card overflow-hidden"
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
                Additional Meanings
                {secondaryMeanings.length > 0 ? ` (${secondaryMeanings.length})` : ''}
              </span>
            </div>
            {otherMeaningsOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            )}
          </button>

          {otherMeaningsOpen && (
            <div className="border-t border-[var(--border-subtle)] px-5 py-4 space-y-4">
              {secondaryMeanings.length > 0 && (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {secondaryMeanings.map((sense, i) => (
                    <div key={`${sense.senseLabel}-${i}`} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <p className="text-xs text-[var(--text-muted)]">
                        <span className="font-bold text-[var(--accent-primary)]">
                          {sense.senseLabel}
                        </span>{' '}
                        · <span className="italic lowercase">{sense.partOfSpeech}</span>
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

              {hasAdditionalPos && (
                <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Grammatical Categories
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {(primaryWord.allPartsOfSpeech || []).map((posGroup) => (
                      <div
                        key={posGroup.partOfSpeech}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-1"
                      >
                        <p className="text-xs font-bold italic text-[var(--accent-primary)] lowercase">
                          {posGroup.partOfSpeech}
                        </p>
                        {posGroup.definitions.slice(0, 2).map((def, idx) => (
                          <div key={idx} className="space-y-0.5">
                            <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                              {idx + 1}. {def.definition}
                            </p>
                            {def.example && (
                              <p className="text-[11px] italic text-[var(--text-muted)]">
                                “{def.example}”
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* #10: Collocations & Usage (Expandable) */}
      {showAdvancedSections && hasCollocationsAndUsage && (
        <section
          aria-label="Collocations and usage"
          className="theme-surface-card overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setCollocationsOpen((v) => !v)}
            aria-expanded={collocationsOpen}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
              <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                Collocations &amp; Usage
              </span>
            </div>
            {collocationsOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            )}
          </button>

          {collocationsOpen && (
            <div className="border-t border-[var(--border-subtle)] px-5 py-4 space-y-4">
              {primaryWord.collocations && primaryWord.collocations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Common Collocations
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {primaryWord.collocations.map((col) => (
                      <span
                        key={col}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(primaryWord.regionalVariations?.length || primaryWord.usageLabels?.length) ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {primaryWord.regionalVariations && primaryWord.regionalVariations.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Regional Variations
                      </h4>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {primaryWord.regionalVariations
                          .map((rv) => (rv.term ? `${rv.region} (${rv.term}): ${rv.note}` : `${rv.region}: ${rv.note}`))
                          .join(' · ')}
                      </p>
                    </div>
                  )}
                  {primaryWord.usageLabels && primaryWord.usageLabels.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Register &amp; Domain Labels
                      </h4>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {primaryWord.usageLabels.join(' · ')}
                      </p>
                    </div>
                  )}
                </div>
              ) : null}

              {primaryWord.registerInfo && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-1">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                      Formal Register
                    </h4>
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      {primaryWord.registerInfo.formal}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-1">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Conversational Register
                    </h4>
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      {primaryWord.registerInfo.informal}
                    </p>
                  </div>
                </div>
              )}

              {contextualList.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Domain Contexts
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {CONTEXT_DOMAIN_FILTERS.map((ctx) => (
                        <button
                          key={ctx}
                          type="button"
                          onClick={() => setSelectedContextFilter(ctx)}
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            selectedContextFilter === ctx
                              ? 'bg-[var(--accent-primary)] text-white'
                              : 'border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {ctx.replace(' English', '')}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {(filteredContextual.length > 0 ? filteredContextual : contextualList).map((ctx, i) => (
                      <div
                        key={`${ctx.context}-${i}`}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-1"
                      >
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                          {ctx.context}
                        </p>
                        <p className="text-xs text-[var(--text-primary)]">{ctx.explanation}</p>
                        {ctx.samplePhrase && (
                          <p className="text-[11px] italic text-[var(--text-muted)]">
                            &ldquo;{ctx.samplePhrase}&rdquo;
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(primaryWord.commonMistakes || primaryWord.usageNotes) && (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-1">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Usage Tips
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

      {/* #11: Etymology (Expandable) */}
      {showAdvancedSections && hasEtymology && (
        <section aria-label="Etymology" className="theme-surface-card overflow-hidden">
          <button
            type="button"
            onClick={() => setEtymologyOpen((v) => !v)}
            aria-expanded={etymologyOpen}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <History className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
              <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                Etymology &amp; Word Origin
              </span>
            </div>
            {etymologyOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            )}
          </button>

          {etymologyOpen && (
            <div className="border-t border-[var(--border-subtle)] px-5 py-4 space-y-2">
              <p className="text-sm text-[var(--text-primary)] leading-relaxed max-w-[65ch]">
                {primaryWord.etymology}
              </p>
              {primaryWord.dataSourceAttribution && (
                <p className="text-[11px] text-[var(--text-muted)]">
                  Origin note source:{' '}
                  {primaryWord.dataSourceAttribution.etymology === 'verified'
                    ? 'Verified dictionary record'
                    : 'SIMPS AI historical overview'}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* #12: Related Words, Morphology & Attribution (Expandable) */}
      {showAdvancedSections && (hasRelatedAndMorphology || onSelectHelper) && (
        <section
          aria-label="Related words and morphology"
          className="theme-surface-card overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setRelatedOpen((v) => !v)}
            aria-expanded={relatedOpen}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <GitBranch className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
              <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                Related Words, Roots &amp; Word Family
              </span>
            </div>
            {relatedOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            )}
          </button>

          {relatedOpen && (
            <div className="border-t border-[var(--border-subtle)] px-5 py-4 space-y-4">
              {((primaryWord.wordRoots && primaryWord.wordRoots.length > 0) ||
                (primaryWord.prefixesAndSuffixes?.prefixes?.length || 0) > 0 ||
                (primaryWord.prefixesAndSuffixes?.suffixes?.length || 0) > 0) && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Prefix, Root &amp; Suffix Morphology
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(primaryWord.prefixesAndSuffixes?.prefixes || []).map((pre) => (
                      <div
                        key={`pre-${pre}`}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5"
                      >
                        <div className="text-[10px] font-bold uppercase text-[var(--accent-primary)]">
                          Prefix
                        </div>
                        <div className="text-xs font-semibold text-[var(--text-primary)]">{pre}</div>
                      </div>
                    ))}
                    {(primaryWord.wordRoots || []).map((root) => (
                      <div
                        key={`root-${root}`}
                        className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-3 py-1.5"
                      >
                        <div className="text-[10px] font-bold uppercase text-[var(--accent-primary)]">
                          Root
                        </div>
                        <div className="text-xs font-semibold text-[var(--text-primary)]">{root}</div>
                      </div>
                    ))}
                    {(primaryWord.prefixesAndSuffixes?.suffixes || []).map((suf) => (
                      <div
                        key={`suf-${suf}`}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5"
                      >
                        <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                          Suffix
                        </div>
                        <div className="text-xs font-semibold text-[var(--text-primary)]">{suf}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {primaryWord.wordFamily && primaryWord.wordFamily.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Word Family
                  </h4>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {primaryWord.wordFamily.map((wf) => (
                      <button
                        key={wf.form}
                        type="button"
                        onClick={() => onSelectWord(wf.form)}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 text-left hover:border-[var(--accent-primary)] transition-colors space-y-0.5"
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

              {primaryWord.derivedWords && primaryWord.derivedWords.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Derived Forms
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {primaryWord.derivedWords.map((dw) => (
                      <button
                        key={dw}
                        type="button"
                        onClick={() => onSelectWord(dw)}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
                      >
                        {dw}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {primaryWord.confusedWords && primaryWord.confusedWords.length > 0 && (
                <div className="space-y-1.5 rounded-lg border border-amber-200 dark:border-amber-800/50 bg-[var(--bg-subtle)] p-3">
                  <h4 className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Commonly Confused Words</span>
                  </h4>
                  {primaryWord.confusedWords.map((cw) => (
                    <div key={cw.word} className="text-xs space-y-0.5">
                      <p className="font-bold text-[var(--text-primary)]">vs. {cw.word}</p>
                      <p className="text-[var(--text-secondary)]">{cw.difference}</p>
                    </div>
                  ))}
                </div>
              )}

              {primaryWord.commonSpellingMistakes && primaryWord.commonSpellingMistakes.length > 0 && (
                <p className="text-xs text-[var(--text-secondary)]">
                  Avoid common misspellings:{' '}
                  <span className="font-mono line-through text-rose-600 dark:text-rose-400">
                    {primaryWord.commonSpellingMistakes.join(', ')}
                  </span>{' '}
                  · Correct: <strong className="text-[var(--text-primary)]">{word}</strong>
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* Optional SIMPS AI Learning Guide (Expandable so hero stays uncluttered) */}
      {showAdvancedSections && onSelectHelper && (
        <section aria-label="SIMPS AI Explanation Guide" className="theme-surface-card overflow-hidden">
          <button
            type="button"
            onClick={() => setAiGuideOpen((v) => !v)}
            aria-expanded={aiGuideOpen}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
              <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                SIMPS AI Study Notes &amp; Memory Modes
              </span>
            </div>
            {aiGuideOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            )}
          </button>

          {aiGuideOpen && (
            <div className="border-t border-[var(--border-subtle)] px-5 py-4 space-y-3">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Explanation mode">
                {GUIDE_MODES.map((mode) => {
                  const isSelected =
                    activeHelperStyle === mode.id || (!activeHelperStyle && mode.id === 'simple');
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onSelectHelper(mode.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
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

              {helperLoading ? (
                <div className="flex items-center gap-2 py-2 text-xs text-[var(--text-muted)]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]" />
                  <span>Preparing tailored guide for {word}...</span>
                </div>
              ) : helperError ? (
                <p className="text-xs text-[var(--text-muted)]">{helperError}</p>
              ) : showAssistantData && helperResponse ? (
                <div className="rounded-lg bg-[var(--bg-subtle)] p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                    {helperResponse.title}
                  </p>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed max-w-[65ch]">
                    {helperResponse.simpleMeaning || helperResponse.content}
                  </p>
                  {helperResponse.tamilExplanation && (
                    <p className="font-tamil text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {helperResponse.tamilExplanation}
                    </p>
                  )}
                  {helperResponse.memoryTrick && (
                    <p className="text-xs text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--text-primary)]">Memory hook: </span>
                      {helperResponse.memoryTrick}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-lg bg-[var(--bg-subtle)] p-4 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                    Simple Takeaway (SIMPS AI)
                  </p>
                  <p className="text-sm text-[var(--text-primary)]">{instantSimpleMeaning}</p>
                  {instantTamilNote && (
                    <p className="font-tamil text-xs text-[var(--text-secondary)]">{instantTamilNote}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Footer Attribution + Optional Link to Dedicated Pronunciation Studio */}
      {showAdvancedSections && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[var(--text-muted)]">
          <div className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{provenanceLabel}</span>
          </div>

          {onOpenPronunciationStudio && (
            <button
              type="button"
              onClick={onOpenPronunciationStudio}
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Practice speech &amp; mouth placement in Pronunciation Studio</span>
              <Compass className="h-3 w-3" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
