import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  ChevronDown,
  Search,
  Share2,
  Volume2,
  X,
} from 'lucide-react';
import { DAILY_FEATURED_WORDS } from '../data/wordassicData';
import {
  fetchAutocompleteItemsApi,
  fetchDailyWordApi,
  type DailyWordResponse,
} from '../lib/api';
import { resolveCuratedSemanticAsset, SEMANTIC_GENERATED_ASSETS } from '../lib/semanticImageAssets';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, playAudioOrSpeak } from '../lib/speech';
import type { AutocompleteSuggestionItem } from '../shared/types';
import { SearchAutocomplete } from './dictionary/SearchAutocomplete';
import type { AppRoute } from './Footer';
import type { LabToolId } from './WordLab';

interface HomePageProps {
  onExploreInput: (query: string) => void;
  onOpenRoute: (route: AppRoute) => void;
  onOpenLabTool: (tool: LabToolId) => void;
  isSavedWord?: (word: string) => boolean;
  onSaveWord?: (card: {
    word: string;
    partOfSpeech: string;
    englishMeaning: string;
    tamilMeaning: string;
    ipa: string;
    exampleSentence?: string;
    category?: string;
  }) => void;
}

const HOME_QUERY_EXAMPLES = [
  'Petrichor',
  'I walked along the river bank',
  'Happy vs joyful',
  'Someone who loves books',
];

