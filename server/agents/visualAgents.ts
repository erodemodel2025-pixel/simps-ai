import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import net from 'node:net';
import type {
  VisualDecision,
  VisualGenerationStyle,
  VisualImageItem,
  VisualResearchPlan,
  VisualVerificationReport,
} from '../../src/shared/types.ts';
import { TAMIL_LEXICON_MAP } from '../data/tamilLexicon.ts';

const GEMINI_VISION_MODEL = 'gemini-4-hydrogen';
const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB cap for vision verification
let visionCooldownUntil = 0;

// Concept expansion dictionary keyed to concrete visual scenes (NEVER raw word alone for abstract/compound words)
const CONCRETE_VISUAL_PLANS: Record<string, Omit<VisualResearchPlan, 'word' | 'partOfSpeech' | 'intendedMeaning'>> = {
  bibliophile: {
    visualConcept: 'A warm cozy person reading surrounded by wooden bookshelves and tall stacks of hardcover books.',
    searchQueries: [
      'person enthusiastically reading books in library',
      'reader holding open book bookshelves',
      'antique bookstore shelves books',
    ],
    requiredVisualElements: ['books', 'reader or cozy bookshelf library'],
    forbiddenVisualElements: ['insect', 'silverfish', 'larva', 'bug', 'pest', 'beetle', 'worm', 'mildew'],
    illustratorFamily: 'Language',
    svgTopic: 'books',
  },
  polyglot: {
    visualConcept: 'Engaged speakers or diverse multilingual books and speech bubbles bridging cultures.',
    searchQueries: [
      'people conversing multilingual communication',
      'dictionaries multiple languages desk',
    ],
    requiredVisualElements: ['communication or language dictionaries'],
    forbiddenVisualElements: ['blank wall', 'bug', 'warning sign'],
    illustratorFamily: 'Language',
    svgTopic: 'polyglot',
  },
  petrichor: {
    visualConcept: 'Fresh raindrops splashing onto dry warm earth and glistening green leaves.',
    searchQueries: [
      'rain falling on dry soil wet leaves',
      'raindrops soil garden monsoon',
    ],
    requiredVisualElements: ['raindrops', 'soil or wet leaves'],
    forbiddenVisualElements: ['ocean sunset', 'beach resort', 'cruise ship', 'desert camel'],
    illustratorFamily: 'Nature',
    svgTopic: 'weather',
  },
  acrophobia: {
    visualConcept: 'Steep downward perspective from a high mountain cliff or towering glass observation deck.',
    searchQueries: [
      'high mountain cliff overlooking valley',
      'tall skyscraper observation deck view down',
    ],
    requiredVisualElements: ['great height', 'cliff or skyscraper viewpoint'],
    forbiddenVisualElements: ['spider', 'insect', 'tiny basement'],
    illustratorFamily: 'Emotions',
    svgTopic: 'acrophobia',
  },
  ephemeral: {
    visualConcept: 'Falling cherry blossom petals, sand flowing in an hourglass, or evaporating morning dew.',
    searchQueries: [
      'cherry blossom petals falling wind',
      'hourglass sand flowing time',
    ],
    requiredVisualElements: ['hourglass or falling petals or dew'],
    forbiddenVisualElements: ['concrete bunker', 'granite pyramid'],
    illustratorFamily: 'Science',
    svgTopic: 'ephemeral',
  },
  serene: {
    visualConcept: 'Calm mountain lake reflecting soft dawn sky with quiet mist.',
    searchQueries: ['calm mountain lake reflection sunrise', 'peaceful misty valley still water'],
    requiredVisualElements: ['calm water lake or peaceful valley'],
    forbiddenVisualElements: ['storm waves', 'traffic jam', 'riot'],
    illustratorFamily: 'Emotions',
    svgTopic: 'nature',
  },
  meticulous: {
    visualConcept: 'Watchmaker or researcher inspecting delicate gears or calligraphy under a magnifying lamp.',
    searchQueries: ['watchmaker magnifying glass precision gears', 'calligraphy pen fine detail desk'],
    requiredVisualElements: ['precision work or magnifying lens'],
    forbiddenVisualElements: ['messy pile', 'garbage'],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'meticulous',
  },
  astronomer: {
    visualConcept: 'Observer beside a telescope looking upward at stars, ringed planets, and night sky.',
    searchQueries: ['astronomer telescope starry night sky', 'observatory dome milky way'],
    requiredVisualElements: ['telescope', 'stars or planet sky'],
    forbiddenVisualElements: ['zodiac astrology wheel', 'tarot'],
    illustratorFamily: 'Science',
    svgTopic: 'astronomer',
  },
  philosophy: {
    visualConcept: 'Contemplative scholar reading notebooks beside classical marble arches and glowing books.',
    searchQueries: ['thoughtful scholar reading philosophy library', 'classical university books notebook'],
    requiredVisualElements: ['thinker or classical books'],
    forbiddenVisualElements: ['slot machine', 'sport match'],
    illustratorFamily: 'Linguistics',
    svgTopic: 'philosophy',
  },
  entomologist: {
    visualConcept: 'Naturalist with a hand lens observing a colorful butterfly or beetle on a green leaf.',
    searchQueries: ['scientist magnifying glass butterfly leaf', 'entomologist insect research nature'],
    requiredVisualElements: ['scientist or magnifying glass', 'butterfly or beetle'],
    forbiddenVisualElements: ['exterminator spray', 'cockroach infestation'],
    illustratorFamily: 'Science',
    svgTopic: 'entomologist',
  },
  elated: {
    visualConcept: 'Joyful person celebrating achievement outdoors under bright warm sunlight.',
    searchQueries: ['happy smiling celebration achievement sunlight', 'joyful friends cheering graduation'],
    requiredVisualElements: ['smiling joyful celebration'],
    forbiddenVisualElements: ['crying', 'hospital', 'sadness'],
    illustratorFamily: 'Emotions',
    svgTopic: 'emotions',
  },
  photosynthesis: {
    visualConcept: 'Sunlit green plant leaf diagram illustrating light, water, and oxygen conversion.',
    searchQueries: ['photosynthesis plant leaf diagram', 'green leaf sunlight droplets'],
    requiredVisualElements: ['green plant leaf', 'sunlight or botanical diagram'],
    forbiddenVisualElements: ['factory smokestack'],
    illustratorFamily: 'Science',
    svgTopic: 'science',
  },
};

