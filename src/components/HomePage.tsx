import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  Mic,
  PenTool,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { DAILY_FEATURED_WORDS } from '../data/wordassicData';
import { fetchSuggestionsApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, speakText } from '../lib/speech';
import { AnimeEnvironmentLayer } from './AnimeEnvironments';
import { MascotSprite } from './AnimeMascotSystem';
import type { AppRoute } from './Footer';
import { WordUniverseHeroSVG } from './WordIllustrationsLibrary';
import type { LabToolId } from './WordLab';

interface HomePageProps {
  searchHistory?: string[];
  onExploreInput: (query: string) => void;
  onOpenRoute: (route: AppRoute) => void;
  onOpenLabTool: (tool: LabToolId) => void;
}

const HOME_SPARK_EXAMPLES = [
  { label: 'Petrichor', tag: 'Word' },
  { label: 'Someone who loves books', tag: 'Reverse' },
  { label: 'Happy vs joyful', tag: 'Compare' },
  { label: 'மழைக்குப் பிறகு வரும் மண் வாசனை', tag: 'தமிழ்' },
];

const CATEGORY_PORTALS: {
  id: string;
  label: string;
  subtitle: string;
  accentHex: string;
  icon: React.ComponentType<{ className?: string }>;
  action: (openRoute: (r: AppRoute) => void, openLab: (t: LabToolId) => void) => void;
}[] = [
  {
    id: 'dictionary',
    label: 'Dictionary',
    subtitle: 'Instant meaning, IPA, visuals & Tamil',
    accentHex: '#7C3AED',
    icon: BookOpen,
    action: (openRoute) => openRoute('explore'),
  },
  {
    id: 'grammar',
    label: 'Grammar Lab',
    subtitle: 'Visual SVO blocks & tense structures',
    accentHex: '#6D28D9',
    icon: FlaskConical,
    action: (_openRoute, openLab) => openLab('svo'),
  },
  {
    id: 'vocabulary',
    label: 'Vocabulary',
    subtitle: 'Curated habitats, roots & comparisons',
    accentHex: '#FF5A5F',
    icon: Compass,
    action: (_openRoute, openLab) => openLab('curations'),
  },
  {
    id: 'speaking',
    label: 'Speaking',
    subtitle: 'Syllable rhythm & voice pronunciation',
    accentHex: '#0891B2',
    icon: Mic,
    action: (openRoute) => openRoute('assistant'),
  },
  {
    id: 'writing',
    label: 'Writing',
    subtitle: 'Story weaving & guided draft polish',
    accentHex: '#DB2777',
    icon: PenTool,
    action: (_openRoute, openLab) => openLab('writing'),
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  searchHistory = [],
  onExploreInput,
  onOpenRoute,
  onOpenLabTool,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const dayIndex =
    (Number(new Date().toISOString().slice(0, 10).replace(/-/g, '')) || 0) %
    DAILY_FEATURED_WORDS.length;
  const wordOfDay = DAILY_FEATURED_WORDS[dayIndex];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) {
      playSoundCue('error');
      setError('Enter any word, phrase, or meaning you want to explore.');
      return;
    }
    playSoundCue('success');
    setError('');
    setFocused(false);
    onExploreInput(cleaned);
  };

  return (
    <div className="space-y-14">
      {/* 1. JAPANESE ACADEMY ATMOSPHERIC HERO (Asymmetric, open editorial stage) */}
      <section className="relative overflow-hidden rounded-[2rem] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-7 sm:px-10 sm:py-11">
        <AnimeEnvironmentLayer environment="discover" />

        <div className="relative z-10 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[var(--accent-primary)]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFB703]" />
              <span>SIMPS AI · Japanese-Inspired Language Academy</span>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.06]">
                There is a word{' '}
                <span className="text-[var(--accent-primary)]">for that.</span>
              </h1>
              <p className="font-editorial italic text-xl sm:text-2xl font-semibold text-[#FF5A5F]">
                Find it. Understand it. See it.
              </p>
              <p className="max-w-[54ch] text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Enter any English word, rough feeling, or தமிழ் clue. Discover clear meaning,
                voice rhythm, illustrations, and real-world sentences in seconds.
              </p>
            </div>

            {/* Signature Expandable Search Centerpiece */}
            <form onSubmit={handleSubmit} className="relative" noValidate>
              <div
                className={`flex flex-col sm:flex-row gap-2 rounded-2xl border-2 bg-[var(--bg-elevated)] p-2 transition-all duration-200 ${
                  focused
                    ? 'border-[var(--accent-primary)] shadow-lg scale-[1.01]'
                    : 'border-[var(--border-subtle)] shadow-xs'
                }`}
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="pointer-events-none ml-3 h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onFocus={() => setFocused(true)}
                    onBlur={() => window.setTimeout(() => setFocused(false), 180)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setFocused(false);
                    }}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setFocused(true);
                      if (error) setError('');
                    }}
                    placeholder="Type a word, clue, or compare words..."
                    aria-label="Enter any word, phrase or meaning"
                    className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setSuggestions([]);
                        inputRef.current?.focus();
                      }}
                      aria-label="Clear search"
                      className="mr-1 rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : (
                    <kbd className="hidden sm:inline-flex mr-2 items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                      /
                    </kbd>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] hover:opacity-92 px-5 py-3 text-sm font-bold text-white transition-all whitespace-nowrap shrink-0"
                >
                  <span>Discover</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {focused && suggestions.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Word suggestions"
                  className="absolute left-0 right-0 z-20 mt-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1.5 text-left shadow-xl"
                >
                  {suggestions.map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setFocused(false);
                          playSoundCue('tap');
                          onExploreInput(s);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
                      >
                        <span>{s}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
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

            {/* Quick Clickable Sparks + Recent Searches Strip */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[var(--text-muted)]">Sparks:</span>
                {HOME_SPARK_EXAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      playSoundCue('tap');
                      onExploreInput(sample.label);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {sample.tag}
                    </span>
                    <span>{sample.label}</span>
                  </button>
                ))}
              </div>

              {searchHistory.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>Recent:</span>
                  {searchHistory.slice(0, 4).map((hist) => (
                    <button
                      key={hist}
                      type="button"
                      onClick={() => onExploreInput(hist)}
                      className="underline decoration-[var(--border-subtle)] underline-offset-4 hover:text-[var(--accent-primary)] hover:decoration-[var(--accent-primary)]"
                    >
                      {hist}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Stage: Floating Academy Artwork & Unboxed Companion Greeting */}
          <div className="lg:col-span-5 relative flex flex-col items-center justify-center">
            <WordUniverseHeroSVG className="w-full max-w-md h-auto simps-float-slow" />
            <div className="mt-3 flex items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md px-4 py-3 text-xs text-[var(--text-primary)]">
              <MascotSprite
                character="simps_sensei"
                expression="happy"
                pose="teaching"
                animationState="wave"
                className="w-14 h-16 shrink-0"
              />
              <div className="space-y-1.5">
                <p className="font-medium leading-snug">
                  &ldquo;Ask freely in English or தமிழ்—or weave a living word story.&rdquo;
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenRoute('assistant')}
                    className="font-bold text-[var(--accent-primary)] hover:underline"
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

      {/* 2. HORIZONTAL CATEGORY LEARNING STRIP (Color-coded, zero monotonous boxes) */}
      <section aria-labelledby="category-strip-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <h2
            id="category-strip-heading"
            className="font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]"
          >
            Choose Your Learning Studio
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Every discipline carries its own space &amp; atmosphere
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CATEGORY_PORTALS.map((portal) => {
            const Icon = portal.icon;
            return (
              <button
                key={portal.id}
                type="button"
                onClick={() => {
                  playSoundCue('navigate');
                  portal.action(onOpenRoute, onOpenLabTool);
                }}
                className="group relative flex flex-col items-start justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-left hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 transition-opacity opacity-70 group-hover:opacity-100"
                  style={{ backgroundColor: portal.accentHex }}
                />
                <div
                  className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${portal.accentHex}18`, color: portal.accentHex }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
                    {portal.label}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-muted)] leading-snug">
                    {portal.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. MAGAZINE EDITORIAL WORD OF THE DAY (Asymmetric open band, NOT a generic box card) */}
      <section
        aria-label="Featured Word"
        className="border-y border-[var(--border-subtle)] py-8 px-2 flex flex-col md:flex-row md:items-center md:justify-between gap-6"
      >
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-bold uppercase tracking-[0.14em] text-[#D97706]">
              Word of the Day
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
            <span className="font-medium text-[var(--text-muted)]">
              {wordOfDay.partOfSpeech} · <span className="font-mono">{wordOfDay.phonetic}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="font-editorial text-4xl sm:text-5xl font-bold text-[var(--text-primary)]">
              {wordOfDay.word}
            </h2>
            <span className="font-tamil text-base sm:text-lg font-bold text-[var(--accent-primary)]">
              {wordOfDay.tamilMeaning}
            </span>
          </div>

          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-[60ch]">
            {wordOfDay.definition}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => speakText(wordOfDay.word, { rate: 'normal' })}
            disabled={!isSpeechSupported()}
            aria-label={`Hear ${wordOfDay.word}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-50"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              playSoundCue('tap');
              onExploreInput(wordOfDay.word);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] text-[var(--bg-canvas)] px-5 py-3 text-xs font-bold hover:opacity-90 whitespace-nowrap transition-opacity"
          >
            <span>See Visual Meaning</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* 4. OPEN EDITORIAL SPOTLIGHT COLUMNS (Hairline divided, not identical card rectangles) */}
      <section className="grid gap-8 md:grid-cols-2 md:divide-x md:divide-[var(--border-subtle)]">
        <div className="flex flex-col justify-between gap-4 md:pr-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF5A5F]">
              <Sparkles className="h-3.5 w-3.5" />
              SIMPS AI Companion &amp; Story Lab
            </span>
            <h3 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
              Practice natural voice rhythm &amp; learn in anime stories
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[52ch]">
              Slow down tricky English syllables with Tamil sound guides, or weave new words into
              multi-scene adventures guided by Story Weaver.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onOpenRoute('assistant')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white hover:opacity-92 transition-opacity"
            >
              <span>Open Learning Assistant</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenRoute('story')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5A5F] px-4 py-2.5 text-xs font-bold text-white hover:opacity-92 transition-opacity"
            >
              <span>Try Story Lab</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 md:pl-8 pt-6 md:pt-0 border-t md:border-t-0 border-[var(--border-subtle)]">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0891B2]">
              <FlaskConical className="h-3.5 w-3.5" />
              Visual Grammar &amp; Reverse Dictionary
            </span>
            <h3 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
              Decode SVO syntax visually &amp; trace ideas to words
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[52ch]">
              See Subject, Verb, Object, and Tamil roles come alive visually, compare subtle
              synonyms side by side, and explore word roots.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onOpenRoute('reverse')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
            >
              <span>Reverse Dictionary</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenLabTool('svo')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 py-2.5 text-xs font-bold text-white hover:opacity-92 transition-opacity"
            >
              <span>Visual Grammar Lab</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
