import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Loader2, Sparkles, XCircle } from 'lucide-react';
import { GRAMMAR_CURRICULUM, type GrammarLessonItem } from '../data/grammarCurriculum';
import { correctGrammarApi } from '../lib/api';
import type { GrammarCorrectionMode, GrammarCorrectionResult, StudentLevel } from '../shared/types';

interface GrammarIntelligenceProps {
  level: StudentLevel;
  completedTopics: string[];
  onCompleteTopic: (topicId: string) => void;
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
  const [selectedLessonId, setSelectedLessonId] = useState<string>(GRAMMAR_CURRICULUM[6].id);
  const activeLesson =
    GRAMMAR_CURRICULUM.find((l) => l.id === selectedLessonId) || filteredLessons[0];
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  const handleCorrect = async (textToCheck = inputText, selectedMode = mode) => {
    const cleaned = textToCheck.trim();
    if (!cleaned) {
      setError('Please enter a sentence or paragraph to check.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await correctGrammarApi(cleaned, selectedMode, level);
      setCorrection(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check grammar right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSection = (sec: GrammarLessonItem['section']) => {
    setSectionFilter(sec);
    const first = GRAMMAR_CURRICULUM.find((l) => l.section === sec);
    if (first) {
      setSelectedLessonId(first.id);
      setSelectedAnswer(null);
    }
  };

  const handleSelectExerciseAnswer = (idx: number) => {
    setSelectedAnswer(idx);
    if (activeLesson && idx === activeLesson.exercise.correctIndex) {
      onCompleteTopic(activeLesson.id);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Mode Switcher */}
      <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161E35]">
              Grammar Intelligence
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Correct your sentences with bilingual Tamil explanations or study grammar step by step.
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-[#FAF8F4] p-1 border border-[#E6E2D8] self-start">
            <button
              type="button"
              onClick={() => setActiveTab('corrector')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'corrector'
                  ? 'bg-[#6246EA] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#161E35]'
              }`}
            >
              AI Grammar Corrector
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lab')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'lab'
                  ? 'bg-[#6246EA] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#161E35]'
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
          <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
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
                  className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-colors ${
                    mode === m.id
                      ? 'bg-[#F0EDFF] border-[#6246EA] text-[#6246EA]'
                      : 'bg-[#FAF8F4] border-[#E6E2D8] text-slate-600 hover:text-[#161E35]'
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
                className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-4 text-base text-[#161E35] focus:border-[#6246EA] focus:bg-white focus:outline-none"
              />
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span>Try test cases:</span>
                  {SAMPLE_CORRECTIONS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setInputText(sample);
                        void handleCorrect(sample, mode);
                      }}
                      className="font-medium text-[#3977FF] hover:underline"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6246EA] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5237d4] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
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
              <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                {error}
              </div>
            )}
          </section>

          {correction && (
            <section className="space-y-6">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-[#E6E2D8] bg-white p-6">
                  <p className="text-xs font-semibold text-slate-500">Original Sentence</p>
                  <p className="mt-2 text-base text-slate-700 leading-relaxed">
                    {correction.original}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#20C9B0]/40 bg-white p-6">
                  <p className="text-xs font-semibold text-[#0e8f7c]">Corrected Sentence</p>
                  <p className="mt-2 text-lg font-semibold text-[#161E35] leading-relaxed">
                    {correction.corrected}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">{correction.meaningPreservedNote}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E6E2D8] bg-[#F0EDFF]/50 p-6">
                <h2 className="font-display text-lg font-bold text-[#161E35]">
                  Bilingual Summary (English + தமிழ்)
                </h2>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {correction.overallSummary}
                </p>
                <p className="mt-2 text-sm font-medium text-[#6246EA] leading-relaxed">
                  {correction.overallTamilExplanation}
                </p>
                <p className="mt-3 text-xs text-slate-600">
                  Additional correct example:{' '}
                  <strong className="text-[#161E35]">{correction.additionalExample}</strong>
                </p>
              </div>

              {correction.errors.length > 0 && (
                <div className="rounded-2xl border border-[#E6E2D8] bg-white p-6 space-y-4">
                  <h3 className="font-display text-lg font-bold text-[#161E35]">
                    Detailed Rule Breakdown
                  </h3>
                  <div className="space-y-3">
                    {correction.errors.map((errItem, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-bold text-[#6246EA]">
                            {errItem.category} · {errItem.rule}
                          </span>
                          <span className="text-xs font-mono">
                            <span className="line-through text-rose-600">
                              {errItem.originalSegment}
                            </span>{' '}
                            →{' '}
                            <span className="font-semibold text-[#0e8f7c]">
                              {errItem.correctedSegment}
                            </span>
                          </span>
                        </div>
                        <p className="text-sm text-[#161E35]">{errItem.englishExplanation}</p>
                        <p className="mt-1 text-xs font-medium text-slate-700">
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
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Curriculum Navigation */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-4">
              <div className="grid grid-cols-2 gap-1.5 mb-4">
                {(
                  [
                    { id: 'basic', label: 'Basic Grammar' },
                    { id: 'sentence', label: 'Sentence Rules' },
                    { id: 'tenses', label: 'All 12 Tenses' },
                    { id: 'advanced', label: 'Advanced' },
                  ] as { id: GrammarLessonItem['section']; label: string }[]
                ).map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectSection(sec.id)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      sectionFilter === sec.id
                        ? 'bg-[#6246EA] text-white'
                        : 'bg-[#FAF8F4] text-slate-600 hover:text-[#161E35]'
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
                        setSelectedLessonId(lesson.id);
                        setSelectedAnswer(null);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#F0EDFF] text-[#6246EA] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">{lesson.title}</span>
                      {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#20C9B0]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Lesson Workspace */}
          <div className="lg:col-span-8 space-y-6">
            <article className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8 space-y-5">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {activeLesson.level} · {activeLesson.tamilTitle}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#161E35]">
                  {activeLesson.title}
                </h2>
              </div>

              {activeLesson.formula && (
                <div className="rounded-xl bg-[#161E35] px-4 py-3 text-xs sm:text-sm font-mono text-[#FFD166]">
                  {activeLesson.formula}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-[#FAF8F4] border border-[#E6E2D8] p-4">
                  <p className="text-xs font-semibold text-[#3977FF]">English Explanation</p>
                  <p className="mt-1.5 text-sm text-[#161E35] leading-relaxed">
                    {activeLesson.englishExplanation}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F0EDFF]/60 border border-[#6246EA]/20 p-4">
                  <p className="text-xs font-semibold text-[#6246EA]">தமிழ் விளக்கம்</p>
                  <p className="mt-1.5 text-sm text-[#161E35] leading-relaxed">
                    {activeLesson.tamilExplanation}
                  </p>
                </div>
              </div>

              {(activeLesson.positiveForm || activeLesson.negativeForm || activeLesson.questionForm) && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-3.5">
                    <p className="text-xs font-semibold text-[#0e8f7c]">Positive</p>
                    <p className="mt-1 text-sm text-[#161E35]">{activeLesson.positiveForm}</p>
                  </div>
                  <div className="rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-3.5">
                    <p className="text-xs font-semibold text-rose-600">Negative</p>
                    <p className="mt-1 text-sm text-[#161E35]">{activeLesson.negativeForm}</p>
                  </div>
                  <div className="rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-3.5">
                    <p className="text-xs font-semibold text-[#3977FF]">Question</p>
                    <p className="mt-1 text-sm text-[#161E35]">{activeLesson.questionForm}</p>
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-sm font-bold text-[#161E35] mb-2">Examples</h3>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {activeLesson.examples.map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#FFD166]/60 bg-[#FFD166]/10 p-4 text-sm">
                <p className="font-bold text-[#161E35]">Common Mistake to Avoid</p>
                <p className="mt-1 text-rose-700">
                  Incorrect: <span className="line-through">{activeLesson.commonMistake.wrong}</span>
                </p>
                <p className="text-[#0e8f7c] font-semibold">
                  Correct: {activeLesson.commonMistake.right}
                </p>
                <p className="mt-1 text-xs text-slate-600">{activeLesson.commonMistake.reason}</p>
              </div>

              {/* Interactive Exercise */}
              <div className="border-t border-[#E6E2D8] pt-5">
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="h-4 w-4 text-[#6246EA]" />
                  <h3 className="text-sm font-bold text-[#161E35]">Quick Practice Check</h3>
                </div>
                <p className="text-sm font-medium text-[#161E35] mb-3">
                  {activeLesson.exercise.question}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {activeLesson.exercise.options.map((opt, idx) => {
                    const isPicked = selectedAnswer === idx;
                    const isCorrect = idx === activeLesson.exercise.correctIndex;
                    const showOutcome = selectedAnswer !== null;

                    let btnClass =
                      'border-[#E6E2D8] bg-[#FAF8F4] text-[#161E35] hover:border-[#6246EA]';
                    if (showOutcome && isCorrect) {
                      btnClass = 'border-[#20C9B0] bg-[#20C9B0]/15 text-[#0e8f7c] font-semibold';
                    } else if (showOutcome && isPicked && !isCorrect) {
                      btnClass = 'border-rose-300 bg-rose-50 text-rose-800';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectExerciseAnswer(idx)}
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
                {selectedAnswer !== null && (
                  <p className="mt-3 text-xs text-slate-700 bg-[#FAF8F4] rounded-lg p-3 border border-[#E6E2D8]">
                    {activeLesson.exercise.explanation}
                  </p>
                )}
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
};
