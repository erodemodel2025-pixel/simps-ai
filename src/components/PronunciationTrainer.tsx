import React, { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Clock,
  Headphones,
  Loader2,
  Mic,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { analyzePronunciationApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { playAudioOrSpeak, stopSpeaking } from '../lib/speech';
import type { PronunciationDossier, PronunciationHistoryItem } from '../shared/types';
import { SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';
import { PronunciationCoachPanel } from './PronunciationCoachPanel';

interface PronunciationTrainerProps {
  defaultAccent: 'en-US' | 'en-GB' | 'en-IN';
  onAccentChange: (accent: 'en-US' | 'en-GB' | 'en-IN') => void;
  personalPronunciationWords: string[];
  pronunciationHistory: PronunciationHistoryItem[];
  onTogglePersonalWord: (word: string) => void;
  onLogPractice: (word: string, accent: 'en-US' | 'en-GB' | 'en-IN') => void;
  onOpenWordExplorer?: (word: string) => void;
}

interface MinimalPairDrill {
  id: string;
  target: string;
  distractor: string;
  targetIpa: string;
  distractorIpa: string;
  soundContrast: string;
  tamilTip: string;
}

const LISTENING_DRILLS: MinimalPairDrill[] = [
  {
    id: 'ship-sheep',
    target: 'ship',
    distractor: 'sheep',
    targetIpa: '/ʃɪp/',
    distractorIpa: '/ʃiːp/',
    soundContrast: 'Short /ɪ/ vs. Long /iː/',
    tamilTip: 'தமிழ் இ (குறில்) vs. ஈ (நெடில்) போல ஒலி நீளத்தைக் கவனிக்கவும்.',
  },
  {
    id: 'vet-wet',
    target: 'vet',
    distractor: 'wet',
    targetIpa: '/vet/',
    distractorIpa: '/wet/',
    soundContrast: 'Labiodental /v/ vs. Bilabial glide /w/',
    tamilTip: '/v/ ஒலிக்கு மேல் பற்கள் கீழ் உதட்டைத் தொடும்; /w/ ஒலிக்கு உதடுகளை வட்டமாக்கவும்.',
  },
  {
    id: 'thin-tin',
    target: 'thin',
    distractor: 'tin',
    targetIpa: '/θɪn/',
    distractorIpa: '/tɪn/',
    soundContrast: 'Dental /θ/ vs. Alveolar /t/',
    tamilTip: '/θ/ ஒலிக்க நாக்கின் நுனி பற்களுக்கு இடையில் மென்மையாக இருக்க வேண்டும்.',
  },
  {
    id: 'live-leave',
    target: 'live',
    distractor: 'leave',
    targetIpa: '/lɪv/',
    distractorIpa: '/liːv/',
    soundContrast: 'Short /ɪ/ vs. Tense /iː/',
    tamilTip: 'Live (வாழ்தல்) குறுகிய ஒலி; Leave (புறப்படுதல்) நீண்ட ஒலி.',
  },
  {
    id: 'dessert-desert',
    target: 'dessert',
    distractor: 'desert',
    targetIpa: '/dɪˈzɜːrt/',
    distractorIpa: '/ˈdez.ərt/',
    soundContrast: 'Second-syllable stress vs. First-syllable stress',
    tamilTip: 'இனிப்பு (dessert) இரண்டாவது அசையில் அழுத்தம்; பாலைவனம் (desert) முதல் அசையில் அழுத்தம்.',
  },
];

const STARTER_PRACTICE_WORDS = [
  'Conscientious',
  'Meticulous',
  'Petrichor',
  'Ephemeral',
  'Vocabulary',
  'Throughout',
  'Wednesday',
];

export const PronunciationTrainer: React.FC<PronunciationTrainerProps> = ({
  defaultAccent,
  onAccentChange,
  personalPronunciationWords,
  pronunciationHistory,
  onTogglePersonalWord,
  onLogPractice,
  onOpenWordExplorer,
}) => {
  const [wordInput, setWordInput] = useState('Conscientious');
  const [dossier, setDossier] = useState<PronunciationDossier | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Listening Discrimination Drill State
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillPlayTarget, setDrillPlayTarget] = useState<'target' | 'distractor'>('target');
  const [drillSelected, setDrillSelected] = useState<string | null>(null);
  const [drillScore, setDrillScore] = useState({ correct: 0, attempts: 0 });
  const [drillAudioMessage, setDrillAudioMessage] = useState('');

  const loadWord = async (target: string) => {
    const clean = target.trim();
    if (!clean) {
      setError('Enter any English word or phrase to practice its pronunciation.');
      playSoundCue('error');
      return;
    }
    setError('');
    setLoading(true);
    setWordInput(clean);
    try {
      const data = await analyzePronunciationApi(clean);
      setDossier(data);
      playSoundCue('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze pronunciation right now.');
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWord('Conscientious');
    return () => stopSpeaking();
  }, []);

  const currentDrill = LISTENING_DRILLS[drillIdx % LISTENING_DRILLS.length];
  const mysteryWord =
    drillPlayTarget === 'target' ? currentDrill.target : currentDrill.distractor;

  const handlePlayMysteryDrill = () => {
    setDrillAudioMessage('');
    void playAudioOrSpeak(mysteryWord, undefined, {
      accent: defaultAccent,
      rate: 'normal',
      onSourceResolved: (_src, detail) => setDrillAudioMessage(detail || ''),
      onError: (msg) => setDrillAudioMessage(msg),
    });
  };

  const handleAnswerDrill = (choice: string) => {
    if (drillSelected) return;
    setDrillSelected(choice);
    const isCorrect = choice === mysteryWord;
    playSoundCue(isCorrect ? 'success' : 'error');
    setDrillScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      attempts: prev.attempts + 1,
    }));
    onLogPractice(mysteryWord, defaultAccent);
  };

  const handleNextDrill = () => {
    setDrillIdx((prev) => (prev + 1) % LISTENING_DRILLS.length);
    setDrillPlayTarget((prev) => (prev === 'target' ? 'distractor' : 'target'));
    setDrillSelected(null);
    setDrillAudioMessage('');
  };

  const isPinned = Boolean(
    dossier &&
      personalPronunciationWords.some((w) => w.toLowerCase() === dossier.word.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <section className="theme-surface-card p-6 sm:p-8 space-y-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--cat-speaking)]">
            <Mic className="h-4 w-4" />
            <span>Pronunciation Studio</span>
          </div>
          <h1 className="mt-1 theme-hero-word text-2xl sm:text-3xl text-[var(--text-primary)]">
            Phonetics, Articulation &amp; Listening Studio
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Dedicated spoken-English studio with syllable stress maps, mouth &amp; tongue articulation guides, US / UK / Indian English comparisons, minimal-pair listening drills, and mic checks.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadWord(wordInput);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={wordInput}
              onChange={(e) => setWordInput(e.target.value)}
              placeholder="Type any word to inspect mouth placement and syllable stress..."
              className="theme-control w-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="theme-control inline-flex items-center justify-center gap-2 bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{loading ? 'Analyzing...' : 'Analyze Word'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--text-muted)]">Practice words:</span>
          {STARTER_PRACTICE_WORDS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => void loadWord(w)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              {w}
            </button>
          ))}
        </div>

        {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
      </section>

      {loading && (
        <SimpsLoadingState
          mascot="pronunciation_master"
          accentHex="#0891B2"
          headline="Preparing syllable stress and mouth guide..."
          subtitle="Mapping phonetic transcription, Tamil contrast cues, and articulatory tips."
        />
      )}

      {dossier && !loading && (
        <section className="theme-surface-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <button
              type="button"
              onClick={() => {
                playSoundCue('bookmark');
                onTogglePersonalWord(dossier.word);
              }}
              className="theme-control inline-flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              {isPinned ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10B981]" />
                  <span>In Pronunciation List</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>Save to Pronunciation List</span>
                </>
              )}
            </button>

            {onOpenWordExplorer && (
              <button
                type="button"
                onClick={() => onOpenWordExplorer(dossier.word)}
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Open Full Dictionary Entry →
              </button>
            )}
          </div>

          <PronunciationCoachPanel
            dossier={dossier}
            defaultAccent={defaultAccent}
            onAccentChange={onAccentChange}
            onPracticeRecorded={(w) => onLogPractice(w, defaultAccent)}
          />
        </section>
      )}

      {/* Listening Discrimination Exercises (Minimal Pairs) */}
      <section className="theme-surface-card p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
              <Headphones className="h-4 w-4" />
              <span>Listening Discrimination Exercise</span>
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {currentDrill.soundContrast}
            </h2>
          </div>

          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Accuracy: {drillScore.correct}/{drillScore.attempts}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handlePlayMysteryDrill}
            className="theme-control inline-flex items-center gap-2 bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white hover:opacity-90"
          >
            <Volume2 className="h-4 w-4" />
            <span>Play Mystery Word</span>
          </button>

          {[
            { word: currentDrill.target, ipa: currentDrill.targetIpa },
            { word: currentDrill.distractor, ipa: currentDrill.distractorIpa },
          ].map((option) => {
            const isChosen = drillSelected === option.word;
            const isRight = drillSelected !== null && option.word === mysteryWord;
            const isWrong = isChosen && option.word !== mysteryWord;
            return (
              <button
                key={option.word}
                type="button"
                disabled={drillSelected !== null}
                onClick={() => handleAnswerDrill(option.word)}
                className={`theme-control inline-flex items-center gap-2 border px-4 py-2 text-sm font-bold transition-colors ${
                  isRight
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : isWrong
                      ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                <span>{option.word}</span>
                <span className="font-mono text-xs font-normal text-[var(--text-muted)]">
                  {option.ipa}
                </span>
              </button>
            );
          })}
        </div>

        {drillAudioMessage && (
          <p className="text-[11px] text-[var(--text-muted)]">{drillAudioMessage}</p>
        )}

        {drillSelected && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                {drillSelected === mysteryWord ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-600" />
                )}
                <span>
                  {drillSelected === mysteryWord
                    ? `Correct! You identified "${mysteryWord}".`
                    : `The spoken word was "${mysteryWord}". Listen to both carefully.`}
                </span>
              </p>
              <p className="font-tamil text-xs text-[var(--text-secondary)]">
                {currentDrill.tamilTip}
              </p>
            </div>
            <button
              type="button"
              onClick={handleNextDrill}
              className="theme-control bg-[var(--text-primary)] text-[var(--bg-canvas)] px-4 py-2 text-xs font-bold shrink-0"
            >
              Next Pair →
            </button>
          </div>
        )}
      </section>

      {/* Personal Pronunciation Word List + Practice History */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="theme-surface-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Saved Pronunciation List ({personalPronunciationWords.length})
          </h2>
          {personalPronunciationWords.length === 0 ? (
            <SimpsEmptyState
              variant="bookshelf"
              title="No pronunciation words saved yet"
              description="Pin tricky words above to drill their accent and syllables anytime."
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {personalPronunciationWords.map((word) => (
                <div
                  key={word}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <button
                    type="button"
                    onClick={() => void loadWord(word)}
                    className="hover:text-[var(--accent-primary)]"
                  >
                    {word}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void playAudioOrSpeak(word, undefined, { accent: defaultAccent, rate: 'slow' })
                    }
                    aria-label={`Hear ${word} slowly`}
                    className="text-[var(--cat-speaking)] hover:opacity-80"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePersonalWord(word)}
                    aria-label={`Remove ${word}`}
                    className="text-[var(--text-muted)] hover:text-rose-500"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="theme-surface-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--cat-speaking)]" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Recent Pronunciation Practice ({pronunciationHistory.length})
            </h2>
          </div>
          {pronunciationHistory.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Practice words or listening drills above to record sessions.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)] text-xs">
              {pronunciationHistory.slice(0, 8).map((item, idx) => (
                <li
                  key={`${item.word}-${item.practicedAt}-${idx}`}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => void loadWord(item.word)}
                    className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {item.word}
                  </button>
                  <span className="text-[var(--text-muted)]">
                    {item.accent} · {new Date(item.practicedAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