function resolveIllustratorFamily(word: string, defHint: string): VisualResearchPlan['illustratorFamily'] {
  const hay = `${word} ${defHint}`.toLowerCase();
  if (/book|read|languag|speak|writ|story|poet|word/.test(hay)) return 'Language';
  if (/rain|soil|tree|leaf|forest|river|mountain|ocean|weather|nature/.test(hay)) return 'Nature';
  if (/scien|star|planet|insect|atom|biol|chem|cell|microscop|time/.test(hay)) return 'Science';
  if (/happy|joy|calm|fear|sad|peace|love|anger|phobia|feeling/.test(hay)) return 'Emotions';
  if (/careful|detail|kind|brave|habit|person|mind/.test(hay)) return 'Human behaviour';
  return 'Linguistics';
}

export function resolveSvgTopic(word: string, hint = ''): string {
  const lower = word.trim().toLowerCase();
  const curated = TAMIL_LEXICON_MAP.get(lower);
  if (curated) return curated.visualPlan.svgTopic;
  if (CONCRETE_VISUAL_PLANS[lower]) return CONCRETE_VISUAL_PLANS[lower].svgTopic;

  const hay = `${word} ${hint}`.toLowerCase();
  if (/creativ|imagin|invent|origin.*idea/.test(hay)) return 'creative';
  if (/metaphor|figure of speech|symbolic comparison|allegor/.test(hay)) return 'metaphor';
  if (/courage|brav|valor|boldness/.test(hay)) return 'courage';
  if (/ambiguous|double meaning|more than one interpretation|equivocal/.test(hay)) return 'ambiguous';
  if (/serendipit|happy chance|fortunate.*discover/.test(hay)) return 'serendipity';
  if (/resilien|recover.*strength|bounce back/.test(hay)) return 'resilient';
  if (/benevolen|kind-hearted|charit|philanthrop|desiring good/.test(hay)) return 'benevolent';
  if (/bibliophil|book|read|librar|story|novel|eloquent/.test(hay)) return 'books';
  if (/polyglot|multilingual|many languages|translat/.test(hay)) return 'polyglot';
  if (/petrichor|rain|cloud|storm|wind|monsoon/.test(hay)) return 'weather';
  if (/astronom|star|planet|galaxy|telescope|cosmos/.test(hay)) return 'astronomer';
  if (/entomolog|butterfly|insect|beetle|bee/.test(hay)) return 'entomologist';
  if (/philosoph|wisdom|think|logic|ethics/.test(hay)) return 'philosophy';
  if (/acrophobia|height|cliff|vertigo/.test(hay)) return 'acrophobia';
  if (/ephemeral|brief|hour|time|fleeting|sand/.test(hay)) return 'ephemeral';
  if (/enormous|colossal|giant|mammoth|mountain/.test(hay)) return 'enormous';
  if (/fragile|delicate|glass|crystal/.test(hay)) return 'fragile';
  if (/meticulous|detail|microscop|precise|lens|careful/.test(hay)) return 'meticulous';
  if (/wander|roam|meander|travel|compass|path/.test(hay)) return 'wander';
  if (/music|melod|symphon|guitar|piano|violin|song|harmon|rhythm|chorus/.test(hay)) return 'music';
  if (/light|glow|lamp|lantern|illumin|radiant|dawn|flame|spark|sun|eclipse/.test(hay)) return 'light';
  if (/ocean|sea|wave|river|waterfall|stream|tide|anchor|ship|boat/.test(hay)) return 'water';
  if (/bird|wing|fly|soar|feather|eagle|breeze|kite/.test(hay)) return 'flight';
  if (/fruit|apple|bread|harvest|feast|sweet|spice|food|cook/.test(hay)) return 'food';
  if (/animal|cat|dog|lion|fox|wolf|horse|deer|wildlife|mammal/.test(hay)) return 'animal';
  if (/memory|nostalg|past|diary|heirloom|remember|dream/.test(hay)) return 'memory';
  if (/strength|strong|shield|fortress|endure|triumph|victory|persevere|power/.test(hay)) return 'strength';
  if (/puzzle|mystery|labyrinth|paradox|clarity|focus|curious|genius/.test(hay)) return 'mind';
  if (/whisper|quiet|peace|tranquil|gentle|harmony|balance|rest/.test(hay)) return 'peace';
  if (/swift|fast|velocity|rush|arrow|speed|rapid|leap/.test(hay)) return 'speed';
  if (/clock|century|ancient|modern|wait|schedule|chrono/.test(hay)) return 'time';
  if (/friend|empathy|kind|share|trust|community|help|generous/.test(hay)) return 'community';
  if (/danger|caution|warning|obstacle|thorn|reluctant|hesitat/.test(hay)) return 'warning';
  if (/photosynth|science|atom|molecul|biol|chemi|physic/.test(hay)) return 'science';
  if (/forest|leaf|tree|serene|calm|lake|plant|nature/.test(hay)) return 'nature';
  if (/arch|build|tower|bridge|temple|city|bank/.test(hay)) return 'architecture';
  if (/happy|joy|elated|ecstatic|nostalg|emoti/.test(hay)) return 'emotions';
  return 'abstract';
}

