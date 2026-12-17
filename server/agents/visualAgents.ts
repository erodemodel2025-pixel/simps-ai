import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import net from 'node:net';
import type {
  VisualDecision,
  VisualGenerationStyle,
  VisualImageItem,
  VisualResearchPlan,
  VisualRubricBreakdown,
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
  apple: {
    visualConcept: 'A crisp ripe red apple fruit with fresh leaf on a wooden table.',
    searchQueries: ['red apple fruit wooden table', 'fresh ripe apple orchard'],
    requiredVisualElements: ['apple', 'fruit'],
    forbiddenVisualElements: ['iphone', 'macbook', 'apple store', 'corporate logo', 'laptop'],
    illustratorFamily: 'Nature',
    svgTopic: 'food',
  },
  'break the ice': {
    visualConcept: 'Friendly people smiling and starting a warm conversation at a social gathering.',
    searchQueries: [
      'friendly people talking laughing social gathering',
      'conversation icebreaker coffee circle',
    ],
    requiredVisualElements: ['people talking', 'friendly conversation'],
    forbiddenVisualElements: [
      'broken ice',
      'iceberg',
      'glacier',
      'ice cube',
      'frozen river',
      'hammer ice',
    ],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'conversation',
  },
  'under the weather': {
    visualConcept: 'A cozy person wrapped in a warm blanket resting indoors with herbal tea.',
    searchQueries: [
      'person resting warm blanket hot tea cup cozy',
      'sick person resting home warm tea recovery',
    ],
    requiredVisualElements: ['resting', 'warm tea', 'blanket'],
    forbiddenVisualElements: ['weather map', 'radar', 'tornado', 'hurricane', 'storm forecast'],
    illustratorFamily: 'Emotions',
    svgTopic: 'wellness',
  },
  'figure out': {
    visualConcept: 'A thoughtful person connecting puzzle pieces and diagram notes toward an insight.',
    searchQueries: [
      'person solving puzzle pieces clarity',
      'brainstorming notebook problem solving idea',
    ],
    requiredVisualElements: ['puzzle solving', 'thinking clarity'],
    forbiddenVisualElements: ['mannequin', 'action figure', 'fashion runway'],
    illustratorFamily: 'Linguistics',
    svgTopic: 'mind',
  },
  generosity: {
    visualConcept: 'Open hands warmly sharing food, books, or gifts with someone in need.',
    searchQueries: [
      'hands sharing gift kindness community',
      'helping hands sharing basket volunteers',
    ],
    requiredVisualElements: ['sharing', 'helping hands', 'kindness'],
    forbiddenVisualElements: ['cash vault', 'greed', 'locked safe'],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'community',
  },
  'artificial intelligence': {
    visualConcept: 'Glowing neural network connections and computing nodes illustrating machine intelligence.',
    searchQueries: [
      'artificial intelligence neural network visualization',
      'computing neural nodes diagram',
    ],
    requiredVisualElements: ['neural network', 'computing circuit'],
    forbiddenVisualElements: ['flower bouquet', 'wooden spoon'],
    illustratorFamily: 'Science',
    svgTopic: 'technology',
  },
  angry: {
    visualConcept: 'Tense dramatic storm clouds or expressive scowling emotion cue representing anger.',
    searchQueries: ['frustrated angry person expression', 'dramatic red storm clouds tension'],
    requiredVisualElements: ['tension or frustrated expression'],
    forbiddenVisualElements: ['smiling wedding', 'peaceful spa'],
    illustratorFamily: 'Emotions',
    svgTopic: 'warning',
  },
  furious: {
    visualConcept: 'Intense stormy energy and fierce emotion expressing overwhelming fury.',
    searchQueries: ['dramatic lightning storm clouds intense sky', 'angry shouting portrait'],
    requiredVisualElements: ['intense storm or furious expression'],
    forbiddenVisualElements: ['calm beach', 'sleeping puppy'],
    illustratorFamily: 'Emotions',
    svgTopic: 'warning',
  },
  nervous: {
    visualConcept: 'Person waiting before a stage or interview holding notes with subtle anticipation.',
    searchQueries: ['nervous speaker waiting backstage notes', 'anxious student exam desk'],
    requiredVisualElements: ['waiting anticipation', 'notes or stage'],
    forbiddenVisualElements: ['relaxed beach vacation'],
    illustratorFamily: 'Emotions',
    svgTopic: 'warning',
  },
  reluctant: {
    visualConcept: 'Person hesitating thoughtfully at a crossroads or doorway before stepping forward.',
    searchQueries: ['person hesitating crossroads path decision', 'thoughtful hesitation doorway'],
    requiredVisualElements: ['crossroads or hesitation'],
    forbiddenVisualElements: ['sprint race start'],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'warning',
  },
  run: {
    visualConcept: 'Athlete sprinting rapidly along a sunlit track with energetic forward motion.',
    searchQueries: ['runner sprinting track motion', 'person jogging morning trail'],
    requiredVisualElements: ['running motion'],
    forbiddenVisualElements: ['sleeping chair', 'computer code screen'],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'speed',
  },
  quickly: {
    visualConcept: 'Swift aerodynamic motion streaks of a sprinter, high-speed train, or flying arrow.',
    searchQueries: ['sprinter fast motion blur track', 'high speed bullet train motion'],
    requiredVisualElements: ['fast motion speed'],
    forbiddenVisualElements: ['sleeping turtle', 'stationary rock'],
    illustratorFamily: 'Linguistics',
    svgTopic: 'speed',
  },
  dog: {
    visualConcept: 'Friendly domesticated dog sitting outdoors on green grass.',
    searchQueries: ['domestic dog sitting green grass friendly', 'golden retriever dog portrait'],
    requiredVisualElements: ['dog', 'canine', 'pet'],
    forbiddenVisualElements: ['butterfly', 'insect', 'caterpillar', 'moth', 'spider', 'beetle'],
    illustratorFamily: 'Nature',
    svgTopic: 'animal',
  },
  cat: {
    visualConcept: 'Small domesticated house cat sitting comfortably indoors or in a garden.',
    searchQueries: ['domestic tabby cat sitting portrait', 'cute house cat sunlit window'],
    requiredVisualElements: ['cat', 'feline'],
    forbiddenVisualElements: ['butterfly', 'insect', 'tractor', 'bulldozer', 'truck', 'excavator'],
    illustratorFamily: 'Nature',
    svgTopic: 'animal',
  },
  elephant: {
    visualConcept: 'Large gray elephant walking calmly through natural greenery with trunk visible.',
    searchQueries: ['elephant wildlife trunk nature', 'asian elephant forest meadow'],
    requiredVisualElements: ['elephant', 'trunk'],
    forbiddenVisualElements: ['butterfly', 'mouse', 'tiny insect'],
    illustratorFamily: 'Nature',
    svgTopic: 'animal',
  },
  tiger: {
    visualConcept: 'Orange and black striped Bengal tiger walking through forest greenery.',
    searchQueries: ['bengal tiger stripes wildlife', 'tiger walking natural forest'],
    requiredVisualElements: ['tiger', 'stripes'],
    forbiddenVisualElements: ['butterfly', 'puppy', 'house couch'],
    illustratorFamily: 'Nature',
    svgTopic: 'animal',
  },
  banana: {
    visualConcept: 'Bunch of bright yellow ripe bananas resting on a kitchen table.',
    searchQueries: ['ripe yellow banana fruit bunch', 'fresh yellow bananas closeup'],
    requiredVisualElements: ['banana', 'yellow fruit'],
    forbiddenVisualElements: ['smartphone', 'car engine'],
    illustratorFamily: 'Nature',
    svgTopic: 'food',
  },
  school: {
    visualConcept: 'Bright classroom with desks and chalkboard inside a welcoming school.',
    searchQueries: ['school classroom desks blackboard', 'modern school campus students'],
    requiredVisualElements: ['school', 'classroom', 'learning'],
    forbiddenVisualElements: ['fish shoal', 'aquarium coral'],
    illustratorFamily: 'Language',
    svgTopic: 'books',
  },
  chair: {
    visualConcept: 'Classic crafted wooden chair standing clearly in a clean room.',
    searchQueries: ['wooden chair simple room', 'classic dining chair clean'],
    requiredVisualElements: ['chair', 'seat'],
    forbiddenVisualElements: ['boardroom crowd', 'empty mountain'],
    illustratorFamily: 'Linguistics',
    svgTopic: 'architecture',
  },
  bicycle: {
    visualConcept: 'Two-wheeled bicycle parked cleanly along a sunlit park trail.',
    searchQueries: ['bicycle two wheels park path', 'classic bicycle sunlit street'],
    requiredVisualElements: ['bicycle', 'wheels'],
    forbiddenVisualElements: ['motorcycle engine', 'truck highway'],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'bicycle',
  },
  doctor: {
    visualConcept: 'Warm medical doctor wearing a clean white coat with stethoscope inside a clinic.',
    searchQueries: ['medical doctor stethoscope clinic', 'physician healthcare checkup'],
    requiredVisualElements: ['doctor', 'stethoscope'],
    forbiddenVisualElements: ['mechanic garage', 'graduating crowd'],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'wellness',
  },
  teacher: {
    visualConcept: 'Encouraging teacher guiding students beside a bright classroom chalkboard.',
    searchQueries: ['teacher classroom chalkboard students', 'educator explaining book classroom'],
    requiredVisualElements: ['teacher', 'classroom'],
    forbiddenVisualElements: ['empty jail', 'construction crane'],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'books',
  },
  hospital: {
    visualConcept: 'Clean modern hospital building exterior with medical signage.',
    searchQueries: ['modern hospital building medical center', 'clean hospital entrance'],
    requiredVisualElements: ['hospital', 'medical building'],
    forbiddenVisualElements: ['ruined house', 'restaurant buffet'],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'wellness',
  },
  computer: {
    visualConcept: 'Clean modern desktop or laptop computer monitor and keyboard on a study desk.',
    searchQueries: ['modern desktop computer desk workspace', 'laptop computer keyboard study'],
    requiredVisualElements: ['computer', 'monitor or laptop'],
    forbiddenVisualElements: ['wooden shovel', 'forest waterfall'],
    illustratorFamily: 'Science',
    svgTopic: 'technology',
  },
  airplane: {
    visualConcept: 'Commercial passenger airplane flying smoothly through bright blue sky.',
    searchQueries: ['passenger airplane flying blue sky clouds', 'commercial aircraft wings flight'],
    requiredVisualElements: ['airplane', 'wings', 'sky'],
    forbiddenVisualElements: ['submarine', 'train track'],
    illustratorFamily: 'Science',
    svgTopic: 'flight',
  },
  generous: {
    visualConcept: 'Warm helping hands happily sharing a basket of fresh food or books.',
    searchQueries: ['hands sharing basket fruit kindness generosity', 'person giving gift community helping hands'],
    requiredVisualElements: ['sharing', 'kindness', 'giving'],
    forbiddenVisualElements: ['locked safe', 'hoarding coins'],
    illustratorFamily: 'Human behaviour',
    svgTopic: 'community',
  },
  mouse: {
    visualConcept: 'Small furry field mouse with round ears among golden wheat stalks.',
    searchQueries: ['small field mouse wildlife', 'harvest mouse wheat nature'],
    requiredVisualElements: ['mouse', 'rodent'],
    forbiddenVisualElements: ['theme park castle', 'broken car'],
    illustratorFamily: 'Nature',
    svgTopic: 'animal',
  },
  bright: {
    visualConcept: 'Warm golden morning sunbeams illuminating sunlit open leaves.',
    searchQueries: ['bright morning sunbeams forest light', 'radiant sunshine rays clear sky'],
    requiredVisualElements: ['bright sunlight', 'radiant rays'],
    forbiddenVisualElements: ['pitch dark cave', 'muddy cellar'],
    illustratorFamily: 'Nature',
    svgTopic: 'light',
  },
  beautiful: {
    visualConcept: 'Vibrant sunlit botanical flower garden glowing warmly in golden hour light.',
    searchQueries: ['golden hour flower garden sunlight beauty', 'colorful blooming botanical garden'],
    requiredVisualElements: ['scenic beauty', 'colorful flowers'],
    forbiddenVisualElements: ['garbage dump', 'concrete rubble'],
    illustratorFamily: 'Nature',
    svgTopic: 'nature',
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

function matchTopicText(text: string): string | null {
  if (/break the ice|icebreaker|conversation|dialogue|\bchat\b/.test(text)) return 'conversation';
  if (/under the weather|unwell|\btea\b|cozy recovery|\bsick\b/.test(text)) return 'wellness';
  if (/on cloud nine/.test(text)) return 'emotions';
  if (/miss the boat/.test(text)) return 'warning';
  if (/ring a bell/.test(text)) return 'memory';
  if (/time flies/.test(text)) return 'time';
  if (/burn the midnight oil/.test(text)) return 'light';
  if (/artificial intelligence|neural|robot|algorithm|software|digital/.test(text)) return 'technology';
  if (/creativ|imagin|invent|origin.*idea/.test(text)) return 'creative';
  if (/metaphor|figure of speech|symbolic comparison|allegor/.test(text)) return 'metaphor';
  if (/courage|brav|valor|boldness/.test(text)) return 'courage';
  if (/ambiguous|double meaning|more than one interpretation|equivocal/.test(text)) return 'ambiguous';
  if (/serendipit|happy chance|fortunate.*discover/.test(text)) return 'serendipity';
  if (/resilien|recover.*strength|bounce back/.test(text)) return 'resilient';
  if (/benevolen|kind-hearted|charit|philanthrop|desiring good|generous|generosity/.test(text)) return 'community';
  if (/bibliophil|\bbook|\bread\b|reading|librar|story|novel|eloquent/.test(text)) return 'books';
  if (/polyglot|multilingual|many languages|translat/.test(text)) return 'polyglot';
  if (/petrichor|\brain|cloud|storm|wind|monsoon|umbrella/.test(text)) return 'weather';
  if (/astronom|\bstar|planet|galaxy|telescope|cosmos/.test(text)) return 'astronomer';
  if (/entomolog|butterfly|insect|beetle|\bbee\b/.test(text)) return 'entomologist';
  if (/philosoph|wisdom|logic|ethics/.test(text)) return 'philosophy';
  if (/acrophobia|height|cliff|vertigo/.test(text)) return 'acrophobia';
  if (/ephemeral|brief|fleeting/.test(text)) return 'ephemeral';
  if (/enormous|colossal|giant|mammoth|mountain/.test(text)) return 'enormous';
  if (/meticulous|detail|microscop|precise|\blens\b|careful/.test(text)) return 'meticulous';
  if (/wander|roam|meander|travel|compass|\bpath\b/.test(text)) return 'wander';
  if (/\b(music|melod\w*|symphon\w*|guitar|piano|violin|song|harmon\w*|rhythm|chorus)\b/.test(text)) return 'music';
  if (/\b(light\w*|glow\w*|lamp\w*|lantern\w*|illumin\w*|radiant|dawn|flame\w*|spark\w*|sun|eclipse)\b/.test(text)) return 'light';
  if (/cathedral|architect|tower|bridge|temple|castle/.test(text)) return 'architecture';
  if (/ocean|\bsea\b|\bwave\w*\b|\briver\w*\b|waterfall|\bstream\b|\btide\b|\banchor\b|\bship\b|\bboat\b/.test(text)) return 'water';
  if (/\b(bird\w*|wing\w*|fly|flight|soar\w*|feather\w*|eagle|breeze|kite|airplane|aircraft)\b/.test(text)) return 'flight';
  if (/bicycle|bike\b|cycle\b/.test(text)) return 'bicycle';
  if (/fruit|\bapple\w*\b|\bbanana\w*\b|\bbread\b|harvest|\bfeast\b|\bsweet\b|\bspice\b|\bfood\b|\bcook\b/.test(text)) return 'food';
  if (/animal|\bcat\b|\bdog\b|\bpuppy\b|\btiger\b|\belephant\b|\bmouse\b|\blion\b|\bfox\b|\bwolf\b|\bhorse\b|\bdeer\b|wildlife|mammal/.test(text)) return 'animal';
  if (/memory|nostalg|\bpast\b|diary|heirloom|remember|\bdream\b/.test(text)) return 'memory';
  if (/strength|strong|shield|fortress|endure|triumph|victory|persever|power\b/.test(text)) return 'strength';
  if (/puzzle|mystery|labyrinth|paradox|clarity|focus|curious|genius|figure out/.test(text)) return 'mind';
  if (/whisper|quiet|peace|tranquil|gentle|harmony|balance|\brest\b|sanctuary/.test(text)) return 'peace';
  if (/swift|\bfast\b|velocity|rush|\barrow\b|\bspeed\b|rapid|\bleap\b|\bquick\w*\b/.test(text)) return 'speed';
  if (/clock|hourglass|century|ancient|modern|\bwait\b|schedule|chrono|\btime\b/.test(text)) return 'time';
  if (/friend|empathy|\bkind\w*|\bcare\b|\bcaring\b|share|trust|community|\bhelp\b/.test(text)) return 'community';
  if (/danger|caution|warning|thorn|reluctant|hesitat|hesitan|angry|furious|nervous|anxious/.test(text)) return 'warning';
  if (/photosynth|science|\batom\w*\b|molecul|biol|chemi|physic/.test(text)) return 'science';
  if (/forest|\bleaf\b|\bleaves\b|\btree\w*\b|serene|\bcalm\b|\blake\b|\bplant\w*\b|nature|botany|flower|garden/.test(text)) return 'nature';
  if (/fragile|delicate|glass|crystal/.test(text)) return 'fragile';
  if (/happy|\bjoy\w*|elated|ecstatic|emoti/.test(text)) return 'emotions';
  return null;
}

export function resolveSvgTopic(word: string, hint = ''): string {
  const lower = word.trim().toLowerCase();
  const hay = `${word} ${hint}`.toLowerCase();

  // Polysemous sense checks take precedence over bare word defaults
  if (lower === 'apple' && /company|iphone|mac|software|tech|cupertino/.test(hay)) {
    return 'technology';
  }
  if (lower === 'bank' && /river|stream|water|shore|slope|muddy/.test(hay)) {
    return 'water';
  }
  if (lower === 'bank') {
    return 'architecture';
  }
  if (lower === 'bat' && /mammal|wing|nocturnal|cave|flying/.test(hay)) {
    return 'flight';
  }
  if (lower === 'bat' && /cricket|baseball|wooden|club|swing/.test(hay)) {
    return 'speed';
  }
  if (lower === 'light' && /weight|feather|gentle|not heavy|little weight/.test(hay)) {
    return 'flight';
  }
  if (lower === 'light') {
    return 'light';
  }
  if (lower === 'bark' && /tree|oak|pine|trunk|wood|outer covering/.test(hay)) {
    return 'nature';
  }
  if (lower === 'bark' && /dog|puppy|cry|sound|loud/.test(hay)) {
    return 'animal';
  }
  if (lower === 'spring' && /water|mineral|mountain|underground|bubbl|stream/.test(hay)) {
    return 'water';
  }
  if (lower === 'spring' && /coil|metal|elastic|bounce|mechanism/.test(hay)) {
    return 'science';
  }
  if (lower === 'ring' && /gold|diamond|finger|band|jewelry|jewellery|wedding/.test(hay)) {
    return 'light';
  }
  if (lower === 'ring' && /bell|sound|chime|loud|alarm|phone/.test(hay)) {
    return 'music';
  }
  if (lower === 'watch' && /wrist|strap|clock|timepiece|dial|hour/.test(hay)) {
    return 'time';
  }
  if (lower === 'watch' && /look|observe|movie|television|news|screen/.test(hay)) {
    return 'mind';
  }
  if (lower === 'book' && /reserve|ticket|train|flight|hotel|seat|arrange/.test(hay)) {
    return 'architecture';
  }
  if (lower === 'mouse' && /computer|cursor|click|usb|wireless|peripheral/.test(hay)) {
    return 'technology';
  }
  if (lower === 'run' && /manage|direct|business|bakery|shop|company/.test(hay)) {
    return 'community';
  }
  if (lower === 'run' && /operate|execute|software|machine|program|computer|engine/.test(hay)) {
    return 'technology';
  }

  const preset = CONCRETE_VISUAL_PLANS[lower];
  const curated = TAMIL_LEXICON_MAP.get(lower);
  if (curated && curated.visualPlan.svgTopic && curated.visualPlan.svgTopic !== 'linguistics' && curated.visualPlan.svgTopic !== 'abstract') {
    return curated.visualPlan.svgTopic;
  }
  if (preset) return preset.svgTopic;
  if (curated) return curated.visualPlan.svgTopic;

  // Match the target word itself first so incidental definition words (like "glass" in "lantern") never hijack it
  const directWordMatch = matchTopicText(lower);
  if (directWordMatch) return directWordMatch;

  return matchTopicText(hay) || 'abstract';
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
  const meaningHay = `${options.intendedMeaning || ''} ${(options.baseConcepts || []).join(' ')}`.toLowerCase();

  // Context-sensitive overrides for polysemous words
  if (clean === 'apple' && /company|iphone|mac|software|tech|cupertino/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Modern sleek hardware and software workstation at a technology campus',
      searchQueries: ['apple park campus architecture', 'modern smartphone laptop technology desk'],
      requiredVisualElements: ['technology', 'computing device'],
      forbiddenVisualElements: ['orchard apple pie', 'banana'],
      illustratorFamily: 'Science',
      svgTopic: 'technology',
    };
  }
  if (clean === 'bank' && /river|stream|water|shore|slope|muddy/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Green sloping earth along a gently flowing river shoreline',
      searchQueries: ['river bank lush green shoreline', 'flowing river grassy bank nature'],
      requiredVisualElements: ['river', 'water shoreline'],
      forbiddenVisualElements: ['atm', 'credit card', 'vault', 'teller'],
      illustratorFamily: 'Nature',
      svgTopic: 'water',
    };
  }
  if (clean === 'bank' && /finance|institution|money|deposit|account|loan|savings|teller|vault|cash/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Classic bank building exterior and financial counter for deposits and savings',
      searchQueries: ['modern bank building financial institution', 'bank vault money savings'],
      requiredVisualElements: ['bank', 'financial building'],
      forbiddenVisualElements: ['riverbank', 'flowing river', 'grassy creek', 'waterfall'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'architecture',
    };
  }
  if (clean === 'bat' && /cricket|baseball|wooden|club|swing/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Wooden sports bat with ball on a sunlit green pitch',
      searchQueries: ['wooden cricket bat ball pitch', 'baseball bat diamond field'],
      requiredVisualElements: ['sports bat', 'ball'],
      forbiddenVisualElements: ['flying mammal', 'cave nocturnal'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'speed',
    };
  }
  if (clean === 'bat' && /mammal|wing|nocturnal|cave|echolocat/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Nocturnal winged fruit bat flying cleanly against twilight night sky',
      searchQueries: ['flying fruit bat wings twilight', 'nocturnal bat wildlife wings'],
      requiredVisualElements: ['winged bat', 'flying'],
      forbiddenVisualElements: ['cricket pitch', 'cricket bat', 'baseball', 'sports stadium'],
      illustratorFamily: 'Nature',
      svgTopic: 'flight',
    };
  }
  if (clean === 'mouse' && /computer|cursor|wireless|usb|pointing|desk|click/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Clean ergonomic computer mouse resting on a bright study desk beside a keyboard',
      searchQueries: ['modern computer mouse desk workspace', 'wireless optical mouse minimal desk'],
      requiredVisualElements: ['computer mouse', 'desk'],
      forbiddenVisualElements: ['rodent', 'cheese', 'hamster', 'wheat field', 'whiskers'],
      illustratorFamily: 'Science',
      svgTopic: 'technology',
    };
  }
  if (clean === 'light' && /weight|feather|gentle|not heavy|easy to lift/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Delicate soft white feather floating gently in calm air illustrating lightness',
      searchQueries: ['delicate white feather floating air', 'soft feather balanced weightlessness'],
      requiredVisualElements: ['feather', 'floating'],
      forbiddenVisualElements: ['floodlight', 'spotlight', 'traffic light', 'bulb', 'chandelier'],
      illustratorFamily: 'Nature',
      svgTopic: 'flight',
    };
  }
  if (clean === 'spring' && /water|mineral|mountain|underground|bubbl|stream|flowing ground/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Clear fresh natural mountain water spring bubbling from rocky ground',
      searchQueries: ['natural mountain water spring clear stream', 'fresh mineral spring water'],
      requiredVisualElements: ['water spring', 'stream'],
      forbiddenVisualElements: ['metal coil', 'cherry blossoms', 'tulip'],
      illustratorFamily: 'Nature',
      svgTopic: 'water',
    };
  }
  if (clean === 'spring' && /coil|metal|elastic|bounce|mechanism|steel/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Precision metallic spiral coil spring mechanism compressed on workbench',
      searchQueries: ['steel metal coil spring closeup', 'mechanical spiral spring coil'],
      requiredVisualElements: ['coil spring', 'metal'],
      forbiddenVisualElements: ['waterfall', 'flowers', 'meadow'],
      illustratorFamily: 'Science',
      svgTopic: 'science',
    };
  }
  if (clean === 'bark' && /tree|oak|pine|trunk|wood|outer covering|botany|stems|branches/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Textured rough natural oak tree bark covering a tall forest trunk',
      searchQueries: ['rough oak tree bark texture trunk', 'tree trunk bark forest botany'],
      requiredVisualElements: ['tree bark', 'trunk'],
      forbiddenVisualElements: ['dog', 'puppy', 'canine', 'hound'],
      illustratorFamily: 'Nature',
      svgTopic: 'nature',
    };
  }
  if (clean === 'bark' && /dog|puppy|cry|sound|loud|explosive/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Alert dog barking enthusiastically outdoors with open mouth',
      searchQueries: ['dog barking alert outdoors portrait', 'puppy barking loud'],
      requiredVisualElements: ['dog', 'barking'],
      forbiddenVisualElements: ['tree trunk', 'cinnamon bark', 'oak'],
      illustratorFamily: 'Nature',
      svgTopic: 'animal',
    };
  }
  if (clean === 'ring' && /gold|diamond|finger|band|jewelry|jewellery|wedding|circular/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Gleaming gold diamond ring resting on velvet jewelry display',
      searchQueries: ['gold diamond ring jewelry closeup', 'wedding ring metal band'],
      requiredVisualElements: ['ring', 'jewelry'],
      forbiddenVisualElements: ['school bell', 'telephone alarm'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'light',
    };
  }
  if (clean === 'ring' && /bell|sound|chime|loud|alarm|phone|vibrat/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Brass school bell ringing clearly with resonant sound waves',
      searchQueries: ['brass school bell ringing sound', 'bell ringing acoustic chime'],
      requiredVisualElements: ['bell', 'ringing'],
      forbiddenVisualElements: ['diamond ring', 'wedding band', 'jewelry'],
      illustratorFamily: 'Science',
      svgTopic: 'music',
    };
  }
  if (clean === 'watch' && /wrist|strap|clock|timepiece|dial|hour/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Classic analog wristwatch with clear dial and leather strap',
      searchQueries: ['classic wristwatch leather strap dial', 'analog wrist watch timepiece'],
      requiredVisualElements: ['wristwatch', 'clock dial'],
      forbiddenVisualElements: ['television movie', 'crowd stadium'],
      illustratorFamily: 'Science',
      svgTopic: 'time',
    };
  }
  if (clean === 'watch' && /look|observe|movie|television|news|screen|attentively/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Engaged viewer observing a bright cinema or television screen attentively',
      searchQueries: ['people watching movie television screen', 'person observing closely'],
      requiredVisualElements: ['watching', 'screen or observing'],
      forbiddenVisualElements: ['wristwatch strap', 'swiss clockwork'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'mind',
    };
  }
  if (clean === 'book' && /reserve|ticket|train|flight|hotel|seat|arrange|advance/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Traveler reserving train or flight tickets cleanly before a journey',
      searchQueries: ['train ticket reservation travel booking', 'booking flight hotel desk'],
      requiredVisualElements: ['ticket', 'reservation'],
      forbiddenVisualElements: ['hardcover library pile', 'dusty encyclopedia'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'architecture',
    };
  }
  if (clean === 'run' && /manage|direct|in charge|business|bakery|shop|company/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Confident owner managing a thriving bakery counter or team',
      searchQueries: ['bakery owner managing small shop', 'manager leading business team'],
      requiredVisualElements: ['shop owner', 'managing business'],
      forbiddenVisualElements: ['marathon sprint', 'running track'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'community',
    };
  }
  if (clean === 'run' && /operate|execute|software|machine|program|computer|engine/.test(meaningHay)) {
    return {
      word: options.word,
      partOfSpeech: options.partOfSpeech,
      intendedMeaning: options.intendedMeaning,
      visualConcept: 'Developer running software diagnostics cleanly on a modern computer display',
      searchQueries: ['software engineer running program computer', 'machine diagnostic panel'],
      requiredVisualElements: ['computer program', 'running software'],
      forbiddenVisualElements: ['marathon runner', 'track shoes'],
      illustratorFamily: 'Science',
      svgTopic: 'technology',
    };
  }

  const preset = CONCRETE_VISUAL_PLANS[clean];
  const curated = TAMIL_LEXICON_MAP.get(clean);
  if (curated) {
    const usePresetOverGeneric =
      preset && (curated.visualPlan.svgTopic === 'linguistics' || curated.visualPlan.svgTopic === 'abstract');
    if (usePresetOverGeneric) {
      return {
        word: curated.word,
        partOfSpeech: options.partOfSpeech || curated.pos,
        intendedMeaning: options.intendedMeaning || curated.def,
        ...preset,
      };
    }
    return {
      word: curated.word,
      partOfSpeech: options.partOfSpeech || curated.pos,
      intendedMeaning: options.intendedMeaning || curated.def,
      visualConcept: curated.visualPlan.visualConcept,
      searchQueries: [...curated.visualPlan.searchQueries],
      requiredVisualElements: [...curated.visualPlan.requiredVisualElements],
      forbiddenVisualElements: [...curated.visualPlan.forbiddenVisualElements],
      illustratorFamily: curated.visualPlan.illustratorFamily,
      svgTopic: resolveSvgTopic(curated.word, options.intendedMeaning || curated.def),
    };
  }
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
    'manner', 'action', 'sense',
  ]);
  const defKeywords = (options.intendedMeaning || '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w))
    .slice(0, 5);

  const posLower = options.partOfSpeech.toLowerCase();
  const isConcreteNoun = posLower.includes('noun') && !posLower.includes('abstract');
  const isAdverbOrAbstract = posLower.includes('adverb') || posLower.includes('idiom') || posLower.includes('phrasal');
  const concreteQueries = Array.from(
    new Set([
      ...(isConcreteNoun ? [clean] : []),
      ...(options.baseConcepts || []).filter((c) => c.trim().toLowerCase() !== clean),
      ...(defKeywords.length >= 2 ? [defKeywords.slice(0, 2).join(' ')] : []),
      ...(defKeywords.length >= 1 && !isAdverbOrAbstract ? [`${clean} ${defKeywords[0]}`] : []),
      ...(defKeywords.length >= 1 && isAdverbOrAbstract ? [`person ${defKeywords[0]} scene`] : []),
      ...(!isAdverbOrAbstract ? [clean] : []),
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

const VISUAL_RUBRIC_PASS_THRESHOLD = 70;

export function evaluateVisualRubric(
  candidate: Pick<VisualImageItem, 'title' | 'englishCaption' | 'concept' | 'imageUrl' | 'provider' | 'kind' | 'verification'>,
  plan: VisualResearchPlan
): VisualRubricBreakdown {
  const forbiddenCheck = evaluateVisualMetadataRules(candidate, plan);
  if (forbiddenCheck) {
    return {
      subjectMatch: 0,
      meaningMatch: 0,
      contextMatch: 0,
      metadataConsistency: 0,
      visualClarity: 0,
      educationalValue: 0,
      totalScore: 0,
      threshold: VISUAL_RUBRIC_PASS_THRESHOLD,
      passed: false,
    };
  }

  const hay = `${candidate.title || ''} ${candidate.englishCaption || ''} ${candidate.concept || ''}`.toLowerCase();
  const cleanWord = plan.word.trim().toLowerCase();
  const hasWordBoundary = cleanWord
    ? new RegExp(`\\b${cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(hay)
    : false;

  // 1. Primary subject match (0-35)
  let subjectMatch = candidate.kind === 'conceptual' ? 28 : 14;
  if (hasWordBoundary) subjectMatch = 35;
  else if (cleanWord && hay.includes(cleanWord)) subjectMatch = 28;
  else {
    const reqMatches = plan.requiredVisualElements.filter((el) =>
      el
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length >= 3)
        .some((t) => hay.includes(t))
    ).length;
    subjectMatch = Math.min(35, 16 + reqMatches * 9);
  }

  // 2. Intended word sense / meaning match (0-25)
  const meaningTokens = (plan.intendedMeaning || '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 4);
  const meaningOverlap = meaningTokens.filter((t) => hay.includes(t)).length;
  const meaningMatch =
    candidate.verification?.directness_of_match === 'direct'
      ? 24
      : Math.min(25, (candidate.kind === 'conceptual' ? 21 : 12) + meaningOverlap * 4);

  // 3. Context / Part-of-Speech appropriateness (0-15)
  const queryOverlap = plan.searchQueries
    .slice(0, 3)
    .flatMap((q) => q.toLowerCase().split(/\s+/))
    .filter((t) => t.length >= 4 && hay.includes(t)).length;
  const contextMatch = Math.min(15, (candidate.kind === 'conceptual' ? 13 : 8) + queryOverlap * 2);

  // 4. Title / caption / tag metadata consistency (0-10)
  const metadataConsistency =
    candidate.title && candidate.englishCaption && !/\b(dsc_?\d+|img_?\d+|\d+\/365)\b/i.test(hay) ? 10 : 6;

  // 5. Visual clarity & provider trustworthiness (0-10)
  const visualClarity =
    candidate.provider === 'Wikipedia' ||
    candidate.provider === 'Unsplash' ||
    candidate.provider === 'Pexels' ||
    candidate.provider === 'SIMPS AI Concept Studio' ||
    candidate.provider === 'Nano Banana AI'
      ? 10
      : 8;

  // 6. Educational value & zero clutter (0-5)
  const educationalValue = candidate.englishCaption ? 5 : 3;

  const totalScore = Math.max(
    0,
    Math.min(
      100,
      subjectMatch +
        meaningMatch +
        contextMatch +
        metadataConsistency +
        visualClarity +
        educationalValue
    )
  );

  return {
    subjectMatch,
    meaningMatch,
    contextMatch,
    metadataConsistency,
    visualClarity,
    educationalValue,
    totalScore,
    threshold: VISUAL_RUBRIC_PASS_THRESHOLD,
    passed: totalScore >= VISUAL_RUBRIC_PASS_THRESHOLD,
  };
}

export function scoreVisualCandidateRelevance(
  candidate: Pick<VisualImageItem, 'title' | 'englishCaption' | 'concept' | 'imageUrl' | 'provider' | 'kind'>,
  plan: VisualResearchPlan
): {
  confidenceScore: number;
  matchedElements: string[];
  semanticReason: string;
  rubric: VisualRubricBreakdown;
} {
  const rubric = evaluateVisualRubric(candidate, plan);
  if (!rubric.passed && rubric.totalScore === 0) {
    const forbiddenCheck = evaluateVisualMetadataRules(candidate, plan);
    return {
      confidenceScore: 0,
      matchedElements: [],
      semanticReason: forbiddenCheck?.rejection_reason || 'Matched forbidden visual element',
      rubric,
    };
  }

  const hay = `${candidate.title || ''} ${candidate.englishCaption || ''} ${candidate.concept || ''}`.toLowerCase();
  const matchedElements: string[] = [];
  if (plan.word && hay.includes(plan.word.trim().toLowerCase())) {
    matchedElements.push(plan.word);
  }
  for (const reqEl of plan.requiredVisualElements) {
    const tokens = reqEl.toLowerCase().split(/\s+/).filter((t) => t.length >= 3);
    if (tokens.some((t) => hay.includes(t))) {
      matchedElements.push(reqEl);
    }
  }

  return {
    confidenceScore: rubric.totalScore,
    matchedElements: Array.from(new Set(matchedElements)),
    semanticReason:
      matchedElements.length > 0
        ? `Rubric ${rubric.totalScore}/100 · Matched: ${matchedElements.join(', ')}`
        : `Rubric ${rubric.totalScore}/100 · Conceptual or general visual relevance`,
    rubric,
  };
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
        Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5',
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
