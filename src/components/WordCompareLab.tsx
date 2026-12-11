import React, { useState } from 'react';
import { GitCompare, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { compareWordsApi, enhanceWordApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import type {
  StudentLevel,
  WordComparisonResult,
  WordEnhanceMode,
  WordEnhanceResult,
} from '../shared/types';
import { AnimeEnvironmentLayer, SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';

interface WordCompareLabProps {
  level: StudentLevel;
  onOpenWordExplorer: (word: string) => void;
}

const COMPARE_PRESETS: [string, string, string?][] = [
  ['Happy', 'Joyful', 'Ecstatic'],
  ['Huge', 'Enormous'],
  ['Smart', 'Intelligent'],
  ['Beautiful', 'Gorgeous'],
  ['Say', 'State'],
];

const ENHANCE_MODES: { id: WordEnhanceMode; label: string; placeholder: string; sample: string }[] = [
  {
    id: 'upgrade',
    label: 'Upgrade My Word',
    placeholder: 'Enter a simple word or phrase (e.g., Very happy, Very tired, Walk slowly)',
    sample: 'Very happy',
  },
  {
    id: 'perfect',
    label: 'Perfect Word Finder',
    placeholder: 'Describe a specific situation (e.g., someone who keeps working carefully without giving up)',
    sample: 'Someone who keeps working carefully without giving up',
  },
  {
    id: 'sound_better',
    label: 'Make It Sound Better',
    placeholder: 'Enter a sentence to get natural vocabulary alternatives without changing meaning',
    sample: 'The boy was very sad because he lost his favorite book.',
  },
  {
    id: 'personality',
    label: 'Word Personality',
    placeholder: 'Discover the stylistic impression of a word (e.g., Serene, Thunderous, Quirk)',
    sample: 'Eloquent',
  },
  {
    id: 'dna',
    label: 'Word DNA',
    placeholder: 'Break a word into root, prefix, suffix, and family (e.g., Biology, Transport, Creative)',
    sample: 'Creativity',
  },
  {
    id: 'context',
    label: 'Context Switcher',
    placeholder: 'See how a word changes across everyday, academic, and formal contexts',
    sample: 'Bright',
  },
];

export const WordCompareLab: React.FC<WordCompareLabProps> = ({ level, onOpenWordExplorer }) => {
  const [subTab, setSubTab] = useState<'compare' | 'enhance'>('compare');

  // Compare 2 or 3 words
  const [wordA, setWordA] = useState('Happy');
  const [wordB, setWordB] = useState('Joyful');
  const [wordC, setWordC] = useState('');
  const [compResult, setCompResult] = useState<WordComparisonResult | null>(null);
  const [compLoading, setCompLoading] = useState(false);
  const [compError, setCompError] = useState('');

  // Word Enhancement & DNA Tools
  const [enhanceMode, setEnhanceMode] = useState<WordEnhanceMode>('upgrade');
  const [enhanceInput, setEnhanceInput] = useState('Very happy');
  const [enhanceResult, setEnhanceResult] = useState<WordEnhanceResult | null>(null);
  const [enhanceLoading, setEnhanceLoading] = useState(false);
  const [enhanceError, setEnhanceError] = useState('');

  const handleCompare = async (wordsList?: string[]) => {
    const words = (wordsList || [wordA, wordB, wordC]).map((w) => w.trim()).filter(Boolean);
    if (words.length < 2) {
      setCompError('Enter at least two words to compare.');
      playSoundCue('error');
      return;
    }
    setCompError('');
    setCompLoading(true);
    try {
      const data = await compareWordsApi(words, level);
      setCompResult(data);
      playSoundCue('success');
    } catch (err) {
      setCompError(err instanceof Error ? err.message : 'Unable to compare these words right now.');
      playSoundCue('error');
    } finally {
      setCompLoading(false);
    }
  };

  const handleEnhance = async (targetMode = enhanceMode, targetInput = enhanceInput) => {
    const clean = targetInput.trim();
    if (!clean) {
      setEnhanceError('Please enter a word, phrase, or sentence first.');
      playSoundCue('error');
      return;
    }
    setEnhanceError('');
    setEnhanceLoading(true);
    try {
      const data = await enhanceWordApi(targetMode, clean, level);
      setEnhanceResult(data);
      playSoundCue('success');
    } catch (err) {
      setEnhanceError(err instanceof Error ? err.message : 'Unable to run vocabulary analysis.');
      playSoundCue('error');
    } finally {
      setEnhanceLoading(false);
    }
  };

  const activeEnhanceMeta = ENHANCE_MODES.find((m) => m.id === enhanceMode) || ENHANCE_MODES[0];

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              playSoundCue('tap');
              setSubTab('compare');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'compare'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>Compare 2–3 Words</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSoundCue('tap');
              setSubTab('enhance');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'enhance'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Word DNA, Personality &amp; Upgrade</span>
          </button>
        </div>
      </div>

      {/* WORD COMPARISON LAB */}
      {subTab === 'compare' && (
        <div className="space-y-6">
          <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-4">
            <AnimeEnvironmentLayer environment="dictionary" />
            <div className="relative z-10 space-y-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                  Word Comparison Lab
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Compare intensity, formality, Tamil meaning, and when two words are not exact synonyms.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleCompare();
                }}
                className="grid gap-3 sm:grid-cols-4"
              >
                <input
                  type="text"
                  value={wordA}
                  onChange={(e) => setWordA(e.target.value)}
                  placeholder="First word (e.g., Happy)"
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={wordB}
                  onChange={(e) => setWordB(e.target.value)}
                  placeholder="Second word (e.g., Joyful)"
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={wordC}
                  onChange={(e) => setWordC(e.target.value)}
                  placeholder="Third word (optional)"
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  disabled={compLoading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {compLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitCompare className="h-4 w-4" />}
                  <span>{compLoading ? 'Comparing...' : 'Compare'}</span>
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                <span>Presets:</span>
                {COMPARE_PRESETS.map((pair) => (
                  <button
                    key={pair.join('-')}
                    type="button"
                    onClick={() => {
                      setWordA(pair[0]);
                      setWordB(pair[1]);
                      setWordC(pair[2] || '');
                      void handleCompare(pair.filter(Boolean) as string[]);
                    }}
                    className="font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD] hover:underline"
                  >
                    {pair.filter(Boolean).join(' vs ')}
                  </button>
                ))}
              </div>

              {compError && <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-300">{compError}</p>}
            </div>
          </section>

          {compLoading && (
            <SimpsLoadingState
              mascot="word_explorer"
              accentHex="#6D28D9"
              headline="Comparing shades of meaning..."
              subtitle="Analyzing strength, tone, formality, and Tamil contrast side by side."
            />
          )}

          {!compResult && !compLoading && (
            <SimpsEmptyState
              variant="magnifying_glass"
              title="Contrast similar words side by side"
              description="Discover why words like Happy, Joyful, and Ecstatic differ in emotional intensity and formality."
              action={
                <button
                  type="button"
                  onClick={() => void handleCompare(['Happy', 'Joyful', 'Ecstatic'])}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <GitCompare className="h-4 w-4" />
                  <span>Compare Happy vs Joyful vs Ecstatic</span>
                </button>
              }
            />
          )}

          {compResult && !compLoading && (
            <section className="space-y-5">
              <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-3">
                <p className="text-xs font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  {compResult.areExactSynonyms
                    ? 'Closely Interchangeable Synonyms'
                    : 'Related Concepts — Not Exact Synonyms in All Contexts'}
                </p>
                <p className="text-sm text-[var(--text-primary)] leading-relaxed">{compResult.overview}</p>
                <p className="font-tamil text-sm font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  {compResult.tamilExplanation}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {compResult.comparisonTable.map((item) => (
                  <article
                    key={item.word}
                    className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 space-y-3"
                  >
                    <div className="flex items-baseline justify-between">
                      <button
                        type="button"
                        onClick={() => onOpenWordExplorer(item.word)}
                        className="font-display text-xl font-extrabold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {item.word}
                      </button>
                      <span className="text-xs font-mono text-[var(--text-muted)]">{item.phonetic}</span>
                    </div>
                    <p className="font-tamil text-sm font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                      {item.tamilMeaning}
                    </p>
                    <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                      <p><strong className="text-[var(--text-primary)]">Strength:</strong> {item.intensity}</p>
                      <p><strong className="text-[var(--text-primary)]">Formality:</strong> {item.formality}</p>
                      <p><strong className="text-[var(--text-primary)]">When to use:</strong> {item.bestContext}</p>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">
                      {item.nuance}
                    </p>
                    <p className="rounded-xl bg-[var(--bg-subtle)] p-2.5 text-xs italic text-[var(--text-primary)]">
                      &ldquo;{item.example}&rdquo;
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* WORD ENHANCEMENT STUDIO */}
      {subTab === 'enhance' && (
        <div className="space-y-6">
          <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-4">
            <AnimeEnvironmentLayer environment="vocabulary" />
            <div className="relative z-10 space-y-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                  SIMPS AI Word Nuance Studio
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Analyze Word DNA, Personality, Contextual Shifts, Perfect Word Finder, or upgrade simple phrases.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {ENHANCE_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setEnhanceMode(m.id);
                      setEnhanceInput(m.sample);
                      setEnhanceResult(null);
                    }}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                      enhanceMode === m.id
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)] dark:text-[#C4B5FD]'
                        : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleEnhance();
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={enhanceInput}
                  onChange={(e) => setEnhanceInput(e.target.value)}
                  placeholder={activeEnhanceMeta.placeholder}
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-sm text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  disabled={enhanceLoading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {enhanceLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>{enhanceLoading ? 'Analyzing...' : 'Analyze'}</span>
                </button>
              </form>

              {enhanceError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-300">{enhanceError}</p>
              )}
            </div>
          </section>

          {enhanceLoading && (
            <SimpsLoadingState
              mascot="word_explorer"
              accentHex="#FF5A5F"
              headline="Decoding word nuance & roots..."
              subtitle="Building morphological roots, intensity alternatives, and register nuances."
            />
          )}

          {enhanceResult && !enhanceLoading && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-5">
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{enhanceResult.title}</h3>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{enhanceResult.summary}</p>
                <p className="mt-1.5 font-tamil text-sm font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  {enhanceResult.tamilSummary}
                </p>
              </div>

              {enhanceResult.rewrittenSentence && (
                <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4">
                  <p className="text-xs font-bold text-[#047857] dark:text-[#6EE7B7]">
                    Natural Upgraded Sentence
                  </p>
                  <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                    {enhanceResult.rewrittenSentence}
                  </p>
                </div>
              )}

              {enhanceResult.wordDna && (
                <div className="grid gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Root', value: enhanceResult.wordDna.root, color: '#6D28D9' },
                    { label: 'Prefix', value: enhanceResult.wordDna.prefix || 'None', color: '#0891B2' },
                    { label: 'Suffix', value: enhanceResult.wordDna.suffix || 'None', color: '#10B981' },
                    { label: 'Origin', value: enhanceResult.wordDna.origin, color: '#D97706' },
                  ].map((dna) => (
                    <div key={dna.label} className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3 text-xs">
                      <p className="font-semibold" style={{ color: dna.color }}>{dna.label}</p>
                      <p className="mt-1 font-bold text-[var(--text-primary)]">{dna.value}</p>
                    </div>
                  ))}
                </div>
              )}

              {enhanceResult.personalityTraits && enhanceResult.personalityTraits.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {enhanceResult.personalityTraits.map((pt, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4"
                    >
                      <p className="text-sm font-bold text-[var(--accent-primary)] dark:text-[#C4B5FD]">{pt.trait}</p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{pt.reason}</p>
                    </div>
                  ))}
                </div>
              )}

              {enhanceResult.alternatives && enhanceResult.alternatives.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {enhanceResult.alternatives.map((alt, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-1.5"
                    >
                      <div className="flex items-baseline justify-between">
                        <button
                          type="button"
                          onClick={() => onOpenWordExplorer(alt.word)}
                          className="font-display text-lg font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                        >
                          {alt.word}
                        </button>
                        <span className="text-xs text-[var(--text-muted)]">
                          {alt.intensity} · {alt.tone}
                        </span>
                      </div>
                      <p className="font-tamil text-xs font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                        {alt.tamilMeaning}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{alt.whenToUse}</p>
                      <p className="text-xs italic text-[var(--text-muted)]">&ldquo;{alt.example}&rdquo;</p>
                    </div>
                  ))}
                </div>
              )}

              {enhanceResult.contextShifts && enhanceResult.contextShifts.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {enhanceResult.contextShifts.map((cs, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-1"
                    >
                      <p className="text-xs font-bold text-[#0891B2] dark:text-[#67E8F9]">{cs.context}</p>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{cs.meaning}</p>
                      <p className="font-tamil text-xs font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                        {cs.tamilMeaning}
                      </p>
                      <p className="text-xs italic text-[var(--text-muted)]">&ldquo;{cs.sentence}&rdquo;</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