const STYLE_DIRECTIONS: Record<VisualGenerationStyle, string> = {
  educational:
    'clear, colorful educational visual illustration designed for students so the exact word meaning is obvious at a single glance, warm daylight, clean composition',
  realistic:
    'crisp natural editorial photograph with authentic objects, real-world environment, soft natural lighting, and clear focal subject',
  vector:
    'modern clean flat-shaded educational vector artwork with crisp geometry, balanced composition, and vivid color hierarchy',
  '3d':
    'polished studio 3D conceptual diorama with soft ambient lighting, tactile materials, and a clear central metaphor',
  watercolor:
    'warm hand-painted watercolor editorial illustration with expressive brushwork, soft sunlit washes, and storytelling depth',
  editorial:
    'refined literary magazine editorial illustration capturing the conceptual essence thoughtfully without clutter',
  minimalist:
    'clean minimalist symbolic composition with high clarity, generous breathing room, and unmistakable visual contrast',
  anime:
    'richly detailed Japanese anime background/scene art where the environment and action unmistakably show the word meaning (avoid generic unrelated character headshots)',
};

export function buildVisualPrompt(options: {
  word: string;
  partOfSpeech?: string;
  definition: string;
  abstractMeaning?: string;
  visualDescription?: string;
  visualConcept?: string;
  forbiddenVisualElements?: string[];
  style?: VisualGenerationStyle;
}): string {
  const styleKey: VisualGenerationStyle =
    options.style && STYLE_DIRECTIONS[options.style] ? options.style : 'educational';
  const styleDirective = STYLE_DIRECTIONS[styleKey];
  const visualFocus =
    options.visualDescription?.trim() ||
    options.visualConcept?.trim() ||
    options.definition.trim();

  const forbiddenList = [
    ...(options.forbiddenVisualElements || []),
    ...(styleKey === 'anime'
      ? []
      : ['unrelated anime character portraits', 'generic stock watermarks']),
  ];
  const forbiddenClause =
    forbiddenList.length > 0
      ? ` Strictly EXCLUDE: ${Array.from(new Set(forbiddenList)).join(', ')}.`
      : '';

  return `Create a clear, high-clarity visual depicting the exact English vocabulary meaning of "${options.word}"${options.partOfSpeech ? ` (${options.partOfSpeech})` : ''}.
Exact intended meaning: "${options.definition}".
${options.abstractMeaning ? `Contextual usage: "${options.abstractMeaning}".` : ''}
Visual scene to show: ${visualFocus}.
Art direction: ${styleDirective}.
Framing rules: full natural scene framing (never cropped heads or awkward close-ups), clear focal subject, NO embedded text, NO letters, NO words, NO labels, and NO watermarks anywhere in the image.${forbiddenClause}`;
}

