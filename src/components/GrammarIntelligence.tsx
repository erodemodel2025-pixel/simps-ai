import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Loader2, Sparkles, Volume2, XCircle } from 'lucide-react';
import { GRAMMAR_CURRICULUM, type GrammarLessonItem } from '../data/grammarCurriculum';
import { correctGrammarApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, playAudioOrSpeak } from '../lib/speech';
import type { GrammarCorrectionMode, GrammarCorrectionResult, StudentLevel } from '../shared/types';
import { AnimeEnvironmentLayer, SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';
import { MascotTeachingPanel } from './AnimeMascotSystem';

interface GrammarIntelligenceProps {
  level: StudentLevel;
  completedTopics: string[];
  onCompleteTopic: (topicId: string) => void;
  onRecordMistake?: (topicLabel: string) => void;
}

const SAMPLE_CORRECTIONS = [
  'She go to school everyday.',
  'He have completed his work.',
  'They was playing cricket.',
];

export const GrammarIntelligence: React.FC<GrammarIntelligenceProps> = ({
  level,
  completedTopics,
  onCompleteTopic,
  onRecordMistake,
}) => {
  const [activeTab, setActiveTab] = useState<'corrector' | 'lab'>('corrector');

  // Corrector state
  const [inputText, setInputText] = useState('She go to school everyday.');
  const [mode, setMode] = useState<GrammarCorrectionMode>('correct');
  const [correction, setCorrection] = useState<GrammarCorrectionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Grammar Lab state
  const [sectionFilter, setSectionFilter] = useState<GrammarLessonItem['section']>('tenses');
  const filteredLessons = GRAMMAR_CURRICULUM.filter((l) => l.section === sectionFilter);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('simple-present');
  const activeLesson =
    GRAMMAR_CURRICULUM.find((l) => l.id === selectedLessonId) || filteredLessons[0];
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number | null>>({});

  const lessonQuestions = activeLesson?.practiceQuestions?.length
    ? activeLesson.practiceQuestions
    : activeLesson
      ? [activeLesson.exercise]
      : [];

  const handleCorrect = async (textToCheck = inputText, selectedMode = mode) => {
    const cleaned = textToCheck.trim();
    if (!cleaned) {
      setError('Please enter a sentence or paragraph to check.');
      playSoundCue('error');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await correctGrammarApi(cleaned, selectedMode, level);
      setCorrection(data);
      if (data.hasErrors && data.errors.length > 0 && onRecordMistake) {
        data.errors.slice(0, 3).forEach((e) => onRecordMistake(e.category || 'Grammar'));
      }
      playSoundCue('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check grammar right now.');
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSection = (sec: GrammarLessonItem['section']) => {
    playSoundCue('tap');
    setSectionFilter(sec);
    const first = GRAMMAR_CURRICULUM.find((l) => l.section === sec);
    if (first) {
      setSelectedLessonId(first.id);
      setSelectedAnswers({});
    }
  };

  const handleSelectExerciseAnswer = (qIndex: number, optIdx: number, correctIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optIdx }));
    if (!activeLesson) return;
    if (optIdx === correctIdx) {
      playSoundCue('complete');
      onCompleteTopic(activeLesson.id);
    } else {
      playSoundCue('error');
      onRecordMistake?.(activeLesson.title);
    }
  };

  const labPercent = Math.round((completedTopics.length / Math.max(1, GRAMMAR_CURRICULUM.length)) * 100);

  return (
    <div className="space-y-7">
      {/* Header & Mode Switcher with Grammar Atmosphere */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <AnimeEnvironmentLayer environment="grammar" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--cat-grammar)] dark:text-[#C4B5FD]">
              Grammar &amp; Clarity Studio
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Grammar Intelligence
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Compare before/after sentence fixes with bilingual Tamil explanations or master grammar step by step.
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)] self-start">
            <button
              type="button"
              onClick={() => {
                playSoundCue('tap');
                setActiveTab('corrector');
              }}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'corrector'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              AI Grammar Corrector
            </button>
            <button
              type="button"
              onClick={() => {
                playSoundCue('tap');
                setActiveTab('lab');
              }}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                activeTab === 'lab'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Grammar Lab ({completedTopics.length}/{GRAMMAR_CURRICULUM.length})
            </button>
          </div>
        </div>
      </section>

      {/* TAB 1: AI GRAMMAR CORRECTOR */}
      {activeTab === 'corrector' && (
        <div className="space-y-6">
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'correct', label: 'Correct my sentence' },
                  { id: 'explain', label: 'Explain my mistakes' },
                  { id: 'improve', label: 'Improve my sentence' },
                ] as { id: GrammarCorrectionMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    mode === m.id
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)] dark:text-[#C4B5FD]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleCorrect();
              }}
              className="space-y-4"
            >
              <label htmlFor="grammar-input" className="sr-only">
                Enter sentence or paragraph to check
              </label>
              <textarea
                id="grammar-input"
                rows={4}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type a sentence or short paragraph to check..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-base text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-elevated)] focus:outline-none"
              />
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                  <span>Try test cases:</span>
                  {SAMPLE_CORRECTIONS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setInputText(sample);
                        void handleCorrect(sample, mode);
                      }}
                      className="font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD] hover:underline"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>{loading ? 'Checking...' : 'Check Grammar'}</span>
                </button>
              </div>
            </form>

            {error && (
              <div role="alert" className="rounded-xl border border-rose-300/60 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}
          </section>

          {loading && (
            <SimpsLoadingState
              mascot="grammar_guardian"
              accentHex="#6D28D9"
              headline="Inspecting grammar and sentence flow..."
              subtitle="Checking verb agreement, tense clarity, and bilingual Tamil explanations."
            />
          )}

          {!correction && !loading && (
            <SimpsEmptyState
              variant="begin_journey"
              title="Ready to polish your sentence"
              description="Test any sentence above to see an animated Before → After comparison with clear English & Tamil grammar rules."
              action={
                <button
                  type="button"
                  onClick={() => void handleCorrect()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Check Sample Sentence</span>
                </button>
              }
            />
          )}

          {correction && !loading && (
            <section className="space-y-6">
              {/* Visual Before -> After Transformation */}
              <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
                <div className="grid gap-5 md:grid-cols-11 items-center">
                  <div className="md:col-span-5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                      Before (Original)
                    </p>
                    <p className="mt-1.5 text-base text-[var(--text-secondary)] leading-relaxed">
                      {correction.original}
                    </p>
                  </div>

                  <div className="hidden md:flex md:col-span-1 justify-center">
                    <ArrowRight className="h-5 w-5 text-[var(--accent-primary)]" />
                  </div>

                  <div className="md:col-span-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#047857] dark:text-[#6EE7B7]">
                        After (Corrected &amp; Natural)
                      </p>
                      {isSpeechSupported() && (
                        <button
                          type="button"
                          onClick={() => void playAudioOrSpeak(correction.corrected, undefined, { rate: 'normal' })}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--cat-speaking)] hover:underline"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Hear</span>
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 text-lg font-semibold text-[var(--text-primary)] leading-relaxed">
                      {correction.corrected}
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--text-muted)]">{correction.meaningPreservedNote}</p>
                  </div>
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-5 space-y-2">
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Bilingual Summary (English + தமிழ்)
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[68ch]">
                    {correction.overallSummary}
                  </p>
                  <p className="font-tamil text-sm font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD] leading-relaxed">
                    {correction.overallTamilExplanation}
                  </p>
                  <p className="pt-1 text-xs text-[var(--text-muted)]">
                    Additional example:{' '}
                    <strong className="text-[var(--text-primary)]">{correction.additionalExample}</strong>
                  </p>
                </div>
              </div>

              {correction.errors.length > 0 && (
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-4">
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Detailed Rule Breakdown
                  </h3>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {correction.errors.map((errItem, idx) => (
                      <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                            {errItem.category} · {errItem.rule}
                          </span>
                          <span className="text-xs font-mono">
                            <span className="line-through text-rose-600 dark:text-rose-300">
                              {errItem.originalSegment}
                            </span>{' '}
                            →{' '}
                            <span className="font-semibold text-[#047857] dark:text-[#6EE7B7]">
                              {errItem.correctedSegment}
                            </span>
                          </span>
                        </div>
                        <p className="text-sm text-[var(--text-primary)]">{errItem.englishExplanation}</p>
                        <p className="font-tamil text-xs font-medium text-[var(--text-secondary)]">
                          {errItem.tamilExplanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* TAB 2: GRAMMAR LAB */}
      {activeTab === 'lab' && activeLesson && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Curriculum Navigation */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                  <span>Lab Progress</span>
                  <span>{labPercent}% ({completedTopics.length}/{GRAMMAR_CURRICULUM.length})</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                    style={{ width: `${labPercent}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'basic', label: 'Basic Grammar' },
                    { id: 'sentence', label: 'Sentence Rules' },
                    { id: 'tenses', label: 'All 12 Tenses' },
                    { id: 'advanced', label: 'Advanced' },
                    { id: 'vocabulary', label: 'Idioms & Vocab' },
                  ] as { id: GrammarLessonItem['section']; label: string }[]
                ).map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectSection(sec.id)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      sectionFilter === sec.id
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
                {filteredLessons.map((lesson) => {
                  const done = completedTopics.includes(lesson.id);
                  const active = lesson.id === activeLesson.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        playSoundCue('tap');
                        setSelectedLessonId(lesson.id);
                        setSelectedAnswers({});
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] dark:text-[#C4B5FD] font-semibold'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="truncate">{lesson.title}</span>
                      {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Lesson Workspace */}
          <div className="lg:col-span-8 space-y-6">
            <article className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  {activeLesson.level} · <span className="font-tamil">{activeLesson.tamilTitle}</span>
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  {activeLesson.title}
                </h2>
                {activeLesson.simpleDefinition && (
                  <p className="mt-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)]">
                    <strong className="text-[var(--accent-primary)] dark:text-[#C4B5FD]">Simple Definition: </strong>
                    {activeLesson.simpleDefinition}
                  </p>
                )}
              </div>

              {activeLesson.formula && (
                <div className="rounded-2xl bg-[#141933] dark:bg-[#0B0E1A] border border-[#252D4B] px-5 py-3.5 text-xs sm:text-sm font-mono text-[#FCD34D]">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400 mb-0.5">Formula / Pattern</span>
                  {activeLesson.formula}
                </div>
              )}

              <div className="grid gap-5 md:grid-cols-2 border-y border-[var(--border-subtle)] py-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
                    English Explanation
                  </p>
                  <p className="mt-1.5 text-sm text-[var(--text-primary)] leading-relaxed">
                    {activeLesson.englishExplanation}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                    தமிழ் விளக்கம்
                  </p>
                  <p className="mt-1.5 font-tamil text-sm text-[var(--text-primary)] leading-relaxed">
                    {activeLesson.tamilExplanation}
                  </p>
                </div>
              </div>

              {(activeLesson.positiveForm || activeLesson.negativeForm || activeLesson.questionForm) && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5">
                    <p className="text-xs font-bold text-[#047857] dark:text-[#6EE7B7]">Positive</p>
                    <p className="mt-1 text-sm text-[var(--text-primary)]">{activeLesson.positiveForm}</p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5">
                    <p className="text-xs font-bold text-rose-600 dark:text-rose-300">Negative</p>
                    <p className="mt-1 text-sm text-[var(--text-primary)]">{activeLesson.negativeForm}</p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5">
                    <p className="text-xs font-bold text-[#2563EB] dark:text-[#93C5FD]">Question</p>
                    <p className="mt-1 text-sm text-[var(--text-primary)]">{activeLesson.questionForm}</p>
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Examples (Listen &amp; Read)
                </h3>
                <ul className="divide-y divide-[var(--border-subtle)] text-sm text-[var(--text-primary)]">
                  {activeLesson.examples.map((ex, i) => (
                    <li key={i} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <span>{ex}</span>
                      {isSpeechSupported() && (
                        <button
                          type="button"
                          onClick={() => void playAudioOrSpeak(ex, undefined, { rate: 'normal' })}
                          aria-label={`Hear example ${i + 1}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--cat-speaking)] hover:border-[var(--accent-primary)] shrink-0"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Hear</span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-sm space-y-1">
                <p className="font-bold text-[var(--text-primary)]">Common Mistake to Avoid</p>
                <p className="text-rose-600 dark:text-rose-300">
                  Incorrect: <span className="line-through">{activeLesson.commonMistake.wrong}</span>
                </p>
                <p className="text-[#047857] dark:text-[#6EE7B7] font-semibold">
                  Correct: {activeLesson.commonMistake.right}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">{activeLesson.commonMistake.reason}</p>
              </div>

              {activeLesson.realWorldApplication && (
                <div className="rounded-2xl border border-[#0891B2]/30 bg-[#0891B2]/10 p-4 text-sm space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0E7490] dark:text-[#67E8F9]">
                    Real-World Application
                  </p>
                  <p className="text-sm text-[var(--text-primary)]">{activeLesson.realWorldApplication}</p>
                </div>
              )}

              {/* Multiple Interactive Practice Questions */}
              <div className="border-t border-[var(--border-subtle)] pt-5 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      Topic Practice Questions ({lessonQuestions.length})
                    </h3>
                  </div>
                </div>

                {lessonQuestions.map((qItem, qIdx) => {
                  const picked = selectedAnswers[qIdx] ?? null;
                  return (
                    <div
                      key={`${activeLesson.id}-q-${qIdx}`}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-4 space-y-3"
                    >
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        <span className="font-mono text-xs font-bold text-[var(--accent-primary)] dark:text-[#C4B5FD] mr-1.5">
                          Q{qIdx + 1}.
                        </span>
                        {qItem.question}
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {qItem.options.map((opt, idx) => {
                          const isPicked = picked === idx;
                          const isCorrect = idx === qItem.correctIndex;
                          const showOutcome = picked !== null;

                          let btnClass =
                            'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]';
                          if (showOutcome && isCorrect) {
                            btnClass = 'border-[#10B981] bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] font-semibold';
                          } else if (showOutcome && isPicked && !isCorrect) {
                            btnClass = 'border-rose-400 bg-rose-500/12 text-rose-700 dark:text-rose-200';
                          }

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSelectExerciseAnswer(qIdx, idx, qItem.correctIndex)}
                              className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${btnClass}`}
                            >
                              <span>{opt}</span>
                              {showOutcome && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                              {showOutcome && isPicked && !isCorrect && (
                                <XCircle className="h-4 w-4 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {picked !== null && (
                        <MascotTeachingPanel
                          character="grammar_guardian"
                          animationState={picked === qItem.correctIndex ? 'celebrate' : 'encourage'}
                          compact
                          headline={picked === qItem.correctIndex ? 'Great catch!' : 'Let us look closely'}
                          message={qItem.explanation}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
};
