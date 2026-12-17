import crypto from 'node:crypto';
import type {
  ImageProviderName,
  VisualImageItem,
  VisualResearchPlan,
  VisualSceneConcept,
} from '../src/shared/types.ts';
import {
  isSafePublicImageUrl,
  planVisualSearch,
  scoreVisualCandidateRelevance,
  verifyVisualCandidate,
} from './agents/visualAgents.ts';

export function mapSvgTopicToMotif(svgTopic: string | undefined): VisualSceneConcept['motif'] {
  const clean = (svgTopic || '').trim().toLowerCase();
  if (!clean || clean === 'abstract') return 'idea';
  if (clean === 'mountain') return 'courage';
  return clean as VisualSceneConcept['motif'];
}

interface WikimediaPage {
  pageid?: number;
  title?: string;
  imageinfo?: Array<{
    url?: string;
    thumburl?: string;
    descriptionurl?: string;
    mime?: string;
    width?: number;
    height?: number;
    extmetadata?: {
      Artist?: { value?: string };
      LicenseShortName?: { value?: string };
      ImageDescription?: { value?: string };
    };
  }>;
}

interface OpenverseResult {
  id?: string;
  title?: string;
  url?: string;
  thumbnail?: string;
  foreign_landing_url?: string;
  creator?: string;
  license?: string;
  license_version?: string;
}

// Sense-aware bounded TTL cache ONLY for <APPROVE> verified external educational visuals
const verifiedImageCache = new Map<string, { expiresAt: number; items: VisualImageItem[] }>();
const IMAGE_CACHE_TTL_MS = 1000 * 60 * 30;
const MAX_IMAGE_CACHE_ENTRIES = 200;

function getCachedImages(key: string): VisualImageItem[] | null {
  const hit = verifiedImageCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    verifiedImageCache.delete(key);
    return null;
  }
  return hit.items;
}

function setCachedImages(key: string, items: VisualImageItem[]): void {
  if (verifiedImageCache.size >= MAX_IMAGE_CACHE_ENTRIES) {
    const oldest = verifiedImageCache.keys().next().value;
    if (oldest) verifiedImageCache.delete(oldest);
  }
  verifiedImageCache.set(key, { expiresAt: Date.now() + IMAGE_CACHE_TTL_MS, items });
}

export function invalidateImageCacheForWord(word: string): void {
  const clean = word.trim().toLowerCase();
  if (!clean) return;
  for (const key of Array.from(verifiedImageCache.keys())) {
    if (key.startsWith(`vis:${clean}:`)) {
      verifiedImageCache.delete(key);
    }
  }
}

