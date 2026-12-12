import type { PosDefinitionGroup } from '../src/shared/types.ts';

export interface OxfordNormalizedResult {
  word: string;
  providerId: 'oxford_dictionaries_api';
  providerTier: 'oxford_verified';
  attributionText: string;
  licenseNote: string;
  primaryPos: string;
  shortDefinition: string;
  example: string;
  ipa: string;
  ipaVariants: {
    uk?: string;
    us?: string;
  };
  audioUrls: {
    uk?: string;
    us?: string;
  };
  allPartsOfSpeech: PosDefinitionGroup[];
  synonyms: string[];
  antonyms: string[];
  inflections: string[];
  etymology: string;
  usageLabels: string[];
  regionalVariations: { region: string; note: string; term?: string }[];
}

export interface OxfordRawResponse {
  id?: string;
  word?: string;
  metadata?: {
    provider?: string;
    schema?: string;
  };
  results?: {
    id?: string;
    language?: string;
    word?: string;
    lexicalEntries?: {
      lexicalCategory?: { id?: string; text?: string };
      inflections?: { grammaticalFeatures?: { text?: string }[]; inflectionOf?: { text?: string }[]; text?: string }[];
      entries?: {
        etymologies?: string[];
        inflections?: { text?: string }[];
        pronunciations?: {
          audioFile?: string;
          dialects?: string[];
          phoneticNotation?: string;
          phoneticSpelling?: string;
        }[];
        senses?: {
          id?: string;
          definitions?: string[];
          shortDefinitions?: string[];
          examples?: { text?: string }[];
          registers?: { id?: string; text?: string }[];
          domains?: { id?: string; text?: string }[];
          regions?: { id?: string; text?: string }[];
          notes?: { text?: string; type?: string }[];
          synonyms?: { text?: string; language?: string }[];
          antonyms?: { text?: string; language?: string }[];
          subsenses?: {
            definitions?: string[];
            shortDefinitions?: string[];
            examples?: { text?: string }[];
            registers?: { text?: string }[];
            domains?: { text?: string }[];
            regions?: { text?: string }[];
            synonyms?: { text?: string }[];
            antonyms?: { text?: string }[];
          }[];
        }[];
      }[];
    }[];
  }[];
}

const OXFORD_ATTRIBUTION =
  'Oxford Dictionaries API (developer.oxforddictionaries.com) — distinct from the historical Oxford English Dictionary (OED).';
const OXFORD_LICENSE_NOTE =
  'Licensed API data cached strictly for active session performance; redistribution outside permitted educational display is prohibited.';

const OXFORD_CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12h license-respecting cache
const OXFORD_MAX_CACHE_ENTRIES = 200;
const oxfordCache = new Map<string, { expiresAt: number; value: OxfordNormalizedResult | null }>();

// Rate-limit state (client-side sliding window + Retry-After backoff)
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_MINUTE = 28;
let requestTimestamps: number[] = [];
let rateLimitedUntilMs = 0;
let lastErrorReason: string | undefined;

export function resetOxfordRateLimitState(): void {
  requestTimestamps = [];
  rateLimitedUntilMs = 0;
  lastErrorReason = undefined;
  oxfordCache.clear();
}

export function isOxfordConfigured(): boolean {
  const appId = process.env.OXFORD_APP_ID?.trim();
  const appKey = process.env.OXFORD_APP_KEY?.trim();
  return Boolean(appId && appKey && appId !== 'MY_OXFORD_APP_ID' && appKey !== 'MY_OXFORD_APP_KEY');
}

export function getOxfordBaseUrl(): string {
  return (
    process.env.OXFORD_API_BASE_URL?.trim().replace(/\/+$/, '') ||
    'https://od-api-sandbox.oxforddictionaries.com/api/v2'
  );
}

export function getOxfordProviderStatus(): {
  configured: boolean;
  providerId: 'oxford_dictionaries_api';
  attributionText: string;
  rateLimited: boolean;
  retryAfterSeconds: number;
  cachedEntries: number;
  lastError?: string;
} {
  const now = Date.now();
  const retryAfterSeconds = rateLimitedUntilMs > now ? Math.ceil((rateLimitedUntilMs - now) / 1000) : 0;
  return {
    configured: isOxfordConfigured(),
    providerId: 'oxford_dictionaries_api',
    attributionText: OXFORD_ATTRIBUTION,
    rateLimited: retryAfterSeconds > 0,
    retryAfterSeconds,
    cachedEntries: oxfordCache.size,
    lastError: lastErrorReason,
  };
}

function canMakeOxfordRequest(): boolean {
  const now = Date.now();
  if (now < rateLimitedUntilMs) return false;
  requestTimestamps = requestTimestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
  return requestTimestamps.length < MAX_REQUESTS_PER_MINUTE;
}

function recordOxfordRequest(): void {
  requestTimestamps.push(Date.now());
}

