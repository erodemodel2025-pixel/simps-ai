import React, { useState } from 'react';
import { GitCompare, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { compareWordsApi, enhanceWordApi } from '../lib/api';
import type {
  StudentLevel,
  WordComparisonResult,
  WordEnhanceMode,
  WordEnhanceResult,
} from '../shared/types';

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
      return;
    }
    setCompError('');
    setCompLoading(true);
    try {
      const data = await compareWordsApi(words, level);
      setCompResult(data);
    } catch (err) {
      setCompError(err instanceof Error ? err.message : 'Unable to compare these words right now.');
    } finally {
      setCompLoading(false);
    }
  };

  const handleEnhance = async (targetMode = enhanceMode, targetInput = enhanceInput) => {
    const clean = targetInput.trim();
    if (!clean) {
      setEnhanceError('Please enter a word, phrase, or sentence first.');
      return;
    }
    setEnhanceError('');
    setEnhanceLoading(true);
    try {
      const data = await enhanceWordApi(targetMode, clean, level);
      setEnhanceResult(data);
    } catch (err) {
      setEnhanceError(err instanceof Error ? err.message : 'Unable to run vocabulary analysis.');
    } finally {
      setEnhanceLoading(false);
    }
  };

  const activeEnhanceMeta = ENHANCE_MODES.find((m) => m.id === enhanceMode) || ENHANCE_MODES[0];

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('compare')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === 'compare'
                ? 'bg-[#6D28D9] text-white'
                : 'bg-[#FFFDF7] dark:bg-[#0F1221] text-slate-600 dark:text-slate-300'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>Compare 2–3 Words</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('enhance')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === 'enhance'
                ? 'bg-[#6D28D9] text-white'
                : 'bg-[#FFFDF7] dark:bg-[#0F1221] text-slate-600 dark:text-slate-300'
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
          <section className="rounded-3xl border border-[#E6E2D8] dark:border-slate-800 bg-white dark:bg-[#141926] p-6 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#161E35] dark:text-white">
                Word Comparison Lab
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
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
                className="rounded-xl border border-[#E6E2D8] dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-900 px-3.5 py-2.5 text-sm text-[#161E35] dark:text-slate-100"
              />
              <input
                type="text"
                value={wordB}
                onChange={(e) => setWordB(e.target.value)}
                placeholder="Second word (e.g., Joyful)"
                className="rounded-xl border border-[#E6E2D8] dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-900 px-3.5 py-2.5 text-sm text-[#161E35] dark:text-slate-100"
              />
              <input
                type="text"
                value={wordC}
                onChange={(e) => setWordC(e.target.value)}
                placeholder="Third word (optional)"
                className="rounded-xl border border-[#E6E2D8] dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-900 px-3.5 py-2.5 text-sm text-[#161E35] dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={compLoading}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#6246EA] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5237d4] disabled:opacity-60"
              >
                {compLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitCompare className="h-4 w-4" />}
                <span>{compLoading ? 'Comparing...' : 'Compare'}</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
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
                  className="font-semibold text-[#6246EA] hover:underline"
                >
                  {pair.filter(Boolean).join(' vs ')}
                </button>
              ))}
            </div>

            {compError && <p role="alert" className="text-xs font-medium text-rose-700">{compError}</p>}
          </section>

          {compResult && (
            <section className="space-y-5">
              <div className="rounded-3xl border border-[#E6E2D8] dark:border-slate-800 bg-white dark:bg-[#141926] p-6 space-y-3">
                <p className="text-xs font-semibold text-[#6246EA] dark:text-[#9D8DF1]">
                  {compResult.areExactSynonyms
                    ? 'Closely Interchangeable Synonyms'
                    : 'Related Concepts — Not Exact Synonyms in All Contexts'}
                </p>
                <p className="text-sm text-[#161E35] dark:text-slate-100 leading-relaxed">{compResult.overview}</p>
                <p className="text-sm font-medium text-[#6246EA] dark:text-[#9D8DF1]">{compResult.tamilExplanation}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {compResult.comparisonTable.map((item) => (
                  <article
                    key={item.word}
                    className="rounded-2xl border border-[#E6E2D8] dark:border-slate-800 bg-white dark:bg-[#141926] p-5 space-y-3"
                  >
                    <div className="flex items-baseline justify-between">
                      <button
                        type="button"
                        onClick={() => onOpenWordExplorer(item.word)}
                        className="font-display text-xl font-extrabold text-[#161E35] dark:text-white hover:text-[#6246EA]"
                      >
                        {item.word}
                      </button>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{item.phonetic}</span>
                    </div>
                    <p className="text-sm font-semibold text-[#6246EA] dark:text-[#9D8DF1]">{item.tamilMeaning}</p>
                    <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      <p><strong className="text-[#161E35] dark:text-white">Strength:</strong> {item.intensity}</p>
                      <p><strong className="text-[#161E35] dark:text-white">Formality:</strong> {item.formality}</p>
                      <p><strong className="text-[#161E35] dark:text-white">When to use:</strong> {item.bestContext}</p>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 border-t border-[#E6E2D8] dark:border-slate-800 pt-2">
                      {item.nuance}
                    </p>
                    <p className="rounded-xl bg-[#FAF8F4] dark:bg-slate-900 p-2.5 text-xs italic text-[#161E35] dark:text-slate-200">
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
          <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#141933] dark:text-white">
                SIMPS AI Word Nuance Studio
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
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
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors ${
                    enhanceMode === m.id
                      ? 'bg-[#EDE9FE] dark:bg-[#6246EA]/25 border-[#6246EA] text-[#6246EA] dark:text-[#9D8DF1]'
                      : 'bg-[#FAF8F4] dark:bg-slate-800/70 border-[#E6E2D8] dark:border-slate-700 text-slate-700 dark:text-slate-300'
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
                className="flex-1 rounded-xl border border-[#E6E2D8] dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-900 px-4 py-3 text-sm text-[#161E35] dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={enhanceLoading}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#6246EA] px-5 py-3 text-xs font-semibold text-white hover:bg-[#5237d4] disabled:opacity-60 whitespace-nowrap"
              >
                {enhanceLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>{enhanceLoading ? 'Analyzing...' : 'Analyze'}</span>
              </button>
            </form>

            {enhanceError && (
              <p role="alert" className="text-xs font-medium text-rose-700">{enhanceError}</p>
            )}
          </section>

          {enhanceResult && (
            <section className="rounded-3xl border border-[#E6E2D8] dark:border-slate-800 bg-white dark:bg-[#141926] p-6 space-y-5">
              <div>
                <h3 className="font-display text-xl font-bold text-[#161E35] dark:text-white">{enhanceResult.title}</h3>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">{enhanceResult.summary}</p>
                <p className="mt-1.5 text-sm font-medium text-[#6246EA] dark:text-[#9D8DF1]">{enhanceResult.tamilSummary}</p>
              </div>

              {enhanceResult.rewrittenSentence && (
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Natural Upgraded Sentence
                  </p>
                  <p className="mt-1 text-base font-semibold text-[#141933] dark:text-white">
                    {enhanceResult.rewrittenSentence}
                  </p>
                </div>
              )}

              {enhanceResult.wordDna && (
                <div className="grid gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-[#FFFDF7] dark:bg-[#0F1221] border border-[#EAE4D7] dark:border-[#242B47] p-3 text-xs">
                    <p className="font-semibold text-[#6D28D9] dark:text-[#A78BFA]">Root</p>
                    <p className="mt-1 font-bold text-[#141933] dark:text-white">{enhanceResult.wordDna.root}</p>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF7] dark:bg-[#0F1221] border border-[#EAE4D7] dark:border-[#242B47] p-3 text-xs">
                    <p className="font-semibold text-[#06B6D4]">Prefix</p>
                    <p className="mt-1 font-bold text-[#141933] dark:text-white">
                      {enhanceResult.wordDna.prefix || 'None'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF7] dark:bg-[#0F1221] border border-[#EAE4D7] dark:border-[#242B47] p-3 text-xs">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-300">Suffix</p>
                    <p className="mt-1 font-bold text-[#141933] dark:text-white">
                      {enhanceResult.wordDna.suffix || 'None'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF7] dark:bg-[#0F1221] border border-[#EAE4D7] dark:border-[#242B47] p-3 text-xs">
                    <p className="font-semibold text-amber-700 dark:text-amber-300">Origin</p>
                    <p className="mt-1 font-bold text-[#141933] dark:text-white">{enhanceResult.wordDna.origin}</p>
                  </div>
                </div>
              )}

              {enhanceResult.personalityTraits && enhanceResult.personalityTraits.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {enhanceResult.personalityTraits.map((pt, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-[#FFFDF7] dark:bg-[#0F1221] border border-[#EAE4D7] dark:border-[#242B47] p-4"
                    >
                      <p className="text-sm font-bold text-[#6D28D9] dark:text-[#A78BFA]">{pt.trait}</p>
                      <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">{pt.reason}</p>
                    </div>
                  ))}
                </div>
              )}

              {enhanceResult.alternatives && enhanceResult.alternatives.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {enhanceResult.alternatives.map((alt, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-[#FFFDF7] dark:bg-[#0F1221] border border-[#EAE4D7] dark:border-[#242B47] p-4 space-y-1.5"
                    >
                      <div className="flex items-baseline justify-between">
                        <button
                          type="button"
                          onClick={() => onOpenWordExplorer(alt.word)}
                          className="font-display text-lg font-bold text-[#141933] dark:text-white hover:text-[#6D28D9] dark:hover:text-[#A78BFA]"
                        >
                          {alt.word}
                        </button>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {alt.intensity} · {alt.tone}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                        {alt.tamilMeaning}
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300">{alt.whenToUse}</p>
                      <p className="text-xs italic text-slate-600 dark:text-slate-400">&ldquo;{alt.example}&rdquo;</p>
                    </div>
                  ))}
                </div>
              )}

              {enhanceResult.contextShifts && enhanceResult.contextShifts.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {enhanceResult.contextShifts.map((cs, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-[#FFFDF7] dark:bg-[#0F1221] border border-[#EAE4D7] dark:border-[#242B47] p-4 space-y-1"
                    >
                      <p className="text-xs font-bold text-[#06B6D4]">{cs.context}</p>
                      <p className="text-sm font-medium text-[#141933] dark:text-white">{cs.meaning}</p>
                      <p className="text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                        {cs.tamilMeaning}
                      </p>
                      <p className="text-xs italic text-slate-600 dark:text-slate-400">&ldquo;{cs.sentence}&rdquo;</p>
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
