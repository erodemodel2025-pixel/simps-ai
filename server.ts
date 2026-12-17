import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  analyzeSVO,
  assistWriting,
  buildSentence,
  buildWordConnectionGraph,
  compareWords,
  correctGrammar,
  decodeParagraph,
  enhanceWordInsight,
  enrichQuickDefinitionWithTamil,
  exploreWord,
  generateMoreConceptualScenes,
  generateMoreSentences,
  generateNanoBananaConceptImage,
  generateReadingPassage,
  generateTrainerTopic,
  generateWordAssistantExplanation,
  investigateWordWithAnniyan,
  isAiQuotaAvailable,
  MissingApiKeyError,
  PaidModelRequiredError,
  QuotaExhaustedError,
  synthesizePronunciationTts,
} from './server/geminiService.ts';
import {
  applyCandidateFiltersAndSort,
  FALLBACK_LEXICON,
  fetchAutocompleteSuggestionsDetailed,
  fetchDatamuseWords,
  fetchFreeDictionaryEntry,
  fetchFullDictionaryData,
  runLinguisticDiscovery,
  runSpecialResearchMode,
} from './server/dictionaryService.ts';
import { getImageProvidersStatus, mapSvgTopicToMotif, retrieveRelevantVisuals } from './server/imageService.ts';
import { TAMIL_LEXICON_MAP } from './server/data/tamilLexicon.ts';
import { ensureThreeVerifiedExamples } from './server/agents/exampleAgent.ts';
import { finalizeAndAuditDossier } from './server/agents/qaAgent.ts';
import { resolveAndVerifyTamilTranslation } from './server/agents/tamilAgent.ts';
import { planVisualSearch } from './server/agents/visualAgents.ts';
import {
  getGoogleFlowProviderStatus,
  purgeVisualLibraryForWord,
  resolveSafeVisualAssetPath,
} from './server/agents/visualIntelligenceAgent.ts';
import {
  getVocabularyCacheStats,
  invalidateVocabularyCacheEntry,
} from './server/cache/vocabularyCache.ts';
import { getPerformanceMetricsSummary } from './server/metrics/performanceMetrics.ts';
import {
  runSmartExploreSearch,
  runStageBEnrichment,
  runStageBVisuals,
} from './server/smartExplorerService.ts';
import { analyzeWordPronunciationAsync } from './server/agents/pronunciationAgent.ts';
import { weaveVocabularyStory } from './server/agents/storyAgent.ts';
import { askLearningAssistant } from './server/agents/assistantAgent.ts';
import { getDailyWordHistoryList, getOrCreateDailyWord } from './server/dailyWordService.ts';
import { getDictionaryDb } from './server/dictionaryDb.ts';
import { getOxfordProviderStatus } from './server/oxfordService.ts';
import { getLatestQaSummary, QA_CATEGORY_LABELS, runQaSuite } from './server/qaRunner.ts';
import { renderVisualPlateSvg } from './server/visualPlateSvg.ts';
import { hasPatternSyntax, parseDiscoveryPattern } from './server/patternParser.ts';
import {
  hasTamilCharacters,
  normalizeLevel,
  sanitizeDiscoveryQuery,
  sanitizeInputText,
  sanitizeWordQuery,
} from './server/validation.ts';
import type {
  AssistantDepth,
  CreativeWritingResult,
  DiscoveryFilters,
  GrammarCorrectionMode,
  LearningProfile,
  QaCategoryId,
  QaRunReport,
  ResearchCategory,
  SearchErrorCategory,
  SearchMode,
  StoryFormat,
  ThesaurusPosTab,
  ThesaurusSort,
  TrainerCategory,
  VisualGenerationStyle,
  VisualSceneConcept,
  WordAssistantStyle,
  WordEnhanceMode,
  WordExplorationResult,
  WritingTone,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

// Sliding-window in-memory rate limiter for /api/*
const requestBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 120;

function apiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  if (req.path.startsWith('/qa')) {
    next();
    return;
  }
  const key = req.ip || 'anonymous';
  const now = Date.now();
  const recent = (requestBuckets.get(key) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      error: 'You are exploring very quickly! Please wait a moment and try again.',
    });
    return;
  }
  recent.push(now);
  requestBuckets.set(key, recent);
  next();
}

function handleApiError(res: Response, error: unknown, context: string): void {
  if (error instanceof MissingApiKeyError) {
    res.status(503).json({
      error: 'AI service configuration is missing. Please check the server settings.',
      errorCategory: 'dictionary_unavailable' satisfies SearchErrorCategory,
    });
    return;
  }
  if (error instanceof PaidModelRequiredError) {
    res.status(402).json({
      error: error.message,
      requiresPaidKey: true,
      errorCategory: 'image_unavailable' satisfies SearchErrorCategory,
    });
    return;
  }

  const message = error instanceof Error ? error.message : 'Unexpected error';

  if (error instanceof QuotaExhaustedError || /429|RESOURCE_EXHAUSTED|quota/i.test(message)) {
    console.warn(`[SIMPS AI Quota - ${context}]: Daily Gemini free-tier quota exceeded.`);
    res.status(429).json({
      error:
        'Daily Gemini API quota exceeded. Verified dictionary features remain active while AI quota resets.',
      errorCategory: 'rate_limited' satisfies SearchErrorCategory,
    });
    return;
  }

  console.error(`[SIMPS AI API Error - ${context}]:`, message);

  if (/timeout|AbortError|ETIMEDOUT/i.test(message)) {
    res.status(504).json({
      error: 'The dictionary service timed out before responding. Please retry in a moment.',
      errorCategory: 'network_timeout' satisfies SearchErrorCategory,
    });
    return;
  }
  if (/403|PERMISSION_DENIED|API_KEY_INVALID/i.test(message)) {
    res.status(503).json({
      error: 'AI service configuration needs attention. Please check the server API key settings.',
      errorCategory: 'dictionary_unavailable' satisfies SearchErrorCategory,
    });
    return;
  }

  res.status(502).json({
    error: 'The vocabulary service encountered a temporary connection issue. Please try again.',
    errorCategory: (context.includes('reverse')
      ? 'reverse_unavailable'
      : 'dictionary_unavailable') satisfies SearchErrorCategory,
  });
}

