import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  GitCompare,
  ImagePlus,
  Loader2,
  Maximize2,
  Mic,
  RefreshCw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  ApiRequestError,
  enrichWordApi,
  fetchSuggestionsApi,
  fetchWordVisualsApi,
  generateConceptImageApi,
  moreImagesApi,
  moreSentencesApi,
  smartExploreSearchApi,
  wordAssistantApi,
} from '../lib/api';
import { isSpeechSupported, playAudioOrSpeak } from '../lib/speech';
import {
  getClientCachedSearch,
  patchClientCachedEnrichment,
  patchClientCachedVisuals,
  setClientCachedSearch,
} from '../lib/wordCache';
import type {
  ExampleSentenceItem,
  SearchErrorCategory,
  SmartSearchResult,
  StudentLevel,
  VisualAgentState,
  VisualImageItem,
  WordAssistantResponse,
  WordAssistantStyle,
} from '../shared/types';
import { ImageGalleryModal } from './ImageGalleryModal';
import {
  AlphabetSparkSVG,
  BookBuddySVG,
  CloudThinkerSVG,
  ExplorerPipSVG,
  OwlMascotSVG,
} from './SimpsMascots';
import { MASCOT_DIRECTORY, MascotSprite, MascotTeachingPanel } from './AnimeMascotSystem';
import { PronunciationCoachPanel } from './PronunciationCoachPanel';
import {
  type ConceptIllustrationTopic,
  WordConceptIllustrationSVG,
  resolveConceptTopic,
} from './WordIllustrationsLibrary';

