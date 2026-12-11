import React, { useState } from 'react';
import { BookOpen, Eye, Loader2, Sparkles, Volume2 } from 'lucide-react';
import { getTrainerModuleApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, speakText } from '../lib/speech';
import type { StudentLevel, TrainerCategory, TrainerCollectionResult } from '../shared/types';
import { AnimeEnvironmentLayer, SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';

interface VocabularyTrainerProps {
  level: StudentLevel;
  onOpenWordExplorer: (word: string) => void;
}

const TRAINER_CATEGORIES: { id: TrainerCategory; label: string }[] = [
  { id: 'word_of_day', label: 'Word of the Day' },
  { id: 'academic', label: 'Academic Vocabulary' },
  { id: 'daily_use', label: 'Daily-Use English' },
  { id: 'formal_informal', label: 'Formal vs. Informal' },
  { id: 'confused_words', label: 'Confused Words' },
  { id: 'idioms', label: 'Idioms' },
  { id: 'phrasal_verbs', label: 'Phrasal Verbs' },
  { id: 'collocations', label: 'Collocations' },
  { id: 'affixes_roots', label: 'Prefixes, Suffixes & Roots' },
];

export const VocabularyTrainer: React.FC<VocabularyTrainerProps> = ({
  level,
  onOpenWordExplorer,
}) => {
  const [category, setCategory] = useState<TrainerCategory>('word_of_day');
  const [customFocus, setCustomFocus] = useState('');
  const [data, setData] = useState<TrainerCollectionResult | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoad = async (selectedCat = category) => {
    setCategory(selectedCat);
    setError('');
    setLoading(true);
    setRevealedAnswers({});
    try {
      const res = await getTrainerModuleApi(selectedCat, level, customFocus.trim() || undefined);
      setData(res);
      playSoundCue('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load vocabulary module.');
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <AnimeEnvironmentLayer environment="vocabulary" />
        <div className="relative z-10 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--cat-vocab)]">
              <BookOpen className="h-4 w-4" />
              <span>Vocabulary Mastery Garden</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Advanced Vocabulary Trainer
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Strengthen everyday fluency, academic writing, idioms, phrasal verbs, and word roots with Tamil support.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {TRAINER_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => void handleLoad(cat.id)}
                disabled={loading}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  category === cat.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={customFocus}
              onChange={(e) => setCustomFocus(e.target.value)}
              placeholder="Optional focus (e.g., Meticulous, Affect vs Effect, Business)"
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={() => void handleLoad(category)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>{loading ? 'Loading...' : 'Generate Training Set'}</span>
            </button>
          </div>

          {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        </div>
      </section>

      {loading && (
        <SimpsLoadingState
          mascot="word_explorer"
          accentHex="#FF5A5F"
          headline="Preparing curated vocabulary set..."
          subtitle="Gathering authentic usage pairs, Tamil glosses, and quick self-check prompts."
        />
      )}

      {!data && !loading && (
        <SimpsEmptyState
          variant="bookshelf"
          title="Pick a vocabulary category to begin training"
          description="Practice expressive words like Meticulous, commonly confused pairs, idioms, and root words with instant Tamil recall checks."
          action={
            <button
              type="button"
              onClick={() => void handleLoad('word_of_day')}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Sparkles className="h-4 w-4" />
              <span>Load Word of the Day Set</span>
            </button>
          }
        />
      )}

      {data && !loading && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{data.heading}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{data.description}</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {data.items.map((item, idx) => (
              <article
                key={idx}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{item.title}</h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {item.subtitle}
                        {item.phonetic ? ` · ${item.phonetic}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(item.title, { rate: 'normal' })}
                      disabled={!isSpeechSupported()}
                      aria-label={`Pronounce ${item.title}`}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2 text-[var(--cat-speaking)] hover:border-[var(--accent-primary)] disabled:opacity-50"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-sm text-[var(--text-primary)]">{item.englishMeaning}</p>
                  <p className="font-tamil text-sm font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                    {item.tamilMeaning}
                  </p>

                  {item.usageComparison && (
                    <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-subtle)] rounded-xl p-3 border border-[var(--border-subtle)]">
                      {item.usageComparison}
                    </p>
                  )}

                  <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-secondary)]">
                    {item.examples.map((ex, eIdx) => (
                      <li key={eIdx}>{ex}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Quick Check: {item.practicePrompt}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playSoundCue('tap');
                        setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }));
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cat-speaking)] hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{revealedAnswers[idx] ? 'Hide Answer' : 'Show Answer'}</span>
                    </button>
                    {!item.title.includes(' ') && (
                      <button
                        type="button"
                        onClick={() => onOpenWordExplorer(item.title)}
                        className="text-xs font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD] hover:underline"
                      >
                        Open in Word Explorer →
                      </button>
                    )}
                  </div>
                  {revealedAnswers[idx] && (
                    <p className="text-xs font-medium text-[#047857] dark:text-[#6EE7B7] bg-emerald-500/12 rounded-xl p-2.5">
                      {item.practiceAnswer}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
