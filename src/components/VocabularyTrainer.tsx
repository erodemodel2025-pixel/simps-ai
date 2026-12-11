import React, { useState } from 'react';
import { BookOpen, Eye, Loader2, Sparkles, Volume2 } from 'lucide-react';
import { getTrainerModuleApi } from '../lib/api';
import { isSpeechSupported, speakText } from '../lib/speech';
import type { StudentLevel, TrainerCategory, TrainerCollectionResult } from '../shared/types';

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load vocabulary module.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8 space-y-5">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#3977FF]" />
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161E35]">
              Advanced Vocabulary Trainer
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">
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
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                category === cat.id
                  ? 'bg-[#6246EA] text-white'
                  : 'border border-[#E6E2D8] bg-[#FAF8F4] text-slate-700 hover:border-[#6246EA]'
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
            className="flex-1 rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#161E35]"
          />
          <button
            type="button"
            onClick={() => void handleLoad(category)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6246EA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5237d4] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{loading ? 'Loading...' : 'Generate Training Set'}</span>
          </button>
        </div>

        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      </section>

      {!data && !loading && (
        <div className="rounded-2xl border border-[#E6E2D8] bg-white p-8 text-center">
          <p className="font-display text-lg font-bold text-[#161E35]">
            Choose any vocabulary category above to begin training
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Practice words like <strong>Meticulous</strong>, commonly confused pairs, idioms, and root words.
          </p>
        </div>
      )}

      {data && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#161E35]">{data.heading}</h2>
            <p className="text-sm text-slate-600">{data.description}</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {data.items.map((item, idx) => (
              <article
                key={idx}
                className="rounded-2xl border border-[#E6E2D8] bg-white p-6 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#161E35]">{item.title}</h3>
                      <p className="text-xs text-slate-500">
                        {item.subtitle}
                        {item.phonetic ? ` · ${item.phonetic}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(item.title, { rate: 'normal' })}
                      disabled={!isSpeechSupported()}
                      aria-label={`Pronounce ${item.title}`}
                      className="rounded-lg border border-[#E6E2D8] p-2 text-[#3977FF] hover:bg-[#FAF8F4] disabled:opacity-50"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-sm text-[#161E35]">{item.englishMeaning}</p>
                  <p className="text-sm font-medium text-[#6246EA]">{item.tamilMeaning}</p>

                  {item.usageComparison && (
                    <p className="text-xs text-slate-600 bg-[#FAF8F4] rounded-lg p-3 border border-[#E6E2D8]">
                      {item.usageComparison}
                    </p>
                  )}

                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                    {item.examples.map((ex, eIdx) => (
                      <li key={eIdx}>{ex}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#E6E2D8] pt-3 space-y-2">
                  <p className="text-xs font-semibold text-[#161E35]">
                    Quick Check: {item.practicePrompt}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3977FF] hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{revealedAnswers[idx] ? 'Hide Answer' : 'Show Answer'}</span>
                    </button>
                    {!item.title.includes(' ') && (
                      <button
                        type="button"
                        onClick={() => onOpenWordExplorer(item.title)}
                        className="text-xs font-semibold text-[#6246EA] hover:underline"
                      >
                        Open in Word Explorer →
                      </button>
                    )}
                  </div>
                  {revealedAnswers[idx] && (
                    <p className="text-xs font-medium text-[#0e8f7c] bg-[#20C9B0]/10 rounded-lg p-2.5">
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
