import type {
  AnniyanInvestigationResult,
  AutocompleteSuggestionItem,
  CreativeWritingResult,
  DiscoveryFilters,
  DiscoverySearchResult,
  ExampleSentenceItem,
  GrammarCorrectionMode,
  GrammarCorrectionResult,
  ParagraphDecodeResult,
  PronunciationDossier,
  QuickDefinitionResult,
  ReadingPassageResult,
  ResearchCategory,
  ResearchSpecialResponse,
  SearchErrorCategory,
  SearchMode,
  SentenceBuilderResult,
  SmartSearchResult,
  StageEnrichmentResult,
  StageVisualsResult,
  StudentLevel,
  SVOAnalysisResult,
  ThesaurusPosTab,
  ThesaurusSort,
  TrainerCategory,
  TrainerCollectionResult,
  VisualGenerationStyle,
  VisualImageItem,
  WordAssistantResponse,
  WordAssistantStyle,
  WordComparisonResult,
  WordConnectionGraph,
  WordEnhanceMode,
  WordEnhanceResult,
  WordExplorationResult,
  WritingTone,
} from '../shared/types';

export class ApiRequestError extends Error {
  status: number;
  requiresPaidKey?: boolean;
  errorCategory?: SearchErrorCategory;

  constructor(
    message: string,
    status: number,
    requiresPaidKey?: boolean,
    errorCategory?: SearchErrorCategory
  ) {
    super(message);
    this.status = status;
    this.requiresPaidKey = requiresPaidKey;
    this.errorCategory = errorCategory;
  }
}

async function postJson<T>(
  url: string,
  body: unknown,
  timeoutOrOpts: number | { timeoutMs?: number; signal?: AbortSignal } = 25000
): Promise<T> {
  const timeoutMs =
    typeof timeoutOrOpts === 'number' ? timeoutOrOpts : (timeoutOrOpts.timeoutMs ?? 25000);
  const externalSignal = typeof timeoutOrOpts === 'number' ? undefined : timeoutOrOpts.signal;

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
      suggestion?: string;
      requiresPaidKey?: boolean;
      errorCategory?: SearchErrorCategory;
    };
    if (!response.ok) {
      const msg = data.suggestion ? `${data.error || 'Request error'} ${data.suggestion}` : data.error;
      throw new ApiRequestError(
        msg || 'Unable to complete your request. Please try again.',
        response.status,
        data.requiresPaidKey,
        data.errorCategory
      );
    }
    return data as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      if (timedOut) {
        throw new ApiRequestError(
          'The vocabulary request timed out before finishing. Please retry.',
          504,
          false,
          'network_timeout'
        );
      }
      throw error;
    }
    if (error instanceof Error) {
      throw error;
    }
    throw new ApiRequestError(
      'Network error. Please check your connection and try again.',
      0,
      false,
      'dictionary_unavailable'
    );
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function checkApiHealth(): Promise<{ ok: boolean; aiConfigured: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, aiConfigured: false };
    return (await res.json()) as { ok: boolean; aiConfigured: boolean };
  } catch {
    return { ok: false, aiConfigured: false };
  }
}

