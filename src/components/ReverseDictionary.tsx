import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Eye,
  FileSearch,
  FolderPlus,
  Loader2,
  RotateCcw,
  Search,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  ApiRequestError,
  investigateReverseApi,
  smartExploreSearchApi,
} from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, speakText } from '../lib/speech';
import type {
  AnniyanCaseRecord,
  AnniyanInvestigationResult,
  StudentLevel,
} from '../shared/types';
import { AnimeEnvironmentLayer, SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';
import { MascotSprite } from './AnimeMascotSystem';

interface ReverseDictionaryProps {
  level: StudentLevel;
  savedRecords: AnniyanCaseRecord[];
  onSaveRecord: (record: AnniyanCaseRecord) => void;
  onDeleteRecord: (id: string) => void;
  onExploreWord: (word: string) => void;
}

type ReverseTab = 'find' | 'notebook' | 'detective';

const SAMPLE_CLUES = [
  'Someone who loves books',
  'Someone who speaks many languages',
  'Pleasant smell after rain',
  'மழைக்குப் பிறகு வரும் மண் வாசனை',
  'Romba bayapadura aal oru vishayatha pathi',
];

const WORKED_CLUE_EXAMPLES = [
  {
    id: 'clue-1',
    code: 'Clue Study 01',
    clues: [
      'Recovers quickly after tough setbacks or failure.',
      'Keeps moving forward calmly under pressure.',
      'Tamil Clue: சவால்களிலிருந்து விரைவில் மீண்டு எழும் திறனுள்ள.',
    ],
    word: 'Resilient',
    partOfSpeech: 'Adjective',
    tamilMeaning: 'மீள்திறன் கொண்ட',
    explanation:
      'Resilient describes someone or something that bends under stress without breaking and bounces back strong.',
  },
  {
    id: 'clue-2',
    code: 'Clue Study 02',
    clues: [
      'Inspects every tiny detail with extreme precision.',
      'Leaves zero room for careless shortcuts.',
      'Tamil Clue: நுணுக்கமாகவும் மிகக் கவனமாகவும் செயல்படும்.',
    ],
    word: 'Meticulous',
    partOfSpeech: 'Adjective',
    tamilMeaning: 'நுணுக்கமான கவனம் கொண்ட',
    explanation:
      'Meticulous comes from careful attention to detail—ideal for describing thorough craftsmanship, study, or editing.',
  },
  {
    id: 'clue-3',
    code: 'Clue Study 03',
    clues: [
      'Speaks smoothly, persuasively, and touches listeners.',
      'Finds the exact clear phrasing for complex feelings.',
      'Tamil Clue: சொல்வளமும் ஆற்றலும் மிக்க பேச்சுத் திறன்.',
    ],
    word: 'Eloquent',
    partOfSpeech: 'Adjective',
    tamilMeaning: 'சொல்வளம் மிக்க / தெளிவாகப் பேசும்',
    explanation:
      'Eloquent captures graceful, moving, and persuasive speaking or writing that makes listeners feel understood.',
  },
];

export const ReverseDictionary: React.FC<ReverseDictionaryProps> = ({
  level,
  savedRecords,
  onSaveRecord,
  onDeleteRecord,
  onExploreWord,
}) => {
  const [activeTab, setActiveTab] = useState<ReverseTab>('find');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<AnniyanInvestigationResult | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  const [notebookFilter, setNotebookFilter] = useState('');
  const [studyIdx, setStudyIdx] = useState(0);
  const [revealedStudy, setRevealedStudy] = useState(false);

  const runReverseLookup = async (clueText = query) => {
    const clean = clueText.trim();
    if (!clean) {
      setError('Describe an idea, feeling, action, or situation to find the exact word.');
      playSoundCue('error');
      return;
    }

    setError('');
    setFallbackNotice('');
    setSavedToast(false);
    setLoading(true);

    try {
      const data = await investigateReverseApi(clean, level);
      setResult(data);
      playSoundCue('success');
    } catch (err) {
      if (err instanceof ApiRequestError && (err.status === 429 || err.status === 503)) {
        try {
          const smart = await smartExploreSearchApi(clean, level);
          if (smart.primaryWord) {
            const pw = smart.primaryWord;
            setResult({
              caseNumber: `SIMPS-${Math.floor(100 + Math.random() * 899)}`,
              query: clean,
              detectedLanguage: /[\u0B80-\u0BFF]/.test(clean) ? 'Tamil' : 'English',
              bestMatch: pw.correctSpelling || pw.word,
              confidence: smart.relevanceLabel === 'Best match' ? 'high' : 'medium',
              phonetic: pw.phonetic || '',
              ipa: pw.ipa || pw.phonetic || '',
              partOfSpeech: pw.partOfSpeech || 'word',
              englishDefinition: pw.englishMeaning,
              exactMeaning: pw.englishMeaning,
              tamilMeaning: pw.tamilMeaning,
              whyItMatches:
                smart.clarificationNote ||
                `Matched "${clean}" using SIMPS AI's linguistic concept index and verified dictionary definitions.`,
              evidenceClues: [
                pw.usageContext || `Primary part of speech: ${pw.partOfSpeech}`,
                smart.relevanceLabel,
              ],
              examples: pw.examples || [],
              alternateSuspects: smart.alternatives.map((alt) => ({
                word: alt.word,
                partOfSpeech: alt.partOfSpeech || 'word',
                nuance: alt.differenceNote,
                tamilMeaning: alt.tamilMeaning || '',
              })),
              wordConnections: [...(pw.relatedWords || []), ...(pw.synonyms || []).map((s) => s.word)].slice(
                0,
                8
              ),
            });
            setFallbackNotice(
              'Live AI deep lookup is currently resting, so SIMPS AI matched your description using our curated bilingual concept index.'
            );
            playSoundCue('success');
            setLoading(false);
            return;
          }
        } catch {
          // Continue to error display below
        }
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to match that description right now. Please try a clearer phrase.'
      );
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecord = () => {
    if (!result) return;
    playSoundCue('bookmark');
    onSaveRecord({
      id: `${result.caseNumber}-${Date.now()}`,
      caseNumber: result.caseNumber,
      word: result.bestMatch,
      description: result.query,
      date: new Date().toISOString().slice(0, 10),
      englishDefinition: result.englishDefinition,
      tamilMeaning: result.tamilMeaning,
    });
    setSavedToast(true);
  };

  const filteredRecords = savedRecords.filter(
    (c) =>
      c.word.toLowerCase().includes(notebookFilter.toLowerCase()) ||
      c.description.toLowerCase().includes(notebookFilter.toLowerCase())
  );

  const study = WORKED_CLUE_EXAMPLES[studyIdx % WORKED_CLUE_EXAMPLES.length];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header & Input Stage */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <AnimeEnvironmentLayer environment="dictionary" />
        <div className="relative z-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#FF5A5F]">
                Meaning-to-Word Finder
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)]">
                Reverse Dictionary
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Know what you want to say, but forgot the word? Describe it in English, தமிழ், or Tanglish.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
              {(
                [
                  { id: 'find', label: 'Find Word' },
                  { id: 'notebook', label: `Saved Clues (${savedRecords.length})` },
                  { id: 'detective', label: 'Clue Studies' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playSoundCue('tap');
                    setActiveTab(t.id);
                  }}
                  className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 transition-colors ${
                    activeTab === t.id
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* TAB 1: FIND WORD FROM MEANING */}
          {activeTab === 'find' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runReverseLookup();
                }}
                className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 sm:p-5 space-y-3 focus-within:border-[var(--accent-primary)]"
              >
                <label
                  htmlFor="reverse-clue-input"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Describe the feeling, person, object, or situation
                </label>
                <textarea
                  id="reverse-clue-input"
                  rows={3}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g. Someone who loves books, Pleasant smell after rain, அல்லது தமிழில் விளக்கவும்..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[var(--text-muted)]">Try:</span>
                    {SAMPLE_CLUES.slice(0, 3).map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => {
                          setQuery(sample);
                          void runReverseLookup(sample);
                        }}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileSearch className="h-4 w-4" />
                    )}
                    <span>{loading ? 'Searching meanings...' : 'Find Exact Word'}</span>
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  Tamil / Tanglish starters:
                </span>
                {SAMPLE_CLUES.slice(3).map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setQuery(sample);
                      void runReverseLookup(sample);
                    }}
                    className="underline decoration-current/40 hover:text-[var(--accent-primary)]"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-3 rounded-2xl border border-rose-300/60 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200"
                >
                  <MascotSprite
                    character="word_explorer"
                    animationState="confused"
                    className="w-12 h-14 shrink-0"
                  />
                  <span>{error}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* LOADING STATE */}
      {activeTab === 'find' && loading && (
        <SimpsLoadingState
          mascot="word_explorer"
          accentHex="#6D28D9"
          headline="Matching your description to exact English words..."
          subtitle="Checking English nuance, natural Tamil equivalents, and related concepts."
        />
      )}

      {/* EMPTY STATE */}
      {activeTab === 'find' && !result && !loading && (
        <SimpsEmptyState
          variant="magnifying_glass"
          title="Have the meaning on the tip of your tongue?"
          description="Describe any object, feeling, or situation in English, Tamil, or Tanglish and Word Explorer will uncover the exact word."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('Someone who loves books');
                void runReverseLookup('Someone who loves books');
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <FileSearch className="h-4 w-4" />
              <span>Try &ldquo;Someone who loves books&rdquo;</span>
            </button>
          }
        />
      )}

      {/* CLEAN EDITORIAL RESULT CARD */}
      {activeTab === 'find' && result && !loading && (
        <article className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs space-y-6">
          {fallbackNotice && (
            <p className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2.5 text-xs text-[var(--text-primary)]">
              {fallbackNotice}
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                <span className="font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  Best Word Match
                </span>{' '}
                · <span className="capitalize">{result.partOfSpeech}</span>
                {result.detectedLanguage ? ` · Input: ${result.detectedLanguage}` : ''}
              </p>

              <h2 className="mt-2 font-editorial text-4xl sm:text-5xl font-bold text-[var(--text-primary)]">
                {result.bestMatch}
              </h2>
              {(result.phonetic || result.ipa) && (
                <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                  {result.phonetic} {result.ipa && result.ipa !== result.phonetic ? `· ${result.ipa}` : ''}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => speakText(result.bestMatch, { rate: 'normal' })}
              disabled={!isSpeechSupported()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] self-start disabled:opacity-50"
            >
              <Volume2 className="h-4 w-4 text-[var(--cat-speaking)]" />
              <span>Pronounce</span>
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Simple English Meaning
              </p>
              <p className="text-base text-[var(--text-primary)] leading-relaxed">
                {result.exactMeaning || result.englishDefinition}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                தமிழ் பொருள்
              </p>
              <p className="font-tamil text-lg font-bold text-[var(--text-primary)]">
                {result.tamilMeaning}
              </p>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-5 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#6EE7B7]">
              Why This Word Fits Your Idea
            </h3>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed max-w-[65ch]">
              {result.whyItMatches}
            </p>
            {result.usageDifferences && (
              <p className="text-xs text-[var(--text-secondary)]">
                <strong>Nuance note:</strong> {result.usageDifferences}
              </p>
            )}
          </div>

          {result.examples?.length > 0 && (
            <div className="border-t border-[var(--border-subtle)] pt-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                In Natural Sentences
              </h3>
              <ol className="divide-y divide-[var(--border-subtle)]">
                {result.examples.slice(0, 3).map((ex, i) => (
                  <li key={i} className="py-2.5 first:pt-0 last:pb-0 text-sm space-y-1">
                    <p className="text-[var(--text-primary)]">{ex.sentence}</p>
                    {ex.tamilTranslation && (
                      <p className="font-tamil text-xs text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                        {ex.tamilTranslation}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {result.alternateSuspects?.length > 0 && (
            <div className="border-t border-[var(--border-subtle)] pt-5 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Other Words You Might Mean
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {result.alternateSuspects.map((alt) => (
                  <button
                    key={alt.word}
                    type="button"
                    onClick={() => onExploreWord(alt.word)}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-left hover:border-[var(--accent-primary)] transition-colors space-y-1"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-lg font-bold text-[var(--text-primary)]">
                        {alt.word}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">
                        {alt.partOfSpeech}
                      </span>
                    </div>
                    {alt.tamilMeaning && (
                      <p className="font-tamil text-xs font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                        {alt.tamilMeaning}
                      </p>
                    )}
                    <p className="text-xs text-[var(--text-secondary)]">{alt.nuance}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 border-t border-[var(--border-subtle)] pt-5">
            <button
              type="button"
              onClick={() => onExploreWord(result.bestMatch)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>See Full Visual Meaning</span>
            </button>
            <button
              type="button"
              onClick={handleSaveRecord}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              <FolderPlus className="h-3.5 w-3.5 text-[#FF5A5F]" />
              <span>{savedToast ? 'Saved to Clues Notebook' : 'Save Clue Note'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setQuery('');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Search</span>
            </button>
          </div>
        </article>
      )}

      {/* TAB 2: SAVED CLUES NOTEBOOK */}
      {activeTab === 'notebook' && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[var(--accent-primary)]" />
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Saved Clue Notes
                </h2>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Your personal list of descriptions and exact English words saved during exploration.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="text"
                value={notebookFilter}
                onChange={(e) => setNotebookFilter(e.target.value)}
                placeholder="Filter saved clues..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <SimpsEmptyState
              variant="bookshelf"
              title="No saved clue notes yet"
              description="Describe an idea in Reverse Dictionary and click Save Clue Note to keep words you discover."
            />
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {filteredRecords.map((rec) => (
                <article
                  key={rec.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <button
                        type="button"
                        onClick={() => onExploreWord(rec.word)}
                        className="font-display text-xl font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {rec.word}
                      </button>
                      <span className="font-tamil text-xs font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                        {rec.tamilMeaning}
                      </span>
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">{rec.date}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      <strong>Clue:</strong> &ldquo;{rec.description}&rdquo; — {rec.englishDefinition}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onExploreWord(rec.word)}
                      className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                    >
                      Explore
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      aria-label={`Delete clue note for ${rec.word}`}
                      className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: CLUE STUDIES */}
      {activeTab === 'detective' && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#FF5A5F]">{study.code}</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Reverse Clue Studies
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              See how three everyday clues point cleanly to one sharp English word.
            </p>
          </div>

          <ol className="divide-y divide-[var(--border-subtle)]">
            {study.clues.map((clue, idx) => (
              <li
                key={idx}
                className="py-3 first:pt-0 last:pb-0 text-sm text-[var(--text-primary)]"
              >
                <span className="font-mono text-xs font-bold text-[var(--accent-primary)] dark:text-[#C4B5FD] mr-2 tabular-nums">
                  0{idx + 1}.
                </span>
                {clue}
              </li>
            ))}
          </ol>

          {!revealedStudy ? (
            <button
              type="button"
              onClick={() => {
                playSoundCue('tap');
                setRevealedStudy(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95"
            >
              <Eye className="h-4 w-4" />
              <span>Reveal Word &amp; Explanation</span>
            </button>
          ) : (
            <div className="border-t border-[var(--border-subtle)] pt-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-editorial text-3xl font-bold text-[var(--text-primary)]">
                    {study.word}
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    {study.partOfSpeech}
                  </span>
                </div>
                <span className="font-tamil text-sm font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                  {study.tamilMeaning}
                </span>
              </div>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                {study.explanation}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onExploreWord(study.word)}
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  Explore {study.word}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStudyIdx((i) => (i + 1) % WORKED_CLUE_EXAMPLES.length);
                    setRevealedStudy(false);
                  }}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  Next Clue Study
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