export interface WordExplorerProps {
  level: StudentLevel;
  initialQuery?: string;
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

const QUICK_HELPERS: { id: WordAssistantStyle; label: string }[] = [
  { id: 'simple', label: 'Simple Meaning' },
  { id: 'tamil', label: 'தமிழ் விளக்கம்' },
  { id: 'tanglish', label: 'Tanglish Guide' },
  { id: 'real_life', label: 'Real-Life Usage' },
  { id: 'funny', label: 'Memory Trick' },
];

function renderHighlightedSentence(sentence: string, targetWord: string): React.ReactNode {
  const cleanTarget = targetWord.trim().toLowerCase();
  if (!cleanTarget) return sentence;

  const escaped = cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(\\b${escaped}(?:s|es|ed|d|ing|ly|er|est)?\\b)`, 'gi');
  const parts = sentence.split(pattern);
  if (parts.length <= 1) return sentence;

  return parts.map((part, idx) => {
    if (part.toLowerCase().startsWith(cleanTarget)) {
      return (
        <span
          key={idx}
          className="font-semibold text-[#6D28D9] dark:text-[#C4B5FD] underline decoration-[#6D28D9]/40 dark:decoration-[#A78BFA]/50 underline-offset-4"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const WordExplorer: React.FC<WordExplorerProps> = ({
  level,
  initialQuery,
  preferredAccent = 'en-US',
  isSavedForReview,
  onSaveForReview,
  onTeachInStory,
  onPracticeRecorded,
  onRecordSearch,
  onWordExplored,
}) => {
  const [query, setQuery] = useState(initialQuery || '');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [loading, setLoading] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [visualAgentState, setVisualAgentState] = useState<VisualAgentState>('ready');
  const [error, setError] = useState('');
  const [errorCategory, setErrorCategory] = useState<SearchErrorCategory | null>(null);
  const [result, setResult] = useState<SmartSearchResult | null>(null);

  const [copiedWord, setCopiedWord] = useState(false);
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
  const activeControllerRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      activeControllerRef.current?.abort();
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
            if (!prev || !prev.primaryWord || (prev.primaryWord.word.toLowerCase() !== targetWord.toLowerCase())) {
              return prev;
            }
            return {
              ...prev,
              enrichmentPending: false,
              primaryWord: {
                ...prev.primaryWord,
                examples: enrichment.examples?.length ? enrichment.examples : prev.primaryWord.examples,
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
        .catch(() => {
          // Stage A stays intact and usable if background enrichment skips
        })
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
            if (!prev || !prev.primaryWord || (prev.primaryWord.word.toLowerCase() !== targetWord.toLowerCase())) {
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

    // Layer 1 Client Cache (<5ms instant restore)
    const clientCached = getClientCachedSearch(clean, level);
    if (clientCached?.primaryWord) {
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
    if (clean.length < 2 || clean.includes(' ')) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      const list = await fetchSuggestionsApi(clean);
      setSuggestions(list.slice(0, 6));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  const primaryWord = result?.primaryWord || null;
  const displayWord = primaryWord?.correctSpelling || primaryWord?.word || '';

  // Strictly display ONLY verified external photos (Agent 7 APPROVE) or generated artwork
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
  ];

  const heroImage =
    verifiedPhotos.find((img) => img.imageUrl && !failedImageUrls.has(img.imageUrl)) || null;
  const secondaryPhotos = verifiedPhotos
    .filter((img) => img.imageUrl && !failedImageUrls.has(img.imageUrl) && img.id !== heroImage?.id)
    .slice(0, 3);

  const handleCopyWord = async () => {
    if (!displayWord) return;
    try {
      await navigator.clipboard.writeText(displayWord);
      setCopiedWord(true);
      window.setTimeout(() => setCopiedWord(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleGenerateVisual = async (regenerate = false) => {
    if (!primaryWord) return;
    setVisualLoading(true);
    setVisualAgentState('creating');
    setVisualNotice('');
    try {
      const { image } = await generateConceptImageApi({
        word: displayWord,
        definition: primaryWord.englishMeaning,
        abstractMeaning: primaryWord.usageContext,
        regenerate,
      });
      setGeneratedVisual(image);
      setVisualAgentState('ready');
    } catch (err) {
      setVisualAgentState(heroImage ? 'ready' : 'fallback');
      if (err instanceof ApiRequestError && err.status === 402) {
        setVisualNotice('Showing our curated SIMPS AI concept illustration.');
      } else {
        setVisualNotice('Showing our curated concept illustration.');
      }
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
        setVisualNotice('No additional photos passed meaning accuracy checks.');
      }
    } catch {
      setVisualNotice('Unable to fetch extra verified photos right now.');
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
    if (activeHelperStyle === style) {
      setActiveHelperStyle(null);
      return;
    }
    setActiveHelperStyle(style);
    setHelperLoading(true);
    setHelperError('');
    try {
      const res = await wordAssistantApi({
        word: displayWord,
        style,
        dictionaryDefinition: primaryWord.englishMeaning,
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
  const mascotMeta = MASCOT_DIRECTORY[mascotId];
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
    <div className="mx-auto max-w-4xl space-y-8">
      {/* 1. ONE UNIVERSAL AUTOMATIC SEARCH HEADER */}
      <section className="space-y-5">
        <div className="text-center space-y-2">
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#141933] dark:text-white">
            Find any word.{' '}
            <span className="text-[#6D28D9] dark:text-[#A78BFA]">Understand it instantly.</span>
          </h1>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Type a word, a meaning you have in mind, a Tamil clue, a phrase, or two words to compare.
          </p>
        </div>

        {/* Universal Search Box */}
        <div className="relative">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSmartSearch();
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-3xl border-2 border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-2.5 shadow-sm focus-within:border-[#6D28D9] focus-within:shadow-md transition-all"
          >
            <div className="relative flex-1 flex items-center">
              <Search className="pointer-events-none ml-3 h-5 w-5 text-[#6D28D9] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                  if (error) setError('');
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => window.setTimeout(() => setShowSuggestions(false), 160)}
                placeholder="Enter any word, phrase or meaning..."
                aria-label="Enter any word, phrase or meaning"
                className="w-full bg-transparent px-3.5 py-2.5 text-base sm:text-lg font-medium text-[#141933] dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSuggestions([]);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search input"
                  className="mr-1 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#6D28D9] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#5B21B6] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{loading ? 'Exploring...' : 'Explore'}</span>
            </button>
          </form>

          {/* Clean Autocomplete Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <ul
              role="listbox"
              aria-label="Word suggestions"
              className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] shadow-xl"
            >
              {suggestions.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      void runSmartSearch(item);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-medium text-[#141933] dark:text-slate-100 hover:bg-violet-50 dark:hover:bg-violet-950/40"
                  >
                    <span>{item}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#6D28D9]" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Preserved clean starter space */}
        
      </section>

      {/* 2. IDLE / WELCOME STATE */}
      {!loading && !result && !error && (
        <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-8 sm:p-10 text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <BookBuddySVG className="w-20 h-20" />
            <OwlMascotSVG className="w-24 h-24" mood="happy" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#141933] dark:text-white">
            Your curiosity is the only command you need
          </h2>
          <p className="mx-auto max-w-lg text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Whether you type one word, describe a feeling you forgot the name for, write in தமிழ்,
            or compare two similar words—SIMPS AI figures out what you mean automatically.
          </p>
        </section>
      )}

      {/* 3. LOADING STATE */}
      {loading && (
        <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-10 flex flex-col items-center text-center gap-3">
          <ExplorerPipSVG className="w-24 h-24" />
          <h2 className="font-display text-xl font-bold text-[#141933] dark:text-white">
            Finding the clearest word and visual story...
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Matching meaning, pronunciation, natural Tamil explanation, and examples.
          </p>
        </section>
      )}

      {/* 4. CATEGORIZED ERROR STATE WITH RETRY */}
      {error && !loading && (
        <section
          role="alert"
          className="rounded-3xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5"
        >
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <CloudThinkerSVG className="w-20 h-20 shrink-0" />
            <div className="space-y-1.5 text-center sm:text-left">
              <h2 className="font-display text-lg font-bold text-[#141933] dark:text-white">
                {errorHeadline}
              </h2>
              <p className="text-sm text-rose-700 dark:text-rose-200">{error}</p>
            </div>
          </div>
          {query.trim() && (
            <button
              type="button"
              onClick={() => void runSmartSearch(query)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28D9] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5B21B6] transition-colors shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Search</span>
            </button>
          )}
        </section>
      )}

      {/* 5. SPELLING SUGGESTION ONLY */}
      {result && !loading && !primaryWord && !result.comparison && (
        <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <CloudThinkerSVG className="w-20 h-20 shrink-0" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[#141933] dark:text-white">
                Did you mean one of these words?
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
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
                  className="flex items-center justify-between rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] p-4 text-left hover:border-[#6D28D9] transition-colors"
                >
                  <div>
                    <p className="font-display text-lg font-bold text-[#141933] dark:text-white">
                      {item.word}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.hint}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#6D28D9] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 6. COMPARISON MODE RESULT */}
      {result && !loading && result.intent === 'comparison' && result.comparison && (
        <section className="space-y-6">
          <div className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE4D7] dark:border-[#242B47] pb-5">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                  <GitCompare className="h-3.5 w-3.5" />
                  <span>Word Comparison</span>
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141933] dark:text-white">
                  {result.comparison.words.join(' vs ')}
                </h2>
              </div>
              <OwlMascotSVG className="w-16 h-16 shrink-0" mood="happy" />
            </div>

            <p className="text-base text-[#141933] dark:text-slate-200 leading-relaxed">
              {result.comparison.overview}
            </p>
            {result.comparison.tamilExplanation && (
              <p className="text-base font-medium text-[#6D28D9] dark:text-[#C4B5FD] leading-relaxed">
                {result.comparison.tamilExplanation}
              </p>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {result.comparison.comparisonTable.map((item) => (
                <article
                  key={item.word}
                  className="rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] p-5 space-y-2.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-2xl font-bold text-[#141933] dark:text-white">
                      {item.word}
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {item.intensity} · {item.formality}
                    </span>
                  </div>
                  {item.tamilMeaning && (
                    <p className="text-sm font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                      {item.tamilMeaning}
                    </p>
                  )}
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.nuance}
                  </p>
                  <p className="text-xs italic text-slate-600 dark:text-slate-400">
                    &ldquo;{item.example}&rdquo;
                  </p>
                  <div className="pt-1 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {item.bestContext}
                    </span>
                    <button
                      type="button"
                      onClick={() => void runSmartSearch(item.word)}
                      className="text-xs font-bold text-[#6D28D9] dark:text-[#A78BFA] hover:underline whitespace-nowrap shrink-0"
                    >
                      Explore {item.word} →
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {result.comparison.keyDifferences?.length > 0 && (
              <div className="border-t border-[#EAE4D7] dark:border-[#242B47] pt-5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Key Differences
                </h3>
                <ul className="space-y-1.5 text-sm text-[#141933] dark:text-slate-200">
                  {result.comparison.keyDifferences.map((diff, i) => (
                    <li key={i}>• {diff}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7. CLEAN EDITORIAL WORD RESULT STAGE */}
      {result && !loading && primaryWord && (
        <div className="space-y-8">
          {result.usedFallbackNotice && (
            <p className="rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
              {result.usedFallbackNotice}
            </p>
          )}

          <article className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-10 shadow-xs space-y-8">
            {/* Editorial Header & Unboxed Metadata */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[#EAE4D7] dark:border-[#242B47] pb-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                    {result.relevanceLabel}
                  </span>
                  {result.intentSummary && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{result.intentSummary}</span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-editorial text-4xl sm:text-6xl font-bold tracking-tight text-[#141933] dark:text-white break-words leading-none">
                    {displayWord}
                  </h2>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        playAudioOrSpeak(displayWord, primaryWord.audioUrl, { accent: preferredAccent })
                      }
                      disabled={!isSpeechSupported() && !primaryWord.audioUrl}
                      aria-label={`Pronounce ${displayWord}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE9FE] dark:bg-violet-950/70 text-[#6D28D9] dark:text-[#A78BFA] hover:bg-[#6D28D9] hover:text-white transition-colors disabled:opacity-40"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyWord}
                      aria-label={`Copy ${displayWord}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] text-slate-600 dark:text-slate-300 hover:border-[#6D28D9]"
                    >
                      {copiedWord ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    {primaryWord.pronunciation && (
                      <button
                        type="button"
                        onClick={() => setPronunciationOpen((v) => !v)}
                        className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-bold transition-colors ${
                          pronunciationOpen
                            ? 'bg-[#06B6D4] text-white'
                            : 'border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] text-[#0E7490] dark:text-[#67E8F9] hover:border-[#06B6D4]'
                        }`}
                      >
                        <Mic className="h-3.5 w-3.5" />
                        <span>Pronunciation Coach</span>
                      </button>
                    )}
                    {onTeachInStory && (
                      <button
                        type="button"
                        onClick={() =>
                          onTeachInStory([
                            displayWord,
                            ...(primaryWord.synonyms || []).slice(0, 2).map((s) => s.word),
                          ])
                        }
                        className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-[#FFB703]/20 text-[#92400E] dark:text-[#FCD34D] text-xs font-bold hover:bg-[#FFB703]/30 transition-colors"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Teach in a Story</span>
                      </button>
                    )}
                    {onSaveForReview && (
                      <button
                        type="button"
                        onClick={() =>
                          onSaveForReview({
                            word: displayWord,
                            partOfSpeech: primaryWord.partOfSpeech,
                            englishMeaning: primaryWord.englishMeaning,
                            tamilMeaning: primaryWord.tamilMeaning,
                            ipa: primaryWord.ipa || primaryWord.phonetic || '',
                          })
                        }
                        className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] text-xs font-bold text-[#141933] dark:text-slate-100 hover:border-[#6D28D9]"
                      >
                        {isSavedForReview?.(displayWord) ? (
                          <>
                            <BookmarkCheck className="h-3.5 w-3.5 text-[#10B981]" />
                            <span>Saved for Review</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="h-3.5 w-3.5 text-[#6D28D9]" />
                            <span>Review Later</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Unboxed quiet typographic metadata */}
                <p className="text-sm text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-[#141933] dark:text-slate-100 capitalize">
                    {primaryWord.partOfSpeech}
                  </span>
                  {(primaryWord.ipa || primaryWord.phonetic) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {primaryWord.ipa || primaryWord.phonetic}
                      </span>
                    </>
                  )}
                  {primaryWord.pronunciation?.tamilApproximation && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-tamil text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                        {primaryWord.pronunciation.tamilApproximation}
                      </span>
                    </>
                  )}
                  {primaryWord.cefrLevel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{primaryWord.cefrLevel}</span>
                    </>
                  )}
                  {primaryWord.syllables && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {primaryWord.syllables}
                      </span>
                    </>
                  )}
                </p>

                {result.clarificationNote && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                    {result.clarificationNote}
                  </p>
                )}
              </div>
            </div>

            {/* Interactive Pronunciation Mastery Panel */}
            {pronunciationOpen && primaryWord.pronunciation && (
              <div className="rounded-2xl border border-[#06B6D4]/40 bg-[#FFFDF7] dark:bg-[#0F1221] p-5 sm:p-6">
                <PronunciationCoachPanel
                  dossier={primaryWord.pronunciation}
                  defaultAccent={preferredAccent}
                  onPracticeRecorded={onPracticeRecorded}
                />
              </div>
            )}

            {/* 2-Column Editorial Stage: Meaning + Tamil Left, Safe Verified Visual Right */}
            <div className="grid gap-8 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Clear English Meaning
                  </h3>
                  <p className="text-lg sm:text-xl font-medium text-[#141933] dark:text-white leading-relaxed">
                    {primaryWord.englishMeaning}
                  </p>
                  {primaryWord.usageContext && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Context: {primaryWord.usageContext}
                    </p>
                  )}
                </div>

                {/* Highlighted Natural Tamil Meaning */}
                {primaryWord.tamilMeaning && (
                  <div className="border-t border-[#EAE4D7] dark:border-[#242B47] pt-5 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
                        தமிழ் பொருள்
                      </h3>
                      {primaryWord.tamilNeedsReview && (
                        <span className="text-[11px] text-amber-700 dark:text-amber-300">
                          Approximate POS gloss — check context
                        </span>
                      )}
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-[#141933] dark:text-white leading-snug">
                      {primaryWord.tamilMeaning}
                    </p>
                    {primaryWord.tamilSimpleExplanation &&
                      !/configure server ai key/i.test(primaryWord.tamilSimpleExplanation) && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {primaryWord.tamilSimpleExplanation}
                        </p>
                      )}
                  </div>
                )}
              </div>

              {/* Right Column: Verified Photo / Nano Banana OR Bespoke Concept Artwork */}
              <div className="lg:col-span-5 space-y-3">
                <div className="overflow-hidden rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221]">
                  {heroImage ? (
                    <div className="relative group">
                      <img
                        src={heroImage.imageUrl}
                        alt={heroImage.englishCaption || displayWord}
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(heroImage.imageUrl)}
                        className="h-60 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setModalItem(heroImage)}
                        aria-label="Inspect full visual"
                        className="absolute right-2.5 top-2.5 rounded-xl bg-[#141933]/75 p-2 text-white opacity-90 hover:bg-[#141933]"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                      <div className="flex items-center justify-between gap-2 border-t border-[#EAE4D7] dark:border-[#242B47] bg-white/95 dark:bg-[#171C31]/95 px-3 py-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="truncate">
                          {heroImage.isAiGenerated
                            ? 'SIMPS AI Illustrated Concept'
                            : heroImage.attribution || 'Verified Visual Reference'}
                        </span>
                        {heroImage.sourcePageUrl && (
                          <a
                            href={heroImage.sourcePageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#6D28D9] dark:text-[#A78BFA] hover:underline shrink-0"
                          >
                            Source
                          </a>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 space-y-2.5">
                      <WordConceptIllustrationSVG topic={heroTopic} className="w-full h-48" />
                      <div className="flex items-center justify-between gap-2 px-1">
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {primaryWord.visualPlan?.visualConcept ||
                            `Concept illustration for ${displayWord}`}
                        </p>
                        <MascotSprite
                          character={mascotId}
                          expression="explaining"
                          pose="pointing"
                          className="w-11 h-12 shrink-0"
                        />
                      </div>
                      {(visualAgentState === 'searching' || visualAgentState === 'creating') && (
                        <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>
                            {visualAgentState === 'creating'
                              ? 'Creating an illustration...'
                              : 'Searching for a verified illustration...'}
                          </span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {secondaryPhotos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {secondaryPhotos.map((img) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setModalItem(img)}
                        className="overflow-hidden rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] hover:border-[#6D28D9] transition-colors"
                      >
                        <img
                          src={img.imageUrl}
                          alt={img.title}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(img.imageUrl)}
                          className="h-16 w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={visualLoading}
                    onClick={() => void handleGenerateVisual(Boolean(generatedVisual))}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EDE9FE] dark:bg-violet-950/70 px-3 py-2 text-xs font-bold text-[#6D28D9] dark:text-[#A78BFA] hover:bg-[#6D28D9] hover:text-white transition-colors disabled:opacity-60 whitespace-nowrap"
                  >
                    {visualLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : generatedVisual ? (
                      <RefreshCw className="h-3.5 w-3.5" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {visualLoading
                        ? 'Creating...'
                        : generatedVisual
                          ? 'Refresh Illustration'
                          : 'Illustrate Concept'}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={moreImagesLoading}
                    onClick={() => void handleLoadMorePhotos()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#6D28D9] disabled:opacity-60 whitespace-nowrap"
                  >
                    {moreImagesLoading ? 'Checking...' : 'Verified Photos'}
                  </button>
                </div>

                {visualNotice && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                    {visualNotice}
                  </p>
                )}
                {!visualNotice && visualAgentState === 'ready' && heroImage && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                    Verified illustration ready · Guided by {mascotMeta.name}
                  </p>
                )}
              </div>
            </div>

            {/* 3 Verified Examples Clearly Highlighted & Hairline Separated */}
            <div className="border-t border-[#EAE4D7] dark:border-[#242B47] pt-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Example Sentences
                  </h3>
                  {enriching && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#6D28D9] dark:text-[#A78BFA]">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span>Refining examples...</span>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={moreExamplesLoading}
                  onClick={() => void handleLoadMoreExamples()}
                  className="text-xs font-bold text-[#6D28D9] dark:text-[#A78BFA] hover:underline disabled:opacity-50"
                >
                  {moreExamplesLoading ? 'Loading...' : '+ More examples'}
                </button>
              </div>

              {combinedExamples.length > 0 ? (
                <ol className="divide-y divide-[#EAE4D7] dark:divide-[#242B47]">
                  {combinedExamples.slice(0, 6).map((ex, idx) => (
                    <li key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                      <p className="text-base text-[#141933] dark:text-slate-100 leading-relaxed">
                        <span className="mr-2 font-mono text-xs font-semibold text-slate-400 tabular-nums">
                          0{idx + 1}.
                        </span>
                        {renderHighlightedSentence(ex.sentence, displayWord)}
                      </p>
                      {ex.tamilTranslation && (
                        <p className="pl-7 text-sm text-[#6D28D9] dark:text-[#A78BFA]">
                          {ex.tamilTranslation}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Click &ldquo;+ More examples&rdquo; to generate additional practice sentences.
                </p>
              )}

              {examplesNotice && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{examplesNotice}</p>
              )}
            </div>
          </article>

          {/* 8. OTHER WORDS YOU MIGHT MEAN */}
          {(result.alternatives.length > 0 ||
            (result.spellingSuggestions && result.spellingSuggestions.length > 0)) && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-[#141933] dark:text-white">
                  Other words you might mean
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Click any word to explore it in full
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {result.alternatives.map((alt) => (
                  <button
                    key={alt.word}
                    type="button"
                    onClick={() => void runSmartSearch(alt.word)}
                    className="group rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-4 text-left hover:border-[#6D28D9] hover:-translate-y-0.5 transition-all space-y-1.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-lg font-bold text-[#141933] dark:text-white group-hover:text-[#6D28D9] dark:group-hover:text-[#A78BFA]">
                        {alt.word}
                      </span>
                      {alt.partOfSpeech && (
                        <span className="text-xs text-slate-400">{alt.partOfSpeech}</span>
                      )}
                    </div>
                    {alt.tamilMeaning && (
                      <p className="text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                        {alt.tamilMeaning}
                      </p>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {alt.differenceNote}
                    </p>
                  </button>
                ))}

                {result.spellingSuggestions?.map((sp) => (
                  <button
                    key={`sp-${sp.word}`}
                    type="button"
                    onClick={() => void runSmartSearch(sp.word)}
                    className="group rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-4 text-left hover:border-[#6D28D9] transition-all space-y-1"
                  >
                    <span className="font-display text-lg font-bold text-[#141933] dark:text-white group-hover:text-[#6D28D9]">
                      {sp.word}
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{sp.hint}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 9. UNDERSTAND IT BETTER (Open Editorial Layout — zero box-within-box clutter) */}
          <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-8 space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#141933] dark:text-white">
                  Understand it better
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Nuances, related meanings, opposites, and quick explanations for {displayWord}.
                </p>
              </div>
              <BookOpen className="h-5 w-5 text-[#6D28D9]" />
            </div>

            {primaryWord.multipleMeanings && primaryWord.multipleMeanings.length > 1 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Different Meanings &amp; Contexts
                </h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  {primaryWord.multipleMeanings.slice(0, 4).map((sense, i) => (
                    <div
                      key={`${sense.senseLabel}-${i}`}
                      className="border-t border-[#EAE4D7] dark:border-[#242B47] pt-3 space-y-1"
                    >
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-bold text-[#6D28D9] dark:text-[#A78BFA]">
                          {sense.senseLabel}
                        </span>{' '}
                        · {sense.partOfSpeech}
                      </p>
                      <p className="text-sm text-[#141933] dark:text-slate-100 leading-relaxed">
                        {sense.englishMeaning}
                      </p>
                      {sense.tamilMeaning && !/verified english definition/i.test(sense.tamilMeaning) && (
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {sense.tamilMeaning}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2 border-t border-[#EAE4D7] dark:border-[#242B47] pt-5">
              {((primaryWord.synonyms?.length || 0) > 0 ||
                (primaryWord.relatedWords?.length || 0) > 0) && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Similar &amp; Related Words
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(
                      new Set([
                        ...(primaryWord.synonyms || []).map((s) => s.word),
                        ...(primaryWord.relatedWords || []),
                      ])
                    )
                      .slice(0, 10)
                      .map((wordItem) => (
                        <button
                          key={wordItem}
                          type="button"
                          onClick={() => void runSmartSearch(wordItem)}
                          className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-[#FFFDF7] dark:bg-[#0F1221] px-3 py-1.5 text-xs font-semibold text-[#141933] dark:text-slate-100 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                        >
                          {wordItem}
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {primaryWord.antonyms?.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF5A5F]">
                    Opposite Words
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {primaryWord.antonyms.slice(0, 8).map((ant) => (
                      <button
                        key={ant.word}
                        type="button"
                        onClick={() => void runSmartSearch(ant.word)}
                        className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-[#FFFDF7] dark:bg-[#0F1221] px-3 py-1.5 text-xs font-semibold text-[#141933] dark:text-slate-100 hover:border-[#FF5A5F] hover:text-[#FF5A5F] transition-colors"
                      >
                        {ant.word}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Clean Explanation Angles */}
            <div className="border-t border-[#EAE4D7] dark:border-[#242B47] pt-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Explain another way:
                </span>
                {QUICK_HELPERS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => void handleSelectQuickHelper(h.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      activeHelperStyle === h.id
                        ? 'bg-[#6D28D9] text-white'
                        : 'border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] text-slate-700 dark:text-slate-200 hover:border-[#6D28D9]'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>

              {activeHelperStyle && helperLoading && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Preparing your tailored explanation...
                </p>
              )}

              {activeHelperStyle && !helperLoading && helperError && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{helperError}</p>
              )}

              {activeHelperStyle && !helperLoading && helperResponse && (
                <div className="rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] p-4 space-y-2">
                  <p className="font-display text-sm font-bold text-[#141933] dark:text-white">
                    {helperResponse.title}
                  </p>
                  <p className="text-sm text-[#141933] dark:text-slate-200 leading-relaxed">
                    {helperResponse.content}
                  </p>
                  {helperResponse.examples?.length > 0 && (
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 pt-1">
                      {helperResponse.examples.map((ex, i) => (
                        <li key={i}>• {ex}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* 10. QUALITY-GATED "DID YOU KNOW?" / "MORE TO DISCOVER" (Completely hidden when no notable fact exists) */}
          {moreToKnowInsight && (
            <section
              aria-label="More to know about this word"
              className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left hover:bg-[#FFFDF7] dark:hover:bg-[#1E2440] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <AlphabetSparkSVG className="w-11 h-11 shrink-0" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#141933] dark:text-white">
                      {moreToKnowInsight.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">
                      {moreToKnowInsight.summary}
                    </p>
                  </div>
                </div>
                {moreOpen ? (
                  <ChevronUp className="h-5 w-5 text-[#6D28D9] shrink-0" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
                )}
              </button>

              {moreOpen && (
                <div className="border-t border-[#EAE4D7] dark:border-[#242B47] px-6 py-6 space-y-5 bg-[#FFFDF7] dark:bg-[#0F1221]">
                  <p className="text-sm text-[#141933] dark:text-slate-100 leading-relaxed">
                    {moreToKnowInsight.summary}
                  </p>

                  {moreToKnowInsight.tamilSummary && (
                    <p className="text-sm font-medium text-[#6D28D9] dark:text-[#C4B5FD] leading-relaxed">
                      {moreToKnowInsight.tamilSummary}
                    </p>
                  )}

                  {moreToKnowInsight.detailPoints && moreToKnowInsight.detailPoints.length > 0 && (
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {moreToKnowInsight.detailPoints.map((pt, idx) => (
                        <li key={idx}>• {pt}</li>
                      ))}
                    </ul>
                  )}

                  {((primaryWord.wordRoots && primaryWord.wordRoots.length > 0) ||
                    (primaryWord.prefixesAndSuffixes?.prefixes?.length || 0) > 0 ||
                    (primaryWord.prefixesAndSuffixes?.suffixes?.length || 0) > 0) && (
                    <div className="space-y-2.5 pt-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                        Word DNA · Root Breakdown
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {(primaryWord.prefixesAndSuffixes?.prefixes || []).map((pre) => (
                          <div
                            key={`pre-${pre}`}
                            className="rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] px-3.5 py-2"
                          >
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#06B6D4]">
                              Prefix
                            </div>
                            <div className="font-display font-bold text-sm text-[#141933] dark:text-white">
                              {pre}
                            </div>
                          </div>
                        ))}
                        {(primaryWord.wordRoots || []).map((root) => (
                          <div
                            key={`root-${root}`}
                            className="rounded-xl border border-[#6D28D9]/35 bg-[#EDE9FE]/50 dark:bg-violet-950/50 px-3.5 py-2"
                          >
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
                              Root Core
                            </div>
                            <div className="font-display font-bold text-sm text-[#141933] dark:text-white">
                              {root}
                            </div>
                          </div>
                        ))}
                        {(primaryWord.prefixesAndSuffixes?.suffixes || []).map((suf) => (
                          <div
                            key={`suf-${suf}`}
                            className="rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] px-3.5 py-2"
                          >
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#10B981]">
                              Suffix
                            </div>
                            <div className="font-display font-bold text-sm text-[#141933] dark:text-white">
                              {suf}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {primaryWord.wordFamily && primaryWord.wordFamily.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Word Family
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {primaryWord.wordFamily.map((wf) => (
                          <button
                            key={wf.form}
                            type="button"
                            onClick={() => void runSmartSearch(wf.form)}
                            className="rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-3.5 text-left hover:border-[#6D28D9] transition-colors space-y-0.5"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-display font-bold text-[#141933] dark:text-white">
                                {wf.form}
                              </span>
                              <span className="text-xs text-slate-400">{wf.partOfSpeech}</span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300">{wf.meaning}</p>
                          </button>
                        ))}
                      </div>
                    </div>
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
        </div>
      )}

      {/* Fullscreen Visual Preview Modal */}
      <ImageGalleryModal
        item={modalItem}
        failed={Boolean(modalItem?.imageUrl && failedImageUrls.has(modalItem.imageUrl))}
        onClose={() => setModalItem(null)}
      />
    </div>
  );
};