export async function fetchAutocompleteItemsApi(
  query: string,
  signal?: AbortSignal
): Promise<AutocompleteSuggestionItem[]> {
  if (query.trim().length < 2) return [];
  try {
    const res = await fetch(`/api/discover/suggest?q=${encodeURIComponent(query.trim())}`, {
      signal,
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      suggestions?: string[];
      items?: AutocompleteSuggestionItem[];
    };
    if (Array.isArray(data.items) && data.items.length > 0) {
      return data.items;
    }
    return (data.suggestions || []).map((word) => ({ word }));
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    return [];
  }
}

export async function fetchSuggestionsApi(query: string): Promise<string[]> {
  const items = await fetchAutocompleteItemsApi(query);
  return items.map((i) => i.word);
}

export function smartExploreSearchApi(
  query: string,
  level: StudentLevel,
  signal?: AbortSignal,
  context?: string
) {
  return postJson<SmartSearchResult>(
    '/api/explorer/smart-search',
    { query, level, context },
    { timeoutMs: 12000, signal }
  );
}

export function enrichWordApi(
  word: string,
  level: StudentLevel,
  signal?: AbortSignal
) {
  return postJson<StageEnrichmentResult>(
    '/api/explorer/enrich',
    { word, level },
    { timeoutMs: 12000, signal }
  );
}

export function fetchWordVisualsApi(
  options: {
    word: string;
    partOfSpeech: string;
    definition: string;
    tamilMeaning?: string;
    concepts?: string[];
    allowAiGeneration?: boolean;
    contextKey?: string;
    forceRefresh?: boolean;
  },
  signal?: AbortSignal
) {
  return postJson<StageVisualsResult>(
    '/api/explorer/visuals',
    options,
    { timeoutMs: 15000, signal }
  );
}

export function reportVisualFeedbackApi(options: {
  word: string;
  senseKey?: string;
  imageUrl?: string;
  provider?: string;
  reason: string;
}) {
  return postJson<{ ok: boolean; message: string }>('/api/visuals/report', options);
}

export interface DailyWordResponse {
  entry: {
    dateKey: string;
    word: string;
    partOfSpeech: string;
    phonetic: string;
    ipa: string;
    meaning: string;
    tamilMeaning: string;
    exampleSentence: string;
    exampleTamil: string;
    synonyms: string[];
    antonyms: string[];
    visualUrl: string;
    visualCaption: string;
    createdAt: number;
  };
  history: Array<{
    dateKey: string;
    word: string;
    partOfSpeech: string;
    ipa: string;
    meaning: string;
    tamilMeaning: string;
    exampleSentence: string;
    visualUrl: string;
  }>;
}

export async function fetchDailyWordApi(dateKey?: string): Promise<DailyWordResponse> {
  const qs = dateKey ? `?date=${encodeURIComponent(dateKey)}` : '';
  const res = await fetch(`/api/daily-word${qs}`);
  if (!res.ok) {
    throw new Error('Could not load Daily Word right now.');
  }
  return res.json() as Promise<DailyWordResponse>;
}

export function discoverSearchApi(options: {
  query: string;
  mode?: SearchMode;
  level?: StudentLevel;
  tab?: ThesaurusPosTab;
  sort?: ThesaurusSort;
  filters?: DiscoveryFilters;
}) {
  return postJson<DiscoverySearchResult>('/api/discover/search', options);
}

export function researchModeApi(category: ResearchCategory, query: string) {
  return postJson<ResearchSpecialResponse>('/api/discover/research-mode', { category, query });
}

export function quickDefinitionApi(word: string) {
  return postJson<QuickDefinitionResult>('/api/discover/quick', { word });
}

export function lookupDictionaryApi(word: string) {
  return postJson<WordExplorationResult>('/api/dictionary/lookup', { word });
}

export function wordConnectionsApi(word: string) {
  return postJson<WordConnectionGraph>('/api/discover/connections', { word });
}

export function compareWordsApi(words: string[], level: StudentLevel) {
  return postJson<WordComparisonResult>('/api/discover/compare', { words, level });
}

export function enhanceWordApi(mode: WordEnhanceMode, input: string, level: StudentLevel) {
  return postJson<WordEnhanceResult>('/api/discover/enhance', { mode, input, level });
}

export function investigateReverseApi(query: string, level: StudentLevel) {
  return postJson<AnniyanInvestigationResult>('/api/reverse/investigate', { query, level });
}

export function investigateAnniyanApi(query: string, level: StudentLevel) {
  return investigateReverseApi(query, level);
}

export function exploreWordApi(word: string, level: StudentLevel, selectedSense?: string) {
  return postJson<WordExplorationResult>('/api/word/explore', { word, level, selectedSense });
}

export function wordAssistantApi(options: {
  word: string;
  style: WordAssistantStyle;
  dictionaryDefinition: string;
  etymology?: string;
  synonyms?: string[];
  sources?: string[];
  level: StudentLevel;
  tamilMeaning?: string;
  tamilExplanation?: string;
  example?: string;
  commonMistakes?: string;
}) {
  return postJson<WordAssistantResponse>('/api/word/assistant', options);
}

export function generateConceptImageApi(options: {
  word: string;
  partOfSpeech?: string;
  definition: string;
  abstractMeaning?: string;
  visualDescription?: string;
  style?: VisualGenerationStyle;
  regenerate?: boolean;
}) {
  return postJson<{ image: VisualImageItem }>('/api/word/generate-concept-image', options);
}

export function moreSentencesApi(
  word: string,
  level: StudentLevel,
  difficulty: 'easy' | 'intermediate' | 'advanced',
  existingSentences: string[]
) {
  return postJson<{ examples: ExampleSentenceItem[] }>('/api/word/more-sentences', {
    word,
    level,
    difficulty,
    existingSentences,
  });
}

export function moreImagesApi(
  word: string,
  concepts: string[],
  excludeUrls: string[],
  offset: number,
  isAbstract: boolean,
  definitionHint?: string
) {
  return postJson<{ images: VisualImageItem[] }>('/api/word/more-images', {
    word,
    concepts,
    excludeUrls,
    offset,
    isAbstract,
    definitionHint,
  });
}

export function correctGrammarApi(
  text: string,
  mode: GrammarCorrectionMode,
  level: StudentLevel
) {
  return postJson<GrammarCorrectionResult>('/api/grammar/correct', { text, mode, level });
}

export function analyzeSVOApi(sentence: string, level: StudentLevel) {
  return postJson<SVOAnalysisResult>('/api/svo/analyze', { sentence, level });
}

export function generateReadingApi(options: {
  level: StudentLevel;
  genre: string;
  topic?: string;
  customText?: string;
}) {
  return postJson<ReadingPassageResult>('/api/reading/generate', options);
}

export function decodeParagraphApi(paragraph: string, level: StudentLevel) {
  return postJson<ParagraphDecodeResult>('/api/paragraph/decode', { paragraph, level });
}

export function buildSentenceApi(options: {
  subject?: string;
  verb?: string;
  object?: string;
  adjective?: string;
  adverb?: string;
  time?: string;
  place?: string;
  freeText?: string;
  level: StudentLevel;
}) {
  return postJson<SentenceBuilderResult>('/api/sentence/build', options);
}

export function assistWritingApi(options: {
  mode: CreativeWritingResult['mode'];
  genre: string;
  topic: string;
  studentDraft: string;
  level: StudentLevel;
  tone?: WritingTone;
}) {
  return postJson<CreativeWritingResult>('/api/writing/assist', options);
}

export function getTrainerModuleApi(
  category: TrainerCategory,
  level: StudentLevel,
  customFocus?: string
) {
  return postJson<TrainerCollectionResult>('/api/vocab/trainer', {
    category,
    level,
    customFocus,
  });
}

export function analyzePronunciationApi(word: string, level: StudentLevel = 'intermediate') {
  return postJson<PronunciationDossier>('/api/pronunciation/analyze', { word, level });
}

export function fetchPronunciationTtsApi(text: string, accent: 'en-US' | 'en-GB' | 'en-IN' = 'en-US') {
  return postJson<{ audioBase64: string; mimeType: string; accent: string }>(
    '/api/pronunciation/tts',
    { text, accent },
    { timeoutMs: 9000 }
  );
}

