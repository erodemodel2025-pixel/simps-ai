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
        triggerWords: ['water', 'mineral', 'hot', 'natural', 'underground', 'mountain', 'bubbling', 'bubbled', 'fresh', 'stream'],
        senseKeywords: 'source water flowing ground natural underground',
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
  {
    lemma: 'book',
    forms: ['book', 'books', 'booked', 'booking'],
    domains: [
      {
        domainLabel: 'Travel & Reservations',
        expectedPos: 'verb',
        triggerWords: ['ticket', 'flight', 'hotel', 'room', 'seat', 'table', 'train', 'trip', 'holiday', 'early', 'reserve', 'online', 'appointment'],
        senseKeywords: 'reserve arrange ticket flight hotel seat',
        reasonTemplate: 'Sentence refers to travel or appointments, selecting the "reserve in advance" verb sense of "book".',
      },
      {
        domainLabel: 'Reading & Literature',
        expectedPos: 'noun',
        triggerWords: ['read', 'reading', 'page', 'pages', 'chapter', 'library', 'author', 'novel', 'cover', 'shelf', 'published', 'borrow', 'story'],
        senseKeywords: 'written printed pages bound cover reading library',
        reasonTemplate: 'Sentence mentions reading or pages, selecting the printed work sense of "book".',
      },
    ],
  },
  {
    lemma: 'watch',
    forms: ['watch', 'watches', 'watched', 'watching'],
    domains: [
      {
        domainLabel: 'Timepieces & Accessories',
        expectedPos: 'noun',
        triggerWords: ['wrist', 'strap', 'battery', 'clock', 'timepiece', 'dial', 'rolex', 'broke', 'stopped', 'gold', 'silver', 'wore', 'wearing'],
        senseKeywords: 'small timepiece worn wrist strap',
        reasonTemplate: 'Sentence mentions wrist or clock cues, selecting the wrist timepiece sense of "watch".',
      },
      {
        domainLabel: 'Observation & Media',
        expectedPos: 'verb',
        triggerWords: ['movie', 'film', 'match', 'game', 'news', 'closely', 'children', 'stars', 'birds', 'television', 'tv', 'video', 'carefully'],
        senseKeywords: 'look at observe attentively screen movie',
        reasonTemplate: 'Sentence describes looking attentively at something, selecting the "observe" verb sense of "watch".',
      },
    ],
  },
  {
    lemma: 'bear',
    forms: ['bear', 'bears', 'bore', 'borne', 'bearing'],
    domains: [
      {
        domainLabel: 'Nature & Wildlife',
        expectedPos: 'noun',
        triggerWords: ['polar', 'grizzly', 'forest', 'woods', 'cub', 'honey', 'cave', 'hibernate', 'fur', 'wild', 'zoo', 'claws'],
        senseKeywords: 'large heavy mammal thick fur forest',
        reasonTemplate: 'Sentence describes wildlife habitats, selecting the wild animal sense of "bear".',
      },
      {
        domainLabel: 'Responsibility & Endurance',
        expectedPos: 'verb',
        triggerWords: ['pain', 'weight', 'cost', 'responsibility', 'burden', 'mind', 'fruit', 'witness', 'pressure', 'hardship', 'cannot', 'couldnt'],
        senseKeywords: 'endure carry support tolerate weight responsibility',
        reasonTemplate: 'Sentence refers to hardship, cost, or weight, selecting the "endure or carry" verb sense of "bear".',
      },
    ],
  },
  {
    lemma: 'bark',
    forms: ['bark', 'barks', 'barked', 'barking'],
    domains: [
      {
        domainLabel: 'Botany & Trees',
        expectedPos: 'noun',
        triggerWords: ['tree', 'oak', 'pine', 'trunk', 'wood', 'rough', 'cinnamon', 'peel', 'peeling', 'forest', 'stem', 'protects', 'branches', 'outer'],
        senseKeywords: 'tough protective outer covering tree trunk stems branches wood',
        reasonTemplate: 'Sentence refers to trees or trunks, selecting the outer tree layer sense of "bark".',
      },
      {
        domainLabel: 'Animals & Sound',
        expectedPos: 'verb',
        triggerWords: ['dog', 'puppy', 'loudly', 'stranger', 'gate', 'night', 'hound', 'dogs', 'noise', 'mail', 'heard'],
        senseKeywords: 'short loud explosive sound dog cry',
        reasonTemplate: 'Sentence refers to a dog or loud sound, selecting the dog sound sense of "bark".',
      },
    ],
  },
  {
    lemma: 'crane',
    forms: ['crane', 'cranes', 'craned', 'craning'],
    domains: [
      {
        domainLabel: 'Construction & Engineering',
        expectedPos: 'noun',
        triggerWords: ['construction', 'steel', 'beam', 'lift', 'building', 'site', 'tower', 'cargo', 'port', 'heavy', 'operator'],
        senseKeywords: 'tall machine lift heavy objects construction',
        reasonTemplate: 'Sentence describes heavy lifting at a site, selecting the construction machine sense of "crane".',
      },
      {
        domainLabel: 'Nature & Birds',
        expectedPos: 'noun',
        triggerWords: ['bird', 'wetland', 'marsh', 'lake', 'wings', 'migratory', 'neck', 'feathers', 'flock', 'legs'],
        senseKeywords: 'tall long-legged bird wetland feathers',
        reasonTemplate: 'Sentence mentions birds or wetlands, selecting the long-legged bird sense of "crane".',
      },
    ],
  },
  {
    lemma: 'scale',
    forms: ['scale', 'scales', 'scaled', 'scaling'],
    domains: [
      {
        domainLabel: 'Measurement & Weight',
        expectedPos: 'noun',
        triggerWords: ['weight', 'weigh', 'grams', 'kilograms', 'kitchen', 'bathroom', 'balance', 'measure', 'chart', 'map', 'ratio', 'large'],
        senseKeywords: 'instrument weighing measure extent ratio map',
        reasonTemplate: 'Sentence refers to weight or measurement, selecting the weighing/measurement sense of "scale".',
      },
      {
        domainLabel: 'Nature & Biology',
        expectedPos: 'noun',
        triggerWords: ['fish', 'snake', 'reptile', 'dragon', 'skin', 'shiny', 'fins', 'protective', 'plates'],
        senseKeywords: 'small thin horny bony plate skin fish reptile',
        reasonTemplate: 'Sentence refers to fish or reptile skin, selecting the biological plate sense of "scale".',
      },
      {
        domainLabel: 'Climbing & Mountaineering',
        expectedPos: 'verb',
        triggerWords: ['mountain', 'wall', 'cliff', 'peak', 'summit', 'ladder', 'fence', 'heights'],
        senseKeywords: 'climb up reach summit cliff mountain',
        reasonTemplate: 'Sentence describes climbing heights, selecting the "climb up" verb sense of "scale".',
      },
    ],
  },
  {
    lemma: 'date',
    forms: ['date', 'dates', 'dated', 'dating'],
    domains: [
      {
        domainLabel: 'Food & Botany',
        expectedPos: 'noun',
        triggerWords: ['palm', 'sweet', 'fruit', 'dried', 'syrup', 'dessert', 'eat', 'ate', 'nuts', 'ramadan'],
        senseKeywords: 'sweet dark brown fruit palm tree',
        reasonTemplate: 'Sentence mentions fruit or palm trees, selecting the edible sweet fruit sense of "date".',
      },
      {
        domainLabel: 'Time & Calendar',
        expectedPos: 'noun',
        triggerWords: ['calendar', 'month', 'year', 'birth', 'expiry', 'deadline', 'day', 'scheduled', 'written', 'today', 'stamp'],
        senseKeywords: 'day month year calendar specified time',
        reasonTemplate: 'Sentence mentions calendar or deadlines, selecting the calendar day sense of "date".',
      },
    ],
  },
  {
    lemma: 'seal',
    forms: ['seal', 'seals', 'sealed', 'sealing'],
    domains: [
      {
        domainLabel: 'Marine Wildlife',
        expectedPos: 'noun',
        triggerWords: ['ocean', 'sea', 'ice', 'arctic', 'fish', 'swim', 'aquarium', 'whiskers', 'flippers', 'beach'],
        senseKeywords: 'fish-eating aquatic mammal flippers sea ice',
        reasonTemplate: 'Sentence refers to ocean or marine habitats, selecting the marine mammal sense of "seal".',
      },
      {
        domainLabel: 'Documents & Packaging',
        expectedPos: 'verb',
        triggerWords: ['envelope', 'letter', 'jar', 'bottle', 'airtight', 'wax', 'official', 'stamp', 'shut', 'tightly', 'package'],
        senseKeywords: 'fasten close securely airtight official stamp',
        reasonTemplate: 'Sentence refers to envelopes, jars, or stamps, selecting the "close tightly or authenticate" sense of "seal".',
      },
    ],
  },
  {
    lemma: 'fair',
    forms: ['fair', 'fairer', 'fairest', 'fairs'],
    domains: [
      {
        domainLabel: 'Justice & Ethics',
        expectedPos: 'adjective',
        triggerWords: ['decision', 'judge', 'trial', 'equal', 'treat', 'rule', 'rules', 'share', 'price', 'honest', 'impartial', 'play'],
        senseKeywords: 'impartial just free from favoritism equal',
        reasonTemplate: 'Sentence mentions rules, judgment, or equality, selecting the "just and impartial" sense of "fair".',
      },
      {
        domainLabel: 'Events & Gatherings',
        expectedPos: 'noun',
        triggerWords: ['book', 'science', 'village', 'rides', 'ferris', 'stalls', 'carnival', 'trade', 'job', 'exhibition'],
        senseKeywords: 'gathering stalls exhibition amusement trade event',
        reasonTemplate: 'Sentence mentions stalls or public events, selecting the exhibition/gathering sense of "fair".',
      },
    ],
  },
  {
    lemma: 'charge',
    forms: ['charge', 'charges', 'charged', 'charging'],
    domains: [
      {
        domainLabel: 'Science & Technology',
        expectedPos: 'verb',
        triggerWords: ['battery', 'phone', 'laptop', 'cable', 'electric', 'electrical', 'positive', 'negative', 'ion', 'volt', 'percent'],
        senseKeywords: 'store electrical energy battery electric',
        reasonTemplate: 'Sentence refers to batteries or electricity, selecting the electrical energy sense of "charge".',
      },
      {
        domainLabel: 'Finance & Commerce',
        expectedPos: 'verb',
        triggerWords: ['fee', 'price', 'extra', 'card', 'credit', 'rupees', 'dollars', 'free', 'bill', 'admission', 'service'],
        senseKeywords: 'demand price amount service payment fee',
        reasonTemplate: 'Sentence mentions prices or fees, selecting the financial payment sense of "charge".',
      },
      {
        domainLabel: 'Law & Responsibility',
        expectedPos: 'noun',
        triggerWords: ['police', 'court', 'crime', 'accused', 'in', 'officer', 'department', 'manager'],
        senseKeywords: 'formal accusation crime authority care',
        reasonTemplate: 'Sentence refers to law or authority, selecting the legal accusation or control sense of "charge".',
      },
    ],
  },
  {
    lemma: 'park',
    forms: ['park', 'parks', 'parked', 'parking'],
    domains: [
      {
        domainLabel: 'Transport & Driving',
        expectedPos: 'verb',
        triggerWords: ['car', 'vehicle', 'bike', 'garage', 'lot', 'street', 'curb', 'drive', 'driver', 'space', 'meter'],
        senseKeywords: 'bring vehicle halt leave temporarily',
        reasonTemplate: 'Sentence mentions a car or street space, selecting the "leave a vehicle" verb sense of "park".',
      },
      {
        domainLabel: 'Nature & Recreation',
        expectedPos: 'noun',
        triggerWords: ['trees', 'bench', 'walk', 'children', 'picnic', 'grass', 'green', 'national', 'playground', 'fountain'],
        senseKeywords: 'public green garden recreation trees benches',
        reasonTemplate: 'Sentence refers to green spaces or walking outdoors, selecting the public garden sense of "park".',
      },
    ],
  },
  {
    lemma: 'rock',
    forms: ['rock', 'rocks', 'rocked', 'rocking'],
    domains: [
      {
        domainLabel: 'Geology & Nature',
        expectedPos: 'noun',
        triggerWords: ['stone', 'cliff', 'mountain', 'boulder', 'climb', 'mineral', 'hard', 'cave', 'river', 'sedimentary'],
        senseKeywords: 'solid mineral material earth surface stone',
        reasonTemplate: 'Sentence refers to stone or cliffs, selecting the geological stone sense of "rock".',
      },
      {
        domainLabel: 'Music & Culture',
        expectedPos: 'noun',
        triggerWords: ['band', 'guitar', 'concert', 'music', 'song', 'album', 'drums', 'pop', 'stage'],
        senseKeywords: 'popular music electric guitars strong beat',
        reasonTemplate: 'Sentence mentions music or instruments, selecting the music genre sense of "rock".',
      },
      {
        domainLabel: 'Movement & Motion',
        expectedPos: 'verb',
        triggerWords: ['cradle', 'baby', 'boat', 'waves', 'chair', 'gently', 'back', 'forth', 'earthquake'],
        senseKeywords: 'move gently back forth sway shake',
        reasonTemplate: 'Sentence describes swaying back and forth, selecting the movement verb sense of "rock".',
      },
    ],
  },
  {
    lemma: 'mouse',
    forms: ['mouse', 'mice'],
    domains: [
      {
        domainLabel: 'Computing & Peripherals',
        expectedPos: 'noun',
        triggerWords: ['computer', 'click', 'clicked', 'cursor', 'pointer', 'screen', 'usb', 'wireless', 'keyboard', 'desk', 'scroll', 'file', 'right', 'button'],
        senseKeywords: 'handheld device computer cursor screen click',
        reasonTemplate: 'Sentence mentions clicking, files, or computer hardware, selecting the computer peripheral sense of "mouse".',
      },
      {
        domainLabel: 'Nature & Wildlife',
        expectedPos: 'noun',
        triggerWords: ['tiny', 'brown', 'furry', 'rodent', 'scurried', 'squeak', 'cheese', 'tail', 'whiskers', 'barn', 'wheat', 'floor', 'cat', 'hole', 'field'],
        senseKeywords: 'small furry rodent round ears thin tail animal',
        reasonTemplate: 'Sentence describes a small animal moving across a floor or field, selecting the rodent sense of "mouse".',
      },
    ],
  },
  {
    lemma: 'ring',
    forms: ['ring', 'rings', 'rang', 'rung', 'ringing'],
    domains: [
      {
        domainLabel: 'Jewelry & Accessories',
        expectedPos: 'noun',
        triggerWords: ['gold', 'silver', 'diamond', 'finger', 'wedding', 'engagement', 'wore', 'wear', 'wearing', 'band', 'jewel', 'box', 'hand', 'shiny'],
        senseKeywords: 'small circular band worn finger jewelry gold diamond',
        reasonTemplate: 'Sentence mentions gold, diamond, or wearing jewelry, selecting the finger jewelry sense of "ring".',
      },
      {
        domainLabel: 'Sound & Bells',
        expectedPos: 'verb',
        triggerWords: ['bell', 'school', 'phone', 'telephone', 'alarm', 'hear', 'heard', 'loudly', 'chime', 'buzzer', 'morning', 'sound', 'ear'],
        senseKeywords: 'make clear resonant vibrating sound bell',
        reasonTemplate: 'Sentence mentions bells or sound, selecting the bell-sounding sense of "ring".',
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
  if (/^(?:computer|wireless|usb|optical|gaming)\s+mouse$/i.test(q)) {
    return {
      word: 'mouse',
      expectedPos: 'noun',
      contextClue: 'handheld device computer cursor screen click',
      domainLabel: 'Computing & Peripherals',
      matchReason: 'Recognized computing collocation for "mouse".',
    };
  }
  if (/^(?:field|house|white|tiny)\s+mouse$/i.test(q)) {
    return {
      word: 'mouse',
      expectedPos: 'noun',
      contextClue: 'small furry rodent round ears thin tail animal',
      domainLabel: 'Nature & Wildlife',
      matchReason: 'Recognized wildlife rodent collocation for "mouse".',
    };
  }
  if (/^(?:tree|oak|pine)\s+bark$/i.test(q)) {
    return {
      word: 'bark',
      expectedPos: 'noun',
      contextClue: 'outer covering trunk tree wood texture',
      domainLabel: 'Botany & Nature',
      matchReason: 'Recognized botanical collocation for tree "bark".',
    };
  }
  if (/^dog\s+bark$/i.test(q)) {
    return {
      word: 'bark',
      expectedPos: 'verb',
      contextClue: 'loud sharp vocal sound made by a dog',
      domainLabel: 'Animals & Sound',
      matchReason: 'Recognized animal vocalization collocation for "bark".',
    };
  }
  if (/^(?:diamond|gold|silver|wedding|engagement)\s+ring$/i.test(q)) {
    return {
      word: 'ring',
      expectedPos: 'noun',
      contextClue: 'small circular band worn finger jewelry gold diamond',
      domainLabel: 'Jewelry & Accessories',
      matchReason: 'Recognized jewelry collocation for "ring".',
    };
  }
  if (/^(?:water|hot|mineral|natural)\s+spring$/i.test(q)) {
    return {
      word: 'spring',
      expectedPos: 'noun',
      contextClue: 'natural source of fresh water welling up hydrology',
      domainLabel: 'Nature & Water',
      matchReason: 'Recognized hydrology collocation for water "spring".',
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
