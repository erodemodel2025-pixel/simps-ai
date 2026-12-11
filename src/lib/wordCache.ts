import type { SmartSearchResult, StageEnrichmentResult, StageVisualsResult, StudentLevel } from '../shared/types';

const STORAGE_KEY = 'simps_ai_word_session_cache_v5';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24h client session/local persistence
const MAX_CLIENT_ENTRIES = 60;

interface ClientCacheEntry {
  key: string;
  updatedAt: number;
  expiresAt: number;
  result: SmartSearchResult;
}

const sessionMemory = new Map<string, ClientCacheEntry>();

function makeKey(query: string, level: StudentLevel): string {
  return `${level}:${query.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

function readLocalStore(): Record<string, ClientCacheEntry> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, ClientCacheEntry>;
  } catch {
    return {};
  }
}

function writeLocalStore(store: Record<string, ClientCacheEntry>): void {
  try {
    const entries = Object.values(store)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_CLIENT_ENTRIES);
    const trimmed: Record<string, ClientCacheEntry> = {};
    for (const item of entries) trimmed[item.key] = item;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Storage quota or private mode safe fallback
  }
}

export function getClientCachedSearch(query: string, level: StudentLevel): SmartSearchResult | null {
  const key = makeKey(query, level);
  const now = Date.now();

  const mem = sessionMemory.get(key);
  if (mem) {
    if (now <= mem.expiresAt) return mem.result;
    sessionMemory.delete(key);
  }

  if (typeof window === 'undefined') return null;
  const store = readLocalStore();
  const hit = store[key];
  if (!hit || now > hit.expiresAt) return null;
  sessionMemory.set(key, hit);
  return hit.result;
}

export function setClientCachedSearch(query: string, level: StudentLevel, result: SmartSearchResult): void {
  // Never cache failures or empty error payloads
  if (!result.primaryWord && !result.comparison) return;
  const key = makeKey(query, level);
  const now = Date.now();
  const entry: ClientCacheEntry = {
    key,
    updatedAt: now,
    expiresAt: now + CACHE_TTL_MS,
    result,
  };
  sessionMemory.set(key, entry);

  if (typeof window !== 'undefined') {
    const store = readLocalStore();
    store[key] = entry;
    writeLocalStore(store);
  }
}

export function patchClientCachedEnrichment(
  query: string,
  level: StudentLevel,
  enrichment: StageEnrichmentResult
): void {
  const cached = getClientCachedSearch(query, level);
  if (!cached || !cached.primaryWord) return;
  const updated: SmartSearchResult = {
    ...cached,
    enrichmentPending: false,
    stage: cached.visualsPending ? 'essential' : 'complete',
    primaryWord: {
      ...cached.primaryWord,
      examples: enrichment.examples?.length ? enrichment.examples : cached.primaryWord.examples,
      etymology: enrichment.etymology || cached.primaryWord.etymology,
      wordRoots: enrichment.wordRoots || cached.primaryWord.wordRoots,
      prefixesAndSuffixes: enrichment.prefixesAndSuffixes || cached.primaryWord.prefixesAndSuffixes,
      wordFamily: enrichment.wordFamily?.length ? enrichment.wordFamily : cached.primaryWord.wordFamily,
      collocations: enrichment.collocations?.length ? enrichment.collocations : cached.primaryWord.collocations,
      commonMistakes: enrichment.commonMistakes || cached.primaryWord.commonMistakes,
      usageNotes: enrichment.usageNotes || cached.primaryWord.usageNotes,
      relatedWords: enrichment.relatedWords?.length ? enrichment.relatedWords : cached.primaryWord.relatedWords,
      synonyms: enrichment.synonyms?.length ? enrichment.synonyms : cached.primaryWord.synonyms,
      antonyms: enrichment.antonyms?.length ? enrichment.antonyms : cached.primaryWord.antonyms,
      moreToKnow: enrichment.moreToKnow,
    },
  };
  setClientCachedSearch(query, level, updated);
}

export function patchClientCachedVisuals(
  query: string,
  level: StudentLevel,
  visuals: StageVisualsResult
): void {
  const cached = getClientCachedSearch(query, level);
  if (!cached || !cached.primaryWord) return;
  const updated: SmartSearchResult = {
    ...cached,
    visualsPending: false,
    stage: cached.enrichmentPending ? 'essential' : 'complete',
    recommendedMascot: visuals.recommendedMascot,
    primaryWord: {
      ...cached.primaryWord,
      images: visuals.images?.length ? visuals.images : cached.primaryWord.images,
    },
  };
  setClientCachedSearch(query, level, updated);
}
