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
import { isSpeechSupported, speakText } from '../lib/speech';
import type {
  AnniyanCaseRecord,
  AnniyanInvestigationResult,
  StudentLevel,
} from '../shared/types';
import { CloudThinkerSVG, ExplorerPipSVG } from './SimpsMascots';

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
      return;
    }

    setError('');
    setFallbackNotice('');
    setSavedToast(false);
    setLoading(true);

    try {
      const data = await investigateReverseApi(clean, level);
      setResult(data);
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
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecord = () => {
    if (!result) return;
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
      <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[#EAE4D7] dark:border-[#242B47] pb-5">
          <div>
            <p className="text-xs font-semibold text-[#FF5A5F]">Meaning-to-Word Finder</p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#141933] dark:text-white">
              Reverse Dictionary
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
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
                onClick={() => setActiveTab(t.id)}
                className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 transition-colors ${
                  activeTab === t.id
                    ? 'bg-[#6D28D9] text-white'
                    : 'border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] text-slate-700 dark:text-slate-300 hover:border-[#6D28D9]'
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
              className="rounded-2xl border-2 border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] p-4 sm:p-5 space-y-3 focus-within:border-[#6D28D9]"
            >
              <label
                htmlFor="reverse-clue-input"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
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
                className="w-full rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] px-4 py-3 text-sm sm:text-base text-[#141933] dark:text-white placeholder:text-slate-400 focus:border-[#6D28D9] focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">Try:</span>
                  {SAMPLE_CLUES.slice(0, 3).map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setQuery(sample);
                        void runReverseLookup(sample);
                      }}
                      className="rounded-lg border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] px-2.5 py-1 font-medium text-[#141933] dark:text-slate-200 hover:border-[#6D28D9] hover:text-[#6D28D9]"
                    >
                      {sample}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#5B21B6] disabled:opacity-60 whitespace-nowrap shrink-0"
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

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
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
                  className="underline decoration-slate-400 hover:text-[#6D28D9] dark:hover:text-white"
                >
                  {sample}
                </button>
              ))}
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-3 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs text-rose-700 dark:text-rose-200"
              >
                <CloudThinkerSVG className="h-10 w-10 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* LOADING STATE */}
      {activeTab === 'find' && loading && (
        <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-8 flex flex-col items-center text-center gap-3">
          <ExplorerPipSVG className="w-24 h-24" />
          <h2 className="font-display text-lg font-bold text-[#141933] dark:text-white">
            Matching your description to exact English words...
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Checking English nuance, natural Tamil equivalents, and related concepts.
          </p>
        </section>
      )}

      {/* CLEAN EDITORIAL RESULT CARD */}
      {activeTab === 'find' && result && !loading && (
        <article className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-8 shadow-xs space-y-6">
          {fallbackNotice && (
            <p className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
              {fallbackNotice}
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[#EAE4D7] dark:border-[#242B47] pb-5">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                  Best Word Match
                </span>{' '}
                · <span className="capitalize">{result.partOfSpeech}</span>
                {result.detectedLanguage ? ` · Input: ${result.detectedLanguage}` : ''}
              </p>

              <h2 className="mt-2 font-editorial text-4xl sm:text-5xl font-bold text-[#141933] dark:text-white">
                {result.bestMatch}
              </h2>
              {(result.phonetic || result.ipa) && (
                <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {result.phonetic} {result.ipa && result.ipa !== result.phonetic ? `· ${result.ipa}` : ''}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => speakText(result.bestMatch, { rate: 'normal' })}
              disabled={!isSpeechSupported()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] px-4 py-2 text-xs font-semibold text-[#141933] dark:text-white hover:border-[#6D28D9] self-start disabled:opacity-50"
            >
              <Volume2 className="h-4 w-4 text-[#6D28D9]" />
              <span>Pronounce</span>
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Simple English Meaning
              </p>
              <p className="text-base text-[#141933] dark:text-slate-100 leading-relaxed">
                {result.exactMeaning || result.englishDefinition}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
                தமிழ் பொருள்
              </p>
              <p className="text-lg font-bold text-[#141933] dark:text-white">
                {result.tamilMeaning}
              </p>
            </div>
          </div>

          <div className="border-t border-[#EAE4D7] dark:border-[#242B47] pt-5 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Why This Word Fits Your Idea
            </h3>
            <p className="text-sm text-[#141933] dark:text-slate-200 leading-relaxed">
              {result.whyItMatches}
            </p>
            {result.usageDifferences && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong>Nuance note:</strong> {result.usageDifferences}
              </p>
            )}
          </div>

          {result.examples?.length > 0 && (
            <div className="border-t border-[#EAE4D7] dark:border-[#242B47] pt-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                In Natural Sentences
              </h3>
              <ol className="divide-y divide-[#EAE4D7] dark:divide-[#242B47]">
                {result.examples.slice(0, 3).map((ex, i) => (
                  <li key={i} className="py-2.5 first:pt-0 last:pb-0 text-sm space-y-1">
                    <p className="text-[#141933] dark:text-slate-100">{ex.sentence}</p>
                    {ex.tamilTranslation && (
                      <p className="text-xs text-[#6D28D9] dark:text-[#A78BFA]">
                        {ex.tamilTranslation}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {result.alternateSuspects?.length > 0 && (
            <div className="border-t border-[#EAE4D7] dark:border-[#242B47] pt-5 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Other Words You Might Mean
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {result.alternateSuspects.map((alt) => (
                  <button
                    key={alt.word}
                    type="button"
                    onClick={() => onExploreWord(alt.word)}
                    className="rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] p-4 text-left hover:border-[#6D28D9] transition-colors space-y-1"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-lg font-bold text-[#141933] dark:text-white">
                        {alt.word}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {alt.partOfSpeech}
                      </span>
                    </div>
                    {alt.tamilMeaning && (
                      <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                        {alt.tamilMeaning}
                      </p>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-400">{alt.nuance}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 border-t border-[#EAE4D7] dark:border-[#242B47] pt-5">
            <button
              type="button"
              onClick={() => onExploreWord(result.bestMatch)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D28D9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5B21B6]"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>See Full Visual Meaning</span>
            </button>
            <button
              type="button"
              onClick={handleSaveRecord}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] px-4 py-2.5 text-xs font-semibold text-[#141933] dark:text-white hover:border-[#6D28D9]"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4D7] dark:border-[#242B47] px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#141933] dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Search</span>
            </button>
          </div>
        </article>
      )}

      {/* TAB 2: SAVED CLUES NOTEBOOK */}
      {activeTab === 'notebook' && (
        <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#6D28D9]" />
                <h2 className="font-display text-2xl font-bold text-[#141933] dark:text-white">
                  Saved Clue Notes
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Your personal list of descriptions and exact English words saved during exploration.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={notebookFilter}
                onChange={(e) => setNotebookFilter(e.target.value)}
                placeholder="Filter saved clues..."
                className="w-full rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] pl-9 pr-3 py-2 text-xs text-[#141933] dark:text-white placeholder:text-slate-400"
              />
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No saved clue notes yet. Describe an idea and click &ldquo;Save Clue Note&rdquo;.
            </div>
          ) : (
            <div className="divide-y divide-[#EAE4D7] dark:divide-[#242B47]">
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
                        className="font-display text-xl font-bold text-[#141933] dark:text-white hover:text-[#6D28D9]"
                      >
                        {rec.word}
                      </button>
                      <span className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                        {rec.tamilMeaning}
                      </span>
                      <span className="text-xs text-slate-400">{rec.date}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <strong>Clue:</strong> &ldquo;{rec.description}&rdquo; — {rec.englishDefinition}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onExploreWord(rec.word)}
                      className="rounded-lg border border-[#EAE4D7] dark:border-[#242B47] px-3 py-1.5 text-xs font-semibold text-[#141933] dark:text-slate-200 hover:border-[#6D28D9]"
                    >
                      Explore
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      aria-label={`Delete clue note for ${rec.word}`}
                      className="rounded-lg border border-[#EAE4D7] dark:border-[#242B47] p-1.5 text-slate-400 hover:text-rose-500"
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
        <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#FF5A5F]">{study.code}</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#141933] dark:text-white">
              Reverse Clue Studies
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              See how three everyday clues point cleanly to one sharp English word.
            </p>
          </div>

          <ol className="divide-y divide-[#EAE4D7] dark:divide-[#242B47]">
            {study.clues.map((clue, idx) => (
              <li
                key={idx}
                className="py-3 first:pt-0 last:pb-0 text-sm text-[#141933] dark:text-slate-200"
              >
                <span className="font-mono text-xs font-bold text-[#6D28D9] dark:text-[#A78BFA] mr-2">
                  0{idx + 1}.
                </span>
                {clue}
              </li>
            ))}
          </ol>

          {!revealedStudy ? (
            <button
              type="button"
              onClick={() => setRevealedStudy(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#5B21B6]"
            >
              <Eye className="h-4 w-4" />
              <span>Reveal Word &amp; Explanation</span>
            </button>
          ) : (
            <div className="border-t border-[#EAE4D7] dark:border-[#242B47] pt-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-editorial text-3xl font-bold text-[#141933] dark:text-white">
                    {study.word}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {study.partOfSpeech}
                  </span>
                </div>
                <span className="text-sm font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                  {study.tamilMeaning}
                </span>
              </div>
              <p className="text-sm text-[#141933] dark:text-slate-200 leading-relaxed">
                {study.explanation}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onExploreWord(study.word)}
                  className="rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                >
                  Explore {study.word}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStudyIdx((i) => (i + 1) % WORKED_CLUE_EXAMPLES.length);
                    setRevealedStudy(false);
                  }}
                  className="rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] px-4 py-2 text-xs font-semibold text-[#141933] dark:text-white hover:border-[#6D28D9]"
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
