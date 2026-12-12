import type { MultipleMeaningItem, PosDefinitionGroup } from '../src/shared/types.ts';

export interface ContextExtractionResult {
  word: string;
  expectedPos?: 'noun' | 'verb' | 'adjective' | 'adverb';
  contextClue: string;
  domainLabel: string;
  matchReason: string;
}

interface PolysemousDomainRule {
  lemma: string;
  forms: string[];
  domains: {
    domainLabel: string;
    expectedPos: 'noun' | 'verb' | 'adjective';
    triggerWords: string[];
    senseKeywords: string;
    reasonTemplate: string;
  }[];
}

const POLYSEMOUS_RULES: PolysemousDomainRule[] = [
  {
    lemma: 'bank',
    forms: ['bank', 'banks', 'banked', 'banking'],
    domains: [
      {
        domainLabel: 'Nature & Geography',
        expectedPos: 'noun',
        triggerWords: ['river', 'stream', 'creek', 'water', 'muddy', 'grassy', 'shore', 'lake', 'pond', 'sat', 'walked', 'along', 'canal', 'sand'],
        senseKeywords: 'sloping land river water shore stream edge',
        reasonTemplate: 'Sentence refers to water/land ("river", "shore", etc.), selecting the riverside land sense of "bank".',
      },
      {
        domainLabel: 'Finance & Banking',
        expectedPos: 'noun',
        triggerWords: ['money', 'account', 'deposit', 'withdraw', 'loan', 'cash', 'check', 'cheque', 'teller', 'branch', 'savings', 'vault', 'credit', 'card', 'balance', 'atm', 'finance', 'financial'],
        senseKeywords: 'financial institution money deposit account savings',
        reasonTemplate: 'Sentence mentions financial terms, selecting the financial institution sense of "bank".',
      },
      {
        domainLabel: 'Aviation & Turning',
        expectedPos: 'verb',
        triggerWords: ['plane', 'aircraft', 'pilot', 'turn', 'steeply', 'tilt', 'wing', 'slope'],
        senseKeywords: 'tilt turn sideways aircraft slope',
        reasonTemplate: 'Sentence describes tilting/turning movement, selecting the aviation/movement sense of "bank".',
      },
    ],
  },
  {
    lemma: 'run',
    forms: ['run', 'runs', 'ran', 'running'],
    domains: [
      {
        domainLabel: 'Business & Management',
        expectedPos: 'verb',
        triggerWords: ['business', 'company', 'bakery', 'shop', 'store', 'restaurant', 'school', 'team', 'department', 'startup', 'cafe', 'family', 'organization', 'factory', 'clinic', 'project', 'hotel'],
        senseKeywords: 'manage direct be in charge of organize business shop bakery company',
        reasonTemplate: 'Sentence pairs "run" with an organization/business, selecting the "manage or direct" meaning.',
      },
      {
        domainLabel: 'Technology & Operations',
        expectedPos: 'verb',
        triggerWords: ['machine', 'software', 'program', 'app', 'code', 'script', 'engine', 'motor', 'car', 'diagnostics', 'test', 'system', 'computer', 'server', 'algorithm', 'device', 'washing'],
        senseKeywords: 'operate function execute machine software engine computer system',
        reasonTemplate: 'Sentence pairs "run" with a machine or software, selecting the "operate or execute" meaning.',
      },
      {
        domainLabel: 'Physical Movement',
        expectedPos: 'verb',
        triggerWords: ['miles', 'kilometers', 'km', 'morning', 'fast', 'quick', 'quickly', 'race', 'marathon', 'track', 'park', 'sprint', 'jog', 'late', 'bus', 'feet', 'park'],
        senseKeywords: 'move swiftly on foot sprint race jog',
        reasonTemplate: 'Sentence describes physical speed or distance, selecting the "move quickly on foot" meaning.',
      },
    ],
  },
  {
    lemma: 'bat',
    forms: ['bat', 'bats', 'batted', 'batting'],
    domains: [
      {
        domainLabel: 'Sports & Equipment',
        expectedPos: 'noun',
        triggerWords: ['cricket', 'baseball', 'ball', 'wooden', 'swing', 'swung', 'hit', 'struck', 'pitcher', 'bowler', 'inning', 'stadium', 'match', 'club'],
        senseKeywords: 'wooden implement hit ball cricket baseball sport',
        reasonTemplate: 'Sentence mentions sports equipment or hitting a ball, selecting the sports equipment sense of "bat".',
      },
      {
        domainLabel: 'Nature & Wildlife',
        expectedPos: 'noun',
        triggerWords: ['fly', 'flew', 'flying', 'cave', 'night', 'dusk', 'wings', 'nocturnal', 'echolocation', 'mammal', 'hang', 'upside', 'dark'],
        senseKeywords: 'nocturnal flying mammal wings cave animal',
        reasonTemplate: 'Sentence describes flight/night/cave wildlife, selecting the nocturnal flying mammal sense of "bat".',
      },
    ],
  },
  {
    lemma: 'light',
    forms: ['light', 'lights', 'lit', 'lighted', 'lighter', 'lightest'],
    domains: [
      {
        domainLabel: 'Weight & Density',
        expectedPos: 'adjective',
        triggerWords: ['weight', 'heavy', 'kg', 'kilogram', 'bag', 'suitcase', 'box', 'feather', 'carry', 'lift', 'portable', 'backpack', 'parcel', 'load'],
        senseKeywords: 'little weight easy lift not heavy',
        reasonTemplate: 'Sentence refers to weight or carrying an object, selecting the "low in weight" sense of "light".',
      },
      {
        domainLabel: 'Illumination & Physics',
        expectedPos: 'noun',
        triggerWords: ['sun', 'lamp', 'bulb', 'bright', 'dark', 'shadow', 'shine', 'switch', 'turn', 'candle', 'glow', 'beam', 'room', 'window', 'ray'],
        senseKeywords: 'natural agent brightness visible illuminate lamp sun',
        reasonTemplate: 'Sentence refers to brightness or lamps, selecting the illumination sense of "light".',
      },
    ],
  },
  {
    lemma: 'spring',
    forms: ['spring', 'springs', 'sprang', 'sprung'],
    domains: [
      {
        domainLabel: 'Seasons & Calendar',
        expectedPos: 'noun',
        triggerWords: ['season', 'flowers', 'bloom', 'blossom', 'winter', 'summer', 'autumn', 'april', 'march', 'warm', 'weather'],
        senseKeywords: 'season winter summer blossoms bloom',
        reasonTemplate: 'Sentence mentions seasonal cues, selecting the season sense of "spring".',
      },
      {
        domainLabel: 'Mechanics & Physics',
        expectedPos: 'noun',
        triggerWords: ['coil', 'metal', 'mattress', 'bounce', 'elastic', 'watch', 'clock', 'compressed', 'broken', 'steel', 'mechanism'],
        senseKeywords: 'elastic metal coil bounce mechanism',
        reasonTemplate: 'Sentence mentions mechanical coils, selecting the elastic metal coil sense of "spring".',
      },
      {
        domainLabel: 'Water & Nature',
        expectedPos: 'noun',
        triggerWords: ['water', 'mineral', 'hot', 'natural', 'underground', 'mountain', 'bubbling', 'fresh'],
        senseKeywords: 'source water flowing ground natural',
        reasonTemplate: 'Sentence refers to natural water sources, selecting the natural water spring sense.',
      },
    ],
  },
  {
    lemma: 'match',
    forms: ['match', 'matches', 'matched', 'matching'],
    domains: [
      {
        domainLabel: 'Sports & Competition',
        expectedPos: 'noun',
        triggerWords: ['cricket', 'football', 'tennis', 'win', 'won', 'lost', 'team', 'score', 'final', 'tournament', 'stadium'],
        senseKeywords: 'contest game sport team competition',
        reasonTemplate: 'Sentence references sports competition, selecting the game/contest sense of "match".',
      },
      {
        domainLabel: 'Fire & Everyday Objects',
        expectedPos: 'noun',
        triggerWords: ['strike', 'struck', 'flame', 'candle', 'fire', 'stove', 'burn', 'box', 'stick', 'light'],
        senseKeywords: 'slender piece wood flame ignite candle',
        reasonTemplate: 'Sentence refers to igniting fire or candles, selecting the wooden fire-stick sense of "match".',
      },
    ],
  },
];