function stripHtml(value: string | undefined): string {
  if (!value) return '';
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function expandConceptsForVisualSearch(
  word: string,
  baseConcepts: string[] = [],
  definitionHint?: string
): string[] {
  const plan = planVisualSearch({
    word,
    partOfSpeech: 'word',
    intendedMeaning: definitionHint || word,
    baseConcepts,
  });
  return plan.searchQueries;
}

function isAllowedWikimediaCandidate(
  title: string,
  mime?: string,
  width?: number,
  height?: number
): boolean {
  if (!mime || !['image/jpeg', 'image/png', 'image/webp'].includes(mime)) {
    return false;
  }
  if (width && height) {
    if (width < 300 || height < 200) return false;
    const ratio = Math.max(width / height, height / width);
    if (ratio > 2.6) return false;
  }
  const lower = title.toLowerCase();
  const blockedPatterns = [
    'logo',
    'icon',
    'flag_of',
    'coat_of_arms',
    'signature',
    'wikimedia',
    'screenshot',
    'barcode',
    'qr_code',
    'placeholder',
    'silverfish',
    'lepisma',
    'electronic_resource',
    'electronic resource',
    'title_page',
    'frontispiece',
    'biodiversity',
    'bhl',
    'archive.org',
    'gutenberg',
    'gravestone',
    'plaque',
    'locator_map',
    'map_of',
    'trip_to_the',
    'voyage_on',
  ];
  if (blockedPatterns.some((pattern) => lower.includes(pattern))) {
    return false;
  }
  // Reject 18th/19th/early-20th century scanned book illustrations
  if (/\b(17\d{2}|18\d{2}|19[0-3]\d)\b/.test(lower) && /\(\d{5,}\)/.test(lower)) {
    return false;
  }
  return true;
}

interface WikipediaSummaryResponse {
  type?: string;
  title?: string;
  description?: string;
  extract?: string;
  content_urls?: { desktop?: { page?: string } };
  thumbnail?: { source?: string; width?: number; height?: number };
  originalimage?: { source?: string; width?: number; height?: number };
}

export async function searchWikipediaImages(
  word: string,
  partOfSpeech: string,
  definitionHint: string,
  concepts: string[],
  excludeUrls: string[] = []
): Promise<VisualImageItem[]> {
  const cleanWord = word.trim();
  if (!cleanWord) return [];
  const seen = new Set(excludeUrls);
  const results: VisualImageItem[] = [];

  const stopWords = new Set([
    'that', 'with', 'from', 'this', 'used', 'very', 'something', 'someone', 'person',
    'having', 'being', 'state', 'quality', 'making', 'form', 'type', 'kind', 'able',
  ]);
  const defTokens = `${definitionHint} ${concepts.join(' ')}`
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));

  const trySummary = async (titleQuery: string): Promise<VisualImageItem | null> => {
    try {
      const normalizedTitle = titleQuery.trim().replace(/\s+/g, '_');
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(normalizedTitle)}`,
        {
          headers: {
            'User-Agent': 'SIMPS-AI/2.0 (Educational English-Tamil Dictionary)',
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(2200),
        }
      );
      if (!res.ok) return null;
      const data = (await res.json()) as WikipediaSummaryResponse;
      if (data.type !== 'standard') return null;

      const metaText = `${data.title || ''} ${data.description || ''} ${data.extract || ''}`.toLowerCase();
      // Reject entertainment, biographies, municipalities, companies unless requested, and disambiguation articles
      if (
        /\b(album|song|single|studio album|ep by|film|movie|television|tv series|video game|novel by|band|rapper|singer|actor|actress|footballer|politician|municipality|commune|county|census-designated|uss |hms |disambiguation)\b/i.test(
          `${data.description || ''} ${data.extract?.slice(0, 220) || ''}`
        )
      ) {
        return null;
      }

      // If querying bare "apple" for fruit sense, never allow Apple Inc. corporation article
      if (
        cleanWord.toLowerCase() === 'apple' &&
        !/company|iphone|mac|software|tech/.test(definitionHint.toLowerCase()) &&
        /\b(technology company|corporation|cupertino|iphone|macintosh)\b/i.test(metaText)
      ) {
        return null;
      }

      // Check semantic overlap so mismatched homographs are rejected
      const overlap = defTokens.filter((t) => metaText.includes(t));
      const isVerbOrAdjective = /\b(verb|adjective|adverb|idiom|phrasal)\b/i.test(partOfSpeech);
      if (isVerbOrAdjective && overlap.length === 0) {
        return null;
      }
      if (defTokens.length >= 2 && overlap.length === 0) {
        return null;
      }

      let rawImg =
        data.originalimage?.source &&
        (data.originalimage.width ?? 0) > 0 &&
        (data.originalimage.width ?? 0) <= 1600 &&
        /\.(jpe?g|png|webp)(\?|$)/i.test(data.originalimage.source)
          ? data.originalimage.source
          : data.thumbnail?.source || data.originalimage?.source;
      if (!rawImg) return null;
      if (/\.svg(\?|$)|\.gif(\?|$)|flag_of|locator|blank|question_book|commons-logo/i.test(rawImg)) {
        rawImg = data.thumbnail?.source;
      }
      if (!rawImg || /\.svg(\?|$)|\.gif(\?|$)/i.test(rawImg)) return null;

      const finalUrl = isSafePublicImageUrl(rawImg) ? rawImg : undefined;
      if (!finalUrl || seen.has(finalUrl)) return null;
      seen.add(finalUrl);

      const pageUrl = data.content_urls?.desktop?.page;
      return {
        id: `wp-${(data.title || titleQuery).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        title: (data.title || cleanWord).slice(0, 80),
        imageUrl: finalUrl,
        sourcePageUrl: isSafePublicImageUrl(pageUrl) ? pageUrl : undefined,
        attribution: 'Wikipedia Commons Encyclopedic Media',
        license: 'Creative Commons / Public Domain',
        provider: 'Wikipedia',
        concept: data.description || cleanWord,
        englishCaption: data.description
          ? `${data.title}: ${data.description}.`
          : `Encyclopedic visual illustrating "${cleanWord}".`,
        tamilCaption: `"${cleanWord}" கருத்திற்கான விளக்கப் படம்.`,
        kind: 'photo',
        verification: {
          target_word: cleanWord,
          intended_meaning: definitionHint,
          visual_description: data.description || data.title || cleanWord,
          detected_objects: [cleanWord],
          semantic_match: true,
          directness_of_match: 'direct',
          misleading_content: false,
          decision: 'REVIEW',
          verifiedBy: 'metadata-filter',
        },
      };
    } catch {
      return null;
    }
  };

  const defLower = `${definitionHint} ${concepts.join(' ')}`.toLowerCase();
  const cleanLower = cleanWord.toLowerCase();
  let directTitles: string[] = [cleanWord];

  if (cleanLower === 'bank') {
    directTitles = /river|stream|water|shore|slope|muddy/.test(defLower)
      ? ['Stream_bank', 'Bank_(geography)']
      : ['Bank'];
  } else if (cleanLower === 'bark') {
    directTitles = /tree|oak|pine|trunk|wood|outer covering|botany/.test(defLower)
      ? ['Bark_(botany)']
      : ['Bark_(sound)'];
  } else if (cleanLower === 'spring') {
    directTitles = /water|hydrology|mountain|mineral|underground/.test(defLower)
      ? ['Spring_(hydrology)']
      : /coil|metal|elastic|mechanism/.test(defLower)
        ? ['Spring_(device)']
        : ['Spring_(season)'];
  } else if (cleanLower === 'mouse') {
    directTitles = /computer|cursor|click|usb|wireless|peripheral|device/.test(defLower)
      ? ['Computer_mouse']
      : ['Mouse'];
  } else if (cleanLower === 'bat') {
    directTitles = /cricket|baseball|wooden|club/.test(defLower)
      ? ['Cricket_bat', 'Baseball_bat']
      : ['Bat'];
  } else if (cleanLower === 'ring') {
    directTitles = /gold|diamond|finger|band|jewelry|jewellery|wedding/.test(defLower)
      ? ['Ring_(jewellery)']
      : ['Bell'];
  } else if (cleanLower === 'crane') {
    directTitles = /construction|machine|lift|cargo|steel/.test(defLower)
      ? ['Crane_(machine)']
      : ['Crane_(bird)'];
  } else if (cleanLower === 'seal') {
    directTitles = /ocean|sea|mammal|flippers|arctic/.test(defLower)
      ? ['Pinniped']
      : ['Seal_(emblem)'];
  } else if (cleanLower === 'book' && /\b(verb|reserve|ticket|flight|hotel|seat)\b/.test(`${partOfSpeech} ${defLower}`)) {
    directTitles = [];
  } else if (cleanLower === 'watch' && /\b(verb|observe|movie|news|screen|television)\b/.test(`${partOfSpeech} ${defLower}`)) {
    directTitles = [];
  }

  for (const title of directTitles) {
    const direct = await trySummary(title);
    if (direct) {
      results.push(direct);
      break;
    }
  }

  if (results.length === 0 && concepts.length > 0) {
    // Also try Wikipedia opensearch for concrete visual phrase when bare word/idiom has no exact title
    try {
      const searchQ = concepts[0].split(' ').slice(0, 3).join(' ');
      const osRes = await fetch(
        `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(searchQ)}&limit=3&namespace=0&format=json&origin=*`,
        { signal: AbortSignal.timeout(1800) }
      );
      if (osRes.ok) {
        const osJson = (await osRes.json()) as [string, string[]?];
        const candidateTitles = osJson?.[1] || [];
        for (const t of candidateTitles.slice(0, 2)) {
          const hit = await trySummary(t);
          if (hit) {
            results.push(hit);
            break;
          }
        }
      }
    } catch {
      // Ignore opensearch timeout
    }
  }

  return results;
}