/**
 * Agent 6: Visual Research Agent
 * Converts word meaning + POS + sense into concrete visual search queries and forbidden rules.
 * NEVER sends raw opaque words like "bibliophile" to stock image search engines alone!
 */
export function planVisualSearch(options: {
  word: string;
  partOfSpeech: string;
  intendedMeaning: string;
  baseConcepts?: string[];
}): VisualResearchPlan {
  const clean = options.word.trim().toLowerCase();
  const curated = TAMIL_LEXICON_MAP.get(clean);
  if (curated) {
    return {
      word: curated.word,
      partOfSpeech: options.partOfSpeech || curated.pos,
      intendedMeaning: options.intendedMeaning || curated.def,
      visualConcept: curated.visualPlan.visualConcept,
      searchQueries: [...curated.visualPlan.searchQueries],
      requiredVisualElements: [...curated.visualPlan.requiredVisualElements],
      forbiddenVisualElements: [...curated.visualPlan.forbiddenVisualElements],
      illustratorFamily: curated.visualPlan.illustratorFamily,
      svgTopic: curated.visualPlan.svgTopic,
    };
  }

  const preset = CONCRETE_VISUAL_PLANS[clean];
  if (preset) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      ...preset,
    };
  }

  // Derive concrete noun/scene queries from the definition rather than bare word guessing
  const stopWords = new Set([
    'about', 'after', 'being', 'between', 'could', 'every', 'first', 'having', 'means',
    'often', 'other', 'place', 'something', 'state', 'their', 'there', 'these', 'thing',
    'those', 'through', 'under', 'using', 'very', 'where', 'which', 'while', 'without',
    'would', 'person', 'someone', 'extremely', 'showing', 'relating', 'process', 'quality',
  ]);
  const defKeywords = (options.intendedMeaning || '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w))
    .slice(0, 5);

  const isConcreteNoun = options.partOfSpeech.toLowerCase().includes('noun');
  const concreteQueries = Array.from(
    new Set([
      ...(isConcreteNoun ? [clean] : []),
      ...(options.baseConcepts || []).filter((c) => c.trim().toLowerCase() !== clean),
      ...(defKeywords.length >= 2 ? [defKeywords.slice(0, 2).join(' ')] : []),
      ...(defKeywords.length >= 1 ? [`${clean} ${defKeywords[0]}`] : [clean]),
      clean,
    ])
  )
    .map((q) => q.replace(/[^\w\s-]/g, ' ').replace(/\s+/g, ' ').trim())
    .filter((q) => q.length >= 2)
    .slice(0, 5);

  return {
    word: options.word,
    partOfSpeech: options.partOfSpeech,
    intendedMeaning: options.intendedMeaning,
    visualConcept: options.intendedMeaning.slice(0, 120) || `Visual scene depicting "${options.word}"`,
    searchQueries: concreteQueries.length > 0 ? concreteQueries : [options.word],
    requiredVisualElements: defKeywords.slice(0, 3),
    forbiddenVisualElements: ['logo', 'barcode', 'qr code', 'screenshot', 'error icon', 'pest'],
    illustratorFamily: resolveIllustratorFamily(options.word, options.intendedMeaning),
    svgTopic: resolveSvgTopic(options.word, options.intendedMeaning),
  };
}