function setOxfordCached(key: string, value: OxfordNormalizedResult | null): void {
  if (oxfordCache.size >= OXFORD_MAX_CACHE_ENTRIES) {
    const oldest = oxfordCache.keys().next().value;
    if (oldest) oxfordCache.delete(oldest);
  }
  oxfordCache.set(key, { expiresAt: Date.now() + OXFORD_CACHE_TTL_MS, value });
}

function getOxfordCached(key: string): OxfordNormalizedResult | null | undefined {
  const hit = oxfordCache.get(key);
  if (!hit) return undefined;
  if (Date.now() > hit.expiresAt) {
    oxfordCache.delete(key);
    return undefined;
  }
  return hit.value;
}

/**
 * Pure deterministic normalizer for Oxford Dictionaries API v2 /entries responses.
 * Safely separates UK vs US pronunciations, inflections, usage registers, regional labels,
 * etymology, and multi-sense definitions without fabricating missing fields.
 */
export function normalizeOxfordEntryResponse(
  rawUk: OxfordRawResponse | null,
  rawUs?: OxfordRawResponse | null,
  fallbackWord = ''
): OxfordNormalizedResult | null {
  const combinedResults = [...(rawUk?.results || []), ...(rawUs?.results || [])];
  if (combinedResults.length === 0) return null;

  const headword =
    rawUk?.results?.[0]?.word ||
    rawUs?.results?.[0]?.word ||
    rawUk?.word ||
    fallbackWord;
  if (!headword) return null;

  const posMap = new Map<string, PosDefinitionGroup['definitions']>();
  const synSet = new Set<string>();
  const antSet = new Set<string>();
  const inflectionSet = new Set<string>();
  const labelSet = new Set<string>();
  const regionalList: { region: string; note: string; term?: string }[] = [];
  let etymology = '';
  let ukIpa: string | undefined;
  let usIpa: string | undefined;
  let ukAudio: string | undefined;
  let usAudio: string | undefined;

  const ingestResult = (resObj: NonNullable<OxfordRawResponse['results']>[number], dialectHint: 'uk' | 'us') => {
    for (const lex of resObj.lexicalEntries || []) {
      const pos = (lex.lexicalCategory?.text || 'word').toLowerCase();
      if (!posMap.has(pos)) posMap.set(pos, []);
      const bucket = posMap.get(pos)!;

      for (const inf of lex.inflections || []) {
        if (inf.text) inflectionSet.add(inf.text);
      }

      for (const entry of lex.entries || []) {
        if (!etymology && entry.etymologies?.length) {
          etymology = entry.etymologies.join(' ').replace(/\s+/g, ' ').trim();
        }
        for (const inf of entry.inflections || []) {
          if (inf.text) inflectionSet.add(inf.text);
        }

        for (const pron of entry.pronunciations || []) {
          const isIpa = !pron.phoneticNotation || pron.phoneticNotation.toUpperCase() === 'IPA';
          const ipaRaw = isIpa && pron.phoneticSpelling ? `/${pron.phoneticSpelling.replace(/^\/+|\/+$/g, '')}/` : undefined;
          const dialects = (pron.dialects || []).join(' ').toLowerCase();
          const isUs = dialects.includes('american') || dialectHint === 'us';
          const isUk = dialects.includes('british') || (!isUs && dialectHint === 'uk');

          if (ipaRaw) {
            if (isUs && !usIpa) usIpa = ipaRaw;
            else if (isUk && !ukIpa) ukIpa = ipaRaw;
          }
          if (pron.audioFile && /^https?:\/\//i.test(pron.audioFile)) {
            if (isUs && !usAudio) usAudio = pron.audioFile;
            else if (isUk && !ukAudio) ukAudio = pron.audioFile;
          }
        }

        const ingestSense = (sense: NonNullable<NonNullable<typeof entry.senses>[number]>) => {
          const defText = (sense.definitions?.[0] || sense.shortDefinitions?.[0] || '').trim();
          const exText = sense.examples?.[0]?.text?.trim();
          const localSyns = (sense.synonyms || []).map((s) => s.text?.trim()).filter(Boolean) as string[];
          const localAnts = (sense.antonyms || []).map((a) => a.text?.trim()).filter(Boolean) as string[];
          localSyns.forEach((s) => synSet.add(s));
          localAnts.forEach((a) => antSet.add(a));

          for (const reg of sense.registers || []) {
            if (reg.text) labelSet.add(reg.text.toLowerCase());
          }
          for (const dom of sense.domains || []) {
            if (dom.text) labelSet.add(dom.text.toLowerCase());
          }
          for (const rg of sense.regions || []) {
            if (rg.text) {
              labelSet.add(rg.text);
              regionalList.push({
                region: rg.text,
                note: defText || `Regional usage in ${rg.text}`,
              });
            }
          }

          if (defText && !bucket.some((d) => d.definition.toLowerCase() === defText.toLowerCase())) {
            bucket.push({
              definition: defText.charAt(0).toUpperCase() + defText.slice(1),
              example: exText,
              synonyms: localSyns.slice(0, 6),
              antonyms: localAnts.slice(0, 6),
            });
          }
        };

        for (const sense of entry.senses || []) {
          ingestSense(sense);
          for (const sub of sense.subsenses || []) {
            ingestSense(sub);
          }
        }
      }
    }
  };

  for (const r of rawUk?.results || []) ingestResult(r, 'uk');
  for (const r of rawUs?.results || []) ingestResult(r, 'us');

  const allPartsOfSpeech: PosDefinitionGroup[] = [];
  for (const [partOfSpeech, definitions] of posMap.entries()) {
    if (definitions.length > 0) {
      allPartsOfSpeech.push({ partOfSpeech, definitions: definitions.slice(0, 6) });
    }
  }
  if (allPartsOfSpeech.length === 0) return null;

  const primaryGroup = allPartsOfSpeech[0];
  const primaryDef = primaryGroup.definitions[0];
  const primaryExample =
    primaryDef.example ||
    allPartsOfSpeech.flatMap((g) => g.definitions).find((d) => d.example)?.example ||
    '';

  if (ukIpa && usIpa && ukIpa !== usIpa) {
    regionalList.unshift({
      region: 'UK vs US Pronunciation',
      note: `British English ${ukIpa} vs American English ${usIpa}`,
    });
  }

  return {
    word: headword,
    providerId: 'oxford_dictionaries_api',
    providerTier: 'oxford_verified',
    attributionText: OXFORD_ATTRIBUTION,
    licenseNote: OXFORD_LICENSE_NOTE,
    primaryPos: primaryGroup.partOfSpeech,
    shortDefinition: primaryDef.definition,
    example: primaryExample,
    ipa: ukIpa || usIpa || '',
    ipaVariants: {
      uk: ukIpa,
      us: usIpa,
    },
    audioUrls: {
      uk: ukAudio,
      us: usAudio,
    },
    allPartsOfSpeech,
    synonyms: Array.from(synSet).filter((s) => s.toLowerCase() !== headword.toLowerCase()).slice(0, 14),
    antonyms: Array.from(antSet).filter((a) => a.toLowerCase() !== headword.toLowerCase()).slice(0, 10),
    inflections: Array.from(inflectionSet).slice(0, 10),
    etymology,
    usageLabels: Array.from(labelSet).slice(0, 10),
    regionalVariations: regionalList.slice(0, 6),
  };
}