export async function searchWikimediaImages(
  concepts: string[],
  options: { offset?: number; excludeUrls?: string[]; limit?: number } = {}
): Promise<VisualImageItem[]> {
  const { offset = 0, excludeUrls = [], limit = 4 } = options;
  const seen = new Set(excludeUrls);
  const collected: VisualImageItem[] = [];

  const settled = await Promise.all(
    concepts.slice(0, 2).map(async (concept) => {
      const cleanQuery = concept.replace(/[^\w\s-]/g, ' ').trim();
      if (!cleanQuery) return [];
      try {
        const params = new URLSearchParams({
          action: 'query',
          format: 'json',
          generator: 'search',
          gsrsearch: `${cleanQuery} filetype:bitmap`,
          gsrnamespace: '6',
          gsrlimit: '6',
          gsroffset: String(offset),
          prop: 'imageinfo',
          iiprop: 'url|mime|size|extmetadata',
          iiurlwidth: '800',
          origin: '*',
        });

        const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
          headers: {
            'User-Agent': 'SIMPS AI/2.0 (Educational English-Tamil Research Platform)',
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(2000),
        });
        if (!response.ok) return [];
        const data = (await response.json()) as {
          query?: { pages?: Record<string, WikimediaPage> };
        };
        return Object.values(data.query?.pages ?? {}).map((page) => ({ page, cleanQuery }));
      } catch {
        return [];
      }
    })
  );

  for (const group of settled) {
    for (const { page, cleanQuery } of group) {
      if (collected.length >= limit) break;
      const info = page.imageinfo?.[0];
      const title = page.title || '';
      const imageUrl = info?.thumburl || info?.url;
      if (!isSafePublicImageUrl(imageUrl) || !imageUrl || seen.has(imageUrl)) continue;
      if (!isAllowedWikimediaCandidate(title, info?.mime, info?.width, info?.height)) continue;

      seen.add(imageUrl);
      const cleanTitle = title.replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      const artist = stripHtml(info?.extmetadata?.Artist?.value) || 'Wikimedia Commons Contributor';
      const license = stripHtml(info?.extmetadata?.LicenseShortName?.value) || 'Open Educational License';
      const desc = stripHtml(info?.extmetadata?.ImageDescription?.value);
      const isDiagram = /diagram|scheme|structure|cycle|anatomy/i.test(cleanTitle);

      collected.push({
        id: `wm-${page.pageid ?? Math.random().toString(36).slice(2, 9)}`,
        title: cleanTitle.slice(0, 80),
        imageUrl,
        sourcePageUrl: isSafePublicImageUrl(info?.descriptionurl)
          ? info?.descriptionurl
          : `https://commons.wikimedia.org/wiki/${encodeURIComponent(title)}`,
        attribution: artist.slice(0, 70),
        license,
        provider: 'Wikimedia Commons',
        concept: cleanQuery,
        englishCaption: desc ? desc.slice(0, 140) : `Visual reference illustrating "${cleanQuery}".`,
        tamilCaption: `"${cleanQuery}" என்ற கருத்தை விளக்கும் காட்சிப் படம்.`,
        kind: isDiagram ? 'diagram' : 'photo',
      });
    }
  }

  return collected;
}

