import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, FileSearch, HelpCircle, Loader2, Pause, Play, Square, Volume2, XCircle } from 'lucide-react';
import { decodeParagraphApi, generateReadingApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, pauseSpeaking, resumeSpeaking, speakText, stopSpeaking } from '../lib/speech';
import type { ParagraphDecodeResult, ReadingPassageResult, StudentLevel } from '../shared/types';
import { AnimeEnvironmentLayer, SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';
import { MascotTeachingPanel } from './AnimeMascotSystem';

interface ReadingStudioProps {
  level: StudentLevel;
  onReadingCompleted: () => void;
  onOpenWordExplorer?: (word: string) => void;
}

const SAMPLE_PARAGRAPH =
  'Resilient learners do not avoid mistakes; instead, they treat every error as a clue that guides them toward mastery. Although reading unfamiliar academic texts can feel overwhelming at first, breaking complex sentences into smaller ideas makes comprehension clear and rewarding.';

export const ReadingStudio: React.FC<ReadingStudioProps> = ({
  level,
  onReadingCompleted,
  onOpenWordExplorer,
}) => {
  const [tab, setTab] = useState<'comprehension' | 'decoder'>('comprehension');

  // Reading Comprehension state
  const [genre, setGenre] = useState('informative article');
  const [topic, setTopic] = useState('');
  const [customText, setCustomText] = useState('');
  const [useCustomText, setUseCustomText] = useState(false);
  const [passageData, setPassageData] = useState<ReadingPassageResult | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [readingLoading, setReadingLoading] = useState(false);
  const [readingError, setReadingError] = useState('');

  // Paragraph Decoder state
  const [paragraphInput, setParagraphInput] = useState(SAMPLE_PARAGRAPH);
  const [decoded, setDecoded] = useState<ParagraphDecodeResult | null>(null);
  const [decodeLoading, setDecodeLoading] = useState(false);
  const [decodeError, setDecodeError] = useState('');
  const [readingAudioState, setReadingAudioState] = useState<'idle' | 'playing' | 'paused'>('idle');

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleToggleReadingAudio = () => {
    if (!passageData) return;
    if (readingAudioState === 'playing') {
      pauseSpeaking();
      setReadingAudioState('paused');
      return;
    }
    if (readingAudioState === 'paused') {
      resumeSpeaking();
      setReadingAudioState('playing');
      return;
    }
    setReadingAudioState('playing');
    void speakText(passageData.passage, {
      rate: 'normal',
      onPauseChange: (p) => setReadingAudioState(p ? 'paused' : 'playing'),
      onEnd: () => setReadingAudioState('idle'),
      onError: () => setReadingAudioState('idle'),
    });
  };

  const handleGenerateReading = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (useCustomText && !customText.trim()) {
      setReadingError('Please paste a passage to practice with.');
      playSoundCue('error');
      return;
    }
    setReadingError('');
    setReadingLoading(true);
    setAnswers({});
    setRevealedHints({});

    try {
      const data = await generateReadingApi({
        level,
        genre,
        topic: !useCustomText ? topic.trim() || undefined : undefined,
        customText: useCustomText ? customText.trim() : undefined,
      });
      setPassageData(data);
      playSoundCue('success');
    } catch (err) {
      setReadingError(err instanceof Error ? err.message : 'Unable to prepare reading passage.');
      playSoundCue('error');
    } finally {
      setReadingLoading(false);
    }
  };

  const handleAnswerQuestion = (questionId: string, optionIdx: number, correctIdx: number) => {
    if (answers[questionId] !== undefined) return;
    playSoundCue(optionIdx === correctIdx ? 'success' : 'error');
    const next = { ...answers, [questionId]: optionIdx };
    setAnswers(next);
    if (passageData && Object.keys(next).length === passageData.questions.length) {
      playSoundCue('complete');
      onReadingCompleted();
    }
  };

  const handleDecodeParagraph = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!paragraphInput.trim()) {
      setDecodeError('Please paste a paragraph to decode.');
      playSoundCue('error');
      return;
    }
    setDecodeError('');
    setDecodeLoading(true);
    try {
      const data = await decodeParagraphApi(paragraphInput.trim(), level);
      setDecoded(data);
      playSoundCue('success');
    } catch (err) {
      setDecodeError(err instanceof Error ? err.message : 'Unable to decode this paragraph.');
      playSoundCue('error');
    } finally {
      setDecodeLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden theme-surface-card p-6 sm:p-8 shadow-xs">
        <AnimeEnvironmentLayer environment="library" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
              Reading &amp; Comprehension Studio
            </p>
            <h1 className="mt-1 theme-hero-word text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Reading Studio &amp; Paragraph Decoder
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Practice reading comprehension at your level or break down challenging paragraphs sentence by sentence.
            </p>
          </div>
          <div className="theme-control inline-flex bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)] self-start">
            <button
              type="button"
              onClick={() => {
                playSoundCue('tap');
                setTab('comprehension');
              }}
              className={`theme-control px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                tab === 'comprehension'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Reading Comprehension
            </button>
            <button
              type="button"
              onClick={() => {
                playSoundCue('tap');
                setTab('decoder');
              }}
              className={`theme-control px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                tab === 'decoder'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              AI Paragraph Decoder
            </button>
          </div>
        </div>
      </section>

      {/* TAB 1: READING COMPREHENSION */}
      {tab === 'comprehension' && (
        <div className="space-y-6">
          <form
            onSubmit={handleGenerateReading}
            className="theme-surface-card p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setUseCustomText(false)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-colors ${
                  !useCustomText
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)] dark:text-[#C4B5FD]'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Generate Reading Passage
              </button>
              <button
                type="button"
                onClick={() => setUseCustomText(true)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-colors ${
                  useCustomText
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)] dark:text-[#C4B5FD]'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Paste My Own Passage
              </button>
            </div>

            {!useCustomText ? (
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  aria-label="Passage type"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                >
                  <option value="short story">Short story</option>
                  <option value="informative article">Informative article</option>
                  <option value="academic passage">Academic passage</option>
                  <option value="advanced vocabulary passage">Advanced vocabulary passage</option>
                  <option value="biography">Inspiring biography</option>
                </select>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Optional topic (e.g., Space, Ocean life, Kindness)"
                  className="sm:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
            ) : (
              <textarea
                rows={4}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Paste any English passage here to generate comprehension questions..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-sm text-[var(--text-primary)]"
              />
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={readingLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-colors"
              >
                {readingLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <BookOpen className="h-4 w-4" />
                )}
                <span>{readingLoading ? 'Preparing Passage...' : 'Start Reading Practice'}</span>
              </button>
            </div>

            {readingError && (
              <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">
                {readingError}
              </p>
            )}
          </form>

          {readingLoading && (
            <SimpsLoadingState
              mascot="curious_scholar"
              accentHex="#DB2777"
              headline="Composing your reading passage..."
              subtitle="Building comprehension questions, key vocabulary glosses, and Tamil explanations."
            />
          )}

          {!passageData && !readingLoading && (
            <SimpsEmptyState
              variant="quiet_library"
              title="Open a curated passage at your level"
              description="Generate a story, article, or biography with highlighted vocabulary and interactive comprehension checks."
              action={
                <button
                  type="button"
                  onClick={() => void handleGenerateReading()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Start Sample Reading</span>
                </button>
              }
            />
          )}

          {passageData && !readingLoading && (
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              <article className="lg:col-span-7 theme-surface-card p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                      {passageData.genre} · {passageData.level} · {passageData.wordCount} words
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                      {passageData.title}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleReadingAudio}
                      disabled={!isSpeechSupported()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--cat-speaking)] disabled:opacity-50"
                    >
                      {readingAudioState === 'playing' ? (
                        <>
                          <Pause className="h-4 w-4" />
                          <span>Pause</span>
                        </>
                      ) : readingAudioState === 'paused' ? (
                        <>
                          <Play className="h-4 w-4" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4" />
                          <span>Read Aloud</span>
                        </>
                      )}
                    </button>
                    {readingAudioState !== 'idle' && (
                      <button
                        type="button"
                        onClick={() => {
                          stopSpeaking();
                          setReadingAudioState('idle');
                        }}
                        aria-label="Stop reading aloud"
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-2 text-xs font-semibold text-[var(--text-secondary)]"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" />
                        <span>Stop</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-base text-[var(--text-primary)] leading-relaxed whitespace-pre-line max-w-[65ch]">
                  {passageData.passage}
                </p>

                {passageData.keyVocabulary?.length > 0 && (
                  <div className="border-t border-[var(--border-subtle)] pt-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                      Key Vocabulary
                    </h3>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {passageData.keyVocabulary.map((kv, i) => (
                        <div key={i} className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3">
                          <div className="flex items-center justify-between gap-2">
                            {onOpenWordExplorer ? (
                              <button
                                type="button"
                                onClick={() => {
                                  playSoundCue('tap');
                                  onOpenWordExplorer(kv.word);
                                }}
                                className="text-sm font-bold text-[var(--accent-primary)] dark:text-[#C4B5FD] hover:underline text-left"
                              >
                                {kv.word} →
                              </button>
                            ) : (
                              <p className="text-sm font-bold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                                {kv.word}
                              </p>
                            )}
                          </div>
                          <p className="text-xs text-[var(--text-secondary)] mt-0.5">{kv.meaning}</p>
                          <p className="font-tamil text-xs font-medium text-[var(--text-primary)] mt-0.5">
                            {kv.tamilMeaning}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>

              <section className="lg:col-span-5 space-y-4">
                {passageData.questions.map((q, qIdx) => {
                  const chosen = answers[q.id];
                  const answered = chosen !== undefined;
                  const showExplanation = answered || revealedHints[q.id];

                  return (
                    <div
                      key={q.id}
                      className="theme-surface-card p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--cat-speaking)]">
                          Q{qIdx + 1} · {q.category}
                        </span>
                        {!answered && (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                            }
                            className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                            <span>Explain</span>
                          </button>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{q.question}</p>

                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = chosen === oIdx;
                          const isRight = oIdx === q.correctIndex;
                          let cls =
                            'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]';
                          if (answered && isRight) {
                            cls = 'border-[#10B981] bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7] font-semibold';
                          } else if (answered && isSelected && !isRight) {
                            cls = 'border-rose-400 bg-rose-500/12 text-rose-700 dark:text-rose-200';
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={answered}
                              onClick={() => handleAnswerQuestion(q.id, oIdx, q.correctIndex)}
                              className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors ${cls}`}
                            >
                              <span>{opt}</span>
                              {answered && isRight && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                              {answered && isSelected && !isRight && (
                                <XCircle className="h-4 w-4 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {showExplanation && (
                        <div className="rounded-xl bg-[var(--accent-soft)] p-3.5 text-xs space-y-1.5 border border-[var(--accent-primary)]/20">
                          <p className="font-semibold text-[var(--text-primary)]">{q.correctExplanation}</p>
                          <p className="font-tamil text-[var(--accent-primary)] dark:text-[#C4B5FD] font-medium">
                            {q.tamilExplanation}
                          </p>
                          {q.incorrectReasons?.length > 0 && (
                            <p className="text-[var(--text-secondary)] pt-1">
                              Why other choices differ: {q.incorrectReasons.join(' ')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AI PARAGRAPH DECODER */}
      {tab === 'decoder' && (
        <div className="space-y-6">
          <form
            onSubmit={handleDecodeParagraph}
            className="theme-surface-card p-6 space-y-4"
          >
            <label htmlFor="paragraph-decoder-input" className="block text-sm font-semibold text-[var(--text-primary)]">
              Paste a challenging English paragraph
            </label>
            <textarea
              id="paragraph-decoder-input"
              rows={4}
              value={paragraphInput}
              onChange={(e) => setParagraphInput(e.target.value)}
              className="theme-control w-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-elevated)] focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={decodeLoading}
                className="theme-control inline-flex items-center gap-2 bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-colors"
              >
                {decodeLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileSearch className="h-4 w-4" />
                )}
                <span>{decodeLoading ? 'Decoding Paragraph...' : 'Decode Paragraph'}</span>
              </button>
            </div>
            {decodeError && (
              <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">
                {decodeError}
              </p>
            )}
          </form>

          {decodeLoading && (
            <SimpsLoadingState
              mascot="tamil_bridge"
              accentHex="#D97706"
              headline="Decoding paragraph sentence by sentence..."
              subtitle="Extracting central themes, simpler English rewrites, and bilingual Tamil breakdowns."
            />
          )}

          {decoded && !decodeLoading && (
            <div className="space-y-6">
              <section className="theme-surface-card p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  Paragraph Overview
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="theme-control bg-[var(--bg-subtle)] p-4 border border-[var(--border-subtle)]">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
                      Summary
                    </p>
                    <p className="mt-1.5 text-sm text-[var(--text-primary)]">{decoded.summary}</p>
                    <p className="mt-2 font-tamil text-xs font-medium text-[var(--accent-primary)]">
                      {decoded.tamilSummary}
                    </p>
                  </div>
                  <div className="theme-control bg-[var(--bg-subtle)] p-4 border border-[var(--border-subtle)] space-y-2 text-xs text-[var(--text-secondary)]">
                    <p>
                      <strong className="text-[var(--text-primary)]">Central Theme:</strong> {decoded.centralTheme}
                    </p>
                    <p>
                      <strong className="text-[var(--text-primary)]">Author&apos;s Intention:</strong>{' '}
                      {decoded.authorIntention}
                    </p>
                    <p>
                      <strong className="text-[var(--text-primary)]">Inference:</strong> {decoded.inference}
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  Sentence-by-Sentence Breakdown
                </h3>
                {decoded.sentences.map((s) => (
                  <article
                    key={s.index}
                    className="theme-surface-card p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                        Sentence {s.index} · {s.sentencePattern}
                      </span>
                      <span>{s.grammarStructure}</span>
                    </div>
                    <p className="text-base font-semibold text-[var(--text-primary)] max-w-[65ch]">{s.original}</p>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5 border border-[var(--border-subtle)]">
                        <p className="text-xs font-semibold text-[#2563EB] dark:text-[#93C5FD]">Simple English</p>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">{s.simpleEnglish}</p>
                      </div>
                      <div className="rounded-xl bg-[var(--accent-soft)] p-3.5 border border-[var(--accent-primary)]/20">
                        <p className="text-xs font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                          தமிழ் பொருள்
                        </p>
                        <p className="mt-1 font-tamil text-sm text-[var(--text-primary)]">{s.tamilMeaning}</p>
                      </div>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">
                      <strong className="text-[var(--text-primary)]">Main Idea:</strong> {s.mainIdea}{' '}
                      {s.connectors?.length > 0 && `· Connectors: ${s.connectors.join(', ')}`}
                    </p>
                    {s.difficultVocabulary?.length > 0 && (
                      <div className="flex flex-wrap gap-3 pt-1 text-xs">
                        {s.difficultVocabulary.map((dv, idx) => (
                          <span key={idx} className="text-[var(--text-secondary)]">
                            {onOpenWordExplorer ? (
                              <button
                                type="button"
                                onClick={() => {
                                  playSoundCue('tap');
                                  onOpenWordExplorer(dv.word);
                                }}
                                className="font-bold text-[var(--accent-primary)] hover:underline"
                              >
                                {dv.word}
                              </button>
                            ) : (
                              <strong className="text-[var(--text-primary)]">{dv.word}</strong>
                            )}
                            : {dv.meaning} (
                            <span className="font-tamil">{dv.tamilMeaning}</span>)
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </section>

              <MascotTeachingPanel
                character="curious_scholar"
                animationState="celebrate"
                compact
                headline="Comprehension Tip"
                message="Try reading the simplified sentence out loud before jumping back to the original complex structure — it locks both grammar and rhythm into memory."
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