const CONTEXT_STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'near', 'from', 'this', 'that', 'into', 'onto', 'over', 'under',
  'about', 'after', 'before', 'word', 'meaning', 'use', 'used', 'example', 'what', 'does', 'mean',
  'she', 'her', 'his', 'him', 'they', 'their', 'was', 'were', 'are', 'have', 'has', 'had',
]);

/**
 * Inspects multi-word queries or full sentences to detect polysemous headwords
 * and determine the most likely meaning/part-of-speech from surrounding words.
 */
export function extractContextualDisambiguation(rawQuery: string): ContextExtractionResult | null {
  const q = rawQuery.trim();
  if (!q || !/\s/.test(q)) return null;
  const lower = q.toLowerCase();
  const tokens = lower.split(/[^a-z'-]+/).filter(Boolean);

  // 1. Explicit parenthetical / colon / prepositional context syntax:
  // e.g., "bank by the river", "bank (financial)", "run: manage a business"
  const explicitPatterns = [
    /^["']?([a-zA-Z'-]{2,32})["']?\s+(?:by\s+the|near\s+the|in\s+the|on\s+the|in\s+a|for|of|as\s+a|as\s+an|in)\s+(.+)$/i,
    /^["']?([a-zA-Z'-]{2,32})["']?\s*\(([^)]+)\)$/i,
    /^["']?([a-zA-Z'-]{2,32})["']?\s*[:\-–—]\s*(.+)$/i,
    /^(?:meaning\s+of\s+)?["']?([a-zA-Z'-]{2,32})["']?\s+in\s+["'](.+)["']\s*\??$/i,
  ];

  for (const pat of explicitPatterns) {
    const m = q.match(pat);
    if (m?.[1] && m?.[2]) {
      const target = m[1].trim().toLowerCase();
      const clue = m[2].trim();
      const rule = POLYSEMOUS_RULES.find((r) => r.forms.includes(target));
      if (rule) {
        const clueTokens = new Set(clue.toLowerCase().split(/[^a-z]+/).filter(Boolean));
        let bestDomain = rule.domains[0];
        let bestScore = -1;
        for (const d of rule.domains) {
          const hits = d.triggerWords.filter((t) => clueTokens.has(t) || clue.toLowerCase().includes(t)).length;
          if (hits > bestScore) {
            bestScore = hits;
            bestDomain = d;
          }
        }
        if (bestScore > 0) {
          return {
            word: rule.lemma,
            expectedPos: bestDomain.expectedPos,
            contextClue: bestDomain.senseKeywords,
            domainLabel: bestDomain.domainLabel,
            matchReason: bestDomain.reasonTemplate,
          };
        }
      }
      if (
        ['river', 'water', 'stream', 'financial', 'money', 'account', 'cricket', 'baseball', 'night', 'cave', 'fly', 'candle', 'lamp', 'weight', 'heavy', 'academic', 'business', 'scientific', 'slang', 'casual', 'formal', 'legal', 'medical', 'literary', 'bakery', 'machine', 'software'].some(
          (k) => clue.toLowerCase().includes(k)
        )
      ) {
        return {
          word: m[1].trim(),
          contextClue: clue,
          domainLabel: clue,
          matchReason: `Contextual meaning selected from your clue ("${clue}").`,
        };
      }
    }
  }

  // 2. Fixed 2-word context collocations ("bank account", "river bank", "run a business", "cricket bat")
  if (/^bank\s+account$/i.test(q)) {
    return {
      word: 'bank',
      expectedPos: 'noun',
      contextClue: 'financial institution money account savings',
      domainLabel: 'Finance & Banking',
      matchReason: 'Recognized "bank account" as the financial institution sense of "bank".',
    };
  }
  if (/^river\s+bank$/i.test(q)) {
    return {
      word: 'bank',
      expectedPos: 'noun',
      contextClue: 'sloping land river water shore edge',
      domainLabel: 'Nature & Geography',
      matchReason: 'Recognized "river bank" as the riverside land sense of "bank".',
    };
  }

  // 3. Full-sentence polysemy analysis ("He runs a small bakery", "She deposited money at the bank")
  if (tokens.length >= 3) {
    const tokenSet = new Set(tokens);
    let bestMatch: { score: number; result: ContextExtractionResult } | null = null;

    for (const rule of POLYSEMOUS_RULES) {
      const formIdx = tokens.findIndex((t) => rule.forms.includes(t));
      if (formIdx === -1) continue;

      const prevToken = formIdx > 0 ? tokens[formIdx - 1] : '';
      for (const dom of rule.domains) {
        let score = 0;
        for (const trig of dom.triggerWords) {
          if (tokenSet.has(trig)) score += 3;
        }
        // Grammatical cue: determiner before word strongly hints noun; modal/infinitive "to" hints verb
        if (dom.expectedPos === 'noun' && ['a', 'an', 'the', 'my', 'his', 'her', 'this', 'that'].includes(prevToken)) {
          score += 1;
        }
        if (dom.expectedPos === 'verb' && ['to', 'will', 'can', 'should', 'must', 'he', 'she', 'they', 'we'].includes(prevToken)) {
          score += 1;
        }
        if (score >= 3 && (!bestMatch || score > bestMatch.score)) {
          bestMatch = {
            score,
            result: {
              word: rule.lemma,
              expectedPos: dom.expectedPos,
              contextClue: dom.senseKeywords,
              domainLabel: dom.domainLabel,
              matchReason: dom.reasonTemplate,
            },
          };
        }
      }
    }

    if (bestMatch) {
      return bestMatch.result;
    }
  }

  return null;
}

/**
 * Ranks distinct dictionary senses strictly by contextual clue & POS relevance
 * and ensures unrelated senses are never merged together.
 */
export function prioritizeContextualSenses(
  multipleMeanings: MultipleMeaningItem[],
  contextClue?: string,
  expectedPos?: string
): {
  matchedSense: MultipleMeaningItem | null;
  orderedMeanings: MultipleMeaningItem[];
} {
  if (!multipleMeanings.length || (!contextClue && !expectedPos)) {
    return { matchedSense: null, orderedMeanings: multipleMeanings };
  }

  const clueTokens = (contextClue || '')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((t) => t.length >= 3 && !CONTEXT_STOPWORDS.has(t));

  const scored = multipleMeanings.map((sense, index) => {
    const defText = sense.englishMeaning.toLowerCase();
    const labelText = sense.senseLabel.toLowerCase();
    const exText = (sense.example || '').toLowerCase();
    const posText = (sense.partOfSpeech || '').toLowerCase();
    let score = 0;

    if (expectedPos && posText.includes(expectedPos.toLowerCase())) {
      score += 4;
    }
    for (const token of clueTokens) {
      if (labelText.includes(token)) score += 3;
      if (defText.includes(token)) score += 3;
      if (exText.includes(token)) score += 2;
    }
    return { sense, score, index };
  });

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  const top = scored[0];
  if (!top || top.score <= 0) {
    return { matchedSense: null, orderedMeanings: multipleMeanings };
  }

  return {
    matchedSense: top.sense,
    orderedMeanings: scored.map((s) => s.sense),
  };
}

export function reorderPosGroupsByContext(
  groups: PosDefinitionGroup[],
  expectedPos?: string
): PosDefinitionGroup[] {
  if (!expectedPos || groups.length <= 1) return groups;
  const target = expectedPos.toLowerCase();
  const idx = groups.findIndex((g) => g.partOfSpeech.toLowerCase() === target);
  if (idx <= 0) return groups;
  return [groups[idx], ...groups.filter((_, i) => i !== idx)];
}