export async function searchOpenverseImages(
  concepts: string[],
  options: { offset?: number; excludeUrls?: string[]; limit?: number } = {}
): Promise<VisualImageItem[]> {
  const { offset = 0, excludeUrls = [], limit = 4 } = options;
  const seen = new Set(excludeUrls);
  const collected: VisualImageItem[] = [];
  const page = Math.floor(offset / 6) + 1;

  const settled = await Promise.all(
    concepts.slice(0, 2).map(async (concept) => {
      const cleanQuery = concept
        .replace(/[^\w\s-]/g, ' ')
        .replace(/\bscene\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .slice(0, 2)
        .join(' ');
      if (!cleanQuery) return [];
      try {
        const params = new URLSearchParams({
          q: cleanQuery,
          page_size: '6',
          page: String(page),
          mature: 'false',
        });
        const response = await fetch(`https://api.openverse.org/v1/images/?${params.toString()}`, {
          headers: {
            'User-Agent': 'SIMPS AI/2.0 (Educational English-Tamil Research Platform)',
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(2000),
        });
        if (!response.ok) return [];
        const data = (await response.json()) as { results?: OpenverseResult[] };
        return (data.results || []).map((item) => ({ item, cleanQuery }));
      } catch {
        return [];
      }
    })
  );

  for (const group of settled) {
    for (const { item, cleanQuery } of group) {
      if (collected.length >= limit) break;
      const imgUrl = isSafePublicImageUrl(item.thumbnail)
        ? item.thumbnail
        : isSafePublicImageUrl(item.url)
          ? item.url
          : undefined;
      if (!imgUrl || seen.has(imgUrl)) continue;
      seen.add(imgUrl);

      collected.push({
        id: `ov-${item.id || Math.random().toString(36).slice(2, 9)}`,
        title: (item.title || cleanQuery).slice(0, 80),
        imageUrl: imgUrl,
        sourcePageUrl: isSafePublicImageUrl(item.foreign_landing_url) ? item.foreign_landing_url : undefined,
        attribution: item.creator ? `${item.creator} (Openverse)` : 'Openverse Creator',
        license: item.license ? `${item.license.toUpperCase()} ${item.license_version || ''}`.trim() : 'Creative Commons',
        provider: 'Openverse',
        concept: cleanQuery,
        englishCaption: item.title
          ? `${item.title} — visual reference for "${cleanQuery}".`
          : `Visual concept related to "${cleanQuery}".`,
        tamilCaption: `"${cleanQuery}" தொடர்பான காட்சிப் படம்.`,
        kind: 'photo',
      });
    }
  }

  return collected;
}

async function searchUnsplashImages(
  query: string,
  excludeUrls: string[],
  limit = 2
): Promise<VisualImageItem[]> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return [];
  try {
    const params = new URLSearchParams({
      query,
      per_page: String(limit + 2),
      content_filter: 'high',
    });
    const res = await fetch(`https://api.unsplash.com/search/photos?${params.toString()}`, {
      headers: { Authorization: `Client-ID ${key}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      results?: Array<{
        id: string;
        alt_description?: string;
        urls?: { small?: string; regular?: string };
        links?: { html?: string };
        user?: { name?: string };
      }>;
    };
    const seen = new Set(excludeUrls);
    const items: VisualImageItem[] = [];
    for (const r of json.results || []) {
      const url = r.urls?.small || r.urls?.regular;
      if (!isSafePublicImageUrl(url) || !url || seen.has(url)) continue;
      seen.add(url);
      items.push({
        id: `un-${r.id}`,
        title: (r.alt_description || query).slice(0, 80),
        imageUrl: url,
        sourcePageUrl: isSafePublicImageUrl(r.links?.html) ? r.links?.html : undefined,
        attribution: r.user?.name ? `${r.user.name} via Unsplash` : 'Unsplash',
        license: 'Unsplash License',
        provider: 'Unsplash',
        concept: query,
        englishCaption: r.alt_description || `Editorial photo representing "${query}".`,
        tamilCaption: `"${query}" தொடர்பான புகைப்படம்.`,
        kind: 'photo',
      });
      if (items.length >= limit) break;
    }
    return items;
  } catch {
    return [];
  }
}

async function searchPexelsImages(
  query: string,
  excludeUrls: string[],
  limit = 2
): Promise<VisualImageItem[]> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return [];
  try {
    const params = new URLSearchParams({ query, per_page: String(limit + 2) });
    const res = await fetch(`https://api.pexels.com/v1/search?${params.toString()}`, {
      headers: { Authorization: key, Accept: 'application/json' },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      photos?: Array<{
        id: number;
        alt?: string;
        url?: string;
        photographer?: string;
        src?: { medium?: string; large?: string };
      }>;
    };
    const seen = new Set(excludeUrls);
    const items: VisualImageItem[] = [];
    for (const p of json.photos || []) {
      const url = p.src?.medium || p.src?.large;
      if (!isSafePublicImageUrl(url) || !url || seen.has(url)) continue;
      seen.add(url);
      items.push({
        id: `px-${p.id}`,
        title: (p.alt || query).slice(0, 80),
        imageUrl: url,
        sourcePageUrl: isSafePublicImageUrl(p.url) ? p.url : undefined,
        attribution: p.photographer ? `${p.photographer} via Pexels` : 'Pexels',
        license: 'Pexels License',
        provider: 'Pexels',
        concept: query,
        englishCaption: p.alt || `Photo illustrating "${query}".`,
        tamilCaption: `"${query}" தொடர்பான காட்சிப் படம்.`,
        kind: 'photo',
      });
      if (items.length >= limit) break;
    }
    return items;
  } catch {
    return [];
  }
}

async function searchPixabayImages(
  query: string,
  excludeUrls: string[],
  limit = 2
): Promise<VisualImageItem[]> {
  const key = process.env.PIXABAY_API_KEY;
  if (!key) return [];
  try {
    const params = new URLSearchParams({
      key,
      q: query,
      safesearch: 'true',
      per_page: String(limit + 3),
    });
    const res = await fetch(`https://pixabay.com/api/?${params.toString()}`, {
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      hits?: Array<{
        id: number;
        tags?: string;
        webformatURL?: string;
        pageURL?: string;
        user?: string;
      }>;
    };
    const seen = new Set(excludeUrls);
    const items: VisualImageItem[] = [];
    for (const h of json.hits || []) {
      if (!isSafePublicImageUrl(h.webformatURL) || !h.webformatURL || seen.has(h.webformatURL)) continue;
      seen.add(h.webformatURL);
      items.push({
        id: `pb-${h.id}`,
        title: (h.tags || query).slice(0, 80),
        imageUrl: h.webformatURL,
        sourcePageUrl: isSafePublicImageUrl(h.pageURL) ? h.pageURL : undefined,
        attribution: h.user ? `${h.user} via Pixabay` : 'Pixabay',
        license: 'Pixabay License',
        provider: 'Pixabay',
        concept: query,
        englishCaption: h.tags ? `${h.tags} — visual reference for "${query}".` : `Visual reference for "${query}".`,
        tamilCaption: `"${query}" தொடர்பான காட்சிப் படம்.`,
        kind: 'photo',
      });
      if (items.length >= limit) break;
    }
    return items;
  } catch {
    return [];
  }
}

export function buildConceptualVisualItems(
  scenes: VisualSceneConcept[],
  offset = 0
): VisualImageItem[] {
  return (scenes || []).map((scene, idx) => {
    const query = new URLSearchParams({
      word: (scene.title || 'word').slice(0, 48),
      motif: (scene.motif || 'idea').slice(0, 32),
      accent: (scene.accentColor || '#5B21B6').slice(0, 12),
      caption: (scene.englishCaption || scene.visualConcept || '').slice(0, 96),
    });
    return {
      id: `concept-${offset}-${idx}-${scene.id || idx}`,
      title: scene.title,
      imageUrl: `/api/visuals/plate?${query.toString()}`,
      attribution: 'SIMPS AI Illustrated Concept Studio',
      license: 'Original Educational Vector Art',
      provider: 'SIMPS AI Concept Studio' as ImageProviderName,
      concept: scene.visualConcept,
      englishCaption: scene.englishCaption,
      tamilCaption: scene.tamilCaption,
      kind: 'conceptual',
      motif: scene.motif,
      accentColor: scene.accentColor,
      verification: {
        target_word: scene.title,
        intended_meaning: scene.englishCaption,
        visual_description: scene.visualConcept,
        detected_objects: [scene.motif],
        semantic_match: true,
        directness_of_match: 'metaphorical',
        misleading_content: false,
        decision: 'APPROVE',
        verifiedBy: 'curated-svg',
      },
    };
  });
}

export function getImageProvidersStatus(): {
  wikimedia: boolean;
  openverse: boolean;
  unsplash: boolean;
  pexels: boolean;
  pixabay: boolean;
} {
  return {
    wikimedia: true,
    openverse: true,
    unsplash: Boolean(process.env.UNSPLASH_ACCESS_KEY),
    pexels: Boolean(process.env.PEXELS_API_KEY),
    pixabay: Boolean(process.env.PIXABAY_API_KEY),
  };
}

export interface VisualRetrievalTrace {
  senseHash: string;
  queries: string[];
  providersChecked: string[];
  candidatesFetched: number;
  rejectedReasons: string[];
  errorSummary?: string;
}

export async function retrieveRelevantVisualsWithTrace(options: {
  word?: string;
  partOfSpeech?: string;
  concepts: string[];
  definitionHint?: string;
  visualScenes: VisualSceneConcept[];
  isAbstract: boolean;
  offset?: number;
  excludeUrls?: string[];
}): Promise<{ items: VisualImageItem[]; trace: VisualRetrievalTrace }> {
  const {
    word = '',
    partOfSpeech = 'word',
    concepts,
    definitionHint,
    visualScenes,
    offset = 0,
    excludeUrls = [],
  } = options;

  const targetWord = word || concepts[0] || 'concept';
  const plan: VisualResearchPlan = planVisualSearch({
    word: targetWord,
    partOfSpeech,
    intendedMeaning: definitionHint || targetWord,
    baseConcepts: concepts,
  });

  const senseHash = crypto
    .createHash('sha1')
    .update(`${plan.word}:${plan.partOfSpeech}:${plan.intendedMeaning}`.toLowerCase())
    .digest('hex')
    .slice(0, 10);

  const cacheKey = `vis:${plan.word.toLowerCase()}:${senseHash}:${offset}:${excludeUrls.length}:v3`;
  const cachedVerified = offset === 0 && excludeUrls.length === 0 ? getCachedImages(cacheKey) : null;

  const conceptualCards = buildConceptualVisualItems(visualScenes, offset);
  const trace: VisualRetrievalTrace = {
    senseHash,
    queries: plan.searchQueries,
    providersChecked: [],
    candidatesFetched: 0,
    rejectedReasons: [],
  };

  if (cachedVerified) {
    trace.providersChecked = ['Verified Visual Memory Cache'];
    trace.candidatesFetched = cachedVerified.length;
    return {
      items:
        cachedVerified.length > 0
          ? [...cachedVerified, ...conceptualCards].slice(0, 4)
          : conceptualCards.slice(0, 4),
      trace,
    };
  }

  // Only incur external stock API + pixel vision downloads when Vision Verification is active!
  const hasVisionKey = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
  );
  if (!hasVisionKey) {
    // Strictly never display unverified external stock photos offline; rely on original SIMPS AI vector studio artwork!
    trace.providersChecked = ['SIMPS AI Concept Studio (Offline Safe Mode)'];
    return { items: conceptualCards.slice(0, 4), trace };
  }

  const primaryQuery = plan.searchQueries[0] || targetWord;
  trace.providersChecked = [
    'Wikipedia',
    'Wikimedia Commons',
    'Openverse',
    ...(process.env.UNSPLASH_ACCESS_KEY ? ['Unsplash'] : []),
    ...(process.env.PEXELS_API_KEY ? ['Pexels'] : []),
    ...(process.env.PIXABAY_API_KEY ? ['Pixabay'] : []),
  ];

  const runStockAndVerify = async (): Promise<VisualImageItem[]> => {
    const [wpPhotos, wmPhotos, ovPhotos, unPhotos, pxPhotos, pbPhotos] = await Promise.all([
      offset === 0
        ? searchWikipediaImages(
            targetWord,
            partOfSpeech,
            plan.intendedMeaning,
            plan.searchQueries,
            excludeUrls
          )
        : Promise.resolve([]),
      searchWikimediaImages(plan.searchQueries, { offset, excludeUrls, limit: 3 }),
      searchOpenverseImages(plan.searchQueries, { offset, excludeUrls, limit: 3 }),
      searchUnsplashImages(primaryQuery, excludeUrls, 2),
      searchPexelsImages(primaryQuery, excludeUrls, 2),
      searchPixabayImages(primaryQuery, excludeUrls, 2),
    ]);

    const dedup = new Set(excludeUrls);
    const pool: Array<{ item: VisualImageItem; score: number }> = [];
    const rawAll = [...wpPhotos, ...unPhotos, ...pxPhotos, ...pbPhotos, ...ovPhotos, ...wmPhotos];
    trace.candidatesFetched = rawAll.length;

    for (const item of rawAll) {
      if (!item.imageUrl || dedup.has(item.imageUrl)) continue;
      dedup.add(item.imageUrl);
      const scored = scoreVisualCandidateRelevance(item, plan);
      if (!scored.rubric.passed || scored.confidenceScore < scored.rubric.threshold) {
        trace.rejectedReasons.push(
          `${item.provider || 'Candidate'} "${item.title.slice(0, 32)}": ${scored.semanticReason}`
        );
        continue;
      }
      pool.push({
        score: scored.confidenceScore,
        item: {
          ...item,
          verification: item.verification
            ? {
                ...item.verification,
                confidenceScore: scored.confidenceScore,
                relevanceReason: scored.semanticReason,
                rubric: scored.rubric,
              }
            : undefined,
        },
      });
    }
    pool.sort((a, b) => b.score - a.score);
    const candidates = pool.slice(0, 5).map((p) => p.item);
    if (candidates.length === 0) return [];

    // Independent Agent 7 Pixel + Semantic Verification Gate
    const verificationResults = await Promise.all(
      candidates.map(async (candidate) => {
        const check = await verifyVisualCandidate(candidate, plan);
        const relevance = scoreVisualCandidateRelevance(candidate, plan);
        const passedGate = check.approved && check.report.decision === 'APPROVE' && relevance.rubric.passed;
        if (!passedGate) {
          trace.rejectedReasons.push(
            `${candidate.provider || 'Candidate'} pixel gate: ${check.report.rejection_reason || `Rubric ${relevance.rubric.totalScore}/100`}`
          );
        }
        return {
          candidate,
          approved: passedGate,
          report: {
            ...check.report,
            confidenceScore: relevance.confidenceScore,
            relevanceReason: relevance.semanticReason,
            rubric: relevance.rubric,
          },
        };
      })
    );

    return verificationResults
      .filter((r) => r.approved && r.report.decision === 'APPROVE')
      .map((r) => ({
        ...r.candidate,
        verification: r.report,
      }));
  };

  let approvedPhotos: VisualImageItem[] = [];
  try {
    approvedPhotos = await Promise.race([
      runStockAndVerify(),
      new Promise<VisualImageItem[]>((resolve) =>
        setTimeout(() => {
          trace.errorSummary = 'External visual lookup timed out after 6000ms; served safe concept studio fallback.';
          resolve([]);
        }, 6000)
      ),
    ]);
  } catch (err) {
    trace.errorSummary = err instanceof Error ? err.message : 'External image lookup failed safely.';
    approvedPhotos = [];
  }

  if (offset === 0 && excludeUrls.length === 0 && approvedPhotos.length > 0) {
    setCachedImages(cacheKey, approvedPhotos);
  }

  if (approvedPhotos.length > 0) {
    return { items: [...approvedPhotos, ...conceptualCards].slice(0, 4), trace };
  }

  return { items: conceptualCards.slice(0, 4), trace };
}

/**
 * Retrieves candidate visuals using Agent 6 (Visual Research Agent) queries and validates EVERY
 * external image through independent Agent 7 (Visual Verification Agent) before returning.
 * NEVER leaks unverified or <REJECT> stock images to the frontend!
 */
export async function retrieveRelevantVisuals(options: {
  word?: string;
  partOfSpeech?: string;
  concepts: string[];
  definitionHint?: string;
  visualScenes: VisualSceneConcept[];
  isAbstract: boolean;
  offset?: number;
  excludeUrls?: string[];
}): Promise<VisualImageItem[]> {
  const { items } = await retrieveRelevantVisualsWithTrace(options);
  return items;
}