const STUDIO_INDEX: {
  num: string;
  label: string;
  subtitle: string;
  action: (openRoute: (r: AppRoute) => void, openLab: (t: LabToolId) => void) => void;
}[] = [
  {
    num: '01',
    label: 'Word Explorer',
    subtitle: 'Contextual definitions, Oxford provenance, IPA, Tamil, and visual plates',
    action: (openRoute) => openRoute('explore'),
  },
  {
    num: '02',
    label: 'Reverse Dictionary',
    subtitle: 'Describe an idea, mood, or Tamil clue to find the exact English word',
    action: (openRoute) => openRoute('reverse'),
  },
  {
    num: '03',
    label: 'Pronunciation Studio',
    subtitle: 'UK, US, and Indian English playback, syllable stress, and mouth placement',
    action: (_openRoute, openLab) => openLab('pronunciation'),
  },
  {
    num: '04',
    label: 'Grammar & Sentence Lab',
    subtitle: 'All 12 tenses, Subject–Verb–Object analysis, sentence building, and style',
    action: (_openRoute, openLab) => openLab('svo'),
  },
  {
    num: '05',
    label: 'Collections & Flashcards',
    subtitle: 'Personal vocabulary folders, thematic packs, and spaced-repetition drills',
    action: (_openRoute, openLab) => openLab('dictionary'),
  },
  {
    num: '06',
    label: 'Adaptive Quiz Engine',
    subtitle: 'Ten diagnostic practice formats covering meaning, usage, and grammar',
    action: (_openRoute, openLab) => openLab('quiz'),
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  onExploreInput,
  onOpenRoute,
  onOpenLabTool,
  isSavedWord,
  onSaveWord,
}) => {
  const [query, setQuery] = useState('');
  const [autocompleteItems, setAutocompleteItems] = useState<AutocompleteSuggestionItem[]>([]);
  const [autocompleteLoading, setAutocompleteLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [error, setError] = useState('');
  const [plateStage, setPlateStage] = useState<'primary' | 'server' | 'inline'>('primary');
  const [dailyData, setDailyData] = useState<DailyWordResponse | null>(null);
  const [dailyHistoryOpen, setDailyHistoryOpen] = useState(false);
  const [dailyShared, setDailyShared] = useState(false);
  const [dailyVisualFailed, setDailyVisualFailed] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const searchFormRef = useRef<HTMLFormElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const todayLocalKey = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  const fallbackDayIndex =
    (Number(todayLocalKey.replace(/-/g, '')) || 0) % DAILY_FEATURED_WORDS.length;
  const fallbackWordOfDay = DAILY_FEATURED_WORDS[fallbackDayIndex];

  useEffect(() => {
    let cancelled = false;
    void fetchDailyWordApi(todayLocalKey)
      .then((res) => {
        if (!cancelled && res?.entry?.word) {
          setDailyData(res);
          setDailyVisualFailed(false);
        }
      })
      .catch(() => {
        // Fallback specimen remains visible offline
      });
    return () => {
      cancelled = true;
    };
  }, [todayLocalKey]);

  const wordOfDay = useMemo(() => {
    if (dailyData?.entry) {
      return dailyData.entry;
    }
    return {
      dateKey: todayLocalKey,
      word: fallbackWordOfDay.word,
      partOfSpeech: fallbackWordOfDay.partOfSpeech,
      phonetic: fallbackWordOfDay.phonetic,
      ipa: fallbackWordOfDay.phonetic,
      meaning: fallbackWordOfDay.definition,
      tamilMeaning: fallbackWordOfDay.tamilMeaning,
      exampleSentence: '',
      exampleTamil: '',
      synonyms: [] as string[],
      antonyms: [] as string[],
      visualUrl: `/api/visuals/plate?word=${encodeURIComponent(fallbackWordOfDay.word)}&caption=${encodeURIComponent(fallbackWordOfDay.definition.slice(0, 88))}`,
      visualCaption: fallbackWordOfDay.definition,
      createdAt: Date.now(),
    };
  }, [dailyData, todayLocalKey, fallbackWordOfDay]);

  const dailyHistory = useMemo(
    () =>
      (dailyData?.history || []).filter(
        (h) => h.dateKey !== wordOfDay.dateKey || h.word.toLowerCase() !== wordOfDay.word.toLowerCase()
      ),
    [dailyData, wordOfDay]
  );

  const featuredPlate = useMemo(() => {
    const matched = resolveCuratedSemanticAsset(wordOfDay.word, wordOfDay.meaning);
    if (matched?.imageUrl) {
      return {
        imageUrl: matched.imageUrl,
        word: wordOfDay.word,
        caption: matched.englishCaption || wordOfDay.meaning,
      };
    }
    if (wordOfDay.visualUrl) {
      return {
        imageUrl: wordOfDay.visualUrl,
        word: wordOfDay.word,
        caption: wordOfDay.visualCaption || wordOfDay.meaning,
      };
    }
    const petrichorAsset = resolveCuratedSemanticAsset('petrichor');
    return {
      imageUrl: petrichorAsset?.imageUrl || SEMANTIC_GENERATED_ASSETS.petrichor,
      word: 'Petrichor',
      caption:
        petrichorAsset?.englishCaption ||
        'The earthy scent rising when rain falls upon warm dry stone.',
    };
  }, [wordOfDay]);

  const isDailySaved = Boolean(isSavedWord?.(wordOfDay.word));

  const handleShareDailyWord = async () => {
    const summary = `SIMPS AI Word of the Day (${wordOfDay.dateKey}): ${wordOfDay.word} (${wordOfDay.ipa || wordOfDay.phonetic}) — ${wordOfDay.meaning} | ${wordOfDay.tamilMeaning}`;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: `Word of the Day: ${wordOfDay.word}`,
          text: summary,
        });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
      }
      playSoundCue('tap');
      setDailyShared(true);
      window.setTimeout(() => setDailyShared(false), 2000);
    } catch {
      // User dismissed share sheet
    }
  };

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
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    abortRef.current?.abort();

    if (trimmed.length < 2) {
      setAutocompleteItems([]);
      setAutocompleteLoading(false);
      setActiveSuggestionIndex(-1);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setAutocompleteLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const items = await fetchAutocompleteItemsApi(trimmed, controller.signal);
        if (!controller.signal.aborted) {
          setAutocompleteItems(items.slice(0, 6));
          setActiveSuggestionIndex(-1);
          setAutocompleteLoading(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setAutocompleteLoading(false);
        }
      }
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const activeSuggestionList: string[] = autocompleteItems.map((i) => i.word);

  const handleSelectSuggestion = (selected: string) => {
    setShowSuggestions(false);
    setActiveSuggestionIndex(-1);
    playSoundCue('tap');
    onExploreInput(selected);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      showSuggestions &&
      activeSuggestionIndex >= 0 &&
      activeSuggestionList[activeSuggestionIndex]
    ) {
      handleSelectSuggestion(activeSuggestionList[activeSuggestionIndex]);
      return;
    }
    const cleaned = query.trim();
    if (!cleaned) {
      playSoundCue('error');
      setError('Enter any word, phrase, sentence, or meaning to explore.');
      return;
    }
    playSoundCue('success');
    setError('');
    setShowSuggestions(false);
    onExploreInput(cleaned);
  };

  return (
    <div className="space-y-14">
      {/* 1. EDITORIAL SEARCH BROADSHEET */}
      <section className="pt-2 sm:pt-4">
        <div className="grid gap-10 lg:grid-cols-12 items-start lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
              SIMPS AI · English–Tamil Lexicon
            </p>

            <div className="space-y-3">
              <h1 className="theme-hero-word text-4xl sm:text-5xl lg:text-[3.5rem] text-[var(--text-primary)] leading-[1.04]">
                Every word,{' '}
                <span className="text-[var(--accent-primary)]">understood in context.</span>
              </h1>
              <p className="max-w-[54ch] text-base text-[var(--text-secondary)] leading-relaxed">
                Look up single headwords, disambiguate full sentences, check regional audio and IPA,
                and study Tamil meanings alongside structured grammar.
              </p>
            </div>

            <div className="relative">
              <form
                ref={searchFormRef}
                onSubmit={handleSubmit}
                noValidate
                className={`theme-control flex flex-col sm:flex-row gap-2 border bg-[var(--bg-elevated)] p-1.5 transition-colors ${
                  showSuggestions
                    ? 'border-[var(--accent-primary)]'
                    : 'border-[var(--border-strong)]'
                }`}
              >
                <div className="relative flex-1 flex items-center min-w-0">
                  <Search className="pointer-events-none ml-3 h-4 w-4 text-[var(--text-muted)] shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    role="combobox"
                    aria-expanded={showSuggestions && activeSuggestionList.length > 0}
                    aria-autocomplete="list"
                    onFocus={() => setShowSuggestions(true)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setShowSuggestions(false);
                        setActiveSuggestionIndex(-1);
                      } else if (e.key === 'ArrowDown' && activeSuggestionList.length > 0) {
                        e.preventDefault();
                        setShowSuggestions(true);
                        setActiveSuggestionIndex((prev) =>
                          prev < activeSuggestionList.length - 1 ? prev + 1 : 0
                        );
                      } else if (e.key === 'ArrowUp' && activeSuggestionList.length > 0) {
                        e.preventDefault();
                        setShowSuggestions(true);
                        setActiveSuggestionIndex((prev) =>
                          prev > 0 ? prev - 1 : activeSuggestionList.length - 1
                        );
                      }
                    }}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setShowSuggestions(true);
                      setActiveSuggestionIndex(-1);
                      if (error) setError('');
                    }}
                    placeholder="Word, contextual sentence (e.g. river bank), or meaning..."
                    aria-label="Enter any word, phrase or meaning"
                    className="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm sm:text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setAutocompleteItems([]);
                        setActiveSuggestionIndex(-1);
                        inputRef.current?.focus();
                      }}
                      aria-label="Clear search"
                      className="mr-1 theme-control p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : (
                    <kbd className="hidden sm:inline-flex mr-2 items-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                      /
                    </kbd>
                  )}
                </div>

                <button
                  type="submit"
                  className="theme-control inline-flex items-center justify-center gap-1.5 bg-[var(--accent-primary)] hover:opacity-92 px-5 py-3 text-sm font-bold text-white transition-opacity whitespace-nowrap shrink-0"
                >
                  <span>Discover</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <SearchAutocomplete
                anchorRef={searchFormRef}
                open={showSuggestions}
                query={query}
                items={autocompleteItems}
                loading={autocompleteLoading}
                activeIndex={activeSuggestionIndex}
                onHoverIndex={setActiveSuggestionIndex}
                onSelect={handleSelectSuggestion}
                onClose={() => {
                  setShowSuggestions(false);
                  setActiveSuggestionIndex(-1);
                }}
              />

              {error && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-[var(--text-muted)]">
              <span className="font-semibold">Try:</span>
              {HOME_QUERY_EXAMPLES.map((sample, idx) => (
                <React.Fragment key={sample}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => {
                      playSoundCue('tap');
                      onExploreInput(sample);
                    }}
                    className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] underline decoration-[var(--border-subtle)] underline-offset-4 hover:decoration-[var(--accent-primary)] transition-colors"
                  >
                    {sample}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Editorial Visual Plate */}
          <figure className="lg:col-span-5 theme-surface-card overflow-hidden">
            <button
              type="button"
              onClick={() => {
                playSoundCue('tap');
                onExploreInput(featuredPlate.word);
              }}
              className="group block w-full text-left"
              aria-label={`Open illustrated dictionary entry for ${featuredPlate.word}`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--bg-subtle)]">
                <img
                  src={
                    plateStage === 'primary' && featuredPlate.imageUrl
                      ? featuredPlate.imageUrl
                      : plateStage === 'server'
                        ? `/api/visuals/plate?word=${encodeURIComponent(featuredPlate.word)}&caption=${encodeURIComponent(featuredPlate.caption)}`
                        : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#18132E"/><circle cx="400" cy="270" r="140" fill="#6D28D9" fill-opacity="0.22"/><text x="400" y="290" text-anchor="middle" fill="#FAF7F0" font-size="52" font-family="Georgia,serif">${featuredPlate.word}</text></svg>`)}`
                  }
                  alt={`Visual study for ${featuredPlate.word}`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setPlateStage((prev) =>
                      prev === 'primary' ? 'server' : prev === 'server' ? 'inline' : 'inline'
                    )
                  }
                  className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <figcaption className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                  <span>Fig. 01 — {featuredPlate.word}</span>
                  <span className="inline-flex items-center gap-1 font-semibold normal-case tracking-normal text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]">
                    Explore entry <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                  {featuredPlate.caption}
                </p>
              </figcaption>
            </button>
          </figure>
        </div>
      </section>

      {/* 2. DAILY WORD SPECIMEN (PERSISTENT NON-REPEATING) */}
      <section
        aria-label="Word of the Day"
        className="border-y border-[var(--border-subtle)] py-8 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
                <Calendar className="h-3.5 w-3.5" />
                <span>Word of the Day</span>
              </span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <span className="font-mono text-[var(--text-muted)]">{wordOfDay.dateKey}</span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <span className="italic text-[var(--text-muted)]">{wordOfDay.partOfSpeech}</span>
              {(wordOfDay.ipa || wordOfDay.phonetic) && (
                <>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                  <span className="font-mono text-[var(--text-muted)]">
                    {wordOfDay.ipa || wordOfDay.phonetic}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="theme-hero-word text-4xl sm:text-5xl text-[var(--text-primary)]">
                {wordOfDay.word}
              </h2>
              <span className="font-tamil text-base sm:text-lg font-semibold text-[var(--accent-primary)]">
                {wordOfDay.tamilMeaning}
              </span>
            </div>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-[60ch]">
              {wordOfDay.meaning}
            </p>

            {wordOfDay.exampleSentence && (
              <p className="text-xs sm:text-sm italic text-[var(--text-muted)] max-w-[62ch]">
                &ldquo;{wordOfDay.exampleSentence}&rdquo;
              </p>
            )}

            {wordOfDay.synonyms && wordOfDay.synonyms.length > 0 && (
              <p className="text-xs text-[var(--text-muted)]">
                <span className="font-semibold text-[var(--text-secondary)]">Synonyms: </span>
                {wordOfDay.synonyms.slice(0, 4).map((syn, idx) => (
                  <React.Fragment key={syn}>
                    {idx > 0 && ', '}
                    <button
                      type="button"
                      onClick={() => onExploreInput(syn)}
                      className="font-medium text-[var(--accent-primary)] hover:underline"
                    >
                      {syn}
                    </button>
                  </React.Fragment>
                ))}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            {!dailyVisualFailed && wordOfDay.visualUrl && (
              <button
                type="button"
                onClick={() => onExploreInput(wordOfDay.word)}
                aria-label={`Preview visual for ${wordOfDay.word}`}
                className="theme-control hidden sm:block w-36 aspect-[4/3] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
              >
                <img
                  src={wordOfDay.visualUrl}
                  alt={wordOfDay.visualCaption || wordOfDay.word}
                  referrerPolicy="no-referrer"
                  onError={() => setDailyVisualFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              </button>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void playAudioOrSpeak(wordOfDay.word, undefined, { rate: 'normal' })}
                disabled={!isSpeechSupported()}
                aria-label={`Hear ${wordOfDay.word}`}
                title="Listen"
                className="theme-audio-btn inline-flex h-11 w-11 items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-50"
              >
                <Volume2 className="h-4 w-4" />
              </button>

              {onSaveWord && (
                <button
                  type="button"
                  onClick={() => {
                    playSoundCue('bookmark');
                    onSaveWord({
                      word: wordOfDay.word,
                      partOfSpeech: wordOfDay.partOfSpeech,
                      englishMeaning: wordOfDay.meaning,
                      tamilMeaning: wordOfDay.tamilMeaning,
                      ipa: wordOfDay.ipa || wordOfDay.phonetic,
                      exampleSentence: wordOfDay.exampleSentence,
                      category: 'Word of the Day',
                    });
                  }}
                  aria-label={isDailySaved ? `Saved ${wordOfDay.word}` : `Save ${wordOfDay.word}`}
                  className={`theme-control inline-flex h-11 items-center gap-1.5 border px-3.5 text-xs font-semibold transition-colors ${
                    isDailySaved
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {isDailySaved ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                  <span>{isDailySaved ? 'Saved' : 'Save'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => void handleShareDailyWord()}
                aria-label={`Share ${wordOfDay.word}`}
                className="theme-control inline-flex h-11 items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{dailyShared ? 'Copied' : 'Share'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSoundCue('tap');
                  onExploreInput(wordOfDay.word);
                }}
                className="theme-control inline-flex h-11 items-center gap-2 bg-[var(--text-primary)] text-[var(--bg-canvas)] px-5 text-xs font-bold hover:opacity-90 whitespace-nowrap transition-opacity"
              >
                <span>Open Dictionary Entry</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {dailyHistory.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setDailyHistoryOpen((v) => !v)}
              aria-expanded={dailyHistoryOpen}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
            >
              <span>Previous Daily Words ({dailyHistory.length})</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${dailyHistoryOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {dailyHistoryOpen && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {dailyHistory.slice(0, 9).map((item) => (
                  <button
                    key={`${item.dateKey}-${item.word}`}
                    type="button"
                    onClick={() => {
                      playSoundCue('tap');
                      onExploreInput(item.word);
                    }}
                    className="theme-control flex items-baseline justify-between gap-2 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-left hover:border-[var(--accent-primary)] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
                        {item.word}
                      </p>
                      <p className="font-tamil text-xs text-[var(--accent-primary)] truncate">
                        {item.tamilMeaning}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                      {item.dateKey}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. NUMBERED STUDIO DIRECTORY */}
      <section aria-labelledby="studio-directory-heading" className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="studio-directory-heading"
            className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]"
          >
            Language Reference &amp; Studios
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Dictionary, phonetics, grammar structure, and active recall
          </span>
        </div>

        <div className="grid gap-x-10 md:grid-cols-2 border-t border-[var(--border-subtle)]">
          {STUDIO_INDEX.map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                playSoundCue('navigate');
                item.action(onOpenRoute, onOpenLabTool);
              }}
              className="group flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] py-5 text-left transition-colors"
            >
              <div className="flex items-baseline gap-4 min-w-0">
                <span className="font-mono text-xs font-semibold text-[var(--accent-primary)] shrink-0">
                  {item.num}
                </span>
                <div className="space-y-1 min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                    {item.label}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] group-hover:translate-x-0.5 transition-all shrink-0 self-center" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
