import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GitCompare,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ApiRequestError,
  enrichWordApi,
  fetchAutocompleteItemsApi,
  fetchWordVisualsApi,
  generateConceptImageApi,
  moreImagesApi,
  moreSentencesApi,
  smartExploreSearchApi,
  wordAssistantApi,
} from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { playAudioOrSpeak } from '../lib/speech';
import {
  getClientCachedSearch,
  patchClientCachedEnrichment,
  patchClientCachedVisuals,
  setClientCachedSearch,
} from '../lib/wordCache';
import { scoreVisualRelevance } from '../shared/semanticVisualManifest';
import type {
  AutocompleteSuggestionItem,
  ExampleSentenceItem,
  SearchErrorCategory,
  SmartSearchResult,
  StudentLevel,
  VisualAgentState,
  VisualGenerationStyle,
  VisualImageItem,
  WordAssistantResponse,
  WordAssistantStyle,
} from '../shared/types';
import {
  AnimeEnvironmentLayer,
  SimpsEmptyState,
  SimpsLoadingState,
} from './AnimeEnvironments';
import { MascotSprite, MascotTeachingPanel } from './AnimeMascotSystem';
import { AnimeIllustration } from './dictionary/AnimeIllustration';
import { ExampleSentence } from './dictionary/ExampleSentence';
import { ExpandableMeanings } from './dictionary/ExpandableMeanings';
import { highlightTargetWord } from './dictionary/highlightWord';
import { PrimaryDefinition } from './dictionary/PrimaryDefinition';
import { RelatedWords } from './dictionary/RelatedWords';
import { SearchAutocomplete } from './dictionary/SearchAutocomplete';
import { SynonymList } from './dictionary/SynonymList';
import { TamilMeaning } from './dictionary/TamilMeaning';
import { WordHeader } from './dictionary/WordHeader';
import { ImageGalleryModal } from './ImageGalleryModal';
import { PronunciationCoachPanel } from './PronunciationCoachPanel';
import { CloudThinkerSVG } from './SimpsMascots';
import { type ConceptIllustrationTopic, resolveConceptTopic } from './WordIllustrationsLibrary';

export interface WordExplorerProps {
  level: StudentLevel;
  initialQuery?: string;
  recentSearches?: string[];
  preferredAccent?: 'en-US' | 'en-GB';
  isSavedForReview?: (word: string) => boolean;
  onSaveForReview?: (card: {
    word: string;
    partOfSpeech: string;
    englishMeaning: string;
    tamilMeaning: string;
    ipa: string;
  }) => void;
  onTeachInStory?: (words: string[]) => void;
  onPracticeRecorded?: (word: string) => void;
  onRecordSearch?: (query: string) => void;
  onWordExplored: (word: string) => void;
}

const STARTER_SEARCHES = [
  'Creative',
  'Metaphor',
  'Ephemeral',
  'Resilient',
  'Someone who loves books',
  'Happy vs joyful',
];

export function renderHighlightedSentence(sentence: string, targetWord: string): React.ReactNode {
  return highlightTargetWord(sentence, targetWord);
}