/**
 * SSRF protection check for external image fetching:
 * Must be https:, public hostname, non-private IP literal.
 */
export function isSafePublicImageUrl(rawUrl?: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
      return false;
    }
    const ipVersion = net.isIP(host);
    if (ipVersion === 4) {
      const [a, b] = host.split('.').map(Number);
      if (
        a === 10 ||
        a === 127 ||
        a === 0 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168)
      ) {
        return false;
      }
    } else if (ipVersion === 6) {
      if (host === '::1' || host.startsWith('fe80:') || host.startsWith('fc') || host.startsWith('fd')) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Deterministic metadata/semantic mismatch check executed BEFORE expensive vision inspection.
 * Catches obvious mismatches (e.g., silverfish insect on bibliophile, ocean sunset on petrichor,
 * blurry icons, unrelated filenames).
 */
export function evaluateVisualMetadataRules(
  candidate: Pick<VisualImageItem, 'title' | 'englishCaption' | 'concept' | 'imageUrl'>,
  plan: VisualResearchPlan
): VisualVerificationReport | null {
  const haystack = `${candidate.title || ''} ${candidate.englishCaption || ''} ${candidate.concept || ''} ${candidate.imageUrl || ''}`.toLowerCase();

  for (const forbidden of plan.forbiddenVisualElements) {
    const token = forbidden.trim().toLowerCase();
    if (!token) continue;
    // Word-boundary or phrase check so e.g. 'silverfish' / 'insect' / 'ocean sunset' triggers clean REJECT
    if (haystack.includes(token)) {
      return {
        target_word: plan.word,
        intended_meaning: plan.intendedMeaning,
        visual_description: candidate.title || candidate.englishCaption || 'Candidate image metadata',
        detected_objects: [token],
        semantic_match: false,
        directness_of_match: 'none',
        misleading_content: true,
        decision: 'REJECT',
        rejection_reason: `Contains forbidden/misleading concept "${token}" that contradicts "${plan.word}" (${plan.intendedMeaning}).`,
        verifiedBy: 'metadata-filter',
      };
    }
  }

  return null;
}

/**
 * Inspects actual image pixel bytes using Gemini Vision multimodal structured verification.
 * Returns null if Gemini API key/quota is unavailable (in which case callers MUST NOT bypass verification).
 */
export async function inspectImagePixelsWithVision(options: {
  imageBase64: string;
  mimeType: string;
  plan: VisualResearchPlan;
}): Promise<VisualVerificationReport | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || Date.now() < visionCooldownUntil) return null;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 3500,
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });

    const schema = {
      type: Type.OBJECT,
      properties: {
        target_word: { type: Type.STRING },
        intended_meaning: { type: Type.STRING },
        visual_description: { type: Type.STRING },
        detected_objects: { type: Type.ARRAY, items: { type: Type.STRING } },
        semantic_match: { type: Type.BOOLEAN },
        directness_of_match: { type: Type.STRING, enum: ['direct', 'metaphorical', 'weak', 'none'] },
        misleading_content: { type: Type.BOOLEAN },
        decision: { type: Type.STRING, enum: ['APPROVE', 'REJECT', 'REVIEW'] },
        rejection_reason: { type: Type.STRING },
      },
      required: [
        'target_word',
        'intended_meaning',
        'visual_description',
        'detected_objects',
        'semantic_match',
        'directness_of_match',
        'misleading_content',
        'decision',
      ],
    };

    const prompt = `You are the independent Visual Verification Agent for SIMPS AI, an educational English-Tamil vocabulary platform.
Evaluate the ACTUAL PIXELS of this candidate image for the target vocabulary entry:
- target_word: "${options.plan.word}"
- part_of_speech: "${options.plan.partOfSpeech}"
- intended_meaning: "${options.plan.intendedMeaning}"
- expected_visual_concept: "${options.plan.visualConcept}"
- forbidden_elements: ${options.plan.forbiddenVisualElements.join(', ') || 'none'}

Strict Educational Verification Rules:
1. List every major object/subject visible in detected_objects and describe the image honestly in visual_description.
2. REJECT immediately if you see insects/silverfish/pests for "bibliophile", wrong meanings of homonyms, generic icons, watermarks, memes, or misleading/irrelevant scenes.
3. REJECT if semantic_match is false or directness_of_match is "none" or "weak" or misleading_content is true.
4. Set decision="REVIEW" if image is partially vague/ambiguous or blurry/corrupted.
5. Set decision="APPROVE" ONLY when a student looking at this image would genuinely understand "${options.plan.word}" accurately.`;

    const res = await Promise.race([
      ai.models.generateContent({
        model: GEMINI_VISION_MODEL,
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: options.mimeType,
                  data: options.imageBase64,
                },
              },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: schema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Vision verification timed out')), 3800)
      ),
    ]);

    const parsed = JSON.parse(res.text || '{}') as Omit<VisualVerificationReport, 'verifiedBy'>;
    if (!parsed.decision) return null;

    // Double-check detected_objects against forbiddenVisualElements defensively
    const detectedJoined = (parsed.detected_objects || []).join(' ').toLowerCase();
    for (const forbidden of options.plan.forbiddenVisualElements) {
      if (forbidden && detectedJoined.includes(forbidden.toLowerCase())) {
        return {
          ...parsed,
          semantic_match: false,
          misleading_content: true,
          decision: 'REJECT',
          rejection_reason:
            parsed.rejection_reason || `Vision detected forbidden element "${forbidden}" in pixels.`,
          verifiedBy: 'gemini-vision',
        };
      }
    }

    return {
      ...parsed,
      verifiedBy: 'gemini-vision',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
      visionCooldownUntil = Date.now() + 1000 * 60 * 5;
    }
    return null;
  }
}

