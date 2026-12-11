import type {
  SmartAlternativeWord,
  SmartSearchIntent,
  SmartSearchResult,
  StageEnrichmentResult,
  StageVisualsResult,
  StudentLevel,
  WordComparisonResult,
  WordExplorationResult,
} from '../src/shared/types.ts';
import { buildFastStageExamples, ensureThreeVerifiedExamples } from './agents/exampleAgent.ts';
import { evaluateMoreToKnow } from './agents/moreToKnowAgent.ts';
import { buildPronunciationDossier } from './agents/pronunciationAgent.ts';
import { finalizeAndAuditDossier } from './agents/qaAgent.ts';
import {
  discoverReverseCandidates,
  matchCuratedReverseConcept,
  parseComparisonQuery,
  understandQuery,
} from './agents/queryAgents.ts';
import { resolveAndVerifyTamilTranslation } from './agents/tamilAgent.ts';
import { planVisualSearch } from './agents/visualAgents.ts';
import {
  loadVerifiedLibraryVisuals,
  resolveVisualIntelligence,
  selectMascotForWord,
} from './agents/visualIntelligenceAgent.ts';
import {
  getCachedVocabularyEntry,
  normalizeQueryCacheKey,
  normalizeWordCacheKey,
  setCachedSmartQueryResult,
  setCachedVocabularyDossier,
} from './cache/vocabularyCache.ts';
import { TAMIL_LEXICON_MAP } from './data/tamilLexicon.ts';
import {
  CURATED_IDIOMS,
  CURATED_PHRASAL_VERBS,
  FALLBACK_LEXICON,
  fetchAutocompleteSuggestions,
  fetchDatamuseWords,
  fetchFastDictionaryCore,
  fetchWiktionaryDetails,
} from './dictionaryService.ts';
import { classifySmartQueryWithAi, compareWords, isAiQuotaAvailable } from './geminiService.ts';
import { buildConceptualVisualItems } from './imageService.ts';
import { recordEnrichmentTiming, recordSearchTiming } from './metrics/performanceMetrics.ts';
import { hasTamilCharacters } from './validation.ts';

