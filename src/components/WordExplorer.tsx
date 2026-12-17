import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GitCompare,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  Search,
  Volume2,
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
  reportVisualFeedbackApi,
  smartExploreSearchApi,
  wordAssistantApi,
} from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import {
  playAudioOrSpeak,
  replayAudioOrSpeak,
  stopSpeaking,
  type PlayedAudioSource,
  type SpeechAccent,
} from '../lib/speech';
import {
  getClientCachedSearch,
  patchClientCachedEnrichment,
  setClientCachedSearch,
} from '../lib/wordCache';
import type {
  AutocompleteSuggestionItem,
  ExampleSentenceItem,
  SearchErrorCategory,
  SmartSearchResult,
  StudentLevel,
  VisualAgentState,
  VisualDebugReport,
  VisualGenerationStyle,
  VisualImageItem,
  WordAssistantResponse,
  WordAssistantStyle,
} from '../shared/types';
import { SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';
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
import { CloudThinkerSVG } from './SimpsMascots';
import { resolveConceptTopic } from './WordIllustrationsLibrary';

export interface WordExplorerProps {
  level: StudentLevel;
  initialQuery?: string;
  preferredAccent?: SpeechAccent;
  isSavedForReview?: (word: string) => boolean;
  onSaveForReview?: (card: {
    word: string;
    partOfSpeech: string;
    englishMeaning: string;
    tamilMeaning: string;
    ipa: string;
    exampleSentence?: string;
    pronunciation?: string;
    category?: string;
  }) => void;
  onOpenPronunciationStudio?: () => void;
  onPracticeRecorded?: (word: string) => void;
  onRecordSearch?: (query: string) => void;
  onWordExplored: (word: string) => void;
}

const STARTER_SEARCHES = [
  'Resilient',
  'I walked along the river bank',
  'Break the ice',
  'I feel nervous',
  'He go to school yesterday',
  'Happy vs joyful',
];

export function renderHighlightedSentence(sentence: string, targetWord: string): React.ReactNode {
  return highlightTargetWord(sentence, targetWord);
}

export const WordExplorer: React.FC<WordExplorerProps> = ({
  level,
  initialQuery,
  preferredAccent = 'en-US',
  isSavedForReview,
  onSaveForReview,
  onOpenPronunciationStudio,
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
  const [error, setError] = useState('');
  const [errorCategory, setErrorCategory] = useState<SearchErrorCategory | null>(null);
  const [result, setResult] = useState<SmartSearchResult | null>(null);

  const [copiedWord, setCopiedWord] = useState(false);
  const [audioPulse, setAudioPulse] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [audioSource, setAudioSource] = useState<PlayedAudioSource | null>(null);
  const [audioSourceNote, setAudioSourceNote] = useState('');
  const [speechAccent, setSpeechAccent] = useState<SpeechAccent>(preferredAccent);
  const [speechRate, setSpeechRate] = useState<'slow' | 'normal'>('normal');
  const [speechVoiceURI, setSpeechVoiceURI] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);

  const [extraExamples, setExtraExamples] = useState<ExampleSentenceItem[]>([]);
  const [moreExamplesLoading, setMoreExamplesLoading] = useState(false);
  const [examplesNotice, setExamplesNotice] = useState('');

  const [activeHelperStyle, setActiveHelperStyle] = useState<WordAssistantStyle | null>(null);
  const [helperResponse, setHelperResponse] = useState<WordAssistantResponse | null>(null);
  const [helperLoading, setHelperLoading] = useState(false);
  const [helperError, setHelperError] = useState('');

  // Visual Plates & Verified Reference Photos
  const [verifiedPhotos, setVerifiedPhotos] = useState<VisualImageItem[]>([]);
  const [generatedVisual, setGeneratedVisual] = useState<VisualImageItem | null>(null);
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(() => new Set());
  const [visualAgentState, setVisualAgentState] = useState<VisualAgentState>('ready');
  const [visualLoading, setVisualLoading] = useState(false);
  const [moreImagesLoading, setMoreImagesLoading] = useState(false);
  const [visualNotice, setVisualNotice] = useState('');
  const [visualDebugReport, setVisualDebugReport] = useState<VisualDebugReport | null>(null);
  const [inspectedImage, setInspectedImage] = useState<VisualImageItem | null>(null);
  const [moreImagesOffset, setMoreImagesOffset] = useState(0);

  // Voice Search (Web Speech API)
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');

  const lastAutoQueryRef = useRef<string>('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchAnchorRef = useRef<HTMLFormElement>(null);
  const autocompleteAbortRef = useRef<AbortController | null>(null);
  const activeControllerRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<{ stop?: () => void; abort?: () => void } | null>(null);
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
      recognitionRef.current?.abort?.();
    };
  }, []);

  const runStageBVisuals = (
    data: SmartSearchResult,
    controller: AbortController,
    seq: number,
    options?: { forceRefresh?: boolean }
  ) => {
    const pw = data.primaryWord;
    if (!pw) return;

    const targetWord = pw.correctSpelling || pw.word;
    const contextKey = pw.contextualMatchReason || data.query || targetWord;
    const seededVerified = (pw.images || []).filter(
      (img) => img.imageUrl && img.verification?.verifiedBy !== 'curated-anime'
    );
    setVerifiedPhotos(options?.forceRefresh ? [] : seededVerified);
    setVisualDebugReport(null);
    setVisualAgentState('searching');
    if (!options?.forceRefresh) {
      setVisualNotice('');
    }

    void fetchWordVisualsApi(
      {
        word: targetWord,
        partOfSpeech: pw.partOfSpeech,
        definition: pw.englishMeaning,
        tamilMeaning: pw.tamilMeaning,
        concepts: [
          ...(pw.imageSearchConcepts || []),
          ...(pw.synonyms || []).slice(0, 2).map((s) => s.word),
        ].filter(Boolean),
        allowAiGeneration: false,
        contextKey,
        forceRefresh: options?.forceRefresh,
      },
      controller.signal
    )
      .then((vis) => {
        if (requestSeqRef.current !== seq || controller.signal.aborted) return;
        const cleanPhotos = (vis.images || []).filter(
          (img) => img.imageUrl && img.verification?.verifiedBy !== 'curated-anime'
        );
        const mergedPhotos = [...cleanPhotos];
        if (vis.heroImage?.imageUrl) {
          if (vis.heroImage.isAiGenerated) {
            setGeneratedVisual(vis.heroImage);
          } else if (!mergedPhotos.some((p) => p.imageUrl === vis.heroImage?.imageUrl)) {
            mergedPhotos.unshift(vis.heroImage);
          }
        }
        setVerifiedPhotos(mergedPhotos);
        setVisualDebugReport(vis.debugReport || null);
        setVisualAgentState(vis.status || 'ready');
      })
      .catch(() => {
        if (requestSeqRef.current === seq && !controller.signal.aborted) {
          setVisualAgentState('fallback');
        }
      });
  };

  const triggerStageB = (
    data: SmartSearchResult,
    searchQuery: string,
    controller: AbortController,
    seq: number
  ) => {
    const pw = data.primaryWord;
    if (!pw || !data.enrichmentPending) return;

    const targetWord = pw.correctSpelling || pw.word;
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
  };

  const runSmartSearch = async (rawInput = query) => {
    const clean = rawInput.trim();
    if (!clean) {
      playSoundCue('error');
      setError('Enter any word, phrase, or sentence to explore its contextual meaning.');
      setErrorCategory('invalid_word');
      return;
    }

    activeControllerRef.current?.abort();
    const controller = new AbortController();
    activeControllerRef.current = controller;
    requestSeqRef.current += 1;
    const seq = requestSeqRef.current;

    stopSpeaking();
    recognitionRef.current?.abort?.();
    setListening(false);
    setVoiceNote('');
    setQuery(clean);
    setShowSuggestions(false);
    setActiveSuggestionIndex(-1);
    setError('');
    setErrorCategory(null);
    setMoreOpen(false);
    setAudioSource(null);
    setAudioSourceNote('');
    setAudioError('');
    setAudioPulse(false);
    setExtraExamples([]);
    setExamplesNotice('');
    setActiveHelperStyle(null);
    setHelperResponse(null);
    setHelperError('');
    setEnriching(false);
    setVerifiedPhotos([]);
    setGeneratedVisual(null);
    setFailedImageUrls(new Set());
    setVisualNotice('');
    setVisualDebugReport(null);
    setVisualAgentState('ready');
    setMoreImagesOffset(0);

    onRecordSearch?.(clean);

    const clientCached = getClientCachedSearch(clean, level);
    if (clientCached?.primaryWord) {
      playSoundCue('success');
      setLoading(false);
      setResult(clientCached);
      onWordExplored(clientCached.primaryWord.correctSpelling || clientCached.primaryWord.word);
      runStageBVisuals(clientCached, controller, seq);
      triggerStageB(clientCached, clean, controller, seq);
      return;
    }

    setLoading(true);

    try {
      const data = await smartExploreSearchApi(clean, level, controller.signal);
      if (requestSeqRef.current !== seq || controller.signal.aborted) return;

      playSoundCue('success');
      setLoading(false);
      setResult(data);
      setClientCachedSearch(clean, level, data);

      if (data.primaryWord) {
        onWordExplored(data.primaryWord.correctSpelling || data.primaryWord.word);
        runStageBVisuals(data, controller, seq);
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
            : 'We could not connect to the dictionary service right now. Please try again.'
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

    if (clean.length < 2) {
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
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const primaryWord = result?.primaryWord || null;
  const displayWord = primaryWord?.correctSpelling || primaryWord?.word || '';

  const activeSuggestionList: string[] = autocompleteItems.map((i) => i.word);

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

  const handleSpeakWord = (overrideRate?: 'slow' | 'normal', overrideAccent?: SpeechAccent) => {
    if (!displayWord) return;
    setAudioError('');
    setAudioPulse(true);
    void playAudioOrSpeak(displayWord, primaryWord?.audioUrl, {
      audioUrls: primaryWord?.audioUrls,
      accent: overrideAccent || speechAccent,
      rate: overrideRate || speechRate,
      voiceURI: speechVoiceURI || undefined,
      onLoadingChange: setAudioLoading,
      onSourceResolved: (source, detail) => {
        setAudioSource(source);
        setAudioSourceNote(detail || '');
      },
      onEnd: () => {
        setAudioPulse(false);
        setAudioLoading(false);
      },
      onError: (msg) => {
        setAudioError(msg);
        setAudioPulse(false);
        setAudioLoading(false);
      },
    });
  };

  const handleRepeatWord = () => {
    if (!displayWord) return;
    stopSpeaking();
    setAudioError('');
    setAudioPulse(true);
    void replayAudioOrSpeak(displayWord, primaryWord?.audioUrl, {
      audioUrls: primaryWord?.audioUrls,
      accent: speechAccent,
      voiceURI: speechVoiceURI || undefined,
      onLoadingChange: setAudioLoading,
      onSourceResolved: (source, detail) => {
        setAudioSource(source);
        setAudioSourceNote(detail || '');
      },
      onEnd: () => {
        setAudioPulse(false);
        setAudioLoading(false);
      },
      onError: (msg) => {
        setAudioError(msg);
        setAudioPulse(false);
        setAudioLoading(false);
      },
    });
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
      setHelperError('Tailored explanation notes are resting right now.');
    } finally {
      setHelperLoading(false);
    }
  };

  const handleGenerateCustomVisual = async (regenerate: boolean, style: VisualGenerationStyle = 'educational') => {
    if (!primaryWord) return;
    setVisualLoading(true);
    setVisualNotice('');
    try {
      const { image } = await generateConceptImageApi({
        word: displayWord,
        partOfSpeech: primaryWord.partOfSpeech,
        definition: primaryWord.englishMeaning,
        abstractMeaning: primaryWord.englishMeaning,
        visualDescription: primaryWord.visualScenes?.[0]?.visualConcept || primaryWord.imageSearchConcepts?.[0],
        style,
        regenerate,
      });
      if (image?.imageUrl) {
        setGeneratedVisual(image);
      } else {
        setVisualNotice('Custom visual studio is temporarily unavailable.');
      }
    } catch {
      setVisualNotice('Could not generate custom artwork right now.');
    } finally {
      setVisualLoading(false);
    }
  };

  const handleLoadMorePhotos = async () => {
    if (!primaryWord) return;
    setMoreImagesLoading(true);
    setVisualNotice('');
    try {
      const exclude = verifiedPhotos.map((p) => p.imageUrl).filter((u): u is string => Boolean(u));
      const { images } = await moreImagesApi(
        displayWord,
        [
          ...(primaryWord.imageSearchConcepts || [displayWord]),
          ...(primaryWord.synonyms || []).slice(0, 2).map((s) => s.word),
        ],
        exclude,
        moreImagesOffset + 3,
        false,
        primaryWord.englishMeaning
      );
      const fresh = (images || []).filter(
        (img) => img.imageUrl && !verifiedPhotos.some((v) => v.imageUrl === img.imageUrl)
      );
      if (fresh.length > 0) {
        setVerifiedPhotos((prev) => [...prev, ...fresh]);
        setMoreImagesOffset((o) => o + 3);
      } else {
        setVisualNotice('No additional verified photos found for this sense.');
      }
    } catch {
      setVisualNotice('Additional photos could not be loaded right now.');
    } finally {
      setMoreImagesLoading(false);
    }
  };

  const handleImageError = (failedUrl?: string) => {
    if (!failedUrl) return;
    setFailedImageUrls((prev) => {
      const next = new Set(prev);
      next.add(failedUrl);
      return next;
    });
  };

  const handleRetryVisuals = () => {
    if (!result?.primaryWord) return;
    const controller = activeControllerRef.current || new AbortController();
    activeControllerRef.current = controller;
    setFailedImageUrls(new Set());
    setGeneratedVisual(null);
    setVisualNotice('Refreshing visual references for this meaning...');
    runStageBVisuals(result, controller, requestSeqRef.current, { forceRefresh: true });
  };

  const handleReportVisual = async (item: VisualImageItem, reason: string) => {
    if (!primaryWord || !result) return;
    if (item.imageUrl) {
      handleImageError(item.imageUrl);
    }
    try {
      const res = await reportVisualFeedbackApi({
        word: displayWord,
        senseKey: visualDebugReport?.senseHash || primaryWord.contextualMatchReason,
        imageUrl: item.imageUrl,
        provider: item.provider,
        reason,
      });
      setVisualNotice(res.message || 'Feedback saved — refreshing visual.');
    } catch {
      setVisualNotice('Visual mismatch noted locally — refreshing visual.');
    }
    const controller = activeControllerRef.current || new AbortController();
    activeControllerRef.current = controller;
    setGeneratedVisual(null);
    runStageBVisuals(result, controller, requestSeqRef.current, { forceRefresh: true });
  };

  const handleVoiceSearch = () => {
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
      return;
    }

    type SpeechRecognitionCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: ((e: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote('Voice search requires Chrome, Edge, or Safari microphone speech support.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = speechAccent || 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;
      setVoiceNote('Listening... speak any English word or phrase.');
      setListening(true);

      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript?.trim() || '';
        setListening(false);
        setVoiceNote('');
        if (spoken) {
          setQuery(spoken);
          void runSmartSearch(spoken);
        }
      };

      recognition.onerror = (event) => {
        setListening(false);
        if (event.error === 'not-allowed') {
          setVoiceNote('Microphone access was declined. Enable mic permission to use voice search.');
        } else {
          setVoiceNote('Could not capture voice clearly. Please try speaking again.');
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognition.start();
    } catch {
      setListening(false);
      setVoiceNote('Voice input is unavailable right now.');
    }
  };

  const combinedExamples = [...(primaryWord?.examples || []), ...extraExamples];
  const moreToKnowInsight = primaryWord?.moreToKnow?.visible ? primaryWord.moreToKnow : null;
  const heroTopic = primaryWord
    ? primaryWord.visualPlan?.svgTopic || resolveConceptTopic(displayWord, primaryWord.englishMeaning)
    : 'abstract';

  const errorHeadline =
    errorCategory === 'network_timeout'
      ? 'Request timed out — let’s retry'
      : errorCategory === 'rate_limited'
        ? 'Dictionary service is taking a brief breather'
        : errorCategory === 'invalid_word'
          ? 'Enter a word, clue, or sentence'
          : 'Dictionary lookup temporarily unavailable';

  return (
    <div className="mx-auto max-w-5xl space-y-8 overflow-x-hidden">
      {/* Search Bar Section */}
      <section className="theme-surface-card px-4 py-6 sm:px-7 sm:py-7">
        <div className="mx-auto max-w-3xl space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
              SIMPS English–Tamil Dictionary
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              Search words, contexts, Tamil clues, or comparisons
            </span>
          </div>

          <div className="relative">
            <form
              ref={searchAnchorRef}
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  showSuggestions &&
                  activeSuggestionIndex >= 0 &&
                  activeSuggestionList[activeSuggestionIndex]
                ) {
                  void runSmartSearch(activeSuggestionList[activeSuggestionIndex]);
                  return;
                }
                void runSmartSearch();
              }}
              className="theme-control flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1.5 focus-within:border-[var(--accent-primary)] transition-colors"
            >
              <div className="relative flex-1 flex items-center min-w-0">
                <Search className="pointer-events-none ml-3 h-4 w-4 text-[var(--text-muted)] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  role="combobox"
                  aria-expanded={showSuggestions && activeSuggestionList.length > 0}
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
                  placeholder="Look up a word, sentence context (e.g. river bank), /IPA/, or compare (A vs B)..."
                  aria-label="Enter any word, phrase, sentence, or meaning"
                  className="w-full min-w-0 bg-transparent px-3 py-2 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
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
                    className="mr-1 theme-control p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-flex mr-1.5 items-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                    /
                  </kbd>
                )}
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  aria-label={listening ? 'Stop voice search' : 'Search by voice'}
                  title={listening ? 'Stop listening' : 'Voice search'}
                  className={`mr-1 theme-control p-1.5 shrink-0 transition-colors ${
                    listening
                      ? 'bg-rose-600 text-white'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-primary)]'
                  }`}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="theme-control inline-flex items-center justify-center gap-2 bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-white hover:opacity-92 disabled:opacity-60 transition-opacity whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span>{loading ? 'Searching...' : 'Look Up'}</span>
              </button>
            </form>

            {voiceNote && (
              <p className="mt-2 text-xs text-[var(--accent-primary)] font-medium">{voiceNote}</p>
            )}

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
        </div>
      </section>

      {/* Empty State */}
      {!loading && !result && !error && (
        <SimpsEmptyState
          variant="magnifying_glass"
          title="Editorial clarity for every word."
          description="Enter an English word, a contextual sentence, a Tamil clue, or a word comparison."
          action={STARTER_SEARCHES.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => void runSmartSearch(word)}
              className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
            >
              {word}
            </button>
          ))}
        />
      )}

      {/* Loading State */}
      {loading && (
        <SimpsLoadingState
          headline="Looking up dictionary entry..."
          subtitle="Resolving definition, IPA phonetics, Tamil meaning, and visual context."
          mascot="word_explorer"
        />
      )}

      {/* Error State */}
      {error && !loading && (
        <section
          role="alert"
          className="theme-surface-card border-rose-300 dark:border-rose-900/60 p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              {errorHeadline}
            </h2>
            <p className="text-sm text-rose-700 dark:text-rose-200">{error}</p>
          </div>
          {query.trim() && (
            <button
              type="button"
              onClick={() => void runSmartSearch(query)}
              className="theme-control inline-flex items-center gap-2 bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Search</span>
            </button>
          )}
        </section>
      )}

      {/* Spelling Suggestion Only */}
      {result && !loading && !primaryWord && !result.comparison && !result.grammarCorrection && (
        <section className="theme-surface-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <CloudThinkerSVG className="w-16 h-16 shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Did you mean one of these words?
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {result.clarificationNote ||
                  `No exact dictionary entry matched "${result.query}". Choose a verified close match below.`}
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
                  className="theme-control flex items-center justify-between border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-left hover:border-[var(--accent-primary)] transition-colors"
                >
                  <div>
                    <p className="font-display text-base font-bold text-[var(--text-primary)]">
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

      {/* Comparison Mode Result */}
      {result && !loading && result.intent === 'comparison' && result.comparison && (
        <section className="theme-surface-card p-6 sm:p-8 space-y-6">
          <div className="border-b border-[var(--border-subtle)] pb-4 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
              <GitCompare className="h-3.5 w-3.5" />
              <span>Word Comparison</span>
            </p>
            <h2 className="theme-hero-word text-3xl sm:text-4xl text-[var(--text-primary)]">
              {result.comparison.words.join(' vs ')}
            </h2>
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
                className={`${idx > 0 ? 'md:pl-6' : 'md:pr-2'} space-y-2`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="theme-hero-word text-2xl text-[var(--text-primary)]">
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
            <div className="border-t border-[var(--border-subtle)] pt-4 space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Key Differences
              </h3>
              <ul className="space-y-1 text-sm text-[var(--text-primary)]">
                {result.comparison.keyDifferences.map((diff, i) => (
                  <li key={i}>• {diff}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Grammar Correction Mode Result (Auto-Routed from Search Bar) */}
      {result && !loading && result.grammarCorrection && (
        <section className="theme-surface-card p-6 sm:p-8 space-y-6">
          <div className="border-b border-[var(--border-subtle)] pb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Grammar Check &amp; Correction</span>
              </p>
              <h2 className="theme-hero-word text-2xl sm:text-3xl text-[var(--text-primary)]">
                {result.grammarCorrection.corrected}
              </h2>
              <p className="text-xs text-[var(--text-muted)] line-through">
                {result.grammarCorrection.original}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                void playAudioOrSpeak(result.grammarCorrection!.corrected, undefined, {
                  accent: speechAccent,
                })
              }
              aria-label="Listen to corrected sentence"
              className="theme-control inline-flex items-center gap-1.5 bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-92 shrink-0"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Listen</span>
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-[var(--text-primary)] leading-relaxed max-w-[65ch]">
              {result.grammarCorrection.overallSummary}
            </p>
            {result.grammarCorrection.overallTamilExplanation && (
              <p className="font-tamil text-sm font-medium text-[var(--accent-primary)] leading-relaxed">
                {result.grammarCorrection.overallTamilExplanation}
              </p>
            )}
          </div>

          {result.grammarCorrection.errors.length > 0 && (
            <div className="grid gap-3 md:grid-cols-2">
              {result.grammarCorrection.errors.map((errItem, idx) => (
                <article
                  key={`${errItem.category}-${idx}`}
                  className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                      {errItem.category}
                    </span>
                    <span className="font-mono text-[var(--text-secondary)]">
                      <span className="line-through text-rose-600 dark:text-rose-400">
                        {errItem.originalSegment}
                      </span>{' '}
                      →{' '}
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {errItem.correctedSegment}
                      </span>
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    {errItem.englishExplanation}
                  </p>
                  <p className="font-tamil text-xs text-[var(--accent-primary)]">
                    {errItem.tamilExplanation}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Phrase & Expression Alternatives Card */}
      {result && !loading && result.phraseAlternatives && (
        <section className="theme-surface-card p-6 sm:p-8 space-y-5">
          <div className="border-b border-[var(--border-subtle)] pb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Natural Expression Upgrades
              </p>
              <h2 className="theme-hero-word text-2xl sm:text-3xl text-[var(--text-primary)]">
                {result.phraseAlternatives.rewrittenSentence || result.query}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-[65ch]">
                {result.phraseAlternatives.summary}
              </p>
              {result.phraseAlternatives.tamilSummary && (
                <p className="font-tamil text-sm font-medium text-[var(--accent-primary)]">
                  {result.phraseAlternatives.tamilSummary}
                </p>
              )}
            </div>
            {result.phraseAlternatives.rewrittenSentence && (
              <button
                type="button"
                onClick={() =>
                  void playAudioOrSpeak(result.phraseAlternatives!.rewrittenSentence!, undefined, {
                    accent: speechAccent,
                  })
                }
                aria-label="Listen to natural upgraded sentence"
                className="theme-control inline-flex items-center gap-1.5 bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-92 shrink-0"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen</span>
              </button>
            )}
          </div>

          {result.phraseAlternatives.alternatives && result.phraseAlternatives.alternatives.length > 0 && (
            <div className="grid gap-3 md:grid-cols-2">
              {result.phraseAlternatives.alternatives.map((alt) => (
                <article
                  key={alt.word}
                  className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => void runSmartSearch(alt.word)}
                        className="font-display text-lg font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors text-left"
                      >
                        {alt.word}
                      </button>
                      <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                        {alt.tone} · {alt.intensity}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void playAudioOrSpeak(alt.example || alt.word, undefined, {
                          accent: speechAccent,
                        })
                      }
                      aria-label={`Pronounce ${alt.word}`}
                      className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-muted)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="font-tamil text-xs font-semibold text-[var(--accent-primary)]">
                    {alt.tamilMeaning}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">{alt.whenToUse}</p>
                  <p className="text-xs italic text-[var(--text-muted)]">&ldquo;{alt.example}&rdquo;</p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* HERO DICTIONARY RESULT — ASYMMETRIC FOLIO WITH VISIBLE VISUAL PLATE */}
      {result && !loading && primaryWord && (
        <article className="space-y-6">
          {result.usedFallbackNotice && (
            <p className="theme-control border border-amber-300 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-2 text-xs text-amber-800 dark:text-amber-200">
              {result.usedFallbackNotice}
            </p>
          )}

          {/* Asymmetric Folio Grid: Left Dictionary Entry (8 cols) + Right Visual Plate (4 cols) */}
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 space-y-6">
              {/* 1. Word Heading + 2. IPA Pronunciation + 3. Audio Button + 4. Part of Speech + 5. Primary Definition */}
              <section className="theme-surface-card p-6 sm:p-8 space-y-5">
                <WordHeader
                  word={displayWord}
                  partOfSpeech={primaryWord.partOfSpeech}
                  ipa={primaryWord.ipa}
                  ipaVariants={primaryWord.ipaVariants}
                  phonetic={primaryWord.phonetic}
                  syllables={primaryWord.pronunciation?.syllableDisplay || primaryWord.syllables}
                  cefrLevel={primaryWord.cefrLevel}
                  difficulty={primaryWord.difficulty}
                  usageLabels={primaryWord.usageLabels}
                  inflections={primaryWord.inflections}
                  sourceTiers={primaryWord.sourceTiers}
                  contextualMatchReason={
                    primaryWord.contextualMatchReason || result.relevanceLabel
                  }
                  audioUrl={primaryWord.audioUrl}
                  audioUrls={primaryWord.audioUrls}
                  audioPulse={audioPulse}
                  audioLoading={audioLoading}
                  audioError={audioError}
                  audioSource={audioSource}
                  audioSourceNote={audioSourceNote}
                  accent={speechAccent}
                  rate={speechRate}
                  voiceURI={speechVoiceURI}
                  copiedWord={copiedWord}
                  isSaved={Boolean(isSavedForReview?.(displayWord))}
                  canSave={Boolean(onSaveForReview)}
                  canOpenPronunciationStudio={Boolean(onOpenPronunciationStudio)}
                  englishMeaning={primaryWord.englishMeaning}
                  tamilMeaning={primaryWord.tamilMeaning}
                  onSpeak={handleSpeakWord}
                  onRepeat={handleRepeatWord}
                  onAccentChange={(acc) => {
                    setSpeechAccent(acc);
                    handleSpeakWord(speechRate, acc);
                  }}
                  onRateChange={setSpeechRate}
                  onVoiceChange={setSpeechVoiceURI}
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
                      exampleSentence: primaryWord.examples?.[0]?.sentence || '',
                      pronunciation:
                        primaryWord.pronunciation?.simplePhoneticGuide || primaryWord.phonetic || '',
                      category: primaryWord.partOfSpeech || 'General Vocabulary',
                    });
                  }}
                  onOpenPronunciationStudio={onOpenPronunciationStudio}
                />

                {/* 5. Primary Definition */}
                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <PrimaryDefinition
                    definition={primaryWord.englishMeaning}
                    clarificationNote={result.clarificationNote}
                  />
                </div>
              </section>

              {/* 6. Proportionate Tamil Meaning */}
              <TamilMeaning
                tamilMeaning={primaryWord.tamilMeaning}
                tamilSimpleExplanation={primaryWord.tamilSimpleExplanation}
                tamilNeedsReview={primaryWord.tamilNeedsReview}
              />
            </div>

            {/* Right Column: Visual Context Plate */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24">
              <AnimeIllustration
                word={displayWord}
                partOfSpeech={primaryWord.partOfSpeech}
                englishMeaning={primaryWord.englishMeaning}
                visualConcept={primaryWord.visualScenes?.[0]?.visualConcept || primaryWord.imageSearchConcepts?.[0]}
                heroTopic={heroTopic}
                synonyms={(primaryWord.synonyms || []).map((s) => s.word)}
                verifiedPhotos={verifiedPhotos}
                generatedVisual={generatedVisual}
                failedImageUrls={failedImageUrls}
                visualAgentState={visualAgentState}
                visualLoading={visualLoading}
                moreImagesLoading={moreImagesLoading}
                visualNotice={visualNotice}
                debugReport={visualDebugReport}
                onImageError={handleImageError}
                onInspectImage={setInspectedImage}
                onGenerateVisual={(regen, style) => void handleGenerateCustomVisual(regen, style)}
                onLoadMorePhotos={() => void handleLoadMorePhotos()}
                onRetryImage={handleRetryVisuals}
                onReportImage={handleReportVisual}
              />
            </aside>
          </div>

          {/* 7. Example Sentences */}
          <ExampleSentence
            word={displayWord}
            examples={combinedExamples}
            enriching={enriching}
            moreExamplesLoading={moreExamplesLoading}
            examplesNotice={examplesNotice}
            onLoadMoreExamples={() => void handleLoadMoreExamples()}
          />

          {/* 8. Additional Meanings */}
          <ExpandableMeanings
            word={displayWord}
            primaryWord={primaryWord}
            section="additional"
            onSelectWord={(next) => void runSmartSearch(next)}
          />

          {/* 9. Synonyms & Antonyms */}
          {((primaryWord.synonyms?.length || 0) > 0 ||
            (primaryWord.antonyms?.length || 0) > 0 ||
            (primaryWord.relatedWords?.length || 0) > 0 ||
            result.alternatives.length > 0 ||
            (result.spellingSuggestions?.length || 0) > 0) && (
            <section className="theme-surface-card grid gap-6 md:grid-cols-2 p-6">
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

          {/* 10. Collocations & Usage · 11. Etymology · 12. Related Words & Attribution */}
          <ExpandableMeanings
            word={displayWord}
            primaryWord={primaryWord}
            section="advanced"
            activeHelperStyle={activeHelperStyle}
            helperResponse={helperResponse}
            helperLoading={helperLoading}
            helperError={helperError}
            onSelectHelper={(style) => void handleSelectQuickHelper(style)}
            onSelectWord={(next) => void runSmartSearch(next)}
            onOpenPronunciationStudio={onOpenPronunciationStudio}
          />

          {/* Optional Concise Note */}
          {moreToKnowInsight && (
            <section
              aria-label="More to know about this word"
              className="theme-surface-card overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {moreToKnowInsight.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                    {moreToKnowInsight.summary}
                  </p>
                </div>
                {moreOpen ? (
                  <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                )}
              </button>

              {moreOpen && (
                <div className="border-t border-[var(--border-subtle)] px-5 py-4 space-y-3 bg-[var(--bg-subtle)]">
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed max-w-[65ch]">
                    {moreToKnowInsight.summary}
                  </p>
                  {moreToKnowInsight.tamilSummary && (
                    <p className="font-tamil text-sm font-medium text-[var(--accent-primary)] leading-relaxed">
                      {moreToKnowInsight.tamilSummary}
                    </p>
                  )}
                  {moreToKnowInsight.detailPoints && moreToKnowInsight.detailPoints.length > 0 && (
                    <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
                      {moreToKnowInsight.detailPoints.map((pt, idx) => (
                        <li key={idx}>• {pt}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>
          )}
        </article>
      )}

      <ImageGalleryModal
        item={inspectedImage}
        failed={Boolean(inspectedImage?.imageUrl && failedImageUrls.has(inspectedImage.imageUrl))}
        onClose={() => setInspectedImage(null)}
      />
    </div>
  );
};
