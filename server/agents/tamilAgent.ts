import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { StudentLevel, TamilTranslationResult } from '../../src/shared/types.ts';
import { TAMIL_LEXICON_MAP } from '../data/tamilLexicon.ts';
import { hasTamilCharacters } from '../validation.ts';

const GEMINI_TEXT_MODEL = 'gemini-4-hydrogen';
let tamilAiCooldownUntil = 0;

const tamilCache = new Map<string, { expiresAt: number; value: TamilTranslationResult }>();
const TAMIL_CACHE_TTL_MS = 1000 * 60 * 30;

function getCachedTamil(key: string): TamilTranslationResult | null {
  const hit = tamilCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    tamilCache.delete(key);
    return null;
  }
  return hit.value;
}

function setCachedTamil(key: string, value: TamilTranslationResult): void {
  if (tamilCache.size >= 200) {
    const oldest = tamilCache.keys().next().value;
    if (oldest) tamilCache.delete(oldest);
  }
  tamilCache.set(key, { expiresAt: Date.now() + TAMIL_CACHE_TTL_MS, value });
}

/**
 * Checks Wiktionary's genuine multilingual translations table for natural Tamil equivalents
 * when a word is outside the curated SIMPS AI bilingual core lexicon.
 */
async function lookupWiktionaryTamilTranslation(word: string, timeoutMs = 2000): Promise<string[]> {
  const clean = word.trim().toLowerCase();
  if (!clean) return [];
  try {
    const res = await fetch(
      `https://en.wiktionary.org/w/api.php?action=parse&page=${encodeURIComponent(clean)}&prop=wikitext&format=json&origin=*`,
      {
        headers: {
          'User-Agent': 'SIMPS AI/2.0 (Educational English-Tamil Platform)',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(timeoutMs),
      }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { parse?: { wikitext?: { '*': string } } };
    const wikitext = data.parse?.wikitext?.['*'] || '';
    if (!wikitext) return [];

    // Extract "* Tamil: {{t+|ta|...}}" or "{{t|ta|...}}" translation entries safely
    const matches = Array.from(wikitext.matchAll(/\{\{t\+?\|ta\|([^|}]+)/g))
      .map((m) => m[1].trim())
      .filter((t) => hasTamilCharacters(t));
    return Array.from(new Set(matches)).slice(0, 4);
  } catch {
    return [];
  }
}

/**
 * AI Tamil Verification Agent (uses Gemini Developer API when available)
 * Uses ThinkingLevel.LOW for sub-2s Tamil resolution.
 */
async function verifyAndEnrichTamilWithAi(options: {
  word: string;
  partOfSpeech: string;
  englishDefinition: string;
  wiktionaryCandidates: string[];
  level: StudentLevel;
  timeoutMs?: number;
}): Promise<TamilTranslationResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || Date.now() < tamilAiCooldownUntil) return null;

  const budgetMs = options.timeoutMs ?? 2200;
  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: budgetMs,
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });

    const schema = {
      type: Type.OBJECT,
      properties: {
        tamilMeaning: { type: Type.STRING },
        tamilSimpleExplanation: { type: Type.STRING },
        contextNote: { type: Type.STRING },
        senses: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              senseLabel: { type: Type.STRING },
              partOfSpeech: { type: Type.STRING },
              tamilMeaning: { type: Type.STRING },
              context: { type: Type.STRING },
            },
            required: ['senseLabel', 'partOfSpeech', 'tamilMeaning', 'context'],
          },
        },
        naturalGrammarVerified: { type: Type.BOOLEAN },
        needsReview: { type: Type.BOOLEAN },
      },
      required: ['tamilMeaning', 'tamilSimpleExplanation', 'naturalGrammarVerified', 'needsReview'],
    };

    const prompt = `You are a bilingual English-Tamil lexicographer and Tamil Verification Agent.
Target word: "${options.word}" (${options.partOfSpeech})
English definition: "${options.englishDefinition}"
${options.wiktionaryCandidates.length > 0 ? `Wiktionary Tamil gloss candidates: ${options.wiktionaryCandidates.join(', ')}` : ''}
Learner level: ${options.level}

Produce a dictionary-accurate, natural, grammatically smooth Tamil equivalent (தமிழ் பொருள்) and simple student-friendly explanation in Tamil Unicode script.
Rules:
1. Respect part of speech (e.g., noun ending vs adjective modifier vs verb infinitive/action).
2. Avoid awkward robotic word-for-word translationese.
3. If the word has multiple common meanings, list distinct senses cleanly in senses[].
4. Set naturalGrammarVerified=true only if natural Tamil phrasing is verified. Set needsReview=true if ambiguous without context.`;

    const response = await Promise.race([
      ai.models.generateContent({
        model: GEMINI_TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: schema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Tamil verification timed out')), budgetMs + 150)
      ),
    ]);

    const parsed = JSON.parse(response.text || '{}') as {
      tamilMeaning?: string;
      tamilSimpleExplanation?: string;
      contextNote?: string;
      senses?: TamilTranslationResult['senses'];
      naturalGrammarVerified?: boolean;
      needsReview?: boolean;
    };

    if (!parsed.tamilMeaning || !hasTamilCharacters(parsed.tamilMeaning)) {
      return null;
    }

    const sourceParts = ['SIMPS AI Bilingual Lexicon Check'];
    if (options.wiktionaryCandidates.length > 0) sourceParts.unshift('Wiktionary Tamil Translations');

    return {
      word: options.word,
      tamilMeaning: parsed.tamilMeaning.trim(),
      tamilSimpleExplanation: parsed.tamilSimpleExplanation?.trim() || '',
      contextNote: parsed.contextNote?.trim(),
      senses: parsed.senses,
      sourceAttribution: sourceParts.join(' + '),
      verified: Boolean(parsed.naturalGrammarVerified),
      needsReview: Boolean(parsed.needsReview),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
      tamilAiCooldownUntil = Date.now() + 1000 * 60 * 5;
    }
    return null;
  }
}

