import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Compass,
  FlaskConical,
  GitCompare,
  Network,
  Palette,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { DAILY_FEATURED_WORDS } from '../data/wordassicData';
import { fetchSuggestionsApi } from '../lib/api';
import { isSpeechSupported, speakText } from '../lib/speech';
import type { AppRoute } from './Footer';
import { MascotSprite } from './AnimeMascotSystem';
import { WordUniverseHeroSVG } from './WordIllustrationsLibrary';
import type { LabToolId } from './WordLab';

interface HomePageProps {
  onExploreInput: (query: string) => void;
  onOpenRoute: (route: AppRoute) => void;
  onOpenLabTool: (tool: LabToolId) => void;
}

const HOME_SPARK_EXAMPLES = [
  'Petrichor',
  'Someone who loves books',
  'Extremely difficult to understand',
  'Happy vs joyful',
  'மழைக்குப் பிறகு வரும் மண் வாசனை',
];

export const HomePage: React.FC<HomePageProps> = ({
  onExploreInput,
  onOpenRoute,
  onOpenLabTool,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [error, setError] = useState('');

  const dayIndex =
    (Number(new Date().toISOString().slice(0, 10).replace(/-/g, '')) || 0) %
    DAILY_FEATURED_WORDS.length;
  const wordOfDay = DAILY_FEATURED_WORDS[dayIndex];

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || trimmed.includes(' ')) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(() => {
      void fetchSuggestionsApi(trimmed).then((list) => {
        setSuggestions(list.slice(0, 6));
      });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) {
      setError('Enter any word, phrase, or meaning you want to explore.');
      return;
    }
    setError('');
    setShowSuggestions(false);
    onExploreInput(cleaned);
  };

  return (
    <div className="space-y-12">
      {/* 1. ASYMMETRICAL COLOURFUL HERO STAGE */}
      <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-10 shadow-xs overflow-hidden">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#EDE9FE] dark:bg-violet-950/70 px-3 py-1.5 text-xs font-bold text-[#6D28D9] dark:text-[#A78BFA]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFB703]" />
              <span>SIMPS AI · English &amp; Tamil Visual Vocabulary</span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#141933] dark:text-white leading-[1.08]">
                There is a word{' '}
                <span className="text-[#6D28D9] dark:text-[#A78BFA]">for that.</span>
              </h1>
              <p className="font-editorial italic text-xl sm:text-2xl font-semibold text-[#FF5A5F]">
                Find it. Understand it. See it.
              </p>
              <p className="max-w-xl text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                Enter any word, rough idea, feeling, or தமிழ் clue. SIMPS AI matches the exact
                word automatically with simple meanings, visuals, and real-life examples.
              </p>
            </div>

            {/* Universal Search Form */}
            <form onSubmit={handleSubmit} className="relative" noValidate>
              <div className="flex flex-col sm:flex-row gap-2.5 rounded-2xl border-2 border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] p-2 focus-within:border-[#6D28D9] transition-colors">
                <div className="relative flex-1 flex items-center">
                  <Search className="pointer-events-none ml-3 h-4 w-4 text-[#6D28D9] shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => window.setTimeout(() => setShowSuggestions(false), 160)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setShowSuggestions(false);
                    }}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setShowSuggestions(true);
                      if (error) setError('');
                    }}
                    placeholder="Enter any word, phrase or meaning..."
                    aria-label="Enter any word, phrase or meaning"
                    className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-base font-medium text-[#141933] dark:text-white placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#6D28D9] px-5 py-3 text-sm font-bold text-white hover:bg-[#5B21B6] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Discover</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {showSuggestions && suggestions.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Word suggestions"
                  className="absolute left-0 right-0 z-20 mt-1.5 rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] py-1.5 text-left shadow-xl"
                >
                  {suggestions.map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setShowSuggestions(false);
                          onExploreInput(s);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2 text-sm font-medium text-[#141933] dark:text-slate-200 hover:bg-violet-50 dark:hover:bg-violet-950/40"
                      >
                        <span>{s}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#6D28D9]" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {error && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              )}
            </form>

            {/* Quick Clickable Sparks */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-slate-500 dark:text-slate-400">Try:</span>
              {HOME_SPARK_EXAMPLES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => onExploreInput(sample)}
                  className="rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] px-3 py-1.5 font-medium text-[#141933] dark:text-slate-200 hover:border-[#6D28D9] hover:text-[#6D28D9] dark:hover:text-[#A78BFA] transition-colors"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {/* Illustrated Hero Artwork + SIMPS Sensei Companion */}
          <div className="lg:col-span-5 relative flex flex-col items-center justify-center">
            <WordUniverseHeroSVG className="w-full max-w-md h-auto" />
            <div className="mt-2 flex items-center gap-3 rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] px-4 py-2.5 text-xs font-medium text-[#141933] dark:text-slate-200">
              <MascotSprite
                character="simps_sensei"
                expression="happy"
                pose="teaching"
                className="w-12 h-14 shrink-0"
              />
              <div className="space-y-1">
                <p>&ldquo;Ask in English, Tamil, or ask for a story!&rdquo;</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenRoute('assistant')}
                    className="font-bold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                  >
                    Learning Assistant →
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRoute('story')}
                    className="font-bold text-[#FF5A5F] hover:underline"
                  >
                    Story Lab →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED DAILY WORD STAGE */}
      <section
        aria-label="Featured Word"
        className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5 shadow-xs"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg bg-amber-100 dark:bg-amber-950/60 px-2.5 py-1 font-bold text-amber-800 dark:text-amber-200">
              Featured Word of Today
            </span>
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {wordOfDay.partOfSpeech} · <span className="font-mono">{wordOfDay.phonetic}</span>
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141933] dark:text-white">
              {wordOfDay.word}
            </h2>
            <span className="text-sm sm:text-base font-bold text-[#6D28D9] dark:text-[#A78BFA]">
              {wordOfDay.tamilMeaning}
            </span>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            {wordOfDay.definition}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => speakText(wordOfDay.word, { rate: 'normal' })}
            disabled={!isSpeechSupported()}
            aria-label={`Hear ${wordOfDay.word}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] text-[#141933] dark:text-slate-200 hover:border-[#6D28D9] disabled:opacity-50"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onExploreInput(wordOfDay.word)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#141933] dark:bg-[#6D28D9] px-5 py-3 text-xs font-bold text-white hover:bg-[#242B4F] dark:hover:bg-[#5B21B6] whitespace-nowrap transition-colors"
          >
            <span>See Visual Meaning</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* 3. HORIZONTAL WORD DISCOVERY STRIP */}
      <section aria-labelledby="category-strip-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2
            id="category-strip-heading"
            className="font-display text-xl font-extrabold text-[#141933] dark:text-white"
          >
            Explore the Universe of Words
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Jump straight into any discovery experience
          </span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onOpenRoute('explore')}
            className="group rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-5 text-left hover:border-[#6D28D9] hover:-translate-y-0.5 transition-all space-y-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE9FE] dark:bg-violet-950/70 text-[#6D28D9] dark:text-[#A78BFA]">
              <Compass className="h-5 w-5" />
            </div>
            <h3 className="font-display text-base font-bold text-[#141933] dark:text-white group-hover:text-[#6D28D9]">
              Smart Word Explorer
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Type anything—words, clues, Tamil descriptions, or comparisons—with automatic visual clarity.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenLabTool('curations')}
            className="group rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-5 text-left hover:border-[#10B981] hover:-translate-y-0.5 transition-all space-y-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#10B981]">
              <Palette className="h-5 w-5" />
            </div>
            <h3 className="font-display text-base font-bold text-[#141933] dark:text-white group-hover:text-[#10B981]">
              Curated Mood Palettes
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              9 themed emotional collections, rare word oddities, and linguistic origin habitats.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenLabTool('connections')}
            className="group rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-5 text-left hover:border-[#06B6D4] hover:-translate-y-0.5 transition-all space-y-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-[#06B6D4]">
              <Network className="h-5 w-5" />
            </div>
            <h3 className="font-display text-base font-bold text-[#141933] dark:text-white group-hover:text-[#06B6D4]">
              Word Connection Map
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Trace how synonyms, antonyms, word families, and ancient roots branch outward.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenLabTool('compare')}
            className="group rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-5 text-left hover:border-[#FFB703] hover:-translate-y-0.5 transition-all space-y-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-[#D97706] dark:text-[#FFB703]">
              <GitCompare className="h-5 w-5" />
            </div>
            <h3 className="font-display text-base font-bold text-[#141933] dark:text-white group-hover:text-[#D97706]">
              Compare &amp; Word DNA
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Contrast similar words side by side and decode roots, prefixes, and tone.
            </p>
          </button>
        </div>
      </section>

      {/* 4. DUAL WORKSPACE SPOTLIGHTS */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF5A5F]">
              <Sparkles className="h-3.5 w-3.5" />
              SIMPS AI Companion &amp; Story Lab
            </span>
            <h3 className="font-display text-2xl font-extrabold text-[#141933] dark:text-white">
              Ask freely, master pronunciation &amp; learn in stories
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Practice slow syllable stress and Tamil pronunciation guides, check grammar sentences,
              or turn new vocabulary into multi-scene bilingual adventures.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onOpenRoute('assistant')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D28D9] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5B21B6] transition-colors"
            >
              <span>Open Learning Assistant</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenRoute('story')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5A5F] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#E14B50] transition-colors"
            >
              <span>Try Story Lab</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
              <FlaskConical className="h-3.5 w-3.5" />
              Word Discovery Lab &amp; Reverse Dictionary
            </span>
            <h3 className="font-display text-2xl font-extrabold text-[#141933] dark:text-white">
              Reverse clues, SVO grammar &amp; Creative Writing
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Describe a feeling or concept to uncover the exact word, decode sentence blueprints,
              and refine academic writing fluency.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onOpenRoute('reverse')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] px-4 py-2.5 text-xs font-bold text-[#141933] dark:text-white hover:border-[#6D28D9] transition-colors"
            >
              <span>Reverse Dictionary</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenLabTool('svo')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#141933] dark:bg-[#6D28D9] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#242B4F] transition-colors"
            >
              <span>Enter Word Lab</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
