import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  ALL_QUIZ_QUESTION_TYPES,
  buildUniqueQuizSession,
  shuffleArray,
} from '../data/quizBank';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, playAudioOrSpeak } from '../lib/speech';
import type {
  QuizQuestionItem,
  QuizQuestionType,
  QuizResultSummary,
  SpacedReviewCard,
} from '../shared/types';
import { AnimeEnvironmentLayer } from './AnimeEnvironments';
import { MascotTeachingPanel } from './AnimeMascotSystem';

export { ALL_QUIZ_QUESTION_TYPES, buildUniqueQuizSession };

interface QuizEngineProps {
  savedCards: SpacedReviewCard[];
  grammarMistakeAreas: Record<string, number>;
  quizHistory: QuizResultSummary[];
  onRecordMistake: (topic: string) => void;
  onCompleteQuiz: (summary: QuizResultSummary) => void;
}



export const QuizEngine: React.FC<QuizEngineProps> = ({
  savedCards,
  grammarMistakeAreas,
  quizHistory,
  onRecordMistake,
  onCompleteQuiz,
}) => {
  const [difficulty, setDifficulty] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [questions, setQuestions] = useState<QuizQuestionItem[]>(() =>
    buildUniqueQuizSession({ difficulty: 'all', topicFilter: 'all', savedCards, count: 10 })
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [builtTiles, setBuiltTiles] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, { chosen: string; correct: boolean }>>({});
  const [finished, setFinished] = useState(false);

  const currentQuestion = questions[currentIndex];
  const mistakeCount = Object.keys(grammarMistakeAreas).length;

  const startFreshQuiz = (nextDiff = difficulty, nextTopic = topicFilter) => {
    playSoundCue('tap');
    const nextList = buildUniqueQuizSession({
      difficulty: nextDiff,
      topicFilter: nextTopic,
      savedCards,
      count: 10,
    });
    setQuestions(nextList);
    setCurrentIndex(0);
    setSelectedOption(null);
    setBuiltTiles([]);
    setAnswers({});
    setFinished(false);
  };

  const retryWrongQuestions = () => {
    const wrongList = questions.filter((q) => answers[q.id] && !answers[q.id].correct);
    if (wrongList.length === 0) return;
    playSoundCue('tap');
    setQuestions(shuffleArray(wrongList));
    setCurrentIndex(0);
    setSelectedOption(null);
    setBuiltTiles([]);
    setAnswers({});
    setFinished(false);
  };

  const submitAnswer = (chosenAnswer: string) => {
    if (!currentQuestion || answers[currentQuestion.id]) return;
    const isCorrect =
      chosenAnswer.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase();
    setSelectedOption(chosenAnswer);
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: { chosen: chosenAnswer, correct: isCorrect },
    }));
    if (isCorrect) {
      playSoundCue('complete');
    } else {
      playSoundCue('error');
      onRecordMistake(currentQuestion.topic);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setBuiltTiles([]);
    } else {
      const correctCount = questions.filter((q) => answers[q.id]?.correct).length;
      const weakAreas = Array.from(
        new Set(
          questions
            .filter((q) => answers[q.id] && !answers[q.id].correct)
            .map((q) => q.topic)
        )
      );
      onCompleteQuiz({
        id: `quiz-${Date.now()}`,
        date: new Date().toISOString(),
        topic: topicFilter === 'all' ? 'Mixed Practice' : topicFilter,
        difficulty,
        totalQuestions: questions.length,
        correctCount,
        weakAreas,
      });
      setFinished(true);
      playSoundCue('complete');
    }
  };

  const scoreCount = useMemo(
    () => questions.filter((q) => answers[q.id]?.correct).length,
    [questions, answers]
  );

  const wrongQuestionsCount = useMemo(
    () => questions.filter((q) => answers[q.id] && !answers[q.id].correct).length,
    [questions, answers]
  );

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <AnimeEnvironmentLayer environment="grammar" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--cat-grammar)] dark:text-[#C4B5FD]">
              <HelpCircle className="h-4 w-4" />
              <span>Adaptive Assessment &amp; Practice</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Interactive Quiz Studio
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Non-repeating bilingual questions across vocabulary, synonyms, antonyms, grammar rules, pronunciation, context clues, and sentence building.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter quiz difficulty"
              value={difficulty}
              onChange={(e) => {
                const next = e.target.value as 'all' | 'Beginner' | 'Intermediate' | 'Advanced';
                setDifficulty(next);
                startFreshQuiz(next, topicFilter);
              }}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              <option value="all">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select
              aria-label="Filter quiz topic"
              value={topicFilter}
              onChange={(e) => {
                setTopicFilter(e.target.value);
                startFreshQuiz(difficulty, e.target.value);
              }}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              <option value="all">All 10 Question Types</option>
              <option value="Vocabulary">Vocabulary, Idioms &amp; Meaning</option>
              <option value="Grammar">Grammar &amp; Tenses</option>
              <option value="synonym">Synonyms &amp; Antonyms</option>
              <option value="Pronunciation">Listening &amp; Pronunciation</option>
              <option value="Personal Dictionary">My Saved Words</option>
            </select>

            <button
              type="button"
              onClick={() => startFreshQuiz(difficulty, topicFilter)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Shuffled Set</span>
            </button>
          </div>
        </div>
      </section>

      {finished ? (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#10B981]">Quiz Completed</p>
              <h2 className="font-display text-3xl font-extrabold text-[var(--text-primary)] mt-1 tabular-nums">
                Score: {scoreCount} / {questions.length} ({Math.round((scoreCount / Math.max(1, questions.length)) * 100)}%)
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                {wrongQuestionsCount === 0
                  ? 'Every question answered cleanly with strong English & Tamil mastery.'
                  : `You had ${wrongQuestionsCount} question${wrongQuestionsCount === 1 ? '' : 's'} to revisit. Practice them again right now to lock them in.`}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {wrongQuestionsCount > 0 && (
                <button
                  type="button"
                  onClick={retryWrongQuestions}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5A5F] px-4 py-2.5 text-xs font-bold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry Incorrect Answers ({wrongQuestionsCount})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => startFreshQuiz(difficulty, topicFilter)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Start New Quiz</span>
              </button>
            </div>
          </div>

          {quizHistory.length > 0 && (
            <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Recent Quiz History ({mistakeCount} tracked grammar focus areas)
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {quizHistory.slice(0, 3).map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs"
                  >
                    <p className="font-bold text-[var(--text-primary)]">{q.topic}</p>
                    <p className="text-[var(--text-secondary)] tabular-nums">
                      {q.correctCount}/{q.totalQuestions} · {new Date(q.date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        currentQuestion && (
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                Question {currentIndex + 1} of {questions.length} · {currentQuestion.type.replace(/_/g, ' ')}
              </span>
              <span className="font-semibold text-[var(--text-muted)]">
                {currentQuestion.topic} · {currentQuestion.difficulty}
              </span>
            </div>

            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                style={{ width: `${Math.round(((currentIndex + 1) / questions.length) * 100)}%` }}
              />
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug">
                {currentQuestion.prompt}
              </h2>
              {currentQuestion.tamilHint && (
                <p className="font-tamil text-sm font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  Clue: {currentQuestion.tamilHint}
                </p>
              )}
              {currentQuestion.audioWord && isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() =>
                    void playAudioOrSpeak(currentQuestion.audioWord!, undefined, { rate: 'slow' })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Hear &ldquo;{currentQuestion.audioWord}&rdquo; Pronunciation</span>
                </button>
              )}
            </div>

            {currentQuestion.matchingPairs && (
              <div className="grid gap-2 sm:grid-cols-3 text-xs">
                {currentQuestion.matchingPairs.map((p) => (
                  <div
                    key={p.left}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3"
                  >
                    <p className="font-bold text-[var(--text-primary)]">{p.left}</p>
                    <p className="text-[var(--text-secondary)] mt-0.5">{p.right}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Sentence Construction Interactive Tile Builder */}
            {currentQuestion.type === 'sentence_construction' && currentQuestion.wordTiles ? (
              <div className="space-y-4">
                <div className="min-h-[54px] rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 flex flex-wrap items-center gap-2">
                  {builtTiles.length === 0 ? (
                    <span className="text-xs text-[var(--text-muted)]">
                      Click word tiles below in the right order...
                    </span>
                  ) : (
                    builtTiles.map((w, idx) => (
                      <button
                        key={`${w}-${idx}`}
                        type="button"
                        disabled={Boolean(answers[currentQuestion.id])}
                        onClick={() => setBuiltTiles((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-primary)] px-3 py-1.5 text-sm font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]"
                      >
                        {w}
                      </button>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {currentQuestion.wordTiles.map((tile, idx) => {
                    const alreadyUsedCount = builtTiles.filter((t) => t === tile).length;
                    const availableCount = currentQuestion.wordTiles!.filter((t) => t === tile).length;
                    const disabled = alreadyUsedCount >= availableCount || Boolean(answers[currentQuestion.id]);
                    return (
                      <button
                        key={`${tile}-${idx}`}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          playSoundCue('tap');
                          setBuiltTiles((prev) => [...prev, tile]);
                        }}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-40"
                      >
                        {tile}
                      </button>
                    );
                  })}
                </div>

                {!answers[currentQuestion.id] && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={builtTiles.length === 0}
                      onClick={() => submitAnswer(builtTiles.join(' '))}
                      className="rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                    >
                      Check Sentence Order
                    </button>
                    <button
                      type="button"
                      onClick={() => setBuiltTiles([])}
                      className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {(currentQuestion.options || []).map((opt) => {
                  const answered = answers[currentQuestion.id];
                  const isPicked = selectedOption === opt;
                  const isCorrect = opt === currentQuestion.correctAnswer;

                  let cls =
                    'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]';
                  if (answered && isCorrect) {
                    cls = 'border-[#10B981] bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] font-semibold';
                  } else if (answered && isPicked && !isCorrect) {
                    cls = 'border-rose-400 bg-rose-500/12 text-rose-700 dark:text-rose-200';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(answered)}
                      onClick={() => submitAnswer(opt)}
                      className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${cls}`}
                    >
                      <span>{opt}</span>
                      {answered && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                      {answered && isPicked && !isCorrect && <XCircle className="h-4 w-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {answers[currentQuestion.id] && (
              <div className="space-y-4 pt-2">
                <MascotTeachingPanel
                  character={answers[currentQuestion.id].correct ? 'simps_sensei' : 'grammar_guardian'}
                  animationState={answers[currentQuestion.id].correct ? 'celebrate' : 'encourage'}
                  compact
                  headline={
                    answers[currentQuestion.id].correct
                      ? 'Spot on!'
                      : `Right answer: ${currentQuestion.correctAnswer}`
                  }
                  message={currentQuestion.explanation}
                  tamilNote={currentQuestion.tamilExplanation}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-white"
                  >
                    {currentIndex + 1 < questions.length ? 'Next Question →' : 'See Final Score'}
                  </button>
                </div>
              </div>
            )}
          </section>
        )
      )}
    </div>
  );
};