async function fetchOxfordEndpoint(lang: 'en-gb' | 'en-us', word: string): Promise<{
  data: OxfordRawResponse | null;
  status: number;
}> {
  if (!canMakeOxfordRequest()) {
    return { data: null, status: 429 };
  }
  const appId = process.env.OXFORD_APP_ID?.trim() || '';
  const appKey = process.env.OXFORD_APP_KEY?.trim() || '';
  const url = `${getOxfordBaseUrl()}/entries/${lang}/${encodeURIComponent(word.toLowerCase())}`;

  recordOxfordRequest();
  try {
    const res = await fetch(url, {
      headers: {
        app_id: appId,
        app_key: appKey,
        Accept: 'application/json',
        'User-Agent': 'SIMPS AI/2.0 (Educational Bilingual Dictionary)',
      },
      signal: AbortSignal.timeout(2400),
    });

    if (res.status === 429) {
      const retryAfter = Number(res.headers.get('retry-after') || '60');
      rateLimitedUntilMs = Date.now() + Math.min(300, Math.max(10, retryAfter)) * 1000;
      lastErrorReason = 'Oxford API rate limit reached; cooling down safely.';
      return { data: null, status: 429 };
    }
    if (res.status === 401 || res.status === 403) {
      lastErrorReason = `Oxford API authentication failed (${res.status}).`;
      return { data: null, status: res.status };
    }
    if (!res.ok) {
      return { data: null, status: res.status };
    }
    const json = (await res.json()) as OxfordRawResponse;
    lastErrorReason = undefined;
    return { data: json, status: 200 };
  } catch (err) {
    lastErrorReason = err instanceof Error ? err.message : 'Oxford API request failed';
    return { data: null, status: 502 };
  }
}

export async function fetchOxfordWordEntry(word: string): Promise<OxfordNormalizedResult | null> {
  const clean = word.trim().toLowerCase();
  if (!clean || !/^[a-z'-]{1,64}$/i.test(clean)) return null;
  if (!isOxfordConfigured()) return null;

  const cached = getOxfordCached(clean);
  if (cached !== undefined) return cached;

  const [ukRes, usRes] = await Promise.all([
    fetchOxfordEndpoint('en-gb', clean),
    fetchOxfordEndpoint('en-us', clean),
  ]);

  if (!ukRes.data && !usRes.data) {
    if (ukRes.status === 404 && usRes.status === 404) {
      setOxfordCached(clean, null);
    }
    return null;
  }

  const normalized = normalizeOxfordEntryResponse(ukRes.data, usRes.data, clean);
  setOxfordCached(clean, normalized);
  return normalized;
}
