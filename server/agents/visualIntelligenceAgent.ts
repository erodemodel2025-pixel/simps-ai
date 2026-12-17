import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  MascotCharacterId,
  StageVisualsResult,
  VisualDebugReport,
  VisualImageItem,
  VisualResearchPlan,
  VisualSceneConcept,
} from '../../src/shared/types.ts';
import { generateNanoBananaConceptImage, isAiQuotaAvailable } from '../geminiService.ts';
import {
  buildConceptualVisualItems,
  invalidateImageCacheForWord,
  mapSvgTopicToMotif,
  retrieveRelevantVisualsWithTrace,
} from '../imageService.ts';
import {
  evaluateVisualRubric,
  isSafePublicImageUrl,
  planVisualSearch,
  verifyVisualCandidate,
} from './visualAgents.ts';

const VISUAL_LIBRARY_DIR = path.resolve(process.cwd(), 'cache', 'visual-library');
const MAX_STORED_IMAGE_BYTES = 4 * 1024 * 1024;

const ALLOWED_EXT_BY_MIME: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

export interface VisualLibraryMetadata {
  word: string;
  slug: string;
  partOfSpeech: string;
  sense: string;
  senseHash?: string;
  updatedAt: number;
  recommendedMascot: MascotCharacterId;
  providerUsed: string;
  items: Array<
    VisualImageItem & {
      localFilename?: string;
    }
  >;
}

export function computeVisualSenseHash(word: string, partOfSpeech: string, sense: string): string {
  return crypto
    .createHash('sha1')
    .update(`${word.trim()}:${partOfSpeech.trim()}:${sense.trim()}`.toLowerCase())
    .digest('hex')
    .slice(0, 10);
}

export interface VisualImageProvider {
  name: string;
  isSupported: () => { supported: boolean; reason?: string };
  fetchOrCreate: (ctx: {
    word: string;
    partOfSpeech: string;
    definition: string;
    plan: VisualResearchPlan;
    visualScenes: VisualSceneConcept[];
  }) => Promise<VisualImageItem[]>;
}

