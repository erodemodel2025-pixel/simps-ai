import React, { useState } from 'react';
import { BookOpen, CheckCircle2, FileSearch, HelpCircle, Loader2, Volume2, XCircle } from 'lucide-react';
import { decodeParagraphApi, generateReadingApi } from '../lib/api';
import { isSpeechSupported, speakText } from '../lib/speech';
import type { ParagraphDecodeResult, ReadingPassageResult, StudentLevel } from '../shared/types';

interface ReadingStudioProps {
  level: StudentLevel;
  onReadingCompleted: () => void;
}

const SAMPLE_PARAGRAPH =
  'Resilient learners do not avoid mistakes; instead, they treat every error as a clue that guides them toward mastery. Although reading unfamiliar academic texts can feel overwhelming at first, breaking complex sentences into smaller ideas makes comprehension clear and rewarding.';

export const ReadingStudio: React.FC<ReadingStudioProps> = ({ level, onReadingCompleted }) => {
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

  const handleGenerateReading = async (e: React.FormEvent) => {
    e.preventDefault();
    if (useCustomText && !customText.trim()) {
      setReadingError('Please paste a passage to practice with.');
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
    } catch (err) {
      setReadingError(err instanceof Error ? err.message : 'Unable to prepare reading passage.');
    } finally {
      setReadingLoading(false);
    }
  };

  const handleAnswerQuestion = (questionId: string, optionIdx: number) => {
    if (answers[questionId] !== undefined) return;
    const next = { ...answers, [questionId]: optionIdx };
    setAnswers(next);
    if (passageData && Object.keys(next).length === passageData.questions.length) {
      onReadingCompleted();
    }
  };

  const handleDecodeParagraph = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paragraphInput.trim()) {
      setDecodeError('Please paste a paragraph to decode.');
      return;
    }
    setDecodeError('');
    setDecodeLoading(true);
    try {
      const data = await decodeParagraphApi(paragraphInput.trim(), level);
      setDecoded(data);
    } catch (err) {
      setDecodeError(err instanceof Error ? err.message : 'Unable to decode this paragraph.');
    } finally {
      setDecodeLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161E35]">
              Reading Studio &amp; Paragraph Decoder
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Practice reading comprehension at your level or break down challenging paragraphs sentence by sentence.
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-[#FAF8F4] p-1 border border-[#E6E2D8] self-start">
            <button
              type="button"
              onClick={() => setTab('comprehension')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'comprehension'
                  ? 'bg-[#6246EA] text-white'
                  : 'text-slate-600 hover:text-[#161E35]'
              }`}
            >
              Reading Comprehension
            </button>
            <button
              type="button"
              onClick={() => setTab('decoder')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'decoder'
                  ? 'bg-[#6246EA] text-white'
                  : 'text-slate-600 hover:text-[#161E35]'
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
            className="rounded-2xl border border-[#E6E2D8] bg-white p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setUseCustomText(false)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold border ${
                  !useCustomText
                    ? 'bg-[#F0EDFF] border-[#6246EA] text-[#6246EA]'
                    : 'bg-[#FAF8F4] border-[#E6E2D8] text-slate-600'
                }`}
              >
                Generate Reading Passage
              </button>
              <button
                type="button"
                onClick={() => setUseCustomText(true)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold border ${
                  useCustomText
                    ? 'bg-[#F0EDFF] border-[#6246EA] text-[#6246EA]'
                    : 'bg-[#FAF8F4] border-[#E6E2D8] text-slate-600'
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
                  className="rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#161E35]"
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
                  className="sm:col-span-2 rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#161E35]"
                />
              </div>
            ) : (
              <textarea
                rows={4}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Paste any English passage here to generate comprehension questions..."
                className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-4 text-sm text-[#161E35]"
              />
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={readingLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6246EA] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5237d4] disabled:opacity-60 transition-colors"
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
              <p role="alert" className="text-sm text-rose-700">
                {readingError}
              </p>
            )}
          </form>

          {passageData && (
            <div className="grid gap-6 lg:grid-cols-12">
              <article className="lg:col-span-7 rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {passageData.genre} · {passageData.level} · {passageData.wordCount} words
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-[#161E35]">
                      {passageData.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(passageData.passage, { rate: 'normal' })}
                    disabled={!isSpeechSupported()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#3977FF] disabled:opacity-50"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>Read Aloud</span>
                  </button>
                </div>

                <p className="text-base text-[#161E35] leading-relaxed whitespace-pre-line">
                  {passageData.passage}
                </p>

                {passageData.keyVocabulary?.length > 0 && (
                  <div className="border-t border-[#E6E2D8] pt-4">
                    <h3 className="text-sm font-bold text-[#161E35] mb-2">Key Vocabulary</h3>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {passageData.keyVocabulary.map((kv, i) => (
                        <div key={i} className="rounded-xl bg-[#FAF8F4] border border-[#E6E2D8] p-3">
                          <p className="text-sm font-bold text-[#6246EA]">{kv.word}</p>
                          <p className="text-xs text-slate-700 mt-0.5">{kv.meaning}</p>
                          <p className="text-xs font-medium text-slate-800 mt-0.5">{kv.tamilMeaning}</p>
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
                      className="rounded-2xl border border-[#E6E2D8] bg-white p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#3977FF]">
                          Q{qIdx + 1} · {q.category}
                        </span>
                        {!answered && (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                            }
                            className="inline-flex items-center gap-1 text-slate-500 hover:text-[#6246EA]"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                            <span>Explain</span>
                          </button>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[#161E35]">{q.question}</p>

                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = chosen === oIdx;
                          const isRight = oIdx === q.correctIndex;
                          let cls =
                            'border-[#E6E2D8] bg-[#FAF8F4] text-[#161E35] hover:border-[#6246EA]';
                          if (answered && isRight) {
                            cls = 'border-[#20C9B0] bg-[#20C9B0]/15 text-[#0e8f7c] font-semibold';
                          } else if (answered && isSelected && !isRight) {
                            cls = 'border-rose-300 bg-rose-50 text-rose-800';
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={answered}
                              onClick={() => handleAnswerQuestion(q.id, oIdx)}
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
                        <div className="rounded-xl bg-[#F0EDFF]/60 p-3.5 text-xs space-y-1.5 border border-[#6246EA]/20">
                          <p className="font-semibold text-[#161E35]">{q.correctExplanation}</p>
                          <p className="text-[#6246EA] font-medium">{q.tamilExplanation}</p>
                          {q.incorrectReasons?.length > 0 && (
                            <p className="text-slate-600 pt-1">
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
            className="rounded-2xl border border-[#E6E2D8] bg-white p-6 space-y-4"
          >
            <label htmlFor="paragraph-decoder-input" className="block text-sm font-semibold text-[#161E35]">
              Paste a challenging English paragraph
            </label>
            <textarea
              id="paragraph-decoder-input"
              rows={4}
              value={paragraphInput}
              onChange={(e) => setParagraphInput(e.target.value)}
              className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-4 text-sm text-[#161E35] focus:border-[#6246EA] focus:bg-white focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={decodeLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6246EA] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5237d4] disabled:opacity-60 transition-colors"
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
              <p role="alert" className="text-sm text-rose-700">
                {decodeError}
              </p>
            )}
          </form>

          {decoded && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#161E35]">
                  Paragraph Overview
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-[#FAF8F4] p-4 border border-[#E6E2D8]">
                    <p className="text-xs font-semibold text-[#3977FF]">Summary</p>
                    <p className="mt-1 text-sm text-[#161E35]">{decoded.summary}</p>
                    <p className="mt-2 text-xs font-medium text-[#6246EA]">{decoded.tamilSummary}</p>
                  </div>
                  <div className="rounded-xl bg-[#FAF8F4] p-4 border border-[#E6E2D8] space-y-2 text-xs text-slate-700">
                    <p>
                      <strong className="text-[#161E35]">Central Theme:</strong> {decoded.centralTheme}
                    </p>
                    <p>
                      <strong className="text-[#161E35]">Author&apos;s Intention:</strong>{' '}
                      {decoded.authorIntention}
                    </p>
                    <p>
                      <strong className="text-[#161E35]">Inference:</strong> {decoded.inference}
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="font-display text-xl font-bold text-[#161E35]">
                  Sentence-by-Sentence Breakdown
                </h3>
                {decoded.sentences.map((s) => (
                  <article
                    key={s.index}
                    className="rounded-2xl border border-[#E6E2D8] bg-white p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#6246EA]">
                        Sentence {s.index} · {s.sentencePattern}
                      </span>
                      <span>{s.grammarStructure}</span>
                    </div>
                    <p className="text-base font-semibold text-[#161E35]">{s.original}</p>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl bg-[#FAF8F4] p-3.5 border border-[#E6E2D8]">
                        <p className="text-xs font-semibold text-[#3977FF]">Simple English</p>
                        <p className="mt-1 text-sm text-slate-700">{s.simpleEnglish}</p>
                      </div>
                      <div className="rounded-xl bg-[#F0EDFF]/60 p-3.5 border border-[#6246EA]/20">
                        <p className="text-xs font-semibold text-[#6246EA]">தமிழ் பொருள்</p>
                        <p className="mt-1 text-sm text-[#161E35]">{s.tamilMeaning}</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">
                      <strong className="text-[#161E35]">Main Idea:</strong> {s.mainIdea}{' '}
                      {s.connectors?.length > 0 && `· Connectors: ${s.connectors.join(', ')}`}
                    </p>
                    {s.difficultVocabulary?.length > 0 && (
                      <div className="flex flex-wrap gap-3 pt-1 text-xs">
                        {s.difficultVocabulary.map((dv, idx) => (
                          <span key={idx} className="text-slate-700">
                            <strong className="text-[#161E35]">{dv.word}</strong>: {dv.meaning} (
                            {dv.tamilMeaning})
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