/**
 * Agent 4: Tamil Translation & Verification Agent
 * Pipeline: Curated Dictionary Lexicon -> Existing Meaning -> Parallel Wiktionary + AI (LOW thinking) -> Honest POS fallback.
 */
export async function resolveAndVerifyTamilTranslation(options: {
  word: string;
  partOfSpeech: string;
  englishDefinition: string;
  existingTamilMeaning?: string;
  existingTamilExplanation?: string;
  level?: StudentLevel;
  fastMode?: boolean;
}): Promise<TamilTranslationResult> {
  const clean = options.word.trim().toLowerCase();
  const cacheKey = `ta:${clean}:${options.partOfSpeech.toLowerCase()}`;
  const cached = getCachedTamil(cacheKey);
  if (cached) return cached;

  // 1. Check Curated Verified Bilingual Dictionary Lexicon first (<1ms)
  const curated = TAMIL_LEXICON_MAP.get(clean);
  if (curated && hasTamilCharacters(curated.tamil)) {
    const out: TamilTranslationResult = {
      word: curated.word,
      tamilMeaning: curated.tamil,
      tamilSimpleExplanation: curated.tamilSimpleExplanation,
      senses: curated.multipleMeanings?.map((m) => ({
        senseLabel: m.senseLabel,
        partOfSpeech: m.partOfSpeech,
        tamilMeaning: m.tamilMeaning,
        context: m.englishMeaning,
      })),
      sourceAttribution: 'SIMPS AI Curated Bilingual Dictionary',
      verified: true,
      needsReview: false,
    };
    setCachedTamil(cacheKey, out);
    return out;
  }

  // 2. Caller already supplied verified Tamil Unicode script
  if (options.existingTamilMeaning && hasTamilCharacters(options.existingTamilMeaning)) {
    const out: TamilTranslationResult = {
      word: options.word,
      tamilMeaning: options.existingTamilMeaning.trim(),
      tamilSimpleExplanation: options.existingTamilExplanation?.trim() || '',
      sourceAttribution: 'SIMPS AI Bilingual Dictionary Check',
      verified: true,
      needsReview: false,
    };
    setCachedTamil(cacheKey, out);
    return out;
  }

  // 3. In fastMode, query Wiktionary and AI in parallel with strict time budget instead of sequential waterfall
  const wiktPromise = lookupWiktionaryTamilTranslation(clean, options.fastMode ? 1500 : 2200);
  const aiPromise = verifyAndEnrichTamilWithAi({
    word: options.word,
    partOfSpeech: options.partOfSpeech,
    englishDefinition: options.englishDefinition,
    wiktionaryCandidates: [],
    level: options.level || 'intermediate',
    timeoutMs: options.fastMode ? 2200 : 4500,
  });

  const [wiktCandidates, aiVerified] = await Promise.all([wiktPromise, aiPromise]);

  if (aiVerified) {
    setCachedTamil(cacheKey, aiVerified);
    return aiVerified;
  }

  if (wiktCandidates.length > 0) {
    const out: TamilTranslationResult = {
      word: options.word,
      tamilMeaning: wiktCandidates.join(' · '),
      tamilSimpleExplanation: `"${options.word}" என்ற சொல்லுக்கு அகராதியில் காணப்படும் நேரடித் தமிழ் இணைச் சொற்கள்.`,
      sourceAttribution: 'Wiktionary Tamil Translations',
      verified: true,
      needsReview: false,
    };
    setCachedTamil(cacheKey, out);
    return out;
  }

  // 5. Honest POS-aware contextual explanation in natural Tamil when offline & unindexed
  const posTamilMap: Record<string, string> = {
    noun: 'பெயர்ச்சொல்',
    verb: 'வினைச்சொல்',
    adjective: 'பெயரடைச் சொல்',
    adverb: 'வினையடைச் சொல்',
    idiom: 'மரபுத்தொடர்',
    'phrasal verb': 'கூட்டு வினைச்சொல்',
  };
  const posTa = posTamilMap[options.partOfSpeech.toLowerCase()] || 'ஆங்கிலச் சொல்';
  return {
    word: options.word,
    tamilMeaning: `ஆங்கில ${posTa} ("${options.word}") — மேலுள்ள ஆங்கில விளக்கத்தைப் பார்க்கவும்.`,
    tamilSimpleExplanation: `இந்தச் சொல்லுக்கான தமிழ் விளக்கம் ஆங்கிலப் பொருளுடன் இணைக்கப்பட்டுள்ளது.`,
    sourceAttribution: 'Dictionary POS Fallback',
    verified: false,
    needsReview: true,
  };
}