export function sanitizeWordSlug(rawWord: string): string {
  const trimmed = rawWord.trim();
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..') || trimmed.includes('\0')) {
    return '';
  }
  return trimmed
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function sanitizeVisualFilename(rawFilename: string): string | null {
  const trimmed = rawFilename.trim();
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..') || trimmed.includes('\0')) {
    return null;
  }
  if (!/^[a-zA-Z0-9._-]+\.(?:png|jpg|jpeg|webp)$/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function resolveSafeVisualAssetPath(
  rawWordSlug: string,
  rawFilename: string
): { filePath: string; mimeType: string } | null {
  const slug = sanitizeWordSlug(rawWordSlug);
  const filename = sanitizeVisualFilename(rawFilename);
  if (!slug || !filename) return null;

  const resolved = path.resolve(VISUAL_LIBRARY_DIR, slug, filename);
  if (!resolved.startsWith(VISUAL_LIBRARY_DIR + path.sep)) {
    return null;
  }
  const ext = path.extname(filename).toLowerCase();
  const mimeType = MIME_BY_EXT[ext];
  if (!mimeType) return null;

  return { filePath: resolved, mimeType };
}

/**
 * Selects the most pedagogically helpful SIMPS AI mascot companion for the word/category.
 */
export function selectMascotForWord(options: {
  word: string;
  partOfSpeech?: string;
  definition?: string;
  isTamilQuery?: boolean;
}): MascotCharacterId {
  if (options.isTamilQuery) return 'tamil_bridge';
  const hay = `${options.word} ${options.partOfSpeech || ''} ${options.definition || ''}`.toLowerCase();
  if (/book|read|story|novel|bibliophile|poet|ephemeral|serene|nostalgia|elated/.test(hay)) {
    return /ephemeral|nostalgia|story|poem/.test(hay) ? 'story_weaver' : 'word_explorer';
  }
  if (/science|star|astronom|photosynth|insect|biology|atom|cosmos|weather|petrichor/.test(hay)) {
    return 'curious_scholar';
  }
  if (/rhythm|pronounc|sound|silent|phonetic/.test(hay)) {
    return 'pronunciation_master';
  }
  if (options.partOfSpeech?.toLowerCase().includes('verb')) {
    return 'grammar_guardian';
  }
  return 'word_explorer';
}

/**
 * Honest architectural status for Google Flow integration:
 * Google Flow has no official public API or permitted cookie-free server automation workflow.
 */
export function getGoogleFlowProviderStatus(): {
  provider: 'Google Flow';
  supported: false;
  reason: string;
} {
  return {
    provider: 'Google Flow',
    supported: false,
    reason:
      'Google Flow does not expose a supported public API or cookie-free server endpoint. Delegating safely to Direct Gemini Image API, verified educational stock libraries, and SIMPS AI Concept Studio.',
  };
}

export const googleFlowProvider: VisualImageProvider = {
  name: 'Google Flow',
  isSupported: () => getGoogleFlowProviderStatus(),
  fetchOrCreate: async () => [],
};

function readLibraryMetadata(slug: string, senseHash?: string, senseHint?: string): VisualLibraryMetadata | null {
  if (!slug) return null;
  try {
    const dir = path.resolve(VISUAL_LIBRARY_DIR, slug);
    const senseMetaPath = senseHash ? path.resolve(dir, `sense-${senseHash}.json`) : null;
    const defaultMetaPath = path.resolve(dir, 'metadata.json');
    const chosenPath =
      senseMetaPath && senseMetaPath.startsWith(VISUAL_LIBRARY_DIR + path.sep) && fs.existsSync(senseMetaPath)
        ? senseMetaPath
        : defaultMetaPath;
    if (!chosenPath.startsWith(VISUAL_LIBRARY_DIR + path.sep)) return null;
    if (!fs.existsSync(chosenPath)) return null;
    const raw = fs.readFileSync(chosenPath, 'utf8');
    const parsed = JSON.parse(raw) as VisualLibraryMetadata;
    if (!parsed || !Array.isArray(parsed.items)) return null;

    // Strict cross-sense check when caller specified a distinct sense
    if (senseHash && parsed.senseHash && parsed.senseHash !== senseHash) {
      return null;
    }
    if (senseHint && parsed.sense && chosenPath === defaultMetaPath) {
      const hintTokens = senseHint
        .toLowerCase()
        .replace(/[^a-z\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 4);
      const savedLow = parsed.sense.toLowerCase();
      if (hintTokens.length > 0 && !hintTokens.some((t) => savedLow.includes(t))) {
        return null;
      }
    }

    // Validate referenced local files still exist cleanly
    const validItems = parsed.items.filter((item) => {
      if (item.localFilename) {
        const asset = resolveSafeVisualAssetPath(slug, item.localFilename);
        return Boolean(asset && fs.existsSync(asset.filePath));
      }
      return item.kind === 'conceptual' || item.verification?.decision === 'APPROVE';
    });
    if (validItems.length === 0) return null;
    return { ...parsed, items: validItems };
  } catch {
    return null;
  }
}

export function purgeVisualLibraryForWord(word: string): boolean {
  const slug = sanitizeWordSlug(word);
  invalidateImageCacheForWord(word);
  if (!slug) return false;
  const wordDir = path.resolve(VISUAL_LIBRARY_DIR, slug);
  if (!wordDir.startsWith(VISUAL_LIBRARY_DIR + path.sep) || !fs.existsSync(wordDir)) {
    return false;
  }
  try {
    fs.rmSync(wordDir, { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
}

async function persistVerifiedVisualAssets(options: {
  word: string;
  partOfSpeech: string;
  sense: string;
  senseHash?: string;
  mascot: MascotCharacterId;
  providerUsed: string;
  items: VisualImageItem[];
}): Promise<VisualImageItem[]> {
  const slug = sanitizeWordSlug(options.word);
  if (!slug || options.items.length === 0) return options.items;

  const approvedReal = options.items.filter(
    (img) => img.kind !== 'conceptual' && img.verification?.decision === 'APPROVE' && img.imageUrl
  );
  if (approvedReal.length === 0) return options.items;

  const wordDir = path.resolve(VISUAL_LIBRARY_DIR, slug);
  if (!wordDir.startsWith(VISUAL_LIBRARY_DIR + path.sep)) return options.items;

  const computedHash =
    options.senseHash || computeVisualSenseHash(options.word, options.partOfSpeech, options.sense);

  try {
    fs.mkdirSync(wordDir, { recursive: true });
    const storedItems: Array<VisualImageItem & { localFilename?: string }> = [];

    for (let idx = 0; idx < approvedReal.length && idx < 4; idx++) {
      const item = approvedReal[idx];
      let savedLocalFilename: string | undefined;

      if (item.imageUrl?.startsWith('data:image/')) {
        const m = item.imageUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/i);
        if (m) {
          const ext = ALLOWED_EXT_BY_MIME[m[1].toLowerCase()];
          const buf = Buffer.from(m[2], 'base64');
          if (ext && buf.byteLength >= 1024 && buf.byteLength <= MAX_STORED_IMAGE_BYTES) {
            const filename = `ai-${computedHash}-${idx + 1}${ext}`;
            const target = resolveSafeVisualAssetPath(slug, filename);
            if (target) {
              fs.writeFileSync(target.filePath, buf);
              savedLocalFilename = filename;
            }
          }
        }
      } else if (isSafePublicImageUrl(item.imageUrl)) {
        try {
          const res = await fetch(item.imageUrl!, {
            headers: {
              'User-Agent': 'SIMPS AI/2.0 Visual Library Archiver',
              Accept: 'image/jpeg,image/png,image/webp',
            },
            signal: AbortSignal.timeout(2500),
          });
          if (res.ok) {
            const mime = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
            const ext = ALLOWED_EXT_BY_MIME[mime];
            if (ext) {
              const buf = Buffer.from(await res.arrayBuffer());
              if (buf.byteLength >= 1024 && buf.byteLength <= MAX_STORED_IMAGE_BYTES) {
                const hash = crypto.createHash('sha1').update(item.imageUrl!).digest('hex').slice(0, 6);
                const filename = `stock-${computedHash}-${idx + 1}-${hash}${ext}`;
                const target = resolveSafeVisualAssetPath(slug, filename);
                if (target) {
                  fs.writeFileSync(target.filePath, buf);
                  savedLocalFilename = filename;
                }
              }
            }
          }
        } catch {
          // Non-fatal: keep verified HTTPS URL if archive download timed out
        }
      }

      storedItems.push({
        ...item,
        localFilename: savedLocalFilename,
        imageUrl: savedLocalFilename
          ? `/api/visuals/asset/${encodeURIComponent(slug)}/${encodeURIComponent(savedLocalFilename)}`
          : item.imageUrl,
      });
    }

    const meta: VisualLibraryMetadata = {
      word: options.word,
      slug,
      partOfSpeech: options.partOfSpeech,
      sense: options.sense.slice(0, 140),
      senseHash: computedHash,
      updatedAt: Date.now(),
      recommendedMascot: options.mascot,
      providerUsed: options.providerUsed,
      items: storedItems,
    };

    const senseMetaPath = path.resolve(wordDir, `sense-${computedHash}.json`);
    if (senseMetaPath.startsWith(VISUAL_LIBRARY_DIR + path.sep)) {
      fs.writeFileSync(`${senseMetaPath}.tmp`, JSON.stringify(meta, null, 2), 'utf8');
      fs.renameSync(`${senseMetaPath}.tmp`, senseMetaPath);
    }

    const metaPath = path.resolve(wordDir, 'metadata.json');
    if (metaPath.startsWith(VISUAL_LIBRARY_DIR + path.sep)) {
      fs.writeFileSync(`${metaPath}.tmp`, JSON.stringify(meta, null, 2), 'utf8');
      fs.renameSync(`${metaPath}.tmp`, metaPath);
    }

    const conceptual = options.items.filter((i) => i.kind === 'conceptual');
    return [...storedItems, ...conceptual];
  } catch {
    return options.items;
  }
}

export function loadVerifiedLibraryVisuals(
  word: string,
  senseHint?: string,
  partOfSpeech = ''
): {
  items: VisualImageItem[];
  providerUsed: string;
  recommendedMascot?: MascotCharacterId;
  senseHash?: string;
} | null {
  const slug = sanitizeWordSlug(word);
  if (!slug) return null;
  const senseHash =
    senseHint && partOfSpeech
      ? computeVisualSenseHash(word, partOfSpeech, senseHint)
      : undefined;
  const meta = readLibraryMetadata(slug, senseHash, senseHint);
  if (!meta) return null;
  const realPhotos = meta.items.filter((i) => i.kind !== 'conceptual');
  if (realPhotos.length === 0) return null;
  return {
    items: realPhotos,
    providerUsed: `${meta.providerUsed} (Cached Library)`,
    recommendedMascot: meta.recommendedMascot,
    senseHash: meta.senseHash,
  };
}

/**
 * Autonomous SIMPS Visual Intelligence Agent.
 * Flow:
 *   1. Instant check in Permanent Verified Visual Library (/cache/visual-library/<word>/)
 *   2. Open Educational Libraries (Wikimedia Commons, Openverse, Unsplash/Pexels/Pixabay) + Independent Vision Verification
 *   3. Optional Direct Gemini Image Generation when explicitly requested or enabled & billed
 *   4. Safe fallback to SIMPS AI Concept Studio SVG artwork (zero unverified stock images ever leak)
 */
export async function resolveVisualIntelligence(options: {
  word: string;
  partOfSpeech: string;
  definition: string;
  tamilMeaning?: string;
  concepts?: string[];
  allowAiGeneration?: boolean;
  isTamilQuery?: boolean;
}): Promise<StageVisualsResult> {
  const startedAt = Date.now();
  const cleanWord = options.word.trim();
  const plan = planVisualSearch({
    word: cleanWord,
    partOfSpeech: options.partOfSpeech,
    intendedMeaning: options.definition,
    baseConcepts: options.concepts,
  });

  const mascot = selectMascotForWord({
    word: cleanWord,
    partOfSpeech: options.partOfSpeech,
    definition: options.definition,
    isTamilQuery: options.isTamilQuery,
  });

  const visualScenes: VisualSceneConcept[] = [
    {
      id: `concept-${cleanWord.toLowerCase()}`,
      title: cleanWord,
      visualConcept: plan.visualConcept,
      englishCaption: options.definition,
      tamilCaption: options.tamilMeaning || `"${cleanWord}" கருத்திற்கான விளக்கப் படம்.`,
      motif: mapSvgTopicToMotif(plan.svgTopic),
      accentColor: '#6D28D9',
    },
  ];
  const conceptualFallback = buildConceptualVisualItems(visualScenes, 0);

  const senseHash = computeVisualSenseHash(cleanWord, options.partOfSpeech, options.definition);

  // 1. Check permanent verified visual library on disk first (<5ms, strictly sense-isolated)
  const libraryHit = loadVerifiedLibraryVisuals(cleanWord, options.definition, options.partOfSpeech);
  if (libraryHit && libraryHit.items.length > 0) {
    const merged = [...libraryHit.items, ...conceptualFallback].slice(0, 4);
    const totalMs = Date.now() - startedAt;
    const heroRubric =
      libraryHit.items[0].verification?.rubric || evaluateVisualRubric(libraryHit.items[0], plan);
    const debugReport: VisualDebugReport = {
      word: cleanWord,
      partOfSpeech: options.partOfSpeech,
      senseSummary: options.definition.slice(0, 120),
      senseHash,
      queries: plan.searchQueries,
      providersChecked: ['Disk Visual Library'],
      candidatesFetched: libraryHit.items.length,
      rejectedReasons: [],
      chosenProvider: libraryHit.providerUsed,
      decision: libraryHit.items[0].verification?.decision || 'APPROVE',
      rubric: heroRubric,
      cacheLayer: 'disk-library',
      timingMs: totalMs,
    };
    return {
      word: cleanWord,
      status: 'ready',
      heroImage: libraryHit.items[0],
      images: merged,
      recommendedMascot: libraryHit.recommendedMascot || mascot,
      providerUsed: libraryHit.providerUsed,
      flowSupported: googleFlowProvider.isSupported().supported,
      debugReport,
      timingMs: {
        retrievalMs: totalMs,
        generationMs: 0,
        verificationMs: 0,
        totalMs,
      },
    };
  }

  // 2. Check Open Educational Stock Libraries + Independent Pixel Verification + 100-Point Rubric
  const tRetrieveStart = Date.now();
  const { items: verifiedItems, trace } = await retrieveRelevantVisualsWithTrace({
    word: cleanWord,
    partOfSpeech: options.partOfSpeech,
    concepts: plan.searchQueries,
    definitionHint: options.definition,
    visualScenes,
    isAbstract: ['adjective', 'adverb'].includes(options.partOfSpeech.toLowerCase()),
  });
  const retrievalMs = Date.now() - tRetrieveStart;

  const realApproved = verifiedItems.filter(
    (img) => img.kind !== 'conceptual' && img.verification?.decision === 'APPROVE'
  );

  if (realApproved.length > 0) {
    const persisted = await persistVerifiedVisualAssets({
      word: cleanWord,
      partOfSpeech: options.partOfSpeech,
      sense: options.definition,
      senseHash,
      mascot,
      providerUsed: realApproved[0].provider || 'Wikimedia Commons',
      items: verifiedItems,
    });
    const hero = persisted.find((i) => i.kind !== 'conceptual') || null;
    const totalMs = Date.now() - startedAt;
    const heroRubric = hero?.verification?.rubric || (hero ? evaluateVisualRubric(hero, plan) : undefined);
    return {
      word: cleanWord,
      status: hero ? 'ready' : 'fallback',
      heroImage: hero,
      images: persisted,
      recommendedMascot: mascot,
      providerUsed: realApproved[0].provider || 'Verified Educational Library',
      flowSupported: false,
      debugReport: {
        word: cleanWord,
        partOfSpeech: options.partOfSpeech,
        senseSummary: options.definition.slice(0, 120),
        senseHash,
        queries: trace.queries,
        providersChecked: trace.providersChecked,
        candidatesFetched: trace.candidatesFetched,
        rejectedReasons: trace.rejectedReasons.slice(0, 8),
        chosenProvider: realApproved[0].provider || 'Verified Educational Library',
        decision: hero?.verification?.decision || 'APPROVE',
        rubric: heroRubric,
        cacheLayer: 'live-verified',
        timingMs: totalMs,
        errorSummary: trace.errorSummary,
      },
      timingMs: {
        retrievalMs,
        generationMs: 0,
        verificationMs: retrievalMs,
        totalMs,
      },
    };
  }

  // 3. Optional Direct Gemini Image Generation (strictly when billing/quota enabled & requested)
  let generationMs = 0;
  if (options.allowAiGeneration && isAiQuotaAvailable()) {
    const tGen = Date.now();
    try {
      const generated = await generateNanoBananaConceptImage({
        word: cleanWord,
        definition: options.definition,
        abstractMeaning: plan.visualConcept,
      });
      generationMs = Date.now() - tGen;
      const check = await verifyVisualCandidate(generated, plan);
      const genRubric = evaluateVisualRubric(generated, plan);
      if ((check.approved || !check.report.misleading_content) && genRubric.passed) {
        generated.verification = { ...check.report, rubric: genRubric };
        const persisted = await persistVerifiedVisualAssets({
          word: cleanWord,
          partOfSpeech: options.partOfSpeech,
          sense: options.definition,
          senseHash,
          mascot,
          providerUsed: 'Nano Banana AI',
          items: [generated, ...conceptualFallback],
        });
        const totalMs = Date.now() - startedAt;
        return {
          word: cleanWord,
          status: 'ready',
          heroImage: persisted[0],
          images: persisted,
          recommendedMascot: mascot,
          providerUsed: 'Nano Banana AI',
          flowSupported: false,
          debugReport: {
            word: cleanWord,
            partOfSpeech: options.partOfSpeech,
            senseSummary: options.definition.slice(0, 120),
            senseHash,
            queries: trace.queries,
            providersChecked: [...trace.providersChecked, 'Nano Banana AI'],
            candidatesFetched: trace.candidatesFetched + 1,
            rejectedReasons: trace.rejectedReasons.slice(0, 8),
            chosenProvider: 'Nano Banana AI',
            decision: generated.verification.decision,
            rubric: genRubric,
            cacheLayer: 'ai-generated',
            timingMs: totalMs,
          },
          timingMs: {
            retrievalMs,
            generationMs,
            verificationMs: Date.now() - tGen - generationMs,
            totalMs,
          },
        };
      }
    } catch {
      generationMs = Date.now() - tGen;
      // Clean fallback to SIMPS AI SVG Concept Studio
    }
  }

  // 4. Clean safe conceptual illustration fallback (never leaks unverified photos or errors)
  const totalMs = Date.now() - startedAt;
  const fallbackRubric = conceptualFallback[0] ? evaluateVisualRubric(conceptualFallback[0], plan) : undefined;
  return {
    word: cleanWord,
    status: 'fallback',
    heroImage: null,
    images: conceptualFallback,
    recommendedMascot: mascot,
    providerUsed: 'SIMPS AI Concept Studio',
    flowSupported: false,
    debugReport: {
      word: cleanWord,
      partOfSpeech: options.partOfSpeech,
      senseSummary: options.definition.slice(0, 120),
      senseHash,
      queries: trace.queries,
      providersChecked: trace.providersChecked,
      candidatesFetched: trace.candidatesFetched,
      rejectedReasons: trace.rejectedReasons.slice(0, 8),
      chosenProvider: 'SIMPS AI Concept Studio',
      decision: 'APPROVE',
      rubric: fallbackRubric,
      cacheLayer: 'conceptual-fallback',
      timingMs: totalMs,
      errorSummary: trace.errorSummary,
    },
    timingMs: {
      retrievalMs,
      generationMs,
      verificationMs: 0,
      totalMs,
    },
  };
}