function levenshtein(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  const dp: number[][] = Array.from({ length: s.length + 1 }, (_, i) =>
    Array.from({ length: t.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[s.length][t.length];
}

function extractDirectWordIntent(rawQuery: string): string | null {
  const q = rawQuery.trim();
  const patterns = [
    /^(?:define|meaning\s+of|definition\s+of)\s+["']?([a-zA-Z'-]{2,48})["']?\s*\??$/i,
    /^["']?([a-zA-Z'-]{2,48})["']?\s+(?:meaning|definition|tamil\s+meaning)\s*\??$/i,
    /^what\s+does\s+["']?([a-zA-Z'-]{2,48})["']?\s+mean\??$/i,
  ];
  for (const p of patterns) {
    const m = q.match(p);
    if (m?.[1]) return m[1];
  }
  return null;
}

/**
 * Fast Stage A Dossier Resolver (<10ms curated/cached, <=2.5s external unknown words).
 * Strictly avoids blocking on stock photo downloads, vision pixel scans, Wiktionary scrapes,
 * or slow monolithic 23-field AI calls.
 */
async function resolveStageADossier(
  word: string,
  level: StudentLevel,
  options: { matchReason?: string; isTamilQuery?: boolean } = {}
): Promise<{
  dossier: WordExplorationResult | null;
  dictionaryMs: number;
  tamilMs: number;
  exampleMs: number;
  pronunciationMs: number;
  cacheHit: boolean;
  timedOut: boolean;
  needsExampleUpgrade: boolean;
  needsVisualLookup: boolean;
}> {
  const clean = word.trim();
  if (!clean) {
    return {
      dossier: null,
      dictionaryMs: 0,
      tamilMs: 0,
      exampleMs: 0,
      pronunciationMs: 0,
      cacheHit: false,
      timedOut: false,
      needsExampleUpgrade: false,
      needsVisualLookup: false,
    };
  }

  const wordCacheHit = getCachedVocabularyEntry(normalizeWordCacheKey(clean));
  if (wordCacheHit?.dossier) {
    const d = options.matchReason
      ? { ...wordCacheHit.dossier, matchReason: options.matchReason }
      : wordCacheHit.dossier;
    const hasRealVisual = d.images.some(
      (img) => img.kind !== 'conceptual' && img.verification?.decision === 'APPROVE'
    );
    return {
      dossier: d,
      dictionaryMs: 0,
      tamilMs: 0,
      exampleMs: 0,
      pronunciationMs: 0,
      cacheHit: true,
      timedOut: false,
      needsExampleUpgrade: !wordCacheHit.enrichmentComplete,
      needsVisualLookup: !hasRealVisual && !wordCacheHit.enrichmentComplete,
    };
  }

  const tDictStart = Date.now();
  const { data: full, timedOut } = await fetchFastDictionaryCore(clean);
  const dictionaryMs = Date.now() - tDictStart;

  if (!full) {
    return {
      dossier: null,
      dictionaryMs,
      tamilMs: 0,
      exampleMs: 0,
      pronunciationMs: 0,
      cacheHit: false,
      timedOut,
      needsExampleUpgrade: false,
      needsVisualLookup: false,
    };
  }

  const cleanLower = full.word.toLowerCase();
  const curated = TAMIL_LEXICON_MAP.get(cleanLower);
  const fb = FALLBACK_LEXICON.find((f) => f.word.toLowerCase() === cleanLower);

  const tTamilStart = Date.now();
  const verifiedTamil = await resolveAndVerifyTamilTranslation({
    word: full.word,
    partOfSpeech: full.primaryPos,
    englishDefinition: full.shortDefinition,
    existingTamilMeaning: curated?.tamil || fb?.tamil,
    existingTamilExplanation: curated?.tamilSimpleExplanation,
    level,
    fastMode: true,
  });
  const tamilMs = Date.now() - tTamilStart;

  const tPronStart = Date.now();
  const pronunciation = buildPronunciationDossier({
    word: full.word,
    ipa: full.ipa || curated?.ipa || fb?.ipa,
    phonetic: full.phonetic || curated?.phonetic || fb?.phonetic,
    audioUrl: full.audioUrl,
  });
  const pronunciationMs = Date.now() - tPronStart;

  const tExStart = Date.now();
  const examples = buildFastStageExamples({
    word: full.word,
    partOfSpeech: full.primaryPos,
    englishDefinition: full.shortDefinition,
    tamilMeaning: verifiedTamil.tamilMeaning,
    allPartsOfSpeech: full.allPartsOfSpeech,
  });
  const exampleMs = Date.now() - tExStart;

  const visualPlan = planVisualSearch({
    word: full.word,
    partOfSpeech: full.primaryPos,
    intendedMeaning: full.shortDefinition,
  });

  const conceptualItems = buildConceptualVisualItems([
    {
      id: `concept-${cleanLower}`,
      title: full.word,
      visualConcept: visualPlan.visualConcept,
      englishCaption: full.shortDefinition,
      tamilCaption: verifiedTamil.tamilMeaning,
      motif: 'idea',
      accentColor: '#6D28D9',
    },
  ]);

  // Fast <2ms disk visual library check — never performs blocking network image scans in Stage A!
  const libraryVisuals = loadVerifiedLibraryVisuals(full.word);
  const images =
    libraryVisuals && libraryVisuals.items.length > 0
      ? [...libraryVisuals.items, ...conceptualItems].slice(0, 4)
      : conceptualItems;

  const primaryDefClean = full.shortDefinition.trim().toLowerCase().replace(/[.]+$/, '');
  const seenMeanings = new Set<string>();
  const rawMultipleMeanings =
    curated?.multipleMeanings && curated.multipleMeanings.length > 0
      ? curated.multipleMeanings
      : full.allPartsOfSpeech.flatMap((group) =>
          group.definitions.slice(0, 2).map((def, idx) => ({
            senseLabel: `${group.partOfSpeech} #${idx + 1}`,
            partOfSpeech: group.partOfSpeech,
            englishMeaning: def.definition,
            tamilMeaning:
              verifiedTamil.senses?.find(
                (s) => s.partOfSpeech.toLowerCase() === group.partOfSpeech.toLowerCase()
              )?.tamilMeaning || '',
            example: def.example || '',
          }))
        );

  const multipleMeanings = rawMultipleMeanings.filter((m) => {
    const norm = m.englishMeaning.trim().toLowerCase().replace(/[.]+$/, '');
    if (!norm || seenMeanings.has(norm)) return false;
    seenMeanings.add(norm);
    return curated?.multipleMeanings?.length ? true : norm !== primaryDefClean;
  });

  const partialDossier: WordExplorationResult = {
    word: full.word,
    correctSpelling: full.word,
    phonetic: full.phonetic || curated?.phonetic || fb?.phonetic || pronunciation.simplePhoneticGuide,
    ipa: full.ipa || curated?.ipa || fb?.ipa || pronunciation.ipa,
    audioUrl: full.audioUrl,
    syllables: `${full.syllables} syllable${full.syllables === 1 ? '' : 's'}`,
    partOfSpeech: full.primaryPos,
    partOfSpeechReason: `Used as a ${full.primaryPos} in standard English.`,
    sentenceFunctionExample: examples[0]?.sentence || full.example || '',
    cefrLevel:
      full.frequency.band === 'Very Common'
        ? 'A2–B1'
        : full.frequency.band === 'Common'
          ? 'B2'
          : 'C1',
    difficulty:
      full.frequency.band === 'Very Common'
        ? 'Beginner'
        : full.frequency.band === 'Common'
          ? 'Intermediate'
          : 'Advanced',
    usageContext: full.frequency.note,
    englishMeaning: full.shortDefinition,
    difficultWordsExplained: [],
    tamilMeaning: verifiedTamil.tamilMeaning,
    tamilSimpleExplanation: verifiedTamil.tamilSimpleExplanation,
    tamilSourceAttribution: verifiedTamil.sourceAttribution,
    tamilNeedsReview: verifiedTamil.needsReview,
    isAmbiguous: multipleMeanings.length > 2,
    ambiguousNote:
      multipleMeanings.length > 2
        ? `Has ${multipleMeanings.length} distinct meanings depending on context.`
        : '',
    multipleMeanings,
    allPartsOfSpeech: full.allPartsOfSpeech,
    contextualMeanings: [],
    synonyms: full.synonyms.slice(0, 8).map((s) => ({
      word: s,
      englishMeaning: `Related synonym of ${full.word}`,
      tamilMeaning: TAMIL_LEXICON_MAP.get(s.toLowerCase())?.tamil || '',
      usageDifference: 'Check sentence context before swapping directly.',
      difficulty: 'intermediate',
    })),
    synonymsNote: '',
    hasDirectAntonyms: full.antonyms.length > 0,
    antonymsNote:
      full.antonyms.length > 0 ? '' : 'No direct single-word opposite applies cleanly.',
    antonyms: full.antonyms.slice(0, 6).map((a) => ({
      word: a,
      englishMeaning: `Opposite of ${full.word}`,
      tamilMeaning: TAMIL_LEXICON_MAP.get(a.toLowerCase())?.tamil || '',
      differenceNote: 'Contrasting meaning.',
    })),
    relatedWords: full.relatedWords,
    wordFamily: curated?.wordFamily || [],
    examples,
    etymology: full.etymology || curated?.etymology || fb?.etymology || '',
    wordRoots: curated?.wordRoots,
    prefixesAndSuffixes:
      curated && (curated.prefixes || curated.suffixes)
        ? { prefixes: curated.prefixes || [], suffixes: curated.suffixes || [] }
        : undefined,
    collocations: curated?.collocations,
    commonMistakes: curated?.commonMistakes,
    frequencyData: full.frequency,
    verifiedSources: full.sources,
    isAbstractConcept: ['adjective', 'adverb'].includes(full.primaryPos.toLowerCase()),
    imageSearchConcepts: visualPlan.searchQueries,
    visualPlan,
    visualScenes: [],
    images,
    pronunciation,
    matchReason: options.matchReason,
  };

  partialDossier.moreToKnow = evaluateMoreToKnow(partialDossier);
  const audited = finalizeAndAuditDossier(partialDossier);

  return {
    dossier: audited,
    dictionaryMs,
    tamilMs,
    exampleMs,
    pronunciationMs,
    cacheHit: false,
    timedOut: false,
    needsExampleUpgrade: !curated || curated.examples.length < 3,
    needsVisualLookup: !(libraryVisuals && libraryVisuals.items.length > 0),
  };
}

async function buildFastComparison(words: string[]): Promise<WordComparisonResult> {
  const dicts = await Promise.all(
    words.map((w) => fetchFastDictionaryCore(w).then((r) => r.data).catch(() => null))
  );
  const rows = await Promise.all(
    words.map(async (w, i) => {
      const d = dicts[i];
      const curated = TAMIL_LEXICON_MAP.get(w.toLowerCase());
      const fb = FALLBACK_LEXICON.find((f) => f.word.toLowerCase() === w.toLowerCase());
      const tamil =
        curated?.tamil ||
        fb?.tamil ||
        (
          await resolveAndVerifyTamilTranslation({
            word: d?.word || w,
            partOfSpeech: d?.primaryPos || 'word',
            englishDefinition: d?.shortDefinition || w,
            fastMode: true,
          })
        ).tamilMeaning;

      return {
        word: d?.word || w,
        phonetic: d?.ipa || d?.phonetic || curated?.ipa || fb?.ipa || '',
        intensity: i === 0 ? 'Standard / Core' : 'Expressive / Nuanced',
        formality: 'General to Literary',
        bestContext: d?.shortDefinition || curated?.def || fb?.def || `Comparing nuance of ${w}.`,
        tamilMeaning: tamil,
        nuance: curated?.def || fb?.def || d?.shortDefinition || '',
        example:
          curated?.examples?.[0]?.sentence ||
          d?.example ||
          fb?.example ||
          `They used "${w}" thoughtfully in a sentence.`,
      };
    })
  );

  return {
    words: rows.map((r) => r.word),
    areExactSynonyms: false,
    overview: `${rows.map((r) => r.word).join(' and ')} share a similar core idea, while differing in tone, strength, and everyday context.`,
    tamilExplanation: rows
      .filter((r) => r.tamilMeaning)
      .map((r) => `${r.word}: ${r.tamilMeaning}`)
      .join(' · '),
    comparisonTable: rows,
    similarities: ['Both express closely related meanings in modern English.'],
    keyDifferences: rows.map((r) => `${r.word}: ${r.bestContext}`),
  };
}

export async function runSmartExploreSearch(
  rawQuery: string,
  level: StudentLevel
): Promise<SmartSearchResult> {
  const startedAt = Date.now();
  const query = rawQuery.trim();
  const hasTamil = hasTamilCharacters(query);

  // Layer 2/3 Query Cache Check (<2ms)
  const tCacheStart = Date.now();
  const queryCacheHit = getCachedVocabularyEntry(normalizeQueryCacheKey(query, level));
  const cacheMs = Date.now() - tCacheStart;

  if (queryCacheHit?.smartResult && queryCacheHit.verificationStatus === 'verified') {
    const initialMs = Date.now() - startedAt;
    const hit = queryCacheHit.smartResult;
    const hasRealVisual = Boolean(
      hit.primaryWord?.images?.some(
        (img) => img.kind !== 'conceptual' && img.verification?.decision === 'APPROVE'
      )
    );
    recordSearchTiming({
      queryType: hit.intent,
      queryMs: 0,
      cacheMs,
      dictionaryMs: 0,
      reverseMs: 0,
      tamilMs: 0,
      exampleMs: 0,
      pronunciationMs: 0,
      initialResponseMs: initialMs,
      cacheHit: true,
      providerTimeout: false,
      hasEmptyCoreField: !hit.primaryWord?.englishMeaning && !hit.comparison,
      failed: false,
    });
    return {
      ...hit,
      visualsPending: !hasRealVisual && hit.stage !== 'complete',
      timingMs: {
        queryMs: 0,
        cacheMs,
        dictionaryMs: 0,
        reverseMs: 0,
        tamilMs: 0,
        exampleMs: 0,
        pronunciationMs: 0,
        initialResponseMs: initialMs,
        cacheHit: true,
      },
    };
  }

  const tQueryStart = Date.now();
  const extractedDirect = extractDirectWordIntent(query);
  const understanding = understandQuery(extractedDirect || query);
  const queryMs = Date.now() - tQueryStart;

  const finalizeResponse = (
    payload: Omit<SmartSearchResult, 'timingMs'>,
    timings: {
      dictionaryMs: number;
      reverseMs: number;
      tamilMs: number;
      exampleMs: number;
      pronunciationMs: number;
      cacheHit: boolean;
      timedOut: boolean;
    }
  ): SmartSearchResult => {
    const initialResponseMs = Date.now() - startedAt;
    const mascot = payload.primaryWord
      ? selectMascotForWord({
          word: payload.primaryWord.word,
          partOfSpeech: payload.primaryWord.partOfSpeech,
          definition: payload.primaryWord.englishMeaning,
          isTamilQuery: hasTamil,
        })
      : 'word_explorer';

    const fullResult: SmartSearchResult = {
      ...payload,
      recommendedMascot: mascot,
      timingMs: {
        queryMs,
        cacheMs,
        dictionaryMs: timings.dictionaryMs,
        reverseMs: timings.reverseMs,
        tamilMs: timings.tamilMs,
        exampleMs: timings.exampleMs,
        pronunciationMs: timings.pronunciationMs,
        initialResponseMs,
        cacheHit: timings.cacheHit,
      },
    };

    recordSearchTiming({
      queryType: payload.intent,
      queryMs,
      cacheMs,
      dictionaryMs: timings.dictionaryMs,
      reverseMs: timings.reverseMs,
      tamilMs: timings.tamilMs,
      exampleMs: timings.exampleMs,
      pronunciationMs: timings.pronunciationMs,
      initialResponseMs,
      cacheHit: timings.cacheHit,
      providerTimeout: timings.timedOut,
      hasEmptyCoreField: Boolean(
        payload.primaryWord &&
          (!payload.primaryWord.englishMeaning || !payload.primaryWord.tamilMeaning)
      ),
      failed: !payload.primaryWord && !payload.comparison && payload.intent !== 'spelling_suggestion',
    });

    if (payload.primaryWord || payload.comparison) {
      setCachedSmartQueryResult({ query, level, result: fullResult });
    }
    return fullResult;
  };

  // 1. Comparison detection ("Happy vs joyful")
  const compPair = parseComparisonQuery(query);
  if (compPair) {
    const allInLocal = compPair.every(
      (w) => TAMIL_LEXICON_MAP.has(w.toLowerCase()) || FALLBACK_LEXICON.some((f) => f.word === w.toLowerCase())
    );
    let comparison: WordComparisonResult | null = null;
    if (!allInLocal && isAiQuotaAvailable()) {
      try {
        comparison = await compareWords(compPair, level);
      } catch {
        comparison = null;
      }
    }
    if (!comparison) {
      comparison = await buildFastComparison(compPair);
    }

    const primaryResolved = await resolveStageADossier(compPair[0], level);
    const alts: SmartAlternativeWord[] = compPair.slice(1).map((w, idx) => {
      const row = comparison.comparisonTable[idx + 1];
      return {
        word: w,
        tamilMeaning: row?.tamilMeaning || '',
        differenceNote: row?.nuance || row?.bestContext || `Compared directly with ${compPair[0]}.`,
      };
    });

    return finalizeResponse(
      {
        query,
        intent: 'comparison',
        intentSummary: `Comparing ${compPair.join(' and ')}`,
        relevanceLabel: 'Best match',
        primaryWord: primaryResolved.dossier,
        alternatives: alts,
        comparison,
        understanding,
        stage: 'essential',
        enrichmentPending: primaryResolved.needsExampleUpgrade,
        visualsPending: primaryResolved.needsVisualLookup,
      },
      {
        dictionaryMs: primaryResolved.dictionaryMs,
        reverseMs: 0,
        tamilMs: primaryResolved.tamilMs,
        exampleMs: primaryResolved.exampleMs,
        pronunciationMs: primaryResolved.pronunciationMs,
        cacheHit: primaryResolved.cacheHit,
        timedOut: primaryResolved.timedOut,
      }
    );
  }

  // 2. Curated Phrase / Idiom exact check
  const normalizedLower = query.toLowerCase();
  const matchedIdiom = [...CURATED_IDIOMS, ...CURATED_PHRASAL_VERBS].find(
    (entry) => entry.term.toLowerCase() === normalizedLower
  );
  if (matchedIdiom) {
    const pos = matchedIdiom.category === 'idioms' ? 'idiom' : 'phrasal verb';
    const tamilRes = await resolveAndVerifyTamilTranslation({
      word: matchedIdiom.term,
      partOfSpeech: pos,
      englishDefinition: matchedIdiom.summary,
      existingTamilMeaning: matchedIdiom.tamilMeaning,
      existingTamilExplanation: matchedIdiom.detail,
      level,
      fastMode: true,
    });
    const examples = buildFastStageExamples({
      word: matchedIdiom.term,
      partOfSpeech: pos,
      englishDefinition: matchedIdiom.summary,
      tamilMeaning: tamilRes.tamilMeaning,
    });
    if (matchedIdiom.example) {
      examples[0] = {
        sentence: matchedIdiom.example,
        tamilTranslation: tamilRes.tamilMeaning,
        difficulty: 'intermediate',
        usageExplanation: 'Natural idiomatic usage.',
        grammarChecked: true,
        validationNote: 'Verified expression.',
      };
    }
    const idiomVisualPlan = planVisualSearch({
      word: matchedIdiom.term,
      partOfSpeech: pos,
      intendedMeaning: matchedIdiom.summary,
    });

    const syntheticPrimary = finalizeAndAuditDossier({
      word: matchedIdiom.term,
      correctSpelling: matchedIdiom.term,
      phonetic: '',
      ipa: '',
      syllables: `${matchedIdiom.term.split(' ').length} words`,
      partOfSpeech: pos,
      partOfSpeechReason: 'Fixed multi-word English expression.',
      sentenceFunctionExample: examples[0]?.sentence || '',
      cefrLevel: 'B1–B2',
      difficulty: 'Intermediate',
      usageContext: 'Common natural expression',
      englishMeaning: matchedIdiom.summary,
      difficultWordsExplained: [],
      tamilMeaning: tamilRes.tamilMeaning,
      tamilSimpleExplanation: matchedIdiom.detail,
      tamilSourceAttribution: tamilRes.sourceAttribution,
      isAmbiguous: false,
      ambiguousNote: '',
      multipleMeanings: [],
      contextualMeanings: [],
      synonyms: [],
      synonymsNote: '',
      hasDirectAntonyms: false,
      antonymsNote: '',
      antonyms: [],
      wordFamily: [],
      examples,
      etymology: matchedIdiom.detail,
      isAbstractConcept: true,
      imageSearchConcepts: idiomVisualPlan.searchQueries,
      visualPlan: idiomVisualPlan,
      visualScenes: [],
      images: buildConceptualVisualItems([
        {
          id: `concept-${matchedIdiom.term}`,
          title: matchedIdiom.term,
          visualConcept: idiomVisualPlan.visualConcept,
          englishCaption: matchedIdiom.summary,
          tamilCaption: tamilRes.tamilMeaning,
          motif: 'idea',
          accentColor: '#6D28D9',
        },
      ]),
      moreToKnow: evaluateMoreToKnow({
        word: matchedIdiom.term,
        englishMeaning: matchedIdiom.summary,
        etymology: matchedIdiom.detail,
      }),
    });

    return finalizeResponse(
      {
        query,
        intent: 'phrase_idiom',
        intentSummary: 'Expression & idiom meaning',
        relevanceLabel: 'Best match',
        primaryWord: syntheticPrimary,
        alternatives: [],
        understanding,
        stage: 'complete',
        enrichmentPending: false,
        visualsPending: false,
      },
      {
        dictionaryMs: 0,
        reverseMs: 0,
        tamilMs: 1,
        exampleMs: 1,
        pronunciationMs: 0,
        cacheHit: false,
        timedOut: false,
      }
    );
  }

  // 3. Curated Bilingual Semantic Concept Index (English, Tamil & Tanglish!) (<5ms)
  const curatedConcept = matchCuratedReverseConcept(query);
  if (curatedConcept) {
    const resolved = await resolveStageADossier(curatedConcept.entry.word, level, {
      matchReason: `Closest single-word match for "${query}".`,
      isTamilQuery: hasTamil,
    });
    if (resolved.dossier) {
      return finalizeResponse(
        {
          query,
          intent: curatedConcept.intent,
          intentSummary:
            curatedConcept.intent === 'tamil_to_english'
              ? 'Matched from your Tamil description'
              : curatedConcept.intent === 'tanglish_to_english'
                ? 'Matched from your Tanglish description'
                : 'Matched from your description',
          relevanceLabel: 'Best match',
          primaryWord: resolved.dossier,
          alternatives: curatedConcept.entry.alternatives,
          understanding,
          stage: resolved.needsExampleUpgrade || resolved.needsVisualLookup ? 'essential' : 'complete',
          enrichmentPending: resolved.needsExampleUpgrade,
          visualsPending: resolved.needsVisualLookup,
        },
        {
          dictionaryMs: resolved.dictionaryMs,
          reverseMs: 1,
          tamilMs: resolved.tamilMs,
          exampleMs: resolved.exampleMs,
          pronunciationMs: resolved.pronunciationMs,
          cacheHit: resolved.cacheHit,
          timedOut: resolved.timedOut,
        }
      );
    }
  }

  // 4. Single English Word lookup (direct words + "meticulous meaning" extractions)
  if (understanding.isSingleWord) {
    const targetWord = extractedDirect || query;
    const exactMatch = await resolveStageADossier(targetWord, level);
    const hasExactEntry = Boolean(
      exactMatch.dossier &&
        (exactMatch.dossier.allPartsOfSpeech?.length || 0) > 0 &&
        exactMatch.dossier.englishMeaning.trim().length > 0
    );
    const isMisspellingEntry = Boolean(
      exactMatch.dossier?.englishMeaning &&
        /\bmisspelling\s+of\b/i.test(exactMatch.dossier.englishMeaning)
    );

    if (hasExactEntry && exactMatch.dossier && !isMisspellingEntry) {
      const hasMultiple = (exactMatch.dossier.multipleMeanings?.length || 0) > 2;
      const alts: SmartAlternativeWord[] = exactMatch.dossier.synonyms.slice(0, 4).map((s) => ({
        word: s.word,
        tamilMeaning: s.tamilMeaning,
        differenceNote: s.usageDifference || s.englishMeaning,
      }));
      return finalizeResponse(
        {
          query,
          intent: hasMultiple ? 'multiple_meanings' : 'word_lookup',
          intentSummary: hasMultiple ? 'Multiple meanings detected' : 'Direct word match',
          relevanceLabel: 'Best match',
          primaryWord: exactMatch.dossier,
          alternatives: alts,
          understanding,
          stage:
            exactMatch.needsExampleUpgrade || exactMatch.needsVisualLookup ? 'essential' : 'complete',
          enrichmentPending: exactMatch.needsExampleUpgrade,
          visualsPending: exactMatch.needsVisualLookup,
        },
        {
          dictionaryMs: exactMatch.dictionaryMs,
          reverseMs: 0,
          tamilMs: exactMatch.tamilMs,
          exampleMs: exactMatch.exampleMs,
          pronunciationMs: exactMatch.pronunciationMs,
          cacheHit: exactMatch.cacheHit,
          timedOut: exactMatch.timedOut,
        }
      );
    }

    // Fast spelling correction path
    const misspellingHintMatch = exactMatch.dossier?.englishMeaning?.match(
      /misspelling\s+of\s+([a-zA-Z'-]+)/i
    );
    const hintedCorrection = misspellingHintMatch?.[1];

    const [dmSp, dmSug] = await Promise.all([
      fetchDatamuseWords({ sp: `${targetWord.slice(0, 2)}*`, sl: targetWord, max: '8' }, 1800),
      fetchAutocompleteSuggestions(targetWord.slice(0, Math.max(3, targetWord.length - 1))),
    ]);
    const localFuzzy = [
      ...Array.from(TAMIL_LEXICON_MAP.values()).map((c) => ({ word: c.word, def: c.def })),
      ...FALLBACK_LEXICON.map((f) => ({ word: f.word, def: f.def })),
    ]
      .map((f) => ({
        word: f.word,
        dist: levenshtein(targetWord, f.word),
        def: f.def,
      }))
      .filter((x) => x.dist <= Math.max(3, Math.floor(targetWord.length * 0.4)))
      .sort((a, b) => a.dist - b.dist);

    const candidateNames = Array.from(
      new Set([
        ...(hintedCorrection ? [hintedCorrection] : []),
        ...localFuzzy.map((l) => l.word),
        ...dmSp.map((d) => d.word),
        ...dmSug,
      ])
    )
      .filter((w) => w.toLowerCase() !== targetWord.toLowerCase())
      .slice(0, 6);

    if (candidateNames.length > 0) {
      return finalizeResponse(
        {
          query,
          intent: 'spelling_suggestion',
          intentSummary: 'Possible spelling match',
          relevanceLabel: 'Possible match',
          primaryWord: null,
          alternatives: [],
          spellingSuggestions: candidateNames.map((w) => ({
            word: w,
            hint:
              TAMIL_LEXICON_MAP.get(w.toLowerCase())?.def ||
              FALLBACK_LEXICON.find((f) => f.word.toLowerCase() === w.toLowerCase())?.def ||
              'Suggested spelling correction',
          })),
          clarificationNote: `No exact dictionary match was found for "${targetWord}". Did you mean "${candidateNames[0]}"?`,
          understanding,
          stage: 'complete',
          enrichmentPending: false,
          visualsPending: false,
        },
        {
          dictionaryMs: exactMatch.dictionaryMs,
          reverseMs: 0,
          tamilMs: 0,
          exampleMs: 0,
          pronunciationMs: 0,
          cacheHit: false,
          timedOut: exactMatch.timedOut,
        }
      );
    }

    return finalizeResponse(
      {
        query,
        intent: 'spelling_suggestion',
        intentSummary: 'No exact match found',
        relevanceLabel: 'Possible match',
        primaryWord: null,
        alternatives: [],
        clarificationNote: `We could not find an exact verified match for "${targetWord}". Try checking the spelling or describing what the word means.`,
        understanding,
        stage: 'complete',
        enrichmentPending: false,
        visualsPending: false,
      },
      {
        dictionaryMs: exactMatch.dictionaryMs,
        reverseMs: 0,
        tamilMs: 0,
        exampleMs: 0,
        pronunciationMs: 0,
        cacheHit: false,
        timedOut: exactMatch.timedOut,
      }
    );
  }

  // 5. Multi-word reverse dictionary / Tamil / Tanglish discovery
  const tRevStart = Date.now();
  const discovered = await discoverReverseCandidates(query, level);
  let reverseMs = Date.now() - tRevStart;

  if (discovered.bestCandidates.length > 0) {
    const primary = await resolveStageADossier(discovered.bestCandidates[0], level, {
      matchReason: discovered.matchReason,
      isTamilQuery: hasTamil,
    });
    if (primary.dossier) {
      return finalizeResponse(
        {
          query,
          intent: understanding.intent,
          intentSummary: hasTamil
            ? 'Matched from your Tamil description'
            : 'Matched from your meaning description',
          relevanceLabel: 'Strong match',
          primaryWord: primary.dossier,
          alternatives: discovered.alternatives,
          understanding,
          stage: primary.needsExampleUpgrade || primary.needsVisualLookup ? 'essential' : 'complete',
          enrichmentPending: primary.needsExampleUpgrade,
          visualsPending: primary.needsVisualLookup,
        },
        {
          dictionaryMs: primary.dictionaryMs,
          reverseMs,
          tamilMs: primary.tamilMs,
          exampleMs: primary.exampleMs,
          pronunciationMs: primary.pronunciationMs,
          cacheHit: primary.cacheHit,
          timedOut: primary.timedOut,
        }
      );
    }
  }

  // Use lightweight LOW-thinking Gemini intent classifier only when fast index/Datamuse found no direct hit
  if (isAiQuotaAvailable()) {
    const tAiRev = Date.now();
    try {
      const aiIntent = await classifySmartQueryWithAi(query, level, discovered.datamuseHints);
      reverseMs += Date.now() - tAiRev;

      if (aiIntent.intent === 'comparison' && aiIntent.comparisonWords.length >= 2) {
        const comp = await buildFastComparison(aiIntent.comparisonWords.slice(0, 3));
        const primary = await resolveStageADossier(aiIntent.comparisonWords[0], level);
        return finalizeResponse(
          {
            query,
            intent: 'comparison',
            intentSummary: aiIntent.intentSummary,
            relevanceLabel: aiIntent.relevanceLabel,
            primaryWord: primary.dossier,
            alternatives: aiIntent.alternatives,
            comparison: comp,
            clarificationNote: aiIntent.clarificationNote,
            understanding,
            stage: 'essential',
            enrichmentPending: primary.needsExampleUpgrade,
            visualsPending: primary.needsVisualLookup,
          },
          {
            dictionaryMs: primary.dictionaryMs,
            reverseMs,
            tamilMs: primary.tamilMs,
            exampleMs: primary.exampleMs,
            pronunciationMs: primary.pronunciationMs,
            cacheHit: primary.cacheHit,
            timedOut: primary.timedOut,
          }
        );
      }

      if (aiIntent.primaryWord) {
        const primary = await resolveStageADossier(aiIntent.primaryWord, level, {
          matchReason: aiIntent.intentSummary || `Matched "${aiIntent.primaryWord}" to your clue.`,
          isTamilQuery: hasTamil,
        });
        if (primary.dossier) {
          return finalizeResponse(
            {
              query,
              intent: aiIntent.intent as SmartSearchIntent,
              intentSummary: aiIntent.intentSummary,
              relevanceLabel: aiIntent.relevanceLabel,
              primaryWord: primary.dossier,
              alternatives: aiIntent.alternatives,
              clarificationNote: aiIntent.clarificationNote,
              understanding,
              stage: primary.needsExampleUpgrade || primary.needsVisualLookup ? 'essential' : 'complete',
              enrichmentPending: primary.needsExampleUpgrade,
              visualsPending: primary.needsVisualLookup,
            },
            {
              dictionaryMs: primary.dictionaryMs,
              reverseMs,
              tamilMs: primary.tamilMs,
              exampleMs: primary.exampleMs,
              pronunciationMs: primary.pronunciationMs,
              cacheHit: primary.cacheHit,
              timedOut: primary.timedOut,
            }
          );
        }
      }
    } catch {
      reverseMs += Date.now() - tAiRev;
      // Clean fallthrough to honest clarification
    }
  }

  return finalizeResponse(
    {
      query,
      intent: hasTamil ? 'tamil_to_english' : 'reverse_meaning',
      intentSummary: 'Needs more detail',
      relevanceLabel: 'Possible match',
      primaryWord: null,
      alternatives: [],
      clarificationNote:
        'Could you describe the idea with one or two more words, or enter a single English word to explore?',
      understanding,
      stage: 'complete',
      enrichmentPending: false,
      visualsPending: false,
    },
    {
      dictionaryMs: 0,
      reverseMs,
      tamilMs: 0,
      exampleMs: 0,
      pronunciationMs: 0,
      cacheHit: false,
      timedOut: false,
    }
  );
}

/**
 * Stage B Background Enrichment Endpoint Handler
 * Upgrades initial fast answer with Wiktionary etymology, extra POS senses,
 * AI-crafted 3 bilingual examples (when applicable), collocations, and quality-gated "Did you know?".
 */
export async function runStageBEnrichment(
  word: string,
  level: StudentLevel
): Promise<StageEnrichmentResult> {
  const startedAt = Date.now();
  const clean = word.trim();
  const cachedEntry = getCachedVocabularyEntry(normalizeWordCacheKey(clean));
  const baseDossier = cachedEntry?.dossier;

  const curated = TAMIL_LEXICON_MAP.get(clean.toLowerCase());
  const pos = baseDossier?.partOfSpeech || curated?.pos || 'word';
  const def = baseDossier?.englishMeaning || curated?.def || clean;
  const tamil = baseDossier?.tamilMeaning || curated?.tamil || '';

  const [wiktRes, dmTrgRes, aiExamplesRes] = await Promise.allSettled([
    curated?.etymology ? Promise.resolve({ posGroups: [], etymology: curated.etymology }) : fetchWiktionaryDetails(clean),
    fetchDatamuseWords({ rel_trg: clean, max: '8' }, 2000),
    curated && curated.examples.length >= 3
      ? Promise.resolve(curated.examples.slice(0, 3))
      : ensureThreeVerifiedExamples({
          word: clean,
          partOfSpeech: pos,
          englishDefinition: def,
          tamilMeaning: tamil,
          allPartsOfSpeech: baseDossier?.allPartsOfSpeech,
          level,
        }),
  ]);

  const wikt = wiktRes.status === 'fulfilled' ? wiktRes.value : { posGroups: [], etymology: '' };
  const dmTrg = dmTrgRes.status === 'fulfilled' ? dmTrgRes.value : [];
  const examples =
    aiExamplesRes.status === 'fulfilled'
      ? aiExamplesRes.value
      : baseDossier?.examples || [];

  const etymology = baseDossier?.etymology || curated?.etymology || wikt.etymology || undefined;
  const relatedWords = Array.from(
    new Set([...(baseDossier?.relatedWords || []), ...dmTrg.map((d) => d.word)])
  ).slice(0, 10);

  const enrichedDraft: WordExplorationResult | undefined = baseDossier
    ? {
        ...baseDossier,
        examples: examples.length > 0 ? examples : baseDossier.examples,
        etymology: etymology || baseDossier.etymology,
        relatedWords,
      }
    : undefined;

  const moreToKnow = evaluateMoreToKnow({
    ...(enrichedDraft || {}),
    word: clean,
    englishMeaning: def,
    etymology,
    wordRoots: baseDossier?.wordRoots || curated?.wordRoots,
    wordFamily: baseDossier?.wordFamily || curated?.wordFamily,
    collocations: baseDossier?.collocations || curated?.collocations,
    commonMistakes: baseDossier?.commonMistakes || curated?.commonMistakes,
    multipleMeanings: baseDossier?.multipleMeanings || curated?.multipleMeanings,
  });

  if (enrichedDraft) {
    enrichedDraft.moreToKnow = moreToKnow;
    setCachedVocabularyDossier({
      word: clean,
      dossier: finalizeAndAuditDossier(enrichedDraft),
      enrichmentComplete: true,
    });
  }

  const enrichmentMs = Date.now() - startedAt;
  recordEnrichmentTiming({ totalEnrichmentMs: enrichmentMs });

  return {
    word: clean,
    examples,
    etymology,
    wordRoots: baseDossier?.wordRoots || curated?.wordRoots,
    prefixesAndSuffixes: baseDossier?.prefixesAndSuffixes,
    wordFamily: baseDossier?.wordFamily || curated?.wordFamily,
    collocations: baseDossier?.collocations || curated?.collocations,
    commonMistakes: baseDossier?.commonMistakes || curated?.commonMistakes,
    usageNotes: baseDossier?.usageNotes,
    relatedWords,
    synonyms: baseDossier?.synonyms,
    antonyms: baseDossier?.antonyms,
    moreToKnow,
    enrichmentMs,
  };
}

/**
 * Stage B Background Visuals Endpoint Handler
 * Invokes SIMPS Visual Intelligence Agent asynchronously so word lookup stays <3s.
 */
export async function runStageBVisuals(options: {
  word: string;
  partOfSpeech: string;
  definition: string;
  tamilMeaning?: string;
  concepts?: string[];
  allowAiGeneration?: boolean;
}): Promise<StageVisualsResult> {
  const result = await resolveVisualIntelligence(options);

  recordEnrichmentTiming({
    imageRetrievalMs: result.timingMs.retrievalMs,
    imageVerificationMs: result.timingMs.verificationMs,
    totalEnrichmentMs: result.timingMs.totalMs,
  });

  const cachedEntry = getCachedVocabularyEntry(normalizeWordCacheKey(options.word));
  if (cachedEntry?.dossier && result.images.length > 0) {
    const updatedDossier = finalizeAndAuditDossier({
      ...cachedEntry.dossier,
      images: result.images,
    });
    setCachedVocabularyDossier({
      word: options.word,
      dossier: updatedDossier,
      enrichmentComplete: cachedEntry.enrichmentComplete,
    });
  }

  return result;
}