export const WordExplorer: React.FC<WordExplorerProps> = ({
  level,
  initialQuery,
  recentSearches = [],
  preferredAccent = 'en-US',
  isSavedForReview,
  onSaveForReview,
  onTeachInStory,
  onPracticeRecorded,
  onRecordSearch,
  onWordExplored,
}) => {
  const [query, setQuery] = useState(initialQuery || '');
  const [autocompleteItems, setAutocompleteItems] = useState<AutocompleteSuggestionItem[]>([]);
  const [autocompleteLoading, setAutocompleteLoading] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [loading, setLoading] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [visualAgentState, setVisualAgentState] = useState<VisualAgentState>('ready');
  const [error, setError] = useState('');
  const [errorCategory, setErrorCategory] = useState<SearchErrorCategory | null>(null);
  const [result, setResult] = useState<SmartSearchResult | null>(null);

  const [copiedWord, setCopiedWord] = useState(false);
  const [audioPulse, setAudioPulse] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [pronunciationOpen, setPronunciationOpen] = useState(false);

  // Visual state
  const [generatedVisual, setGeneratedVisual] = useState<VisualImageItem | null>(null);
  const [visualLoading, setVisualLoading] = useState(false);
  const [visualNotice, setVisualNotice] = useState('');
  const [extraImages, setExtraImages] = useState<VisualImageItem[]>([]);
  const [moreImagesLoading, setMoreImagesLoading] = useState(false);
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(new Set());
  const [modalItem, setModalItem] = useState<VisualImageItem | null>(null);

  // Extended learning examples & quick helper
  const [extraExamples, setExtraExamples] = useState<ExampleSentenceItem[]>([]);
  const [moreExamplesLoading, setMoreExamplesLoading] = useState(false);
  const [examplesNotice, setExamplesNotice] = useState('');

  const [activeHelperStyle, setActiveHelperStyle] = useState<WordAssistantStyle | null>(null);
  const [helperResponse, setHelperResponse] = useState<WordAssistantResponse | null>(null);
  const [helperLoading, setHelperLoading] = useState(false);
  const [helperError, setHelperError] = useState('');

  const lastAutoQueryRef = useRef<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchAnchorRef = useRef<HTMLFormElement>(null);
  const autocompleteAbortRef = useRef<AbortController | null>(null);
  const activeControllerRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef<number>(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      activeControllerRef.current?.abort();
      autocompleteAbortRef.current?.abort();
    };
  }, []);

  const triggerStageB = (
    data: SmartSearchResult,
    searchQuery: string,
    controller: AbortController,
    seq: number
  ) => {
    const pw = data.primaryWord;
    if (!pw) return;

    const targetWord = pw.correctSpelling || pw.word;
    const needsEnrich = Boolean(data.enrichmentPending);
    const needsVisuals = Boolean(data.visualsPending);

    if (needsEnrich) {
      setEnriching(true);
      void enrichWordApi(targetWord, level, controller.signal)
        .then((enrichment) => {
          if (requestSeqRef.current !== seq || controller.signal.aborted) return;
          patchClientCachedEnrichment(searchQuery, level, enrichment);
          setResult((prev) => {
            if (
              !prev ||
              !prev.primaryWord ||
              prev.primaryWord.word.toLowerCase() !== targetWord.toLowerCase()
            ) {
              return prev;
            }
            return {
              ...prev,
              enrichmentPending: false,
              primaryWord: {
                ...prev.primaryWord,
                examples: enrichment.examples?.length
                  ? enrichment.examples
                  : prev.primaryWord.examples,
                etymology: enrichment.etymology || prev.primaryWord.etymology,
                wordRoots: enrichment.wordRoots || prev.primaryWord.wordRoots,
                prefixesAndSuffixes:
                  enrichment.prefixesAndSuffixes || prev.primaryWord.prefixesAndSuffixes,
                wordFamily: enrichment.wordFamily?.length
                  ? enrichment.wordFamily
                  : prev.primaryWord.wordFamily,
                collocations: enrichment.collocations?.length
                  ? enrichment.collocations
                  : prev.primaryWord.collocations,
                commonMistakes: enrichment.commonMistakes || prev.primaryWord.commonMistakes,
                usageNotes: enrichment.usageNotes || prev.primaryWord.usageNotes,
                relatedWords: enrichment.relatedWords?.length
                  ? enrichment.relatedWords
                  : prev.primaryWord.relatedWords,
                moreToKnow:
                  enrichment.moreToKnow !== undefined
                    ? enrichment.moreToKnow
                    : prev.primaryWord.moreToKnow,
              },
            };
          });
        })
        .catch(() => {})
        .finally(() => {
          if (requestSeqRef.current === seq) setEnriching(false);
        });
    }

    if (needsVisuals) {
      setVisualAgentState('searching');
      void fetchWordVisualsApi(
        {
          word: targetWord,
          partOfSpeech: pw.partOfSpeech,
          definition: pw.englishMeaning,
          tamilMeaning: pw.tamilMeaning,
          concepts: pw.visualPlan?.searchQueries || pw.imageSearchConcepts,
          allowAiGeneration: false,
        },
        controller.signal
      )
        .then((vis) => {
          if (requestSeqRef.current !== seq || controller.signal.aborted) return;
          patchClientCachedVisuals(searchQuery, level, vis);
          setVisualAgentState(vis.status);
          setResult((prev) => {
            if (
              !prev ||
              !prev.primaryWord ||
              prev.primaryWord.word.toLowerCase() !== targetWord.toLowerCase()
            ) {
              return prev;
            }
            return {
              ...prev,
              visualsPending: false,
              recommendedMascot: vis.recommendedMascot || prev.recommendedMascot,
              primaryWord: {
                ...prev.primaryWord,
                images: vis.images?.length ? vis.images : prev.primaryWord.images,
              },
            };
          });
        })
        .catch(() => {
          if (requestSeqRef.current === seq) setVisualAgentState('fallback');
        });
    } else {
      const hasReal = pw.images.some(
        (img) => img.kind !== 'conceptual' && img.verification?.decision === 'APPROVE'
      );
      setVisualAgentState(hasReal ? 'ready' : 'fallback');
    }
  };

  const runSmartSearch = async (rawInput = query) => {
    const clean = rawInput.trim();
    if (!clean) {
      playSoundCue('error');
      setError('Enter any word, phrase, or description to discover its meaning.');
      setErrorCategory('invalid_word');
      return;
    }

    activeControllerRef.current?.abort();
    const controller = new AbortController();
    activeControllerRef.current = controller;
    requestSeqRef.current += 1;
    const seq = requestSeqRef.current;

    setQuery(clean);
    setShowSuggestions(false);
    setActiveSuggestionIndex(-1);
    setError('');
    setErrorCategory(null);
    setMoreOpen(false);
    setPronunciationOpen(false);
    setGeneratedVisual(null);
    setVisualNotice('');
    setExtraImages([]);
    setExtraExamples([]);
    setExamplesNotice('');
    setActiveHelperStyle(null);
    setHelperResponse(null);
    setHelperError('');
    setEnriching(false);

    onRecordSearch?.(clean);

    const clientCached = getClientCachedSearch(clean, level);
    if (clientCached?.primaryWord) {
      playSoundCue('success');
      setLoading(false);
      setResult(clientCached);
      onWordExplored(clientCached.primaryWord.correctSpelling || clientCached.primaryWord.word);
      triggerStageB(clientCached, clean, controller, seq);
      return;
    }

    setLoading(true);
    setVisualAgentState('searching');

    try {
      const data = await smartExploreSearchApi(clean, level, controller.signal);
      if (requestSeqRef.current !== seq || controller.signal.aborted) return;

      playSoundCue('success');
      setLoading(false);
      setResult(data);
      setClientCachedSearch(clean, level, data);

      if (data.primaryWord) {
        onWordExplored(data.primaryWord.correctSpelling || data.primaryWord.word);
        triggerStageB(data, clean, controller, seq);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (requestSeqRef.current !== seq) return;
      playSoundCue('error');
      setLoading(false);
      setResult(null);
      if (err instanceof ApiRequestError) {
        setError(err.message);
        setErrorCategory(err.errorCategory || 'dictionary_unavailable');
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'We could not connect to the vocabulary service right now. Please try again.'
        );
        setErrorCategory('dictionary_unavailable');
      }
    }
  };

  useEffect(() => {
    const seeded = initialQuery?.trim();
    if (seeded && seeded !== lastAutoQueryRef.current) {
      lastAutoQueryRef.current = seeded;
      void runSmartSearch(seeded);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  useEffect(() => {
    const clean = query.trim();
    autocompleteAbortRef.current?.abort();

    if (clean.length < 2 || clean.includes(' ')) {
      setAutocompleteItems([]);
      setAutocompleteLoading(false);
      setActiveSuggestionIndex(-1);
      return;
    }

    const controller = new AbortController();
    autocompleteAbortRef.current = controller;
    setAutocompleteLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const items = await fetchAutocompleteItemsApi(clean, controller.signal);
        if (!controller.signal.aborted) {
          setAutocompleteItems(items.slice(0, 7));
          setActiveSuggestionIndex(-1);
          setAutocompleteLoading(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setAutocompleteLoading(false);
        }
      }
    }, 160);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const primaryWord = result?.primaryWord || null;
  const displayWord = primaryWord?.correctSpelling || primaryWord?.word || '';

  const verifiedPhotos = [
    ...(generatedVisual ? [generatedVisual] : []),
    ...(primaryWord?.images || []).filter(
      (img) =>
        img.kind !== 'conceptual' &&
        Boolean(img.imageUrl) &&
        (!img.verification || img.verification.decision === 'APPROVE')
    ),
    ...extraImages.filter(
      (img) =>
        img.kind !== 'conceptual' &&
        Boolean(img.imageUrl) &&
        (!img.verification || img.verification.decision === 'APPROVE')
    ),
  ].sort(
    (a, b) =>
      scoreVisualRelevance(b, { word: displayWord, englishMeaning: primaryWord?.englishMeaning }) -
      scoreVisualRelevance(a, { word: displayWord, englishMeaning: primaryWord?.englishMeaning })
  );

  const handleCopyWord = async () => {
    if (!displayWord) return;
    try {
      await navigator.clipboard.writeText(displayWord);
      playSoundCue('tap');
      setCopiedWord(true);
      window.setTimeout(() => setCopiedWord(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleSpeakWord = () => {
    if (!displayWord) return;
    setAudioPulse(true);
    playAudioOrSpeak(displayWord, primaryWord?.audioUrl, { accent: preferredAccent });
    window.setTimeout(() => setAudioPulse(false), 1100);
  };

  const handleGenerateVisual = async (
    regenerate = false,
    style: VisualGenerationStyle = 'educational'
  ) => {
    if (!primaryWord) return;
    setVisualLoading(true);
    setVisualAgentState('creating');
    setVisualNotice('');
    try {
      const { image } = await generateConceptImageApi({
        word: displayWord,
        partOfSpeech: primaryWord.partOfSpeech,
        definition: primaryWord.englishMeaning,
        abstractMeaning: primaryWord.usageContext,
        visualDescription: primaryWord.visualPlan?.visualConcept,
        style,
        regenerate,
      });
      setGeneratedVisual(image);
      setVisualAgentState('ready');
    } catch {
      setVisualAgentState('ready');
      setVisualNotice('Showing our curated semantic concept scene for this word.');
    } finally {
      setVisualLoading(false);
    }
  };

  const handleLoadMorePhotos = async () => {
    if (!primaryWord) return;
    setMoreImagesLoading(true);
    setVisualNotice('');
    try {
      const existingUrls = verifiedPhotos.map((i) => i.imageUrl).filter(Boolean) as string[];
      const { images } = await moreImagesApi(
        displayWord,
        primaryWord.visualPlan?.searchQueries || primaryWord.imageSearchConcepts || [displayWord],
        existingUrls,
        existingUrls.length,
        Boolean(primaryWord.isAbstractConcept),
        primaryWord.englishMeaning
      );
      const approvedPhotos = images.filter(
        (img) =>
          img.kind !== 'conceptual' &&
          Boolean(img.imageUrl) &&
          (!img.verification || img.verification.decision === 'APPROVE')
      );
      if (approvedPhotos.length > 0) {
        setExtraImages((prev) => [...prev, ...approvedPhotos]);
        setVisualAgentState('ready');
      } else {
        setVisualNotice('Showing our verified semantic concept visual for this word.');
      }
    } catch {
      setVisualNotice('Additional visual references are resting right now.');
    } finally {
      setMoreImagesLoading(false);
    }
  };

  const handleLoadMoreExamples = async () => {
    if (!primaryWord) return;
    setMoreExamplesLoading(true);
    setExamplesNotice('');
    try {
      const existing = [
        ...(primaryWord.examples || []).map((e) => e.sentence),
        ...extraExamples.map((e) => e.sentence),
      ];
      const difficulty =
        level === 'beginner' ? 'easy' : level === 'advanced' ? 'advanced' : 'intermediate';
      const { examples } = await moreSentencesApi(displayWord, level, difficulty, existing);
      setExtraExamples((prev) => [...prev, ...examples]);
    } catch {
      setExamplesNotice('Extra sentences are temporarily unavailable right now.');
    } finally {
      setMoreExamplesLoading(false);
    }
  };

  const handleSelectQuickHelper = async (style: WordAssistantStyle) => {
    if (!primaryWord) return;
    setActiveHelperStyle(style);
    setHelperLoading(true);
    setHelperError('');
    try {
      const res = await wordAssistantApi({
        word: displayWord,
        style,
        dictionaryDefinition: primaryWord.englishMeaning,
        tamilMeaning: primaryWord.tamilMeaning,
        tamilExplanation: primaryWord.tamilSimpleExplanation,
        example: primaryWord.examples?.[0]?.sentence,
        commonMistakes: primaryWord.commonMistakes,
        etymology: primaryWord.etymology,
        synonyms: (primaryWord.synonyms || []).map((s) => s.word),
        level,
      });
      setHelperResponse(res);
    } catch {
      setHelperError('Tailored explanation notes are resting right now. See the core meaning above.');
    } finally {
      setHelperLoading(false);
    }
  };

  const markImageFailed = (url?: string) => {
    if (!url) return;
    setFailedImageUrls((prev) => new Set(prev).add(url));
  };

  const combinedExamples = [...(primaryWord?.examples || []), ...extraExamples];
  const heroTopic: ConceptIllustrationTopic =
    (primaryWord?.visualPlan?.svgTopic as ConceptIllustrationTopic | undefined) ||
    resolveConceptTopic(displayWord, primaryWord?.englishMeaning || '');

  const mascotId = result?.recommendedMascot || 'word_explorer';
  const moreToKnowInsight = primaryWord?.moreToKnow?.visible ? primaryWord.moreToKnow : null;

  const errorHeadline =
    errorCategory === 'network_timeout'
      ? 'Request timed out — let’s retry'
      : errorCategory === 'rate_limited'
        ? 'AI helper is taking a brief breather'
        : errorCategory === 'invalid_word'
          ? 'Enter a word or clue to search'
          : 'Vocabulary lookup temporarily unavailable';

  return (
    <div className="mx-auto max-w-5xl space-y-8 overflow-x-hidden">
      {/* 1. CLEAN SEARCH HEADER */}
      <section className="relative overflow-hidden rounded-[2rem] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-6 sm:px-8 sm:py-8">
        <AnimeEnvironmentLayer environment="dictionary" />

        <div className="relative z-10 mx-auto max-w-3xl space-y-4">
          <div className="text-center space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
              SIMPS Neo Word Experience
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
              One word. <span className="text-[var(--accent-primary)]">Clear in seconds.</span>
            </h1>
          </div>

          <div className="relative">
            <form
              ref={searchAnchorRef}
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  showSuggestions &&
                  activeSuggestionIndex >= 0 &&
                  autocompleteItems[activeSuggestionIndex]
                ) {
                  void runSmartSearch(autocompleteItems[activeSuggestionIndex].word);
                  return;
                }
                void runSmartSearch();
              }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 shadow-sm focus-within:border-[var(--accent-primary)] focus-within:shadow-md transition-all"
            >
              <div className="relative flex-1 flex items-center min-w-0">
                <Search className="pointer-events-none ml-3 h-5 w-5 text-[var(--accent-primary)] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  role="combobox"
                  aria-expanded={showSuggestions && autocompleteItems.length > 0}
                  aria-autocomplete="list"
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSuggestions(true);
                    setActiveSuggestionIndex(-1);
                    if (error) setError('');
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setShowSuggestions(false);
                      setActiveSuggestionIndex(-1);
                    } else if (e.key === 'ArrowDown' && autocompleteItems.length > 0) {
                      e.preventDefault();
                      setShowSuggestions(true);
                      setActiveSuggestionIndex((prev) =>
                        prev < autocompleteItems.length - 1 ? prev + 1 : 0
                      );
                    } else if (e.key === 'ArrowUp' && autocompleteItems.length > 0) {
                      e.preventDefault();
                      setShowSuggestions(true);
                      setActiveSuggestionIndex((prev) =>
                        prev > 0 ? prev - 1 : autocompleteItems.length - 1
                      );
                    }
                  }}
                  placeholder="Search a word, meaning, Tamil clue, or compare (A vs B)..."
                  aria-label="Enter any word, phrase or meaning"
                  className="w-full min-w-0 bg-transparent px-3 py-2.5 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setAutocompleteItems([]);
                      setActiveSuggestionIndex(-1);
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search input"
                    className="mr-1 rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-flex mr-2 items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                    /
                  </kbd>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-3 text-sm font-bold text-white hover:opacity-92 disabled:opacity-60 transition-opacity whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>{loading ? 'Exploring...' : 'Explore'}</span>
              </button>
            </form>

            <SearchAutocomplete
              anchorRef={searchAnchorRef}
              open={showSuggestions}
              query={query}
              items={autocompleteItems}
              loading={autocompleteLoading}
              activeIndex={activeSuggestionIndex}
              onHoverIndex={setActiveSuggestionIndex}
              onSelect={(selectedWord) => void runSmartSearch(selectedWord)}
              onClose={() => {
                setShowSuggestions(false);
                setActiveSuggestionIndex(-1);
              }}
            />
          </div>

          {recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-semibold">Recent:</span>
              {recentSearches.slice(0, 5).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void runSmartSearch(item)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/85 px-2.5 py-1 hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. EMPTY STATE */}
      {!loading && !result && !error && (
        <SimpsEmptyState
          variant="magnifying_glass"
          title="Understand it. See it. Remember it."
          description="Enter any English word, describe a meaning, search in தமிழ், or compare two words side by side."
          action={STARTER_SEARCHES.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => void runSmartSearch(word)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
            >
              {word}
            </button>
          ))}
        />
      )}

      {/* 3. LOADING STATE */}
      {loading && (
        <SimpsLoadingState
          headline="Opening your word guide..."
          subtitle="Gathering a crisp English meaning, natural Tamil translation, visual scene, and real example."
          mascot="word_explorer"
        />
      )}

      {/* 4. ERROR STATE */}
      {error && !loading && (
        <section
          role="alert"
          className="rounded-3xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5"
        >
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <CloudThinkerSVG className="w-20 h-20 shrink-0" />
            <div className="space-y-1.5 text-center sm:text-left">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {errorHeadline}
              </h2>
              <p className="text-sm text-rose-700 dark:text-rose-200">{error}</p>
            </div>
          </div>
          {query.trim() && (
            <button
              type="button"
              onClick={() => void runSmartSearch(query)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 shrink-0 whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Search</span>
            </button>
          )}
        </section>
      )}

      {/* 5. SPELLING SUGGESTION ONLY */}
      {result && !loading && !primaryWord && !result.comparison && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <CloudThinkerSVG className="w-20 h-20 shrink-0" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Did you mean one of these words?
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {result.clarificationNote ||
                  `We could not find an exact entry for "${result.query}", so here are close matches instead of guessing.`}
              </p>
            </div>
          </div>

          {result.spellingSuggestions && result.spellingSuggestions.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {result.spellingSuggestions.map((item) => (
                <button
                  key={item.word}
                  type="button"
                  onClick={() => void runSmartSearch(item.word)}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-left hover:border-[var(--accent-primary)] transition-colors"
                >
                  <div>
                    <p className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {item.word}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{item.hint}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 6. COMPARISON MODE RESULT */}
      {result && !loading && result.intent === 'comparison' && result.comparison && (
        <section className="space-y-6">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-5">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
                  <GitCompare className="h-3.5 w-3.5" />
                  <span>Word Comparison</span>
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                  {result.comparison.words.join(' vs ')}
                </h2>
              </div>
              <MascotSprite
                character="word_explorer"
                expression="happy"
                pose="teaching"
                className="w-16 h-20 shrink-0"
              />
            </div>

            <p className="text-base text-[var(--text-primary)] leading-relaxed max-w-[65ch]">
              {result.comparison.overview}
            </p>
            {result.comparison.tamilExplanation && (
              <p className="font-tamil text-base font-medium text-[var(--accent-primary)] leading-relaxed">
                {result.comparison.tamilExplanation}
              </p>
            )}

            <div className="grid gap-5 md:grid-cols-2 md:divide-x md:divide-[var(--border-subtle)]">
              {result.comparison.comparisonTable.map((item, idx) => (
                <article
                  key={item.word}
                  className={`${idx > 0 ? 'md:pl-6' : 'md:pr-2'} space-y-2.5`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                      {item.word}
                    </h3>
                    <span className="text-xs text-[var(--text-muted)]">
                      {item.intensity} · {item.formality}
                    </span>
                  </div>
                  {item.tamilMeaning && (
                    <p className="font-tamil text-sm font-semibold text-[var(--accent-primary)]">
                      {item.tamilMeaning}
                    </p>
                  )}
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.nuance}
                  </p>
                  <p className="text-xs italic text-[var(--text-muted)]">
                    &ldquo;{item.example}&rdquo;
                  </p>
                  <div className="pt-1 flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--text-muted)]">{item.bestContext}</span>
                    <button
                      type="button"
                      onClick={() => void runSmartSearch(item.word)}
                      className="text-xs font-bold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
                    >
                      Explore {item.word} →
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {result.comparison.keyDifferences?.length > 0 && (
              <div className="border-t border-[var(--border-subtle)] pt-5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Key Differences
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-primary)]">
                  {result.comparison.keyDifferences.map((diff, i) => (
                    <li key={i}>• {diff}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7. SIMPS NEO WORD EXPERIENCE — CLEAN VISUAL & LEARNING HIERARCHY */}
      {result && !loading && primaryWord && (
        <article className="space-y-8">
          {result.usedFallbackNotice && (
            <p className="rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
              {result.usedFallbackNotice}
            </p>
          )}

          {/* Header & Primary Definition */}
          <header className="space-y-5 border-b border-[var(--border-subtle)] pb-6">
            <WordHeader
              word={displayWord}
              partOfSpeech={primaryWord.partOfSpeech}
              ipa={primaryWord.ipa}
              phonetic={primaryWord.phonetic}
              tamilApproximation={primaryWord.pronunciation?.tamilApproximation}
              cefrLevel={primaryWord.cefrLevel}
              difficulty={primaryWord.difficulty}
              relevanceLabel={result.relevanceLabel}
              audioUrl={primaryWord.audioUrl}
              audioPulse={audioPulse}
              copiedWord={copiedWord}
              isSaved={Boolean(isSavedForReview?.(displayWord))}
              canSave={Boolean(onSaveForReview)}
              hasPronunciationCoach={Boolean(primaryWord.pronunciation)}
              pronunciationOpen={pronunciationOpen}
              canTeachInStory={Boolean(onTeachInStory)}
              englishMeaning={primaryWord.englishMeaning}
              tamilMeaning={primaryWord.tamilMeaning}
              onSpeak={handleSpeakWord}
              onCopy={() => void handleCopyWord()}
              onSave={() => {
                if (!onSaveForReview) return;
                playSoundCue('bookmark');
                onSaveForReview({
                  word: displayWord,
                  partOfSpeech: primaryWord.partOfSpeech,
                  englishMeaning: primaryWord.englishMeaning,
                  tamilMeaning: primaryWord.tamilMeaning,
                  ipa: primaryWord.ipa || primaryWord.phonetic || '',
                });
              }}
              onTogglePronunciation={() => setPronunciationOpen((v) => !v)}
              onTeachInStory={() =>
                onTeachInStory?.([
                  displayWord,
                  ...(primaryWord.synonyms || []).slice(0, 2).map((s) => s.word),
                ])
              }
            />

            <PrimaryDefinition
              definition={primaryWord.englishMeaning}
              clarificationNote={result.clarificationNote}
            />
          </header>

          {/* Optional Pronunciation Coach */}
          {pronunciationOpen && primaryWord.pronunciation && (
            <section className="rounded-2xl border border-[#0891B2]/40 bg-[var(--bg-elevated)] p-5 sm:p-6">
              <PronunciationCoachPanel
                dossier={primaryWord.pronunciation}
                defaultAccent={preferredAccent}
                onPracticeRecorded={onPracticeRecorded}
              />
            </section>
          )}

          {/* 2-Column Visual & Bilingual Meaning Stage (Stacks vertically on mobile: Illustration -> Tamil -> Example) */}
          <section className="grid gap-7 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 min-w-0">
              <AnimeIllustration
                word={displayWord}
                partOfSpeech={primaryWord.partOfSpeech}
                englishMeaning={primaryWord.englishMeaning}
                visualConcept={primaryWord.visualPlan?.visualConcept}
                heroTopic={heroTopic}
                synonyms={(primaryWord.synonyms || []).map((s) => s.word)}
                verifiedPhotos={verifiedPhotos}
                generatedVisual={generatedVisual}
                failedImageUrls={failedImageUrls}
                visualAgentState={visualAgentState}
                visualLoading={visualLoading}
                moreImagesLoading={moreImagesLoading}
                visualNotice={visualNotice}
                onImageError={markImageFailed}
                onInspectImage={setModalItem}
                onGenerateVisual={(regen, style) => void handleGenerateVisual(regen, style)}
                onLoadMorePhotos={() => void handleLoadMorePhotos()}
              />
            </div>

            <div className="lg:col-span-7 space-y-5 min-w-0">
              <TamilMeaning
                tamilMeaning={primaryWord.tamilMeaning}
                tamilSimpleExplanation={primaryWord.tamilSimpleExplanation}
                tamilNeedsReview={primaryWord.tamilNeedsReview}
              />

              <ExampleSentence
                word={displayWord}
                examples={combinedExamples}
                enriching={enriching}
                moreExamplesLoading={moreExamplesLoading}
                examplesNotice={examplesNotice}
                onLoadMoreExamples={() => void handleLoadMoreExamples()}
              />
            </div>
          </section>

          {/* Synonyms & Opposites / Related */}
          {((primaryWord.synonyms?.length || 0) > 0 ||
            (primaryWord.antonyms?.length || 0) > 0 ||
            (primaryWord.relatedWords?.length || 0) > 0 ||
            result.alternatives.length > 0 ||
            (result.spellingSuggestions?.length || 0) > 0) && (
            <section className="grid gap-6 md:grid-cols-2 border-t border-[var(--border-subtle)] pt-6">
              <SynonymList
                synonyms={primaryWord.synonyms || []}
                onSelectWord={(next) => void runSmartSearch(next)}
              />

              <RelatedWords
                antonyms={primaryWord.antonyms || []}
                hasDirectAntonyms={primaryWord.hasDirectAntonyms}
                antonymsNote={primaryWord.antonymsNote}
                relatedWords={primaryWord.relatedWords}
                synonymWords={(primaryWord.synonyms || []).map((s) => s.word)}
                alternatives={result.alternatives}
                spellingSuggestions={result.spellingSuggestions}
                onSelectWord={(next) => void runSmartSearch(next)}
              />
            </section>
          )}

          {/* Progressive Disclosure Learning Stack */}
          <ExpandableMeanings
            word={displayWord}
            primaryWord={primaryWord}
            mascotId={mascotId}
            activeHelperStyle={activeHelperStyle}
            helperResponse={helperResponse}
            helperLoading={helperLoading}
            helperError={helperError}
            onSelectHelper={(style) => void handleSelectQuickHelper(style)}
            onSelectWord={(next) => void runSmartSearch(next)}
          />

          {/* Quality-Gated More To Know */}
          {moreToKnowInsight && (
            <section
              aria-label="More to know about this word"
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MascotSprite
                    character={mascotId}
                    expression="happy"
                    pose="holding_book"
                    className="w-10 h-12 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                      {moreToKnowInsight.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                      {moreToKnowInsight.summary}
                    </p>
                  </div>
                </div>
                {moreOpen ? (
                  <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                )}
              </button>

              {moreOpen && (
                <div className="border-t border-[var(--border-subtle)] px-5 py-5 space-y-4 bg-[var(--bg-subtle)]">
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed max-w-[65ch]">
                    {moreToKnowInsight.summary}
                  </p>

                  {moreToKnowInsight.tamilSummary && (
                    <p className="font-tamil text-sm font-medium text-[var(--accent-primary)] leading-relaxed">
                      {moreToKnowInsight.tamilSummary}
                    </p>
                  )}

                  {moreToKnowInsight.detailPoints && moreToKnowInsight.detailPoints.length > 0 && (
                    <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                      {moreToKnowInsight.detailPoints.map((pt, idx) => (
                        <li key={idx}>• {pt}</li>
                      ))}
                    </ul>
                  )}

                  <MascotTeachingPanel
                    character={mascotId}
                    expression="happy"
                    pose="holding_book"
                    compact
                    message={`Spot "${displayWord}" in everyday reading this week and link it with its Tamil sense (${primaryWord.tamilMeaning}).`}
                  />
                </div>
              )}
            </section>
          )}
        </article>
      )}

      <ImageGalleryModal
        item={modalItem}
        failed={Boolean(modalItem?.imageUrl && failedImageUrls.has(modalItem.imageUrl))}
        onClose={() => setModalItem(null)}
      />
    </div>
  );
};