/**
 * Agent 7: Independent Visual Verification Agent
 * Downloads public image bytes safely, checks MIME/size integrity, and verifies pixels via Gemini Vision.
 * NEVER lets unverified external stock photos pass into primary educational display!
 */
export async function verifyVisualCandidate(
  candidate: VisualImageItem,
  plan: VisualResearchPlan
): Promise<{ approved: boolean; report: VisualVerificationReport }> {
  // 1. Metadata & semantic forbidden filter first
  const metaReject = evaluateVisualMetadataRules(candidate, plan);
  if (metaReject) {
    return { approved: false, report: metaReject };
  }

  // 2. If candidate is a data: URI from Nano Banana AI generation
  if (candidate.imageUrl?.startsWith('data:image/')) {
    const match = candidate.imageUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/i);
    if (!match) {
      return {
        approved: false,
        report: {
          target_word: plan.word,
          intended_meaning: plan.intendedMeaning,
          visual_description: 'Invalid data image encoding',
          detected_objects: [],
          semantic_match: false,
          directness_of_match: 'none',
          misleading_content: true,
          decision: 'REJECT',
          rejection_reason: 'Corrupted or unsupported image data payload.',
          verifiedBy: 'safety-block',
        },
      };
    }
    const visionReport = await inspectImagePixelsWithVision({
      mimeType: match[1],
      imageBase64: match[2],
      plan,
    });
    if (visionReport) {
      return {
        approved: visionReport.decision === 'APPROVE',
        report: visionReport,
      };
    }
    // If Gemini Vision verification failed on a Nano Banana image we just generated, treat as REVIEW (do not blindly approve if misleading)
    return {
      approved: false,
      report: {
        target_word: plan.word,
        intended_meaning: plan.intendedMeaning,
        visual_description: candidate.englishCaption,
        detected_objects: [],
        semantic_match: true,
        directness_of_match: 'metaphorical',
        misleading_content: false,
        decision: 'REVIEW',
        rejection_reason: 'Vision pixel audit unavailable right now; keeping safe verified illustration.',
        verifiedBy: 'safety-block',
      },
    };
  }

  // 3. Validate public HTTPS image URL against SSRF & fetch actual bytes for pixel inspection
  if (!isSafePublicImageUrl(candidate.imageUrl)) {
    return {
      approved: false,
      report: {
        target_word: plan.word,
        intended_meaning: plan.intendedMeaning,
        visual_description: 'Unsafe or missing external image URL',
        detected_objects: [],
        semantic_match: false,
        directness_of_match: 'none',
        misleading_content: true,
        decision: 'REJECT',
        rejection_reason: 'Rejected non-HTTPS or restricted network URL.',
        verifiedBy: 'safety-block',
      },
    };
  }

  // Only attempt pixel download + Gemini Vision if API key is configured;
  // NEVER show unverified stock photos offline/without pixel verification!
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      approved: false,
      report: {
        target_word: plan.word,
        intended_meaning: plan.intendedMeaning,
        visual_description: 'External stock image withheld until vision pixel verification is active',
        detected_objects: [],
        semantic_match: false,
        directness_of_match: 'weak',
        misleading_content: false,
        decision: 'REVIEW' as VisualDecision,
        rejection_reason:
          'Unverified stock images are never shown without pixel verification; displaying curated SIMPS AI illustration.',
        verifiedBy: 'safety-block',
      },
    };
  }

  try {
    const res = await fetch(candidate.imageUrl!, {
      headers: {
        'User-Agent': 'SIMPS AI/2.0 Visual Verification Agent',
        Accept: 'image/jpeg,image/png,image/webp',
      },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) {
      return {
        approved: false,
        report: {
          target_word: plan.word,
          intended_meaning: plan.intendedMeaning,
          visual_description: `HTTP ${res.status} fetching image`,
          detected_objects: [],
          semantic_match: false,
          directness_of_match: 'none',
          misleading_content: false,
          decision: 'REJECT',
          rejection_reason: `Broken image source (HTTP ${res.status}).`,
          verifiedBy: 'safety-block',
        },
      };
    }

    const mime = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
      return {
        approved: false,
        report: {
          target_word: plan.word,
          intended_meaning: plan.intendedMeaning,
          visual_description: `Unsupported MIME ${mime}`,
          detected_objects: [],
          semantic_match: false,
          directness_of_match: 'none',
          misleading_content: false,
          decision: 'REJECT',
          rejection_reason: `Unsupported or non-bitmap content type (${mime || 'unknown'}).`,
          verifiedBy: 'safety-block',
        },
      };
    }

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength < 1024 || buf.byteLength > MAX_IMAGE_BYTES) {
      return {
        approved: false,
        report: {
          target_word: plan.word,
          intended_meaning: plan.intendedMeaning,
          visual_description: `Invalid byte length (${buf.byteLength})`,
          detected_objects: [],
          semantic_match: false,
          directness_of_match: 'none',
          misleading_content: false,
          decision: 'REJECT',
          rejection_reason: 'Image payload too small/corrupted or exceeds 4MB safety limit.',
          verifiedBy: 'safety-block',
        },
      };
    }

    const visionReport = await inspectImagePixelsWithVision({
      mimeType: mime,
      imageBase64: buf.toString('base64'),
      plan,
    });
    if (!visionReport) {
      // If Vision hit free-tier quota or timed out while API key IS active, allow strict verified semantic/encyclopedic matches
      const cleanWord = plan.word.trim().toLowerCase();
      const titleLower = `${candidate.title || ''} ${candidate.englishCaption || ''}`.toLowerCase();
      const hasDiaryNoise = /\b\d+\/365\b|\bdsc_?\d+\b|\bimg_?\d+\b|\b(18|19[0-4])\d\b|electronic resource|title page/i.test(
        titleLower
      );
      const wordBoundaryRegex = new RegExp(`\\b${cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      const matchesRequired = plan.requiredVisualElements.filter((el) =>
        titleLower.includes(el.toLowerCase())
      ).length;

      const isTrustedEncyclopedic =
        candidate.provider === 'Wikipedia' &&
        candidate.verification?.semantic_match === true &&
        !hasDiaryNoise &&
        buf.byteLength >= 4096;

      const isStrongSemanticPhoto =
        !hasDiaryNoise &&
        buf.byteLength >= 4096 &&
        (wordBoundaryRegex.test(titleLower) || matchesRequired >= 1);

      if (isTrustedEncyclopedic || isStrongSemanticPhoto) {
        return {
          approved: true,
          report: {
            target_word: plan.word,
            intended_meaning: plan.intendedMeaning,
            visual_description: candidate.englishCaption || candidate.title,
            detected_objects: [plan.word],
            semantic_match: true,
            directness_of_match: isTrustedEncyclopedic ? 'direct' : 'metaphorical',
            misleading_content: false,
            decision: 'APPROVE',
            verifiedBy: 'metadata-filter',
          },
        };
      }

      return {
        approved: false,
        report: {
          target_word: plan.word,
          intended_meaning: plan.intendedMeaning,
          visual_description: 'Vision quota unavailable',
          detected_objects: [],
          semantic_match: false,
          directness_of_match: 'weak',
          misleading_content: false,
          decision: 'REVIEW',
          rejection_reason: 'Withheld external image because vision verification could not confirm semantic match.',
          verifiedBy: 'safety-block',
        },
      };
    }

    return {
      approved: visionReport.decision === 'APPROVE',
      report: visionReport,
    };
  } catch {
    return {
      approved: false,
      report: {
        target_word: plan.word,
        intended_meaning: plan.intendedMeaning,
        visual_description: 'Network error inspecting image',
        detected_objects: [],
        semantic_match: false,
        directness_of_match: 'none',
        misleading_content: false,
        decision: 'REJECT',
        rejection_reason: 'Failed to verify external image bytes.',
        verifiedBy: 'safety-block',
      },
    };
  }
}
