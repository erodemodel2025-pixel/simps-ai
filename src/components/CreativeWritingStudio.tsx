import React, { useMemo, useState } from 'react';
import { Loader2, PenTool, Sparkles, Volume2 } from 'lucide-react';
import { assistWritingApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, playAudioOrSpeak } from '../lib/speech';
import type {
  CreativeWritingResult,
  StudentLevel,
  WritingMode,
  WritingTone,
} from '../shared/types';
import { AnimeEnvironmentLayer, SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';
import { MascotTeachingPanel } from './AnimeMascotSystem';

interface CreativeWritingStudioProps {
  level: StudentLevel;
}

const GENRES = [
  'Story writing',
  'Paragraph writing',
  'Essay writing',
  'Letter writing',
  'Email writing',
  'Descriptive writing',
  'Dialogue writing',
];

const WRITING_MODES: { id: WritingMode; label: string }[] = [
  { id: 'ideas', label: 'Give me ideas' },
  { id: 'outline', label: 'Give me an outline' },
  { id: 'improve', label: 'Improve my draft' },
  { id: 'mistakes', label: 'Explain my mistakes' },
  { id: 'grammar_check', label: 'Grammar check' },
  { id: 'paragraph_correct', label: 'Paragraph correction' },
  { id: 'essay_improve', label: 'Essay improvement' },
  { id: 'email_write', label: 'Email writing' },
  { id: 'formal_letter', label: 'Formal letter' },
  { id: 'informal_message', label: 'Informal message' },
  { id: 'vocabulary', label: 'Better vocabulary' },
  { id: 'tone_adjust', label: 'Tone adjustment' },
  { id: 'summarize', label: 'Summarize text' },
  { id: 'simplify', label: 'Simplify text' },
  { id: 'next_sentence', label: 'Next sentence help' },
];

const WRITING_TONES: WritingTone[] = [
  'Neutral',
  'Formal',
  'Academic',
  'Conversational',
  'Polite',
  'Concise',
];

function computeWordDiff(
  originalText: string,
  improvedText: string
): { word: string; kind: 'same' | 'added' | 'removed' }[] {
  const origTokens = originalText.trim().split(/\s+/).filter(Boolean);
  const nextTokens = improvedText.trim().split(/\s+/).filter(Boolean);
  if (origTokens.length === 0) {
    return nextTokens.map((w) => ({ word: w, kind: 'added' }));
  }

  const origSet = new Set(origTokens.map((w) => w.toLowerCase()));
  const nextSet = new Set(nextTokens.map((w) => w.toLowerCase()));
  const diff: { word: string; kind: 'same' | 'added' | 'removed' }[] = [];

  for (const w of origTokens) {
    if (!nextSet.has(w.toLowerCase())) {
      diff.push({ word: w, kind: 'removed' });
    }
  }
  for (const w of nextTokens) {
    diff.push({
      word: w,
      kind: origSet.has(w.toLowerCase()) ? 'same' : 'added',
    });
  }
  return diff;
}

export const CreativeWritingStudio: React.FC<CreativeWritingStudioProps> = ({ level }) => {
  const [genre, setGenre] = useState('Story writing');
  const [topic, setTopic] = useState('A rainy evening that led to an unexpected friendship');
  const [studentDraft, setStudentDraft] = useState(
    'Last Friday, heavy rain stopped all the buses outside our school gate. I stood under a small shelter holding my wet umbrella.'
  );
  const [mode, setMode] = useState<WritingMode>('ideas');
  const [tone, setTone] = useState<WritingTone>('Neutral');
  const [result, setResult] = useState<CreativeWritingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAssist = async (selectedMode = mode) => {
    if (!topic.trim() && !studentDraft.trim()) {
      setError('Please enter a topic or write a short draft first.');
      playSoundCue('error');
      return;
    }
    setMode(selectedMode);
    setError('');
    setLoading(true);
    try {
      const data = await assistWritingApi({
        mode: selectedMode,
        genre,
        topic: topic.trim(),
        studentDraft: studentDraft.trim(),
        level,
        tone,
      });
      setResult(data);
      playSoundCue('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate writing guidance.');
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  const diffTokens = useMemo(() => {
    if (!result?.improvedDraft) return [];
    const baseOriginal = result.originalDraft || studentDraft;
    return computeWordDiff(baseOriginal, result.improvedDraft);
  }, [result, studentDraft]);

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <AnimeEnvironmentLayer environment="writing" />
        <div className="relative z-10 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--cat-writing)] dark:text-pink-300">
              <PenTool className="h-4 w-4" />
              <span>AI English Writing Assistant</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Creative &amp; Practical Writing Studio
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Correct paragraphs, polish essays, write formal letters or emails, adjust tone, summarize, and inspect original vs improved diffs.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Writing Format
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
              >
                {GENRES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Tone Adjustment
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as WritingTone)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
              >
                {WRITING_TONES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Topic or Prompt
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter your story, email, essay, or letter topic..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="student-draft-box" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Your Draft (Your ideas stay yours)
            </label>
            <textarea
              id="student-draft-box"
              rows={5}
              value={studentDraft}
              onChange={(e) => setStudentDraft(e.target.value)}
              placeholder="Write your sentences, paragraph, email, or letter draft here..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-base text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-elevated)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Choose Any of 15 Writing Assistance Modes
            </p>
            <div className="flex flex-wrap gap-2">
              {WRITING_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={loading}
                  onClick={() => void handleAssist(m.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    mode === m.id && result
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {loading && mode === m.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        </div>
      </section>

      {loading && (
        <SimpsLoadingState
          mascot="story_weaver"
          accentHex="#DB2777"
          headline="Crafting gentle writing guidance..."
          subtitle="Reviewing your grammar, clarity, tone, and vivid vocabulary options."
        />
      )}

      {!result && !loading && (
        <SimpsEmptyState
          variant="bookshelf"
          title="Shape your draft without losing your voice"
          description="Choose any of the 15 modes above—correct paragraphs, write formal emails/letters, summarize, simplify, or adjust tone."
          action={
            <button
              type="button"
              onClick={() => void handleAssist('improve')}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Sparkles className="h-4 w-4" />
              <span>Improve My Draft Now</span>
            </button>
          }
        />
      )}

      {result && !loading && (
        <section className="space-y-6">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                {result.toneApplied && (
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--cat-writing)] dark:text-pink-300">
                    Mode: {result.mode.replace(/_/g, ' ')} · Tone: {result.toneApplied}
                  </p>
                )}
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-1">
                  {result.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
                  {result.guidance}
                </p>
                <p className="mt-2 font-tamil text-sm font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  {result.tamilTip}
                </p>
              </div>
              {result.improvedDraft && isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() => void playAudioOrSpeak(result.improvedDraft)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] shrink-0"
                >
                  <Volume2 className="h-4 w-4 text-[var(--cat-speaking)]" />
                  <span>Hear Output</span>
                </button>
              )}
            </div>

            {/* Original vs Improved Visual Diff View */}
            {result.improvedDraft && (
              <div className="space-y-4 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-primary)]/25 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                    Original vs. Improved Comparison
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                    <span className="line-through text-rose-600 dark:text-rose-300">Removed</span>
                    <span className="font-semibold text-[#047857] dark:text-[#6EE7B7]">Updated/Added</span>
                  </div>
                </div>

                {diffTokens.length > 0 && (
                  <p className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 text-sm leading-relaxed">
                    {diffTokens.map((tok, i) => (
                      <React.Fragment key={`${tok.word}-${i}`}>
                        {i > 0 && ' '}
                        <span
                          className={
                            tok.kind === 'removed'
                              ? 'line-through text-rose-600 dark:text-rose-300 bg-rose-500/10 px-1 rounded-xs'
                              : tok.kind === 'added'
                                ? 'font-semibold text-[#047857] dark:text-[#6EE7B7] bg-emerald-500/12 px-1 rounded-xs'
                                : 'text-[var(--text-primary)]'
                          }
                        >
                          {tok.word}
                        </span>
                      </React.Fragment>
                    ))}
                  </p>
                )}

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      Original Draft
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] whitespace-pre-line">
                      {result.originalDraft || studentDraft || 'Prompt-only composition'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-elevated)] border border-emerald-500/35 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#047857] dark:text-[#6EE7B7] mb-1">
                      Improved Version
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)] leading-relaxed whitespace-pre-line">
                      {result.improvedDraft}
                    </p>
                  </div>
                </div>

                {result.changesSummary && result.changesSummary.length > 0 && (
                  <div className="pt-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      Key Changes Applied
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-primary)]">
                      {result.changesSummary.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {result.outline?.length > 0 && (
              <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD] mb-2">
                  Suggested Outline
                </h3>
                <ol className="list-decimal pl-5 space-y-1 text-sm text-[var(--text-primary)]">
                  {result.outline.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            )}

            {result.vocabularySuggestions?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Vocabulary Upgrades
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.vocabularySuggestions.map((vs, i) => (
                    <div key={i} className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5 text-xs">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {vs.original} →{' '}
                        <span className="text-[var(--accent-primary)] dark:text-[#C4B5FD]">{vs.upgraded}</span>
                      </p>
                      <p className="mt-1 text-[var(--text-secondary)]">{vs.meaning}</p>
                      <p className="mt-0.5 font-tamil font-medium text-[var(--text-primary)]">
                        {vs.tamilMeaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.mistakeNotes?.length > 0 && (
              <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] mb-2">
                  Grammar &amp; Clarity Notes
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-secondary)]">
                  {result.mistakeNotes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.nextSentenceOptions?.length > 0 && (
              <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#10B981] mb-2">
                  Possible Next Sentences (Click to add to your draft)
                </h3>
                <div className="space-y-2">
                  {result.nextSentenceOptions.map((opt, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        playSoundCue('tap');
                        setStudentDraft((prev) => `${prev.trim()} ${opt}`.trim());
                      }}
                      className="block w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-left text-sm text-[var(--text-primary)] hover:border-[#10B981] transition-colors"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <MascotTeachingPanel
            character="story_weaver"
            animationState="encourage"
            compact
            headline="Writer's Encouragement"
            message={result.encouragement}
            tamilNote={result.tamilTip}
          />
        </section>
      )}
    </div>
  );
};