export function createApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);

  // Student-privacy and security headers (iframe-preview safe; microphone allowed strictly on explicit user trigger)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), microphone=(self)');
    next();
  });

  app.use(express.json({ limit: '128kb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    const configuredImageModel = (
      process.env.GEMINI_IMAGE_MODEL ||
      process.env.NANO_BANANA_MODEL ||
      'gemini-3.1-flash-lite-image'
    ).trim();
    let dictionaryDbStats: ReturnType<ReturnType<typeof getDictionaryDb>['getStats']> | null = null;
    try {
      dictionaryDbStats = getDictionaryDb().getStats();
    } catch {
      dictionaryDbStats = null;
    }
    res.json({
      ok: true,
      service: 'SIMPS AI',
      aiConfigured: hasKey,
      aiQuotaAvailable: isAiQuotaAvailable(),
      imageModelConfigured: configuredImageModel,
      datamuseKeyConfigured: Boolean(process.env.DATAMUSE_API_KEY?.trim()),
      imageProviders: getImageProvidersStatus(),
      oxford: getOxfordProviderStatus(),
      dictionaryDb: dictionaryDbStats,
    });
  });

  app.use('/api', apiRateLimiter);

  app.post('/api/word/explore', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please enter a word to explore.' });
      return;
    }
    const level = normalizeLevel(req.body?.level);
    const selectedSense = sanitizeInputText(req.body?.selectedSense, 160) || undefined;

    try {
      const result = await exploreWord(word, level, selectedSense);
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'word/explore');
    }
  });

  app.get('/api/metrics/performance', (_req, res) => {
    res.json({
      metrics: getPerformanceMetricsSummary(),
      cache: getVocabularyCacheStats(),
      googleFlow: getGoogleFlowProviderStatus(),
    });
  });

  app.get('/api/visuals/plate', (req, res) => {
    const word = sanitizeWordQuery(req.query?.word) || sanitizeInputText(req.query?.word, 48) || 'word';
    const motif = sanitizeInputText(req.query?.motif, 32) || 'idea';
    const accent = sanitizeInputText(req.query?.accent, 16) || '#5B21B6';
    const caption = sanitizeInputText(req.query?.caption, 120) || '';
    const svg = renderVisualPlateSvg({ word, motif, accent, caption });
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(svg);
  });

  app.get('/api/visuals/asset/:word/:file', (req, res) => {
    const safeAsset = resolveSafeVisualAssetPath(req.params.word || '', req.params.file || '');
    if (!safeAsset || !fs.existsSync(safeAsset.filePath)) {
      res.status(404).json({ error: 'Visual asset not found.' });
      return;
    }
    res.setHeader('Content-Type', safeAsset.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(safeAsset.filePath);
  });

  app.post('/api/explorer/smart-search', async (req, res) => {
    const query = sanitizeDiscoveryQuery(req.body?.query);
    if (!query) {
      res.status(400).json({
        error: 'Please enter a word, phrase, or meaning to explore.',
        errorCategory: 'invalid_word' satisfies SearchErrorCategory,
      });
      return;
    }
    const level = normalizeLevel(req.body?.level);
    const context = sanitizeInputText(req.body?.context, 80) || undefined;
    try {
      const result = await runSmartExploreSearch(query, level, context);
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'explorer/smart-search');
    }
  });

  app.post('/api/explorer/enrich', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({
        error: 'Please specify a valid word for enrichment.',
        errorCategory: 'invalid_word' satisfies SearchErrorCategory,
      });
      return;
    }
    const level = normalizeLevel(req.body?.level);
    try {
      const enrichment = await runStageBEnrichment(word, level);
      res.json(enrichment);
    } catch (error) {
      handleApiError(res, error, 'explorer/enrich');
    }
  });

  app.post('/api/explorer/visuals', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({
        error: 'Please specify a valid word for visual lookup.',
        errorCategory: 'invalid_word' satisfies SearchErrorCategory,
      });
      return;
    }
    const partOfSpeech = sanitizeInputText(req.body?.partOfSpeech, 40) || 'word';
    const definition = sanitizeInputText(req.body?.definition, 320) || word;
    const tamilMeaning = sanitizeInputText(req.body?.tamilMeaning, 240) || undefined;
    const concepts = Array.isArray(req.body?.concepts)
      ? req.body.concepts.slice(0, 5).map((c: unknown) => sanitizeInputText(c, 80)).filter(Boolean)
      : undefined;
    const allowAiGeneration = Boolean(req.body?.allowAiGeneration);
    const contextKey = sanitizeInputText(req.body?.contextKey, 80) || undefined;
    const forceRefresh = Boolean(req.body?.forceRefresh);

    try {
      if (forceRefresh) {
        purgeVisualLibraryForWord(word);
        invalidateVocabularyCacheEntry(word);
      }
      const visuals = await runStageBVisuals({
        word,
        partOfSpeech,
        definition,
        tamilMeaning,
        concepts,
        allowAiGeneration,
        contextKey,
      });
      res.json(visuals);
    } catch (error) {
      handleApiError(res, error, 'explorer/visuals');
    }
  });

  app.post('/api/visuals/report', (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please specify a valid word for image feedback.' });
      return;
    }
    const reason = sanitizeInputText(req.body?.reason, 320) || 'Image does not match word meaning';
    const imageUrl = sanitizeInputText(req.body?.imageUrl, 500) || '';
    const provider = sanitizeInputText(req.body?.provider, 80) || '';
    const senseKey = sanitizeInputText(req.body?.senseKey, 80) || '';

    try {
      getDictionaryDb().recordVisualFeedback({
        word,
        senseKey,
        imageUrl,
        provider,
        reason,
      });
      purgeVisualLibraryForWord(word);
      invalidateVocabularyCacheEntry(word);
      res.json({ ok: true, message: 'Thank you — feedback recorded and visual cache cleared for retry.' });
    } catch (error) {
      handleApiError(res, error, 'visuals/report');
    }
  });

  app.get('/api/daily-word', (req, res) => {
    const requestedDate = typeof req.query?.date === 'string' ? req.query.date.trim() : undefined;
    try {
      const payload = getOrCreateDailyWord(requestedDate);
      res.json(payload);
    } catch (error) {
      handleApiError(res, error, 'daily-word');
    }
  });

  app.get('/api/daily-word/history', (req, res) => {
    const limitRaw = Number(req.query?.limit || 30);
    const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(90, Math.floor(limitRaw))) : 30;
    try {
      res.json({ history: getDailyWordHistoryList(limit) });
    } catch (error) {
      handleApiError(res, error, 'daily-word/history');
    }
  });

  app.post('/api/word/more-sentences', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please enter a word first.' });
      return;
    }
    const level = normalizeLevel(req.body?.level);
    const difficultyRaw = req.body?.difficulty;
    const difficulty: 'easy' | 'intermediate' | 'advanced' =
      difficultyRaw === 'easy' || difficultyRaw === 'advanced' ? difficultyRaw : 'intermediate';
    const existingSentences = Array.isArray(req.body?.existingSentences)
      ? req.body.existingSentences.slice(0, 12).map((s: unknown) => sanitizeInputText(s, 300))
      : [];

    try {
      const examples = await generateMoreSentences(word, level, difficulty, existingSentences);
      res.json({ examples });
    } catch (error) {
      handleApiError(res, error, 'word/more-sentences');
    }
  });

  app.post('/api/dictionary/lookup', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please enter a valid English word to look up.' });
      return;
    }

    try {
      const full = await fetchFullDictionaryData(word);
      if (!full) {
        res.status(404).json({
          error: `No verified dictionary entry was found for "${word}". Check spelling or try Reverse Dictionary.`,
        });
        return;
      }

      const verifiedTamil = await resolveAndVerifyTamilTranslation({
        word: full.word,
        partOfSpeech: full.primaryPos,
        englishDefinition: full.shortDefinition,
        level: 'intermediate',
      });

      const visualPlan = planVisualSearch({
        word: full.word,
        partOfSpeech: full.primaryPos,
        intendedMeaning: full.shortDefinition,
      });

      const images = await retrieveRelevantVisuals({
        word: full.word,
        partOfSpeech: full.primaryPos,
        concepts: visualPlan.searchQueries,
        definitionHint: full.shortDefinition,
        visualScenes: [
          {
            id: `concept-${full.word}`,
            title: full.word,
            visualConcept: visualPlan.visualConcept,
            englishCaption: full.shortDefinition,
            tamilCaption: verifiedTamil.tamilMeaning,
            motif: mapSvgTopicToMotif(visualPlan.svgTopic),
            accentColor: '#6246EA',
          },
        ],
        isAbstract: ['adjective', 'adverb'].includes(full.primaryPos.toLowerCase()),
      });

      const verifiedExamples = await ensureThreeVerifiedExamples({
        word: full.word,
        partOfSpeech: full.primaryPos,
        englishDefinition: full.shortDefinition,
        tamilMeaning: verifiedTamil.tamilMeaning,
        allPartsOfSpeech: full.allPartsOfSpeech,
        level: 'intermediate',
      });

      const multipleMeanings = full.allPartsOfSpeech.flatMap((group) =>
        group.definitions.slice(0, 2).map((def, idx) => ({
          senseLabel: `${group.partOfSpeech} #${idx + 1}`,
          partOfSpeech: group.partOfSpeech,
          englishMeaning: def.definition,
          tamilMeaning: verifiedTamil.tamilMeaning,
          example: def.example || '',
        }))
      );

      const dossier: WordExplorationResult = finalizeAndAuditDossier({
        word: full.word,
        correctSpelling: full.word,
        phonetic: full.phonetic || '',
        ipa: full.ipa || full.phonetic || '',
        audioUrl: full.audioUrl,
        audioUrls: full.audioUrls,
        ipaVariants: full.ipaVariants,
        inflections: full.inflections,
        usageLabels: full.usageLabels,
        regionalVariations: full.regionalVariations,
        syllables: `${full.syllables} syllable${full.syllables === 1 ? '' : 's'}`,
        partOfSpeech: full.primaryPos,
        partOfSpeechReason: `Listed primarily as a ${full.primaryPos} in retrieved dictionary records.`,
        sentenceFunctionExample: verifiedExamples[0]?.sentence || full.example || '',
        cefrLevel: full.frequency.band === 'Very Common' ? 'A2–B1' : full.frequency.band === 'Common' ? 'B2' : 'C1–C2',
        difficulty: full.frequency.band === 'Very Common' ? 'Beginner' : full.frequency.band === 'Common' ? 'Intermediate' : 'Advanced',
        usageContext: full.frequency.note,
        englishMeaning: full.shortDefinition,
        difficultWordsExplained: [],
        tamilMeaning: verifiedTamil.tamilMeaning,
        tamilSimpleExplanation: verifiedTamil.tamilSimpleExplanation,
        tamilSourceAttribution: verifiedTamil.sourceAttribution,
        tamilNeedsReview: verifiedTamil.needsReview,
        isAmbiguous: multipleMeanings.length > 1,
        ambiguousNote: multipleMeanings.length > 1 ? `Multiple grammatical senses retrieved (${multipleMeanings.length}).` : '',
        multipleMeanings,
        allPartsOfSpeech: full.allPartsOfSpeech,
        contextualMeanings: [],
        synonyms: full.synonyms.slice(0, 8).map((s) => ({
          word: s,
          englishMeaning: `Related synonym of ${full.word}`,
          tamilMeaning: '',
          usageDifference: 'Verify register and context before substituting.',
          difficulty: 'intermediate',
        })),
        synonymsNote: 'Synonyms retrieved from Free Dictionary & Datamuse indices.',
        hasDirectAntonyms: full.antonyms.length > 0,
        antonymsNote: full.antonyms.length > 0 ? 'Direct antonyms retrieved from dictionary corpora.' : 'No direct antonyms retrieved for this term.',
        antonyms: full.antonyms.slice(0, 6).map((a) => ({
          word: a,
          englishMeaning: `Opposite of ${full.word}`,
          tamilMeaning: '',
          differenceNote: 'Contrasting meaning.',
        })),
        relatedWords: full.relatedWords,
        wordFamily: [],
        examples: verifiedExamples,
        etymology: full.etymology || 'Unavailable from retrieved dictionary sources.',
        frequencyData: full.frequency,
        verifiedSources: full.sources,
        isAbstractConcept: ['adjective', 'adverb'].includes(full.primaryPos.toLowerCase()),
        imageSearchConcepts: visualPlan.searchQueries,
        visualPlan,
        visualScenes: [],
        images,
      });

      res.json(dossier);
    } catch (error) {
      handleApiError(res, error, 'dictionary/lookup');
    }
  });

  app.post('/api/word/assistant', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please specify a word first.' });
      return;
    }
    const validStyles: WordAssistantStyle[] = [
      'professor',
      'simple',
      'tamil',
      'tanglish',
      'funny',
      'real_life',
      'origin',
      'compare_similar',
    ];
    const style: WordAssistantStyle = validStyles.includes(req.body?.style)
      ? req.body.style
      : 'simple';
    const dictionaryDefinition = sanitizeInputText(req.body?.dictionaryDefinition, 600);
    const etymology = sanitizeInputText(req.body?.etymology, 400);
    const tamilMeaning = sanitizeInputText(req.body?.tamilMeaning, 300);
    const tamilExplanation = sanitizeInputText(req.body?.tamilExplanation, 500);
    const example = sanitizeInputText(req.body?.example, 400);
    const commonMistakes = sanitizeInputText(req.body?.commonMistakes, 400);
    const synonyms = Array.isArray(req.body?.synonyms)
      ? req.body.synonyms.slice(0, 8).map((s: unknown) => sanitizeWordQuery(s)).filter(Boolean)
      : [];
    const sources = Array.isArray(req.body?.sources)
      ? req.body.sources.slice(0, 5).map((s: unknown) => sanitizeInputText(s, 60)).filter(Boolean)
      : ['SIMPS AI'];
    const level = normalizeLevel(req.body?.level);

    try {
      const curated = TAMIL_LEXICON_MAP.get(word.toLowerCase());
      const response = await generateWordAssistantExplanation({
        word,
        style,
        dictionaryDefinition: dictionaryDefinition || curated?.def || '',
        etymology: etymology || curated?.etymology || '',
        synonyms: synonyms.length ? synonyms : curated?.syns || [],
        sources,
        level,
        tamilMeaning: tamilMeaning || curated?.tamil || '',
        tamilExplanation: tamilExplanation || curated?.tamilSimpleExplanation || '',
        example: example || curated?.examples?.[0]?.sentence || '',
        commonMistakes: commonMistakes || curated?.commonMistakes || '',
      });
      res.json(response);
    } catch (error) {
      handleApiError(res, error, 'word/assistant');
    }
  });

  app.post('/api/word/generate-concept-image', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please enter a word to generate a concept visual.' });
      return;
    }
    const partOfSpeech = sanitizeInputText(req.body?.partOfSpeech, 40) || undefined;
    const definition = sanitizeInputText(req.body?.definition, 400) || word;
    const abstractMeaning = sanitizeInputText(req.body?.abstractMeaning, 300) || undefined;
    const visualDescription = sanitizeInputText(req.body?.visualDescription, 300) || undefined;
    const validStyles: VisualGenerationStyle[] = [
      'educational',
      'realistic',
      'vector',
      '3d',
      'watercolor',
      'editorial',
      'minimalist',
      'anime',
    ];
    const style: VisualGenerationStyle = validStyles.includes(req.body?.style)
      ? req.body.style
      : 'educational';
    const regenerate = Boolean(req.body?.regenerate);

    try {
      const image = await generateNanoBananaConceptImage({
        word,
        partOfSpeech,
        definition,
        abstractMeaning,
        visualDescription,
        style,
        regenerate,
      });
      res.json({ image });
    } catch (error) {
      handleApiError(res, error, 'word/generate-concept-image');
    }
  });

  app.post('/api/word/more-images', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please provide a word for visual references.' });
      return;
    }
    const concepts = Array.isArray(req.body?.concepts)
      ? req.body.concepts.slice(0, 5).map((c: unknown) => sanitizeInputText(c, 80)).filter(Boolean)
      : [word];
    const definitionHint = sanitizeInputText(req.body?.definitionHint, 250) || undefined;
    const excludeUrls = Array.isArray(req.body?.excludeUrls)
      ? req.body.excludeUrls.slice(0, 30).map((u: unknown) => sanitizeInputText(u, 400))
      : [];
    const offset = Math.max(0, Math.min(Number(req.body?.offset || 4), 40));
    const isAbstract = Boolean(req.body?.isAbstract);

    try {
      let freshScenes: VisualSceneConcept[] = [];
      if (isAiQuotaAvailable()) {
        try {
          freshScenes = await generateMoreConceptualScenes(word, concepts, 3);
        } catch {
          freshScenes = [];
        }
      }
      const images = await retrieveRelevantVisuals({
        word,
        concepts,
        definitionHint,
        visualScenes: freshScenes,
        isAbstract,
        offset,
        excludeUrls,
      });
      res.json({ images });
    } catch (error) {
      handleApiError(res, error, 'word/more-images');
    }
  });

  app.post('/api/grammar/correct', async (req, res) => {
    const text = sanitizeInputText(req.body?.text, 2500);
    if (!text) {
      res.status(400).json({ error: 'Please enter a sentence or paragraph to check.' });
      return;
    }
    const modeRaw = req.body?.mode;
    const mode: GrammarCorrectionMode =
      modeRaw === 'explain' || modeRaw === 'improve' ? modeRaw : 'correct';
    const level = normalizeLevel(req.body?.level);

    try {
      const result = await correctGrammar(text, mode, level);
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'grammar/correct');
    }
  });

  app.post('/api/svo/analyze', async (req, res) => {
    const sentence = sanitizeInputText(req.body?.sentence, 500);
    if (!sentence) {
      res.status(400).json({ error: 'Please enter a sentence to decode.' });
      return;
    }
    const level = normalizeLevel(req.body?.level);

    try {
      const result = await analyzeSVO(sentence, level);
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'svo/analyze');
    }
  });

  app.post('/api/reading/generate', async (req, res) => {
    const level = normalizeLevel(req.body?.level);
    const genre = sanitizeInputText(req.body?.genre, 60) || 'informative article';
    const topic = sanitizeInputText(req.body?.topic, 120) || undefined;
    const customText = sanitizeInputText(req.body?.customText, 4000) || undefined;

    try {
      const result = await generateReadingPassage({ level, genre, topic, customText });
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'reading/generate');
    }
  });

  app.post('/api/paragraph/decode', async (req, res) => {
    const paragraph = sanitizeInputText(req.body?.paragraph, 4000);
    if (!paragraph) {
      res.status(400).json({ error: 'Please paste a paragraph to decode.' });
      return;
    }
    const level = normalizeLevel(req.body?.level);

    try {
      const result = await decodeParagraph(paragraph, level);
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'paragraph/decode');
    }
  });

  app.post('/api/sentence/build', async (req, res) => {
    const level = normalizeLevel(req.body?.level);
    const freeText = sanitizeInputText(req.body?.freeText, 400);
    const subject = sanitizeInputText(req.body?.subject, 80);
    const verb = sanitizeInputText(req.body?.verb, 80);
    const object = sanitizeInputText(req.body?.object, 80);
    const adjective = sanitizeInputText(req.body?.adjective, 60);
    const adverb = sanitizeInputText(req.body?.adverb, 60);
    const time = sanitizeInputText(req.body?.time, 60);
    const place = sanitizeInputText(req.body?.place, 60);

    if (!freeText && !subject && !verb) {
      res.status(400).json({ error: 'Please select sentence parts or enter a draft sentence.' });
      return;
    }

    try {
      const result = await buildSentence(
        { subject, verb, object, adjective, adverb, time, place, freeText },
        level
      );
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'sentence/build');
    }
  });

  app.post('/api/writing/assist', async (req, res) => {
    const validModes: CreativeWritingResult['mode'][] = [
      'ideas',
      'outline',
      'improve',
      'mistakes',
      'vocabulary',
      'next_sentence',
      'paragraph_correct',
      'essay_improve',
      'email_write',
      'formal_letter',
      'informal_message',
      'summarize',
      'simplify',
      'tone_adjust',
      'grammar_check',
    ];
    const mode = validModes.includes(req.body?.mode) ? req.body.mode : 'ideas';
    const validTones: WritingTone[] = ['Neutral', 'Formal', 'Academic', 'Conversational', 'Polite', 'Concise'];
    const tone: WritingTone = validTones.includes(req.body?.tone) ? req.body.tone : 'Neutral';
    const genre = sanitizeInputText(req.body?.genre, 60) || 'Story writing';
    const topic = sanitizeInputText(req.body?.topic, 200);
    const studentDraft = sanitizeInputText(req.body?.studentDraft, 4000);
    const level = normalizeLevel(req.body?.level);

    if (!topic && !studentDraft) {
      res.status(400).json({ error: 'Please enter a writing topic or your draft first.' });
      return;
    }

    try {
      const result = await assistWriting({ mode, genre, topic, studentDraft, level, tone });
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'writing/assist');
    }
  });


  app.post('/api/vocab/trainer', async (req, res) => {
    const validCategories: TrainerCategory[] = [
      'word_of_day',
      'beginner',
      'intermediate',
      'advanced',
      'academic',
      'professional',
      'scientific',
      'literary',
      'everyday',
      'daily_use',
      'formal_informal',
      'confused_words',
      'idioms',
      'phrasal_verbs',
      'slang',
      'descriptive_adjectives',
      'powerful_verbs',
      'collocations',
      'affixes_roots',
    ];
    const category: TrainerCategory = validCategories.includes(req.body?.category)
      ? req.body.category
      : 'word_of_day';
    const level = normalizeLevel(req.body?.level);
    const customFocus = sanitizeInputText(req.body?.customFocus, 80) || undefined;

    try {
      const collection = await generateTrainerTopic(category, level, customFocus);
      res.json(collection);
    } catch (error) {
      handleApiError(res, error, 'vocab/trainer');
    }
  });

  // --- SIMPS AI Word Discovery, Pattern Search, Reverse Dictionary & Labs ---

  app.get('/api/discover/suggest', async (req, res) => {
    const q = sanitizeDiscoveryQuery(req.query?.q);
    if (q.length < 2 || hasPatternSyntax(q)) {
      res.json({ suggestions: [], items: [] });
      return;
    }
    try {
      const items = await fetchAutocompleteSuggestionsDetailed(q);
      res.json({
        suggestions: items.map((i) => i.word),
        items,
      });
    } catch {
      res.json({ suggestions: [], items: [] });
    }
  });

  app.post('/api/discover/search', async (req, res) => {
    const rawQuery = sanitizeDiscoveryQuery(req.body?.query);
    if (!rawQuery) {
      res.status(400).json({ error: 'Please enter a word, meaning description, or pattern.' });
      return;
    }

    const modeRaw = req.body?.mode as SearchMode | undefined;
    const requestedMode: SearchMode =
      modeRaw === 'word' || modeRaw === 'meaning' || modeRaw === 'pattern' ? modeRaw : 'auto';
    const tab = (req.body?.tab as ThesaurusPosTab) || 'all';
    const sort = (req.body?.sort as ThesaurusSort) || 'similar';
    const filters = (req.body?.filters as DiscoveryFilters) || {};

    let resolvedMode: 'word' | 'meaning' | 'pattern';
    let patternInfo = undefined;
    let detectedIntent = 'Word lookup & thesaurus';

    const looksLikePattern = hasPatternSyntax(rawQuery);
    const hasTamil = hasTamilCharacters(rawQuery);
    const wordCount = rawQuery.split(/\s+/).filter(Boolean).length;

    if (requestedMode === 'pattern' || (requestedMode === 'auto' && looksLikePattern)) {
      resolvedMode = 'pattern';
      patternInfo = parseDiscoveryPattern(rawQuery);
      if (!patternInfo.valid) {
        res.status(400).json({
          error: patternInfo.errorMessage || 'Invalid search pattern.',
          suggestion: patternInfo.suggestion,
          patternInfo,
        });
        return;
      }
      detectedIntent = patternInfo.summary;
    } else if (
      requestedMode === 'meaning' ||
      (requestedMode === 'auto' && (hasTamil || wordCount >= 3))
    ) {
      resolvedMode = 'meaning';
      detectedIntent = hasTamil
        ? 'Tamil-to-English meaning discovery'
        : 'Natural-language reverse dictionary search';
    } else {
      resolvedMode = 'word';
      detectedIntent = 'Thesaurus, synonyms & dictionary lookup';
    }

    try {
      // If query uses Tamil or complex meaning & AI key exists, enrich reverse discovery candidates
      let workingQuery = rawQuery;
      let aiBestMatch: string | undefined;
      if (resolvedMode === 'meaning' && hasTamil && isAiQuotaAvailable()) {
        try {
          const reverseMatch = await investigateWordWithAnniyan(
            rawQuery,
            normalizeLevel(req.body?.level),
            []
          );
          aiBestMatch = reverseMatch.bestMatch;
          workingQuery = reverseMatch.bestMatch || rawQuery;
        } catch {
          // Graceful fallback if Gemini key isn't present or quota reached
        }
      }

      const rawDiscovery = await runLinguisticDiscovery({
        query: workingQuery,
        resolvedMode,
        patternInfo,
        rhymeFilter: sanitizeWordQuery(filters.rhyme) || undefined,
        soundsLikeFilter: sanitizeWordQuery(filters.soundsLike) || undefined,
      });

      const filteredCandidates = applyCandidateFiltersAndSort(rawDiscovery.candidates, {
        tab,
        sort,
        filters,
      });

      res.json({
        query: rawQuery,
        resolvedMode,
        detectedIntent,
        bestMatch: aiBestMatch || rawDiscovery.bestMatch,
        candidates: filteredCandidates,
        patternInfo,
        groupedRelated: rawDiscovery.groupedRelated,
        dictionarySnapshot: rawDiscovery.dictionarySnapshot,
        sources: rawDiscovery.sources,
      });
    } catch (error) {
      handleApiError(res, error, 'discover/search');
    }
  });

  app.post('/api/discover/research-mode', async (req, res) => {
    const validCategories: ResearchCategory[] = [
      'dictionary',
      'reverse',
      'synonyms',
      'antonyms',
      'related',
      'wildcard',
      'rhyme',
      'anagram',
      'palindrome',
      'patterns',
      'roots',
      'etymology',
      'idioms',
      'phrasal_verbs',
      'collocations',
      'homophones',
      'homonyms',
      'contronyms',
      'pangram',
      'unusual',
    ];
    const category: ResearchCategory = validCategories.includes(req.body?.category)
      ? req.body.category
      : 'dictionary';
    const query = sanitizeDiscoveryQuery(req.body?.query || '');

    try {
      const result = await runSpecialResearchMode(category, query);
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'discover/research-mode');
    }
  });

  app.post('/api/discover/quick', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please select a valid English word.' });
      return;
    }
    try {
      const [dictEntry, dmSyns, dmAnts] = await Promise.all([
        fetchFreeDictionaryEntry(word),
        fetchDatamuseWords({ rel_syn: word, max: '8' }),
        fetchDatamuseWords({ rel_ant: word, max: '6' }),
      ]);

      const englishDef = dictEntry?.shortDefinition || '';
      let tamilMeaning = dictEntry?.tamilMeaning || '';
      let aiExample = dictEntry?.example || '';
      let collocations: string[] = [];
      let origin = dictEntry?.origin;

      if (isAiQuotaAvailable()) {
        try {
          const enriched = await enrichQuickDefinitionWithTamil(word, englishDef);
          tamilMeaning = enriched.tamilMeaning || tamilMeaning;
          if (!aiExample && enriched.example) aiExample = enriched.example;
          collocations = enriched.collocations || [];
          if (!origin && enriched.origin && !/origin varies/i.test(enriched.origin)) {
            origin = enriched.origin;
          }
        } catch {
          // Optional AI bilingual enrichment — keep factual dictionary data usable
        }
      }

      res.json({
        word: dictEntry?.word || word,
        phonetic: dictEntry?.phonetic || '',
        ipa: dictEntry?.ipa || dictEntry?.phonetic || '',
        audioUrl: dictEntry?.audioUrl,
        partOfSpeech: dictEntry?.partOfSpeech || 'word',
        allPartsOfSpeech: dictEntry?.allPartsOfSpeech,
        shortDefinition: englishDef || `Explore "${word}" in full view for complete meanings.`,
        tamilMeaning: tamilMeaning || 'விரிவான தமிழ் பொருளுக்கு "Open Full Word" அழுத்தவும்.',
        example: aiExample,
        relatedWords: Array.from(
          new Set([...(dictEntry?.relatedWords || []), ...dmSyns.map((w) => w.word)])
        ).slice(0, 8),
        synonyms: Array.from(
          new Set([...(dictEntry?.synonyms || []), ...dmSyns.map((w) => w.word)])
        ).slice(0, 8),
        antonyms: Array.from(
          new Set([...(dictEntry?.antonyms || []), ...dmAnts.map((w) => w.word)])
        ).slice(0, 6),
        syllables: dictEntry?.syllables,
        origin,
        collocations,
        frequency: dictEntry?.frequency,
        sourceLabel: dictEntry?.sourceLabel || 'Datamuse + SIMPS AI',
      });
    } catch (error) {
      handleApiError(res, error, 'discover/quick');
    }
  });

  app.post('/api/discover/connections', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please enter a word to map its connections.' });
      return;
    }
    try {
      const [syns, ants, trg] = await Promise.all([
        fetchDatamuseWords({ rel_syn: word, max: '10' }),
        fetchDatamuseWords({ rel_ant: word, max: '6' }),
        fetchDatamuseWords({ rel_trg: word, max: '10' }),
      ]);
      const graph = await buildWordConnectionGraph(word, {
        synonyms: syns.map((w) => w.word),
        antonyms: ants.map((w) => w.word),
        related: trg.map((w) => w.word),
      });
      res.json(graph);
    } catch (error) {
      handleApiError(res, error, 'discover/connections');
    }
  });

  app.post('/api/discover/compare', async (req, res) => {
    const rawWords = Array.isArray(req.body?.words) ? req.body.words : [];
    const words = rawWords
      .map((w: unknown) => sanitizeWordQuery(w))
      .filter(Boolean)
      .slice(0, 3);
    if (words.length < 2) {
      res.status(400).json({ error: 'Please enter at least 2 words to compare.' });
      return;
    }
    const level = normalizeLevel(req.body?.level);
    try {
      const result = await compareWords(words, level);
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'discover/compare');
    }
  });

  app.post('/api/discover/enhance', async (req, res) => {
    const validModes: WordEnhanceMode[] = [
      'personality',
      'upgrade',
      'perfect',
      'dna',
      'context',
      'sound_better',
    ];
    const mode: WordEnhanceMode = validModes.includes(req.body?.mode)
      ? req.body.mode
      : 'upgrade';
    const input = sanitizeDiscoveryQuery(req.body?.input);
    if (!input) {
      res.status(400).json({ error: 'Please enter a word, sentence, or situation.' });
      return;
    }
    const level = normalizeLevel(req.body?.level);
    try {
      const result = await enhanceWordInsight(mode, input, level);
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'discover/enhance');
    }
  });

  const handleReverseInvestigate = async (req: Request, res: Response) => {
    const query = sanitizeDiscoveryQuery(req.body?.query);
    if (!query) {
      res.status(400).json({
        error: 'Describe a person, feeling, action, or situation to find the exact word.',
      });
      return;
    }
    const level = normalizeLevel(req.body?.level);
    try {
      const dmCandidates = hasTamilCharacters(query)
        ? []
        : await fetchDatamuseWords({ ml: query, max: '14' });
      const result = await investigateWordWithAnniyan(
        query,
        level,
        dmCandidates.map((c) => c.word)
      );
      res.json(result);
    } catch (error) {
      handleApiError(res, error, 'reverse/investigate');
    }
  };

  app.post('/api/reverse/investigate', handleReverseInvestigate);
  app.post('/api/anniyan/investigate', handleReverseInvestigate);

  // --- SIMPS AI v4.0 Companion, Pronunciation & Story Endpoints ---

  app.post('/api/pronunciation/analyze', async (req, res) => {
    const word = sanitizeWordQuery(req.body?.word);
    if (!word) {
      res.status(400).json({ error: 'Please provide an English word to analyze pronunciation.' });
      return;
    }
    try {
      const dossier = await analyzeWordPronunciationAsync(word);
      res.json(dossier);
    } catch (error) {
      handleApiError(res, error, 'pronunciation/analyze');
    }
  });

  app.get('/api/pronunciation/capabilities', (_req, res) => {
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({
      verifiedDictionaryAudio: true,
      serverAiTtsAvailable: geminiConfigured,
      serverAiTtsModel: geminiConfigured ? 'gemini-3.8-flash-lite-tts' : null,
      supportedAccents: ['en-US', 'en-GB', 'en-IN'],
      maxTextLength: 600,
      capabilities: [
        'single_word_tts',
        'phrase_tts',
        'example_sentence_tts',
        'passage_chunk_tts',
        'slow_normal_playback',
        'pause_resume_stop_replay',
        'browser_speech_recognition',
      ],
    });
  });

  app.post('/api/pronunciation/tts', async (req, res) => {
    const text = sanitizeInputText(req.body?.text, 600);
    if (!text) {
      res.status(400).json({ error: 'Please provide text to pronounce.' });
      return;
    }
    const accentRaw = req.body?.accent;
    const accent: 'en-US' | 'en-GB' | 'en-IN' =
      accentRaw === 'en-GB' || accentRaw === 'en-IN' ? accentRaw : 'en-US';
    try {
      const audio = await synthesizePronunciationTts(text, accent);
      res.json(audio);
    } catch {
      res.status(503).json({
        fallback: true,
        error: 'Cloud voice is unavailable right now; using device speech voice.',
      });
    }
  });

  app.post('/api/story/weave', async (req, res) => {
    const rawWords = Array.isArray(req.body?.words) ? req.body.words : [];
    const words = rawWords
      .slice(0, 6)
      .map((w: unknown) => sanitizeWordQuery(w))
      .filter(Boolean);
    const topic = sanitizeInputText(req.body?.topic, 160) || undefined;
    const formatRaw = sanitizeInputText(req.body?.format, 24) as StoryFormat | 'auto';
    const depthRaw = req.body?.depth;
    const depth: AssistantDepth =
      depthRaw === 'simple' || depthRaw === 'advanced' ? depthRaw : 'detailed';
    const level = normalizeLevel(req.body?.level);

    if (words.length === 0 && !topic) {
      res.status(400).json({ error: 'Please enter at least one word or a topic for your story.' });
      return;
    }

    try {
      const story = await weaveVocabularyStory({
        words,
        format: formatRaw || 'auto',
        topic,
        depth,
        level,
      });
      res.json(story);
    } catch (error) {
      handleApiError(res, error, 'story/weave');
    }
  });

  app.post('/api/assistant/ask', async (req, res) => {
    const query = sanitizeInputText(req.body?.query, 600);
    if (!query) {
      res.status(400).json({ error: 'Ask SIMPS AI a question about words, pronunciation, grammar, or stories.' });
      return;
    }
    const level = normalizeLevel(req.body?.level);
    const profile =
      req.body?.profile && typeof req.body.profile === 'object'
        ? (req.body.profile as LearningProfile)
        : undefined;
    const recentWords = Array.isArray(req.body?.recentWords)
      ? req.body.recentWords.slice(0, 10).map((w: unknown) => sanitizeWordQuery(w)).filter(Boolean)
      : [];
    const recentQuestions = Array.isArray(req.body?.recentQuestions)
      ? req.body.recentQuestions.slice(0, 8).map((q: unknown) => sanitizeInputText(q, 160)).filter(Boolean)
      : [];

    try {
      const response = await askLearningAssistant({
        query,
        level,
        profile,
        recentWords,
        recentQuestions,
      });
      res.json(response);
    } catch (error) {
      handleApiError(res, error, 'assistant/ask');
    }
  });

  // --- Developer-Only QA Suite Endpoints ---
  let activeQaRun: Promise<QaRunReport> | null = null;

  app.get('/api/qa/summary', (_req, res) => {
    try {
      res.json(getLatestQaSummary());
    } catch (error) {
      handleApiError(res, error, 'qa/summary');
    }
  });

  app.post('/api/qa/run', async (req, res) => {
    const rawCat = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const category =
      rawCat && Object.prototype.hasOwnProperty.call(QA_CATEGORY_LABELS, rawCat)
        ? (rawCat as QaCategoryId)
        : undefined;
    if (rawCat && !category) {
      res.status(400).json({ error: `Invalid QA category "${rawCat}".` });
      return;
    }
    const failedOnly = Boolean(req.body?.failedOnly);

    try {
      if (!activeQaRun) {
        activeQaRun = runQaSuite({
          category,
          failedOnly,
          expressApp: app,
        }).finally(() => {
          activeQaRun = null;
        });
      }
      const report = await activeQaRun;
      res.json(report);
    } catch (error) {
      handleApiError(res, error, 'qa/run');
    }
  });

  return app;
}

async function startServer(): Promise<void> {
  const app = createApp();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SIMPS AI server running on http://0.0.0.0:${PORT}`);
  });
}

// Start server when executed directly (avoid starting during unit test imports)
const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start SIMPS AI server:', err);
    process.exit(1);
  });
}
