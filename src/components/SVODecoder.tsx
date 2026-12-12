import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, GitBranch, Loader2, Sparkles, Volume2 } from 'lucide-react';
import { analyzeSVOApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, playAudioOrSpeak } from '../lib/speech';
import type { StudentLevel, SVOAnalysisResult, SVOToken, TokenRole } from '../shared/types';
import { AnimeEnvironmentLayer, SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';
import { MascotTeachingPanel } from './AnimeMascotSystem';

interface SVODecoderProps {
  level: StudentLevel;
}

const SAMPLE_SENTENCES = [
  'The student reads a book.',
  'The children are happy.',
  'Close the door.',
  'My sister gave her friend a helpful gift yesterday.',
  'The letter was written by the teacher.',
];

const ROLE_STYLES: Record<TokenRole, { bg: string; border: string; text: string; bar: string }> = {
  subject: {
    bg: 'bg-[#6D28D9]/10 dark:bg-[#6D28D9]/20',
    border: 'border-[#6D28D9]/40',
    text: 'text-[#6D28D9] dark:text-[#C4B5FD]',
    bar: '#6D28D9',
  },
  helping_verb: {
    bg: 'bg-[#0891B2]/10 dark:bg-[#0891B2]/20',
    border: 'border-[#0891B2]/40',
    text: 'text-[#0E7490] dark:text-[#67E8F9]',
    bar: '#0891B2',
  },
  main_verb: {
    bg: 'bg-[#2563EB]/12 dark:bg-[#2563EB]/22',
    border: 'border-[#2563EB]/45',
    text: 'text-[#1D4ED8] dark:text-[#93C5FD]',
    bar: '#2563EB',
  },
  object: {
    bg: 'bg-[#10B981]/12 dark:bg-[#10B981]/20',
    border: 'border-[#10B981]/45',
    text: 'text-[#047857] dark:text-[#6EE7B7]',
    bar: '#10B981',
  },
  complement: {
    bg: 'bg-[#D97706]/15 dark:bg-[#D97706]/25',
    border: 'border-[#D97706]/45',
    text: 'text-[#B45309] dark:text-[#FCD34D]',
    bar: '#D97706',
  },
  adjective: {
    bg: 'bg-[#6366F1]/10 dark:bg-[#6366F1]/20',
    border: 'border-[#6366F1]/35',
    text: 'text-[#4338CA] dark:text-[#A5B4FC]',
    bar: '#6366F1',
  },
  adverb: {
    bg: 'bg-[#F59E0B]/12 dark:bg-[#F59E0B]/20',
    border: 'border-[#F59E0B]/40',
    text: 'text-[#B45309] dark:text-[#FCD34D]',
    bar: '#F59E0B',
  },
  preposition: {
    bg: 'bg-[var(--bg-subtle)]',
    border: 'border-[var(--border-subtle)]',
    text: 'text-[var(--text-secondary)]',
    bar: '#64748B',
  },
  conjunction: {
    bg: 'bg-[#FF5A5F]/12 dark:bg-[#FF5A5F]/20',
    border: 'border-[#FF5A5F]/40',
    text: 'text-[#E11D48] dark:text-[#FDA4AF]',
    bar: '#FF5A5F',
  },
  determiner: {
    bg: 'bg-[var(--bg-subtle)]',
    border: 'border-[var(--border-subtle)]',
    text: 'text-[var(--text-muted)]',
    bar: '#94A3B8',
  },
  other: {
    bg: 'bg-[var(--bg-subtle)]',
    border: 'border-[var(--border-subtle)]',
    text: 'text-[var(--text-muted)]',
    bar: '#94A3B8',
  },
};

function resolveTenseZone(tenseLabel: string): 'past' | 'present' | 'future' {
  const lower = tenseLabel.toLowerCase();
  if (lower.includes('past')) return 'past';
  if (lower.includes('future') || lower.includes('will')) return 'future';
  return 'present';
}

export const SVODecoder: React.FC<SVODecoderProps> = ({ level }) => {
  const [sentence, setSentence] = useState('The student reads a book.');
  const [result, setResult] = useState<SVOAnalysisResult | null>(null);
  const [selectedToken, setSelectedToken] = useState<SVOToken | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async (targetSentence = sentence) => {
    const cleaned = targetSentence.trim();
    if (!cleaned) {
      setError('Please enter a sentence to decode.');
      playSoundCue('error');
      return;
    }
    setError('');
    setLoading(true);
    setSelectedToken(null);
    try {
      const data = await analyzeSVOApi(cleaned, level);
      setResult(data);
      playSoundCue('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze this sentence.');
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  const tenseZone = result ? resolveTenseZone(result.tense) : 'present';

  return (
    <div className="space-y-7">
      {/* Studio Hero with Grammar Backdrop */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <AnimeEnvironmentLayer environment="grammar" />
        <div className="relative z-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--cat-grammar)] dark:text-[#C4B5FD]">
                <GitBranch className="h-4 w-4" />
                <span>Visual Grammar Studio</span>
              </div>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                SVO Sentence Decoder
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
                Break any sentence into color-coded Subject, Verb, Object, Tense Timeline, and Tamil word-order flow.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleAnalyze();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              placeholder="Enter a sentence (e.g., The student reads a book.)"
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-base text-[var(--text-primary)] focus:border-[var(--cat-grammar)] focus:bg-[var(--bg-elevated)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>{loading ? 'Decoding...' : 'Decode Sentence'}</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold">Try examples:</span>
            {SAMPLE_SENTENCES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setSentence(sample);
                  void handleAnalyze(sample);
                }}
                className="font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD] hover:underline text-left"
              >
                {sample}
              </button>
            ))}
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-300/60 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}
        </div>
      </section>

      {loading && (
        <SimpsLoadingState
          mascot="grammar_guardian"
          accentHex="#6D28D9"
          headline="Mapping sentence blueprint..."
          subtitle="Identifying Subject, Verb, Object, tense position on the timeline, and Tamil word-order links."
        />
      )}

      {!result && !loading && (
        <SimpsEmptyState
          variant="begin_journey"
          title="Decode any English sentence visually"
          description="Click any example sentence above or type your own to reveal interactive SVO blocks, tense timeline, and English → Tamil structure flow."
          action={
            <button
              type="button"
              onClick={() => void handleAnalyze(sentence)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" />
              <span>Decode &ldquo;{sentence}&rdquo;</span>
            </button>
          }
        />
      )}

      {result && !loading && (
        <div className="space-y-6">
          {/* Pattern Overview & Interactive Color-Coded Token Diagram */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  Pattern <strong className="text-[var(--accent-primary)] dark:text-[#C4B5FD]">{result.pattern}</strong>
                  {' · '}
                  <span>{result.tense}</span>
                  {' · '}
                  <span>{result.sentenceType}</span>
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-1">
                  Interactive Sentence Blueprint
                </h2>
              </div>
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() => void playAudioOrSpeak(result.sentence, undefined, { rate: 'normal' })}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[var(--cat-speaking)]" />
                  <span>Listen</span>
                </button>
              )}
            </div>

            {/* Role Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
              {[
                { label: 'Subject', color: '#6D28D9' },
                { label: 'Verb', color: '#2563EB' },
                { label: 'Object', color: '#10B981' },
                { label: 'Complement / Modifier', color: '#D97706' },
              ].map((legend) => (
                <span key={legend.label} className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: legend.color }} />
                  <span>{legend.label}</span>
                </span>
              ))}
            </div>

            {/* Color-coded Token Blocks (Interactive) */}
            <div className="flex flex-wrap items-stretch gap-2.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 sm:p-5">
              {result.tokens.map((tok, i) => {
                const style = ROLE_STYLES[tok.role] || ROLE_STYLES.other;
                const isSelected = selectedToken === tok;
                return (
                  <React.Fragment key={`${tok.text}-${i}`}>
                    <button
                      type="button"
                      onClick={() => {
                        playSoundCue('tap');
                        setSelectedToken(isSelected ? null : tok);
                      }}
                      className={`text-left rounded-xl border px-3.5 py-2.5 transition-all duration-150 hover:-translate-y-0.5 ${style.bg} ${style.border} ${
                        isSelected ? 'ring-2 ring-[var(--accent-primary)]' : ''
                      }`}
                    >
                      <p className={`text-base font-bold ${style.text}`}>{tok.text}</p>
                      <p className="mt-1 text-[11px] font-semibold text-[var(--text-primary)]">{tok.label}</p>
                      <p className="font-tamil text-[11px] text-[var(--text-muted)]">{tok.tamilLabel}</p>
                    </button>
                    {i < result.tokens.length - 1 && (
                      <span className="self-center text-[var(--text-muted)] opacity-50 hidden sm:inline" aria-hidden="true">
                        →
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {selectedToken && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[var(--text-primary)]">
                  <strong>&ldquo;{selectedToken.text}&rdquo;</strong> acts as{' '}
                  <strong className="text-[var(--accent-primary)] dark:text-[#C4B5FD]">{selectedToken.label}</strong>
                </span>
                <span className="font-tamil text-[var(--text-secondary)]">
                  தமிழ்: {selectedToken.tamilLabel}
                </span>
              </div>
            )}

            {/* Visual Tense Timeline */}
            <div className="border-t border-[var(--border-subtle)] pt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Visual Tense Timeline
                </span>
                <span className="text-xs font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  Active Tense: {result.tense}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 items-center rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5">
                {(['past', 'present', 'future'] as const).map((zone) => {
                  const active = tenseZone === zone;
                  const label = zone === 'past' ? 'Past Time' : zone === 'present' ? 'Present / General' : 'Future Time';
                  return (
                    <div
                      key={zone}
                      className={`rounded-xl px-3 py-2 text-center transition-colors ${
                        active
                          ? 'bg-[var(--accent-primary)] text-white font-semibold'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <div className="text-xs">{label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {!result.hasObject && result.noObjectReason && (
              <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4 text-sm text-[var(--text-primary)]">
                <strong className="font-semibold">Why there is no direct object:</strong>{' '}
                {result.noObjectReason}
              </div>
            )}

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[68ch]">
              {result.structureExplanation}
            </p>
          </section>

          {/* Visual Word-Order Bridge: English SVO vs Tamil SOV */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Word Order Comparison · English SVO vs Tamil SOV
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
                  English Word Order (S → V → O)
                </p>
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <span>{result.components.subject || 'You'}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span className="text-[#2563EB] dark:text-[#93C5FD]">
                    {[result.components.helpingVerb, result.components.mainVerb].filter(Boolean).join(' ') || 'Verb'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span className="text-[#10B981]">
                    {result.components.object || result.components.complement || 'Completion'}
                  </span>
                </div>
              </div>
              <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  தமிழ் சொல் வரிசை (S → O → V)
                </p>
                <p className="font-tamil text-sm font-semibold text-[var(--text-primary)]">
                  {result.tamilBreakdown.fullMeaningTamil}
                </p>
              </div>
            </div>
          </section>

          {/* Detected Components + Tamil Guide */}
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mb-4">
                Detected Sentence Components
              </h3>
              <dl className="divide-y divide-[var(--border-subtle)] text-sm">
                <div className="flex justify-between gap-4 py-2.5 first:pt-0">
                  <dt className="text-[var(--text-muted)]">Subject</dt>
                  <dd className="font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD] text-right">
                    {result.components.subject || 'Implied (You)'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[var(--text-muted)]">Helping Verb</dt>
                  <dd className="font-semibold text-[#0891B2] dark:text-[#67E8F9] text-right">
                    {result.components.helpingVerb || 'None'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[var(--text-muted)]">Main Verb</dt>
                  <dd className="font-semibold text-[#2563EB] dark:text-[#93C5FD] text-right">
                    {result.components.mainVerb || 'None'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[var(--text-muted)]">Object</dt>
                  <dd className="font-semibold text-[#10B981] text-right">
                    {result.components.object || 'No direct object'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[var(--text-muted)]">Complement</dt>
                  <dd className="font-semibold text-[#D97706] dark:text-[#FCD34D] text-right">
                    {result.components.complement || 'None'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[var(--text-muted)]">Adjectives / Adverbs</dt>
                  <dd className="text-[var(--text-secondary)] text-right">
                    {[...result.components.adjectives, ...result.components.adverbs].join(', ') || 'None'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-2.5">
                  <dt className="text-[var(--text-muted)]">Prepositions / Conjunctions</dt>
                  <dd className="text-[var(--text-secondary)] text-right">
                    {[...result.components.prepositions, ...result.components.conjunctions].join(', ') || 'None'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                தமிழ் விளக்கம் (Tamil SVO Guide)
              </h3>
              <div className="divide-y divide-[var(--border-subtle)] text-sm">
                <div className="py-2.5 first:pt-0">
                  <p className="text-xs font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                    Subject (செயலைச் செய்பவர்)
                  </p>
                  <p className="mt-0.5 font-tamil font-medium text-[var(--text-primary)]">
                    {result.tamilBreakdown.subjectTamil}
                  </p>
                </div>
                <div className="py-2.5">
                  <p className="text-xs font-semibold text-[#2563EB] dark:text-[#93C5FD]">
                    Verb (செயலைக் குறிக்கும் சொல்)
                  </p>
                  <p className="mt-0.5 font-tamil font-medium text-[var(--text-primary)]">
                    {result.tamilBreakdown.verbTamil}
                  </p>
                </div>
                <div className="py-2.5">
                  <p className="text-xs font-semibold text-[#10B981]">
                    Object / Complement (செயலால் பாதிக்கப்படும் பொருள் / நிலை)
                  </p>
                  <p className="mt-0.5 font-tamil font-medium text-[var(--text-primary)]">
                    {result.tamilBreakdown.objectOrComplementTamil}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Sentence Intelligence: Mistake Check, Predicate/Objects/Clauses & 4 Rewrites */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--cat-grammar)] dark:text-[#C4B5FD]">
                  Sentence Intelligence &amp; Style Upgrades
                </p>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mt-0.5">
                  Grammar Check, Clauses &amp; Expressive Alternatives
                </h3>
              </div>
              {result.isAlreadyCorrect && (!result.grammarMistakes || result.grammarMistakes.length === 0) && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3 py-1.5 text-xs font-bold text-[#047857] dark:text-[#6EE7B7]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Sentence is already grammatically sound
                </span>
              )}
            </div>

            {result.grammarMistakes && result.grammarMistakes.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4">
                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-rose-600 dark:text-rose-300">Original</p>
                    <p className="text-[var(--text-primary)]">{result.sentence}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[#047857] dark:text-[#6EE7B7]">Corrected Sentence</p>
                    <p className="font-semibold text-[var(--text-primary)]">{result.correctedSentence || result.sentence}</p>
                  </div>
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {result.grammarMistakes.map((m, idx) => (
                    <li key={idx}>
                      <strong className="text-[var(--text-primary)]">{m.issue}:</strong>{' '}
                      <span className="text-[#047857] dark:text-[#6EE7B7] font-semibold">{m.correction}</span> — {m.explanation}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(result.predicate || result.directObject || result.indirectObject || (result.clauses && result.clauses.length > 0) || (result.phrases && result.phrases.length > 0)) && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                {result.predicate && (
                  <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5">
                    <p className="font-bold uppercase tracking-wider text-[var(--text-muted)]">Predicate</p>
                    <p className="mt-1 font-medium text-[var(--text-primary)]">{result.predicate}</p>
                  </div>
                )}
                {result.directObject && (
                  <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5">
                    <p className="font-bold uppercase tracking-wider text-[var(--text-muted)]">Direct Object</p>
                    <p className="mt-1 font-medium text-[var(--text-primary)]">{result.directObject}</p>
                  </div>
                )}
                {result.indirectObject && (
                  <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5">
                    <p className="font-bold uppercase tracking-wider text-[var(--text-muted)]">Indirect Object</p>
                    <p className="mt-1 font-medium text-[var(--text-primary)]">{result.indirectObject}</p>
                  </div>
                )}
                {result.clauses && result.clauses.length > 0 && (
                  <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5 sm:col-span-2">
                    <p className="font-bold uppercase tracking-wider text-[var(--text-muted)]">Clauses</p>
                    <ul className="mt-1 space-y-1 text-[var(--text-primary)]">
                      {result.clauses.map((c, idx) => (
                        <li key={idx}><strong>{c.type}:</strong> {c.text}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {result.phrases && result.phrases.length > 0 && (
                  <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5">
                    <p className="font-bold uppercase tracking-wider text-[var(--text-muted)]">Phrases</p>
                    <ul className="mt-1 space-y-1 text-[var(--text-primary)]">
                      {result.phrases.map((p, idx) => (
                        <li key={idx}><strong>{p.type}:</strong> {p.text}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {result.alternatives && (
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    { label: 'Simpler Version', text: result.alternatives.simpler },
                    { label: 'Advanced Version', text: result.alternatives.advanced },
                    { label: 'Natural Conversational', text: result.alternatives.conversational },
                    { label: 'Formal Version', text: result.alternatives.formal },
                  ] as const
                ).map((alt) => (
                  <div
                    key={alt.label}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                        {alt.label}
                      </span>
                      {isSpeechSupported() && (
                        <button
                          type="button"
                          onClick={() => void playAudioOrSpeak(alt.text, undefined, { rate: 'normal' })}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--cat-speaking)] hover:underline"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Hear</span>
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-[var(--text-primary)] leading-relaxed">{alt.text}</p>
                  </div>
                ))}
              </div>
            )}

            {result.advancedVocabularyAlternatives &&
              result.advancedVocabularyAlternatives.length > 0 && (
                <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Advanced Vocabulary Upgrades (Optional Precision Choices)
                  </h4>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {result.advancedVocabularyAlternatives.map((item, idx) => (
                      <div
                        key={`${item.original}-${idx}`}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-1"
                      >
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span>
                            <span className="text-[var(--text-muted)] line-through">
                              {item.original}
                            </span>{' '}
                            →{' '}
                            <strong className="text-[var(--accent-primary)] font-bold">
                              {item.upgraded}
                            </strong>
                          </span>
                          <span className="font-tamil text-[11px] text-[var(--text-secondary)]">
                            {item.tamilMeaning}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">{item.nuance}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </section>

          <MascotTeachingPanel
            character="grammar_guardian"
            animationState="explain"
            compact
            headline="Grammar Guardian Insight"
            message={`Notice how English places the action (${result.components.mainVerb || 'verb'}) directly after the doer (${result.components.subject || 'subject'}), whereas Tamil puts the verb smoothly at the end.`}
            tamilNote={result.tamilBreakdown.fullMeaningTamil}
          />
        </div>
      )}
    </div>
  );
};
