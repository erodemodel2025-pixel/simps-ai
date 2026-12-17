import type {
  AutocompleteSuggestionItem,
  CandidateRelation,
  DictionarySourceTier,
  DiscoveryFilters,
  DiscoverySearchResult,
  DiscoveryWordCandidate,
  PatternParseResult,
  PosDefinitionGroup,
  QuickDefinitionResult,
  ResearchCategory,
  ResearchSpecialEntry,
  ResearchSpecialResponse,
  ThesaurusPosTab,
  ThesaurusSort,
  WordFrequencyInfo,
} from '../src/shared/types.ts';
import { CURATED_BILINGUAL_LEXICON, TAMIL_LEXICON_MAP } from './data/tamilLexicon.ts';
import { extractContextualDisambiguation } from './contextEngine.ts';
import { getDictionaryDb, groupPosDefinitionsFromDb } from './dictionaryDb.ts';
import { fetchOxfordWordEntry, isOxfordConfigured } from './oxfordService.ts';
import { matchesParsedPattern } from './patternParser.ts';
import { hasTamilCharacters } from './validation.ts';

interface DatamuseWordRaw {
  word: string;
  score?: number;
  tags?: string[];
  numSyllables?: number;
  defs?: string[];
}

interface FreeDictEntry {
  word?: string;
  phonetic?: string;
  phonetics?: { text?: string; audio?: string }[];
  origin?: string;
  meanings?: {
    partOfSpeech?: string;
    definitions?: {
      definition?: string;
      example?: string;
      synonyms?: string[];
      antonyms?: string[];
    }[];
    synonyms?: string[];
    antonyms?: string[];
  }[];
}

interface WiktionaryDefItem {
  partOfSpeech?: string;
  language?: string;
  definitions?: {
    definition?: string;
    examples?: string[];
  }[];
}

export interface FullExternalDictionaryData {
  word: string;
  phonetic: string;
  ipa: string;
  audioUrl?: string;
  audioUrls?: {
    us?: string;
    uk?: string;
    in?: string;
  };
  ipaVariants?: {
    us?: string;
    uk?: string;
    in?: string;
  };
  inflections?: string[];
  usageLabels?: string[];
  regionalVariations?: { region: string; note: string; term?: string }[];
  sourceTier?: DictionarySourceTier;
  providerId?: string;
  attributionText?: string;
  licenseNote?: string;
  syllables: number;
  allPartsOfSpeech: PosDefinitionGroup[];
  primaryPos: string;
  shortDefinition: string;
  example: string;
  synonyms: string[];
  antonyms: string[];
  relatedWords: string[];
  rhymes: string[];
  homophones: string[];
  etymology: string;
  frequency: WordFrequencyInfo;
  sources: string[];
}

const cache = new Map<string, { expiresAt: number; value: unknown }>();
const CACHE_TTL_MS = 1000 * 60 * 15;
const MAX_CACHE_ENTRIES = 350;

function getCached<T>(key: string): T | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return null;
  }
  return hit.value as T;
}

function setCached(key: string, value: unknown): void {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, value });
}

function stripHtmlTags(raw?: string): string {
  if (!raw) return '';
  return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export const FALLBACK_LEXICON: {
  word: string;
  pos: string;
  phonetic?: string;
  ipa?: string;
  def: string;
  tamil?: string;
  etymology?: string;
  example?: string;
  syns: string[];
  ants: string[];
}[] = [
  {
    word: 'ubiquitous',
    pos: 'adjective',
    phonetic: 'yoo-BIK-wi-tuhs',
    ipa: '/juːˈbɪkwɪtəs/',
    def: 'Present, appearing, or found everywhere at the same time.',
    tamil: 'எங்கும் காணப்படும்; எங்கும் நிறைந்த',
    etymology: 'From Modern Latin "ubīquitās" (from Latin "ubīque", meaning "everywhere") + "-ous".',
    example: 'Smartphones have become ubiquitous in modern classrooms and cities.',
    syns: ['omnipresent', 'everywhere', 'pervasive', 'universal', 'widespread'],
    ants: ['rare', 'scarce', 'uncommon'],
  },
  {
    word: 'ephemeral',
    pos: 'adjective',
    phonetic: 'ih-FEM-er-uhl',
    ipa: '/ɪˈfɛmərəl/',
    def: 'Lasting for a very short time; fleeting or temporary.',
    tamil: 'சிறுநேரம் மட்டுமே நீடிக்கும்; நிலையற்ற',
    etymology: 'From Greek "ephēmeros" ("lasting only a day"), from "epi-" + "hēmera" ("day").',
    example: 'Morning dew on grass is ephemeral, vanishing once the sun rises.',
    syns: ['fleeting', 'transient', 'transitory', 'brief', 'short-lived'],
    ants: ['permanent', 'eternal', 'enduring'],
  },
  {
    word: 'ineffable',
    pos: 'adjective',
    phonetic: 'in-EF-uh-buhl',
    ipa: '/ɪnˈɛfəbəl/',
    def: 'Too great, extreme, or sacred to be expressed or described in words.',
    tamil: 'சொல்லால் விவரிக்க முடியாத',
    etymology: 'From Latin "ineffābilis" ("in-" not + "effārī" to utter out).',
    example: 'She felt an ineffable sense of peace looking at the mountain sunrise.',
    syns: ['indescribable', 'inexpressible', 'unspeakable', 'beyond words'],
    ants: ['expressible', 'definable'],
  },
  {
    word: 'pneumonoultramicroscopicsilicovolcanoconiosis',
    pos: 'noun',
    phonetic: 'noo-moh-noh-ul-truh-my-kruh-skop-ik-sil-i-koh-vol-kay-noh-koh-nee-OH-sis',
    ipa: '/ˌnjuːmənəʊˌʌltrəˌmaɪkrəˈskɒpɪkˌsɪlɪkəʊvɒlˌkeɪnəʊˌkəʊnɪˈəʊsɪs/',
    def: 'An artificial long word coined to refer to a lung disease caused by inhaling very fine silica or volcanic dust.',
    tamil: 'மிக நுண்ணிய சிலிக்கா மற்றும் எரிமலைத் தூசியை சுவாசிப்பதால் ஏற்படும் நுரையீரல் நோய்',
    etymology: 'Coined in 1935 by Everett M. Smith (President of the National Puzzlers’ League) combining Greek/Latin medical roots: pneumono- (lung) + ultra- + microscopic + silico- + volcano + konis (dust) + -osis (disease).',
    example: 'At 45 letters, pneumonoultramicroscopicsilicovolcanoconiosis is the longest word commonly listed in major English dictionaries.',
    syns: ['silicosis', 'pneumoconiosis'],
    ants: [],
  },
  {
    word: 'photosynthesis',
    pos: 'noun',
    phonetic: 'foh-toh-SIN-thuh-sis',
    ipa: '/ˌfəʊtəʊˈsɪnθəsɪs/',
    def: 'The biological process by which green plants and algae use sunlight to synthesize nutrients from carbon dioxide and water.',
    tamil: 'ஒளிச்சேர்க்கை (தாவரங்கள் சூரிய ஒளியால் உணவு தயாரிக்கும் செயல்முறை)',
    etymology: 'From Greek "phōs/phōtos" ("light") + "synthesis" ("putting together"). Coined in the late 19th century.',
    example: 'During photosynthesis, green leaves absorb sunlight and release oxygen into the air.',
    syns: ['carbon assimilation'],
    ants: [],
  },
  {
    word: 'democracy',
    pos: 'noun',
    phonetic: 'dih-MOK-ruh-see',
    ipa: '/dɪˈmɒkrəsi/',
    def: 'A system of government in which power is vested in the people and exercised directly or through freely elected representatives.',
    tamil: 'மக்களாட்சி / ஜனநாயகம்',
    etymology: 'From Greek "dēmokratia", combining "dēmos" ("the people") and "kratos" ("power, rule").',
    example: 'Free and fair elections are the cornerstone of a healthy democracy.',
    syns: ['self-government', 'representative government', 'republic'],
    ants: ['autocracy', 'dictatorship', 'tyranny'],
  },
  {
    word: 'serendipity',
    pos: 'noun',
    phonetic: 'ser-uhn-DIP-uh-tee',
    ipa: '/ˌsɛrənˈdɪpɪti/',
    def: 'The occurrence of finding valuable, pleasant, or helpful things completely by happy chance.',
    tamil: 'தற்செயலாகக் கிடைக்கும் இனிய நல்வாய்ப்பு',
    etymology: 'Coined by Horace Walpole in 1754 from "Serendip" (an old Persian name for Sri Lanka) in the tale "The Three Princes of Serendip".',
    example: 'Meeting her childhood mentor in a crowded airport was pure serendipity.',
    syns: ['happy accident', 'fortuity', 'providence', 'good fortune'],
    ants: ['misfortune', 'calamity'],
  },
  {
    word: 'rhythm',
    pos: 'noun',
    phonetic: 'RITH-uhm',
    ipa: '/ˈrɪðəm/',
    def: 'A strong, regular, repeated pattern of movement, beat, or sound.',
    tamil: 'தாளம்; சீரான ஓசை நயம்',
    etymology: 'From Greek "rhythmos" ("measured flow or movement"), related to "rhein" ("to flow"). Notable as the longest common English word spelled without A, E, I, O, or U.',
    example: 'The drummer kept a steady rhythm throughout the entire performance.',
    syns: ['cadence', 'beat', 'tempo', 'pulse', 'meter'],
    ants: ['arrhythmia', 'irregularity'],
  },
  {
    word: 'meticulous',
    pos: 'adjective',
    phonetic: 'muh-TIK-yoo-luhs',
    ipa: '/məˈtɪkjʊləs/',
    def: 'Showing extreme care and precision about tiny details; very thorough and accurate.',
    tamil: 'நுணுக்கமான, மிகக் கவனமான',
    etymology: 'From Latin "meticulōsus" ("fearful, timid", from "metus" fear), shifting in modern English to mean painstaking care.',
    example: 'The watchmaker was meticulous when assembling each microscopic gear.',
    syns: ['thorough', 'precise', 'scrupulous', 'exacting', 'attentive'],
    ants: ['careless', 'sloppy', 'negligent'],
  },
  {
    word: 'bibliophile',
    pos: 'noun',
    phonetic: 'BIB-lee-uh-fyl',
    ipa: '/ˈbɪbliəfaɪl/',
    def: 'A person who collects or has a great love of books.',
    tamil: 'புத்தகப் பிரியர்; நூல்களை நேசிப்பவர்',
    etymology: 'From Greek "biblion" ("book") + "philos" ("loving, dear").',
    example: 'As a lifelong bibliophile, she spent hours exploring independent bookshops.',
    syns: ['bookworm', 'book-lover', 'reader'],
    ants: ['bibliophobe'],
  },
  { word: 'hilarious', pos: 'adjective', phonetic: 'hih-LAIR-ee-uhs', ipa: '/hɪˈlɛəriəs/', def: 'Extremely amusing or funny; causing great laughter.', tamil: 'மிகவும் நகைச்சுவையான; சிரிப்பூட்டும்', etymology: 'From Latin "hilaris" ("cheerful"), from Greek "hilaros".', example: 'The speaker told a hilarious story that made the whole hall laugh.', syns: ['comical', 'hysterical', 'amusing', 'witty', 'laughable'], ants: ['tragic', 'solemn', 'gloomy'] },
  { word: 'resilient', pos: 'adjective', phonetic: 'ri-ZIL-yuhnt', ipa: '/rɪˈzɪljənt/', def: 'Able to recover strength, spirit, or shape quickly after difficulties.', tamil: 'சவால்களிலிருந்து விரைவில் மீளும் திறனுள்ள', etymology: 'From Latin "resilīre" ("to leap back, recoil").', example: 'Resilient learners treat mistakes as helpful stepping stones.', syns: ['adaptable', 'tough', 'buoyant', 'hardy', 'enduring'], ants: ['fragile', 'brittle', 'vulnerable'] },
  { word: 'benevolent', pos: 'adjective', phonetic: 'buh-NEV-uh-luhnt', ipa: '/bəˈnɛvələnt/', def: 'Well-meaning, kind, and genuinely wanting good for others.', tamil: 'பரோபகாரமுள்ள, நல்மனம் கொண்ட', etymology: 'From Latin "bene" ("well") + "volens" ("wishing").', example: 'A benevolent mentor helped guide new students every semester.', syns: ['kind', 'generous', 'compassionate', 'charitable', 'humane'], ants: ['malevolent', 'cruel', 'selfish'] },
  { word: 'polyglot', pos: 'noun', phonetic: 'POL-ee-glot', ipa: '/ˈpɒlɪɡlɒt/', def: 'A person who knows, speaks, or writes several languages.', tamil: 'பல மொழிகள் அறிந்தவர்; பன்மொழிப் புலவர்', etymology: 'From Greek "polys" ("many") + "glōtta" ("tongue, language").', example: 'As a passionate polyglot, she read novels in Tamil, English, and French.', syns: ['linguist', 'multilingual'], ants: ['monolingual'] },
  { word: 'petrichor', pos: 'noun', phonetic: 'PET-ri-kor', ipa: '/ˈpɛtrɪkɔːr/', def: 'A pleasant earthy smell that accompanies the first rain after dry weather.', tamil: 'முதல் மழையின் மண் வாசனை', etymology: 'Coined in 1964 by Isabel Bear & Richard Thomas from Greek "petra" (stone) + "ichor" (ethereal fluid).', example: 'The warm petrichor drifted across the courtyard as the monsoon clouds opened.', syns: ['earthy aroma', 'rain scent'], ants: [] },
  { word: 'wander', pos: 'verb', phonetic: 'WON-der', ipa: '/ˈwɒndər/', def: 'Walk or move about in a leisurely, casual, or unhurried way without a fixed course.', tamil: 'இலக்கின்றி உலாவுதல்; மெல்லச் சுற்றித் திரிதல்', etymology: 'From Old English "wandrian" ("to roam about, stray").', example: 'We liked to wander through old bookstalls on Sunday afternoons.', syns: ['roam', 'meander', 'ramble', 'stroll', 'drift'], ants: ['hurry', 'sprint', 'march'] },
  { word: 'roam', pos: 'verb', phonetic: 'rohm', ipa: '/rəʊm/', def: 'Move about or travel widely and freely without a fixed destination.', tamil: 'சுதந்திரமாகச் சுற்றித் திரிதல்', etymology: 'Middle English origin; related to wandering widely over open land.', example: 'Wild elephants roam peacefully across the protected forest reserve.', syns: ['wander', 'range', 'ramble', 'meander'], ants: ['settle', 'stay'] },
  { word: 'meander', pos: 'verb', phonetic: 'mee-AN-der', ipa: '/miˈændər/', def: 'Follow a winding course like a river, or wander slowly without urgency.', tamil: 'வளைந்து நெளிந்து ஓடுதல்; மெல்ல உலாவுதல்', etymology: 'From the winding Maeander River (Büyük Menderes) in ancient Anatolia.', example: 'Forest streams meander gently between mossy boulders.', syns: ['wind', 'wander', 'roam', 'weave'], ants: ['charge', 'rush'] },
  { word: 'enormous', pos: 'adjective', phonetic: 'ih-NOR-muhs', ipa: '/ɪˈnɔːməs/', def: 'Very large in size, scale, quantity, or extent.', tamil: 'மிகப் பிரம்மாண்டமான; அளப்பரிய', etymology: 'From Latin "enormis" ("out of rule, extraordinary"), from "e-" (out of) + "norma" (norm).', example: 'The whale cast an enormous shadow beneath the clear surface.', syns: ['colossal', 'immense', 'gigantic', 'vast', 'mammoth'], ants: ['tiny', 'minute', 'minuscule'] },
  { word: 'fragile', pos: 'adjective', phonetic: 'FRAJ-uhl', ipa: '/ˈfrædʒaɪl/', def: 'Easily broken, shattered, or damaged; delicate.', tamil: 'எளிதில் உடையக்கூடிய; மென்மையான', etymology: 'From Latin "fragilis" ("breakable"), from "frangere" ("to break").', example: 'Handle the fragile hand-painted porcelain lantern with both hands.', syns: ['delicate', 'brittle', 'frail', 'breakable'], ants: ['sturdy', 'resilient', 'durable'] },
  { word: 'silent', pos: 'adjective', def: 'Not making or accompanied by any sound.', tamil: 'அமைதியான; ஓசையற்ற', syns: ['quiet', 'noiseless', 'still', 'mute'], ants: ['loud', 'noisy', 'boisterous'] },
  { word: 'listen', pos: 'verb', def: 'Give attentive focus to a sound or spoken words.', tamil: 'கவனமாகக் கேட்டல்', syns: ['hear', 'heed', 'attend'], ants: ['ignore'] },
  { word: 'enlist', pos: 'verb', def: 'Enroll or engage willingly in a cause, group, or service.', tamil: 'இணைதல் / சேர்த்துக்கொள்ளுதல்', syns: ['join', 'recruit', 'enroll'], ants: ['withdraw'] },
  { word: 'tinsel', pos: 'noun', def: 'Shiny metallic strips used for festive decoration.', tamil: 'மினுமினுக்கும் அலங்காரப் பட்டை', syns: ['glitter', 'sparkle'], ants: [] },
  { word: 'cat', pos: 'noun', def: 'A small domesticated carnivorous mammal.', tamil: 'பூனை', syns: ['feline', 'kitty'], ants: [] },
  { word: 'cut', pos: 'verb', def: 'Make an opening, separation, or incision with a sharp edge.', tamil: 'வெட்டுதல்', syns: ['slice', 'carve', 'trim'], ants: ['mend', 'join'] },
  { word: 'cot', pos: 'noun', def: 'A small, light, portable bed.', tamil: 'சிறிய கட்டில்', syns: ['bunk', 'bed'], ants: [] },
  { word: 'happy', pos: 'adjective', phonetic: 'HAP-ee', ipa: '/ˈhæpi/', def: 'Feeling or showing genuine pleasure, joy, or contentment.', tamil: 'மகிழ்ச்சியான; மனநிறைவான', etymology: 'From Middle English "hap" ("chance, good fortune").', example: 'Everyone felt happy to see the library reopen with sunny windows.', syns: ['joyful', 'cheerful', 'delighted', 'elated', 'ecstatic', 'content', 'pleased'], ants: ['sad', 'miserable', 'unhappy'] },
  { word: 'brave', pos: 'adjective', phonetic: 'brayv', ipa: '/breɪv/', def: 'Ready to face and endure danger, fear, or difficulty with courage.', tamil: 'துணிச்சலான; வீரமுள்ள', etymology: 'From Italian "bravo" ("courageous, bold").', example: 'The brave firefighter carried the puppy out safely.', syns: ['courageous', 'valiant', 'fearless', 'bold', 'gallant'], ants: ['cowardly', 'timid', 'fearful'] },
  { word: 'eloquent', pos: 'adjective', phonetic: 'EL-uh-kwuhnt', ipa: '/ˈɛləkwənt/', def: 'Fluent, expressive, and persuasive in speaking or writing.', tamil: 'சொல்வளம் மிக்க, ஆற்றல்மிக்க', etymology: 'From Latin "eloqui" ("to speak out cleanly").', example: 'Her eloquent tribute moved every listener in the auditorium.', syns: ['articulate', 'expressive', 'fluent', 'silver-tongued'], ants: ['inarticulate', 'halting'] },
  { word: 'nostalgia', pos: 'noun', phonetic: 'no-STAL-juh', ipa: '/nɒˈstældʒə/', def: 'A warm, bittersweet sentimental longing for happy memories of the past.', tamil: 'பழைய இனிய நினைவுகளை எண்ணி ஏங்கும் உணர்வு', etymology: 'Coined in 1688 from Greek "nostos" (homecoming) + "algos" (ache/longing).', example: 'The smell of summer rain brought a gentle wave of childhood nostalgia.', syns: ['reminiscence', 'wistfulness', 'longing'], ants: [] },
  { word: 'loquacious', pos: 'adjective', phonetic: 'loh-KWAY-shuhs', ipa: '/ləˈkweɪʃəs/', def: 'Tending to talk a great deal; very talkative.', tamil: 'அதிகமாகப் பேசிக்கொண்டே இருக்கும்', etymology: 'From Latin "loquax" ("talkative"), from "loqui" ("to speak").', example: 'The loquacious guide knew a story for every street corner.', syns: ['talkative', 'garrulous', 'chatty'], ants: ['taciturn', 'quiet'] },
  { word: 'radar', pos: 'noun', def: 'A system for detecting objects and measuring distance by radio waves.', tamil: 'ரேடார் கருவி', syns: ['sonar'], ants: [] },
  { word: 'kayak', pos: 'noun', def: 'A small narrow canoe-like boat propelled with a double-bladed paddle.', tamil: 'ஒற்றை ஆள் துடுப்புப் படகு', syns: ['canoe'], ants: [] },
  { word: 'level', pos: 'noun', def: 'A horizontal plane or relative degree of height, skill, or rank.', tamil: 'சமநிலை / தரம்', syns: ['tier', 'stage', 'grade'], ants: ['uneven'] },
  { word: 'racecar', pos: 'noun', def: 'A high-speed automobile engineered for racing.', tamil: 'பந்தயக் கார்', syns: ['racer'], ants: [] },
  { word: 'rotator', pos: 'noun', def: 'A muscle or mechanical component that rotates a part.', tamil: 'சுழலும் தசை அல்லது இயந்திரம்', syns: ['spinner'], ants: [] },
  { word: 'deified', pos: 'adjective', def: 'Treated, revered, or worshipped as a god.', tamil: 'தெய்வமாகப் போற்றப்பட்ட', syns: ['idolized', 'exalted'], ants: ['condemned'] },
  {
    word: 'acrophobia',
    pos: 'noun',
    phonetic: 'ak-ruh-FOH-bee-uh',
    ipa: '/ˌækrəˈfəʊbiə/',
    def: 'An intense, persistent fear of heights.',
    tamil: 'உயரமான இடங்களைப் பார்க்கும்போது ஏற்படும் அதீத அச்சம்',
    etymology: 'From Greek "akron" (summit, peak, high place) + "phobos" (fear).',
    example: 'Because of his mild acrophobia, he stayed back from the cliff edge.',
    syns: ['fear of heights', 'vertigo'],
    ants: [],
  },
  {
    word: 'monophobia',
    pos: 'noun',
    phonetic: 'mon-uh-FOH-bee-uh',
    ipa: '/ˌmɒnəˈfəʊbiə/',
    def: 'An acute fear of being alone or isolated from others.',
    tamil: 'தனிமையில் இருப்பதைப் பற்றிய அதீத பயம்',
    etymology: 'From Greek "monos" (alone, single) + "phobos" (fear).',
    example: 'Warm community routines helped ease her monophobia during winter.',
    syns: ['autophobia', 'isolophobia'],
    ants: [],
  },
  {
    word: 'astronomer',
    pos: 'noun',
    phonetic: 'uh-STRON-uh-mer',
    ipa: '/əˈstrɒnəmər/',
    def: 'A scientist who studies stars, planets, galaxies, and the universe.',
    tamil: 'வானியலாளர்; விண்மீன்கள் மற்றும் கோள்களை ஆராய்பவர்',
    etymology: 'From Greek "astron" (star) + "nomos" (law, arranging).',
    example: 'The astronomer aimed the observatory telescope toward Saturn.',
    syns: ['astrophysicist', 'stargazer', 'cosmologist'],
    ants: [],
  },
  {
    word: 'serene',
    pos: 'adjective',
    phonetic: 'suh-REEN',
    ipa: '/səˈriːn/',
    def: 'Calm, peaceful, clear, and untroubled.',
    tamil: 'அமைதியான, சலனமற்ற, தெளிவான',
    etymology: 'From Latin "serēnus" ("clear, fair, calm weather").',
    example: 'The mountain lake remained serene at dawn.',
    syns: ['tranquil', 'peaceful', 'placid', 'calm'],
    ants: ['turbulent', 'chaotic', 'agitated'],
  },
  {
    word: 'obscure',
    pos: 'adjective',
    phonetic: 'uhb-SKYOOR',
    ipa: '/əbˈskjʊər/',
    def: 'Difficult to understand, unclear, or not well known.',
    tamil: 'புரிந்துகொள்ளக் கடினமான; தெளிவற்ற; அறியப்படாத',
    etymology: 'From Latin "obscūrus" ("dark, hidden, indistinct").',
    example: 'The footnote explained an obscure historical reference.',
    syns: ['cryptic', 'esoteric', 'arcane', 'abstruse', 'unclear'],
    ants: ['clear', 'obvious', 'famous'],
  },
  {
    word: 'esoteric',
    pos: 'adjective',
    phonetic: 'es-uh-TER-ik',
    ipa: '/ˌɛsəˈtɛrɪk/',
    def: 'Intended for or likely to be understood by only a small number of people with specialized knowledge.',
    tamil: 'சிறப்பு அறிவுடைய சிலருக்கு மட்டுமே புரியும் நுட்பமான',
    etymology: 'From Greek "esōterikos" ("belonging to an inner circle").',
    example: 'Quantum notation can look esoteric to first-time readers.',
    syns: ['arcane', 'abstruse', 'obscure', 'cryptic'],
    ants: ['accessible', 'familiar', 'commonplace'],
  },
  {
    word: 'cryptic',
    pos: 'adjective',
    phonetic: 'KRIP-tik',
    ipa: '/ˈkrɪptɪk/',
    def: 'Having a meaning that is mysterious, hidden, or puzzling.',
    tamil: 'மறைபொருளான, எளிதில் புரியாத',
    etymology: 'From Greek "kryptos" ("hidden, secret").',
    example: 'He left a cryptic clue inside the library book.',
    syns: ['enigmatic', 'mysterious', 'obscure', 'puzzling'],
    ants: ['clear', 'explicit', 'straightforward'],
  },
  {
    word: 'elated',
    pos: 'adjective',
    phonetic: 'ih-LAY-tid',
    ipa: '/ɪˈleɪtɪd/',
    def: 'Very happy, proud, and excited, especially after success or good news.',
    tamil: 'மிகுந்த மகிழ்ச்சியும் உற்சாகமும் அடைந்த',
    etymology: 'From Latin "ēlātus" ("lifted up, raised in spirit").',
    example: 'The students were elated when their science model won first prize.',
    syns: ['ecstatic', 'delighted', 'overjoyed', 'thrilled', 'jubilant'],
    ants: ['dejected', 'crestfallen', 'despondent'],
  },
  {
    word: 'ecstatic',
    pos: 'adjective',
    phonetic: 'ek-STAT-ik',
    ipa: '/ɪkˈstætɪk/',
    def: 'Feeling or expressing overwhelming happiness or joyful excitement.',
    tamil: 'மட்டற்ற பரவசமும் பெருமகிழ்ச்சியும் கொண்ட',
    etymology: 'From Greek "ekstasis" ("standing outside oneself" in wonder or joy).',
    example: 'Fans grew ecstatic after the championship goal.',
    syns: ['elated', 'rapturous', 'overjoyed', 'delighted'],
    ants: ['miserable', 'indifferent', 'melancholy'],
  },
  {
    word: 'delighted',
    pos: 'adjective',
    phonetic: 'dih-LY-tid',
    ipa: '/dɪˈlaɪtɪd/',
    def: 'Feeling or showing great pleasure and warm satisfaction.',
    tamil: 'மிகவும் மகிழ்ச்சியடைந்த; அகமகிழ்ந்த',
    etymology: 'From Old French "delitier" (to please), from Latin "dēlectāre".',
    example: 'She was delighted to receive a handwritten letter.',
    syns: ['pleased', 'elated', 'thrilled', 'glad'],
    ants: ['disappointed', 'displeased'],
  },
  {
    word: 'joyful',
    pos: 'adjective',
    phonetic: 'JOY-fuhl',
    ipa: '/ˈdʒɔɪfʊl/',
    def: 'Full of deep happiness, warmth, and celebratory gladness.',
    tamil: 'ஆனந்தம் நிறைந்த; உள்ளம் பூரிக்கும்',
    etymology: 'From "joy" (Old French "joie", Latin "gaudia") + "-ful".',
    example: 'A joyful chorus echoed through the school hall.',
    syns: ['happy', 'jubilant', 'cheerful', 'glad', 'merry'],
    ants: ['sorrowful', 'mournful', 'gloomy'],
  },
  {
    word: 'volcano',
    pos: 'noun',
    phonetic: 'vol-KAY-noh',
    ipa: '/vɒlˈkeɪnəʊ/',
    def: 'A mountain or opening in Earth’s crust through which molten lava, ash, and gases erupt.',
    tamil: 'எரிமலை',
    etymology: 'Named after Vulcan, the Roman god of fire.',
    example: 'Geologists monitored the dormant volcano carefully.',
    syns: ['crater', 'caldera'],
    ants: [],
  },
  {
    word: 'metamorphosis',
    pos: 'noun',
    phonetic: 'met-uh-MOR-fuh-sis',
    ipa: '/ˌmɛtəˈmɔːfəsɪs/',
    def: 'A dramatic, complete transformation in form, structure, or character — such as a caterpillar becoming a butterfly.',
    tamil: 'உருமாற்றம் (கூட்டுப்புழுவிலிருந்து வண்ணத்துப்பூச்சியாக முழுமையாக மாறுவது போன்ற நிலை)',
    etymology: 'From Greek "meta-" (change) + "morphē" (form, shape).',
    example: 'Seeing the butterfly emerge made metamorphosis unforgettable.',
    syns: ['transformation', 'transmutation', 'rebirth'],
    ants: ['stagnation'],
  },
  {
    word: 'metaphor',
    pos: 'noun',
    phonetic: 'MET-uh-for',
    ipa: '/ˈmɛtəfɔːr/',
    def: 'A figure of speech comparing two different things directly by saying one thing is another.',
    tamil: 'உருவகம்; ஒன்றை மற்றொன்றாக நேரடியாக ஒப்பிட்டுக் கூறும் அணி',
    etymology: 'From Greek "metaphora" ("carrying across"), from "meta-" + "pherein" ("to carry").',
    example: 'Calling the library a sanctuary is a gentle metaphor.',
    syns: ['figure of speech', 'analogy', 'allegory', 'symbol'],
    ants: ['literal statement', 'fact'],
  },
  {
    word: 'courage',
    pos: 'noun',
    phonetic: 'KUR-ij',
    ipa: '/ˈkʌrɪdʒ/',
    def: 'Inner strength to face fear, danger, or difficulty bravely and do what is right.',
    tamil: 'தைரியம்; அச்சமின்றித் துணிந்து செயல்படும் மனவலிமை',
    etymology: 'From Old French "corage", from Latin "cor" ("heart").',
    example: 'Speaking up truthfully took quiet courage.',
    syns: ['bravery', 'valor', 'boldness', 'grit'],
    ants: ['cowardice', 'timidity', 'fearfulness'],
  },
  {
    word: 'reluctant',
    pos: 'adjective',
    phonetic: 'ri-LUK-tuhnt',
    ipa: '/rɪˈlʌktənt/',
    def: 'Unwilling and hesitant to do something; needing persuasion.',
    tamil: 'தயக்கமுள்ள; விருப்பமில்லாமல் பின்வாங்கும்',
    etymology: 'From Latin "reluctans" ("struggling against").',
    example: 'She was reluctant to leave before finishing the chapter.',
    syns: ['hesitant', 'unwilling', 'disinclined', 'loath'],
    ants: ['eager', 'willing', 'enthusiastic'],
  },
  {
    word: 'ambiguous',
    pos: 'adjective',
    phonetic: 'am-BIG-yoo-uhs',
    ipa: '/æmˈbɪɡjuəs/',
    def: 'Open to more than one interpretation; unclear or having a double meaning.',
    tamil: 'இருபொருள்படும்; தெளிவற்ற',
    etymology: 'From Latin "ambigere" ("to waver, go both ways").',
    example: 'The sign at the trail fork felt ambiguous.',
    syns: ['unclear', 'vague', 'equivocal', 'cryptic'],
    ants: ['clear', 'explicit', 'definite'],
  },
  {
    word: 'creative',
    pos: 'adjective',
    phonetic: 'kree-AY-tiv',
    ipa: '/kriˈeɪtɪv/',
    def: 'Using imagination and original ideas to make, design, or express something new.',
    tamil: 'படைப்பாற்றல் மிக்க; புதிய யோசனைகளை உருவாக்கும்',
    etymology: 'From Latin "creātīvus", from "creāre" ("to create").',
    example: 'She sketched a creative lantern design out of recycled glass.',
    syns: ['imaginative', 'inventive', 'original', 'innovative'],
    ants: ['unimaginative', 'conventional'],
  },
];

// Curated Research Datasets for Specialized Modes (Palindromes, Pangrams, Contronyms, Homonyms, Roots, Idioms, Phrasal Verbs, Unusual)
export const CURATED_PALINDROMES: ResearchSpecialEntry[] = [
  { term: 'Level', category: 'palindrome', summary: 'Reads identically forward and backward (5 letters).', detail: 'Functions as noun, verb, and adjective.', example: 'Keep the shelf level.', tamilMeaning: 'சமநிலை', metaTag: '5 letters' },
  { term: 'Radar', category: 'palindrome', summary: 'Acronym for RAdio Detection And Ranging.', detail: 'Coined in 1940 by the US Navy and happens to form a perfect palindrome.', example: 'Air traffic controllers watched the radar screen.', tamilMeaning: 'ரேடார் கருவி', metaTag: '5 letters' },
  { term: 'Kayak', category: 'palindrome', summary: 'Borrowed from Inuit "qajaq" ("small boat").', detail: 'Remains a classic 5-letter palindrome in English.', example: 'They paddled the kayak across the calm lake.', tamilMeaning: 'ஒற்றை ஆள் படகு', metaTag: '5 letters' },
  { term: 'Rotator', category: 'palindrome', summary: '7-letter anatomical & mechanical palindrome.', detail: 'Commonly known from the "rotator cuff" in the shoulder.', example: 'Athletes stretch the rotator muscles before pitching.', tamilMeaning: 'சுழலும் தசை / இயந்திரம்', metaTag: '7 letters' },
  { term: 'Deified', category: 'palindrome', summary: '7-letter past participle palindrome meaning "treated as a god".', detail: 'Derived from Latin "deificare".', example: 'Ancient emperors were sometimes deified after death.', tamilMeaning: 'தெய்வமாகப் போற்றப்பட்ட', metaTag: '7 letters' },
  { term: 'Repaper', category: 'palindrome', summary: '7-letter palindrome verb meaning "to put new wallpaper on".', detail: 'Rare palindromic verb formed with prefix re-.', example: 'We decided to repaper the study room.', tamilMeaning: 'மீண்டும் காகிதம் ஒட்டுதல்', metaTag: '7 letters' },
  { term: 'Madam / Civic / Noon', category: 'palindrome', summary: 'Everyday 5-letter and 4-letter palindromes.', detail: 'Among the most frequently used palindromes in standard writing.', example: 'Civic duty begins at noon.', tamilMeaning: 'பொதுவான இருபுறச் சொற்கள்', metaTag: '4–5 letters' },
  { term: 'Aibohphobia', category: 'palindrome', summary: 'Playful 11-letter palindrome meaning "fear of palindromes".', detail: 'Humorous coinage intentionally crafted as a palindrome itself.', example: 'Linguists joke about aibohphobia in wordplay classes.', tamilMeaning: 'இருபுறச் சொல் அச்சம்', metaTag: '11 letters' },
];

export const CURATED_PANGRAMS: ResearchSpecialEntry[] = [
  { term: 'The quick brown fox jumps over the lazy dog.', category: 'pangram', summary: 'The most famous 35-letter English pangram (uses all 26 letters).', detail: 'Used globally since the late 1800s to test typewriters, fonts, and keyboards.', tamilMeaning: '26 ஆங்கில எழுத்துகளையும் கொண்ட பிரபல வாக்கியம்', metaTag: '35 letters' },
  { term: 'Sphinx of black quartz, judge my vow.', category: 'pangram', summary: 'A compact 29-letter pangram widely used in modern typography.', detail: 'Favorite of graphic designers for showcasing dramatic capitals and punctuation.', tamilMeaning: '29 எழுத்து சுருக்க பங்க்ராம்', metaTag: '29 letters' },
  { term: 'Pack my box with five dozen liquor jugs.', category: 'pangram', summary: '32-letter pangram with clear, natural phrasing.', detail: 'Covers rare consonants j, q, x, z gracefully without awkward words.', tamilMeaning: '32 எழுத்து முழுமை வாக்கியம்', metaTag: '32 letters' },
  { term: 'Waltz, bad nymph, for quick jigs vex.', category: 'pangram', summary: 'Near-perfect 28-letter pangram.', detail: 'Squeezes almost every consonant into minimal space.', tamilMeaning: '28 எழுத்து அரிய பங்க்ராம்', metaTag: '28 letters' },
  { term: 'Mr. Jock, TV quiz PhD, bags few lynx.', category: 'pangram', summary: 'Ultra-short 26-letter perfect pangram (using abbreviations).', detail: 'Each of the 26 English letters appears exactly once.', tamilMeaning: 'ஒவ்வொரு எழுத்தும் ஒரே முறை வரும் 26 எழுத்து வாக்கியம்', metaTag: '26 letters (Perfect)' },
];

export const CURATED_CONTRONYMS: ResearchSpecialEntry[] = [
  { term: 'Sanction', category: 'contronyms', summary: 'Meaning 1: Give official approval. Meaning 2: Impose a penalty.', detail: 'One word functioning as an antonym to itself depending on context.', example: 'The board sanctioned the plan / Nations imposed economic sanctions.', tamilMeaning: 'அனுமதி அளித்தல் / தண்டனை விதித்தல்', metaTag: 'Auto-antonym' },
  { term: 'Cleave', category: 'contronyms', summary: 'Meaning 1: Split apart cleanly. Meaning 2: Cling tightly together.', detail: 'Two distinct Old English roots ("clēofan" = split, "clifian" = adhere) merged into one spelling.', example: 'Cleave the wood in two / Cleave to one’s principles.', tamilMeaning: 'பிளத்தல் / இறுக்கமாகப் பற்றிக்கொள்ளுதல்', metaTag: 'Dual Old English roots' },
  { term: 'Oversight', category: 'contronyms', summary: 'Meaning 1: Watchful supervision. Meaning 2: An accidental failure to notice.', detail: 'Notice how noun context decides whether someone watched closely or missed something.', example: 'Regulatory oversight / A minor clerical oversight.', tamilMeaning: 'கண்காணிப்பு / கவனக்குறைவு', metaTag: 'Auto-antonym' },
  { term: 'Dust', category: 'contronyms', summary: 'Meaning 1: Remove fine dust. Meaning 2: Sprinkle fine powder onto.', detail: 'Context transforms the direction of the action.', example: 'Dust the bookshelf / Dust the cake with powdered sugar.', tamilMeaning: 'தூசி துடைத்தல் / தூவுதல்', metaTag: 'Auto-antonym' },
  { term: 'Left', category: 'contronyms', summary: 'Meaning 1: Departed. Meaning 2: Remaining behind.', detail: 'Depends on whether the subject performed or remained after an event.', example: 'Everyone left the hall / Only two seats were left.', tamilMeaning: 'புறப்பட்டுச் சென்ற / மீதமுள்ள', metaTag: 'Auto-antonym' },
  { term: 'Fast', category: 'contronyms', summary: 'Meaning 1: Moving rapidly. Meaning 2: Held firmly motionless (stuck fast).', detail: 'Survives in nautical and idiomatic phrases like "hold fast" and "colorfast".', example: 'A fast runner / The ship held fast in the ice.', tamilMeaning: 'வேகமான / அசையாத உறுதியான', metaTag: 'Auto-antonym' },
  { term: 'Clip', category: 'contronyms', summary: 'Meaning 1: Fasten together. Meaning 2: Cut apart.', detail: 'Uses paper clips to join vs scissors to cut.', example: 'Clip the receipts together / Clip the hedge.', tamilMeaning: 'சேர்த்து இணைத்தல் / வெட்டுதல்', metaTag: 'Auto-antonym' },
  { term: 'Weathered', category: 'contronyms', summary: 'Meaning 1: Worn down by storms. Meaning 2: Survived a storm intact.', detail: 'Verb vs adjective nuance.', example: 'Weathered wooden planks / Weathered the financial storm.', tamilMeaning: 'காலத்தால் தேய்ந்த / சவாலைக் கடந்து நின்ற', metaTag: 'Auto-antonym' },
];

export const CURATED_HOMONYMS: ResearchSpecialEntry[] = [
  { term: 'Bat', category: 'homonyms', summary: '1. Nocturnal flying mammal. 2. Wooden club used in cricket or baseball.', detail: 'Unrelated origins that converged into identical spelling and pronunciation.', example: 'A fruit bat flew past the cricket bat.', tamilMeaning: 'வௌவால் / மட்டை', metaTag: 'Noun / Verb' },
  { term: 'Bank', category: 'homonyms', summary: '1. Financial institution. 2. Sloping edge beside a river.', detail: 'Italian "banco" (moneychanger bench) vs Old Norse "bakki" (river slope).', example: 'We walked along the river bank toward the local bank.', tamilMeaning: 'வங்கி / ஆற்றங்கரை', metaTag: 'Dual origin' },
  { term: 'Bark', category: 'homonyms', summary: '1. Outer covering of a tree trunk. 2. Sharp cry of a dog.', detail: 'Distinct etymologies sharing identical form and sound.', example: 'The dog’s bark echoed against the rough oak bark.', tamilMeaning: 'மரப்பட்டை / நாய் குரைப்பு', metaTag: 'Noun / Verb' },
  { term: 'Crane', category: 'homonyms', summary: '1. Tall long-legged bird. 2. Heavy lifting machine on construction sites.', detail: 'Named after the bird because the machine resembles its long neck.', example: 'A white crane landed near the construction crane.', tamilMeaning: 'நாரை / பாரந்தூக்கி இயந்திரம்', metaTag: 'Metaphorical extension' },
  { term: 'Scale', category: 'homonyms', summary: '1. Overlapping fish/reptile plate. 2. Weighing instrument. 3. Sequence of musical notes.', detail: 'Multiple unrelated histories (Old French "escale", Old Norse "skál", Latin "scala").', example: 'Practice the piano scale before checking the kitchen scale.', tamilMeaning: 'செதில் / தராசு / இசைச் சுர வரிசை', metaTag: '3 senses' },
  { term: 'Spring', category: 'homonyms', summary: '1. Season after winter. 2. Coiled metal device. 3. Natural water source. 4. To leap.', detail: 'One of English’s richest multi-sense words.', example: 'Fresh spring water flowed near the garden.', tamilMeaning: 'வசந்த காலம் / சுருள் / நீரூற்று', metaTag: '4+ senses' },
];

export const CURATED_ROOTS: ResearchSpecialEntry[] = [
  { term: 'bio- (Greek: life)', category: 'roots', summary: 'Appears in biology, biography, biosphere, symbiotic, antibiotic.', detail: 'Denotes living organisms or human life history.', tamilMeaning: 'உயிர் / வாழ்க்கை', metaTag: 'Greek root' },
  { term: 'chron- (Greek: time)', category: 'roots', summary: 'Appears in chronicle, chronological, synchronize, chronic, anachronism.', detail: 'Derived from Greek "khronos".', tamilMeaning: 'காலம் / நேரம்', metaTag: 'Greek root' },
  { term: 'bene- (Latin: good / well)', category: 'roots', summary: 'Appears in benevolent, benefit, benefactor, benign, benediction.', detail: 'Opposite of Latin "mal-" (bad/ill).', tamilMeaning: 'நல்ல / நன்மை', metaTag: 'Latin root' },
  { term: 'spect- / spic- (Latin: look / see)', category: 'roots', summary: 'Appears in inspect, perspective, spectacle, conspicuous, circumspect.', detail: 'From Latin "specere" ("to look at").', tamilMeaning: 'பார்த்தல் / கவனித்தல்', metaTag: 'Latin root' },
  { term: 'phil- (Greek: love / fondness)', category: 'roots', summary: 'Appears in bibliophile, philosophy, philanthropy, philology.', detail: 'Denotes affinity, devotion, or friendship.', tamilMeaning: 'அன்பு / நேசம்', metaTag: 'Greek root' },
  { term: 'photo- (Greek: light)', category: 'roots', summary: 'Appears in photosynthesis, photograph, photon, photogenic.', detail: 'From Greek "phōs, phōtos".', tamilMeaning: 'ஒளி', metaTag: 'Greek root' },
];

export const CURATED_IDIOMS: ResearchSpecialEntry[] = [
  { term: 'Break the ice', category: 'idioms', summary: 'To ease tension or start friendly conversation in a quiet group.', detail: 'Originally referred to ships clearing frozen channels for others to follow.', example: 'A quick riddle helped break the ice on the first day.', tamilMeaning: 'தயக்கத்தை நீக்கிப் பேச்சைத் தொடங்குதல்', metaTag: 'Idiom' },
  { term: 'Under the weather', category: 'idioms', summary: 'Feeling slightly unwell, tired, or out of sorts rather than seriously ill.', detail: 'Originally a nautical phrase for sailors retreating below deck during rough seas.', example: 'I am feeling a bit under the weather today, so I will rest early.', tamilMeaning: 'உடல்நலக் குறைவாக / சற்றுச் சோர்வாக உணர்தல்', metaTag: 'Idiom' },
  { term: 'Piece of cake', category: 'idioms', summary: 'A task that is remarkably easy and effortless to complete.', detail: 'Mid-20th-century everyday idiom comparing an easy task to enjoying cake.', example: 'With regular practice, that grammar quiz was a piece of cake.', tamilMeaning: 'மிகவும் எளிதான செயல்', metaTag: 'Idiom' },
  { term: 'Burn the midnight oil', category: 'idioms', summary: 'Work, read, or study late into the night.', detail: 'Dates back to when oil lamps lit desks before electricity.', example: 'Students often burn the midnight oil the week before final exams.', tamilMeaning: 'இரவு வெகுநேரம் வரை கண்விழித்துப் படித்தல் / உழைத்தல்', metaTag: 'Idiom' },
  { term: 'Spill the beans', category: 'idioms', summary: 'Accidentally or prematurely reveal a secret.', detail: 'Associated with ancient Greek voting jars using colored beans.', example: 'Wait until the surprise party before anyone spills the beans!', tamilMeaning: 'இரகசியத்தைத் தவறுதலாக வெளிப்படுத்துதல்', metaTag: 'Idiom' },
  { term: 'Once in a blue moon', category: 'idioms', summary: 'Happening very rarely or almost never.', detail: 'Refers to the rare second full moon within a single calendar month.', example: 'She visits the countryside once in a blue moon.', tamilMeaning: 'மிக அரிதாக நிகழ்வது', metaTag: 'Idiom' },
  { term: 'Read between the lines', category: 'idioms', summary: 'Understand a hidden or implied meaning beyond the literal words.', detail: 'Derived from secret correspondence techniques.', example: 'If you read between the lines, you can sense his hesitation.', tamilMeaning: 'மறைபொருளைப் புரிந்துகொள்ளுதல்', metaTag: 'Idiom' },
  { term: 'Bite the bullet', category: 'idioms', summary: 'Face an unavoidable, difficult task with courage and resolve.', detail: 'Commonly used in formal and everyday commentary alike.', example: 'We decided to bite the bullet and rewrite the entire draft.', tamilMeaning: 'துணிந்து கடினமான முடிவை ஏற்றல்', metaTag: 'Idiom' },
  { term: 'Hit the nail on the head', category: 'idioms', summary: 'Describe the exact cause or truth of a situation accurately.', detail: 'Carpentry metaphor dating back to the 16th century.', example: 'Her comment hit the nail on the head.', tamilMeaning: 'சரியாகச் சுட்டிக்காட்டுதல்', metaTag: 'Idiom' },
];

export const CURATED_PHRASAL_VERBS: ResearchSpecialEntry[] = [
  { term: 'Figure out', category: 'phrasal_verbs', summary: 'Solve, understand, or discover the answer to something.', detail: 'Separable phrasal verb: "figure the puzzle out" or "figure out the puzzle".', example: 'It took ten minutes to figure out the pattern.', tamilMeaning: 'கண்டுபிடித்துப் புரிந்துகொள்ளுதல்', metaTag: 'Separable' },
  { term: 'Bring up', category: 'phrasal_verbs', summary: '1. Mention a topic. 2. Raise a child.', detail: 'Context clearly separates discussion vs parenting.', example: 'Do not hesitate to bring up your question in class.', tamilMeaning: 'பேச்சில் எழுப்புதல் / வளர்த்தல்', metaTag: '2 senses' },
  { term: 'Carry on', category: 'phrasal_verbs', summary: 'Continue doing an activity despite difficulty or interruption.', detail: 'Common in British and academic English.', example: 'Even after the brief power cut, they carried on reading.', tamilMeaning: 'தொடர்ந்து செய்தல்', metaTag: 'Inseparable' },
  { term: 'Look up to', category: 'phrasal_verbs', summary: 'Admire and deeply respect someone as a role model.', detail: 'Three-part phrasal verb.', example: 'Many young writers look up to seasoned journalists.', tamilMeaning: 'மதிப்புடன் பின்பற்றுதல்', metaTag: '3-part verb' },
  { term: 'Put off', category: 'phrasal_verbs', summary: '1. Postpone to a later time. 2. Discourage or repel.', detail: 'Distinguishable by object ("put off a meeting" vs "put off by noise").', example: 'Never put off today’s revision until tomorrow.', tamilMeaning: 'ஒத்திவைத்தல்', metaTag: 'Separable' },
];

export const CURATED_UNUSUAL_WORDS: ResearchSpecialEntry[] = [
  { term: 'Pneumonoultramicroscopicsilicovolcanoconiosis', category: 'unusual', summary: '45 letters — longest word in major English dictionaries.', detail: 'Coined in 1935 for a lung disease caused by inhaling fine silica volcanic dust.', tamilMeaning: 'எரிமலைத் தூசி நுரையீரல் நோய்', metaTag: '45 letters' },
  { term: 'Rhythm', category: 'unusual', summary: 'Longest common English word without A, E, I, O, or U.', detail: 'Relies entirely on the letter Y functioning as a vowel sound (/ɪ/).', tamilMeaning: 'உயிரெழுத்து இல்லாத நீளமான பொதுச் சொல்', metaTag: 'No A/E/I/O/U' },
  { term: 'Defenestration', category: 'unusual', summary: 'The act of throwing someone or something out of a window.', detail: 'From Latin "de-" (out of) + "fenestra" (window), popularized after 1618 Prague.', tamilMeaning: 'ஜன்னல் வழியே வெளியே வீசும் செயல்', metaTag: 'Rare noun' },
  { term: 'Apricity', category: 'unusual', summary: 'The warmth of the sun felt on a cold winter day.', detail: 'First recorded in Henry Cockeram’s 1623 dictionary, from Latin "apricitas".', tamilMeaning: 'குளிர்கால வெயிலின் இதமான வெப்பம்', metaTag: 'Archaic / Poetic' },
  { term: 'Sesquipedalian', category: 'unusual', summary: 'Characterized by long words ("a foot and a half long").', detail: 'Coined from Roman poet Horace’s "sesquipedalia verba".', tamilMeaning: 'மிக நீளமான சொற்களைப் பயன்படுத்தும்', metaTag: 'Meta-word' },
  { term: 'Gobbledygook', category: 'unusual', summary: 'Pompous, overly technical language that is hard to understand.', detail: 'Coined in 1944 by Maury Maverick, imitating a turkey’s gobble.', tamilMeaning: 'புரியாத குழப்பமான நடை', metaTag: 'Playful' },
];

function extractPosFromTags(tags?: string[]): string[] {
  if (!Array.isArray(tags)) return [];
  const mapped: string[] = [];
  for (const tag of tags) {
    if (tag === 'n') mapped.push('noun');
    else if (tag === 'v') mapped.push('verb');
    else if (tag === 'adj') mapped.push('adjective');
    else if (tag === 'adv') mapped.push('adverb');
  }
  return Array.from(new Set(mapped));
}

function extractFrequencyFromTags(tags?: string[]): number {
  if (!Array.isArray(tags)) return 0;
  for (const tag of tags) {
    if (tag.startsWith('f:')) {
      const val = Number(tag.slice(2));
      if (!Number.isNaN(val)) return val;
    }
  }
  return 0;
}

export function classifyFrequencyBand(perMillion: number | undefined): WordFrequencyInfo {
  if (perMillion === undefined || perMillion <= 0) {
    return {
      band: 'Unavailable',
      note: 'Corpus frequency data was not reported for this entry.',
    };
  }
  if (perMillion >= 100) {
    return {
      perMillion,
      band: 'Very Common',
      note: `Occurs ~${perMillion.toFixed(1)} times per million words in general English corpora.`,
    };
  }
  if (perMillion >= 20) {
    return {
      perMillion,
      band: 'Common',
      note: `Occurs ~${perMillion.toFixed(1)} times per million words in everyday & written English.`,
    };
  }
  if (perMillion >= 3) {
    return {
      perMillion,
      band: 'Moderate',
      note: `Occurs ~${perMillion.toFixed(1)} times per million words (educated / literary vocabulary).`,
    };
  }
  if (perMillion >= 0.4) {
    return {
      perMillion,
      band: 'Uncommon',
      note: `Occurs ~${perMillion.toFixed(2)} times per million words (specialized or formal register).`,
    };
  }
  return {
    perMillion,
    band: 'Rare',
    note: `Occurs ~${perMillion.toFixed(3)} times per million words (rare or domain-specific term).`,
  };
}

function cleanDatamuseDef(defs?: string[]): string {
  if (!Array.isArray(defs) || defs.length === 0) return '';
  const first = defs[0];
  const tabIdx = first.indexOf('\t');
  return tabIdx >= 0 ? first.slice(tabIdx + 1).trim() : first.trim();
}

function buildDatamuseHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'User-Agent': 'SIMPS AI/2.0 (Educational English-Tamil Research Platform)',
    Accept: 'application/json',
  };
  const dmKey = process.env.DATAMUSE_API_KEY?.trim();
  if (dmKey) {
    headers['X-Api-Key'] = dmKey;
  }
  return headers;
}

export async function fetchDatamuseWords(
  paramsObj: Record<string, string>,
  timeoutMs = 2200
): Promise<DatamuseWordRaw[]> {
  const params = new URLSearchParams({
    md: 'dpsrf',
    max: '80',
    ...paramsObj,
  });
  const dmKey = process.env.DATAMUSE_API_KEY?.trim();
  if (dmKey) {
    params.set('k', dmKey);
  }
  const cacheKey = `dm:${params.toString()}`;
  const cached = getCached<DatamuseWordRaw[]>(cacheKey);
  if (cached) return cached;

  const url = `https://api.datamuse.com/words?${params.toString()}`;
  const headers = buildDatamuseHeaders();

  try {
    const res = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.ok) {
      const data = (await res.json()) as DatamuseWordRaw[];
      const list = Array.isArray(data) ? data : [];
      setCached(cacheKey, list);
      return list;
    }
    return [];
  } catch {
    return [];
  }
}

export function filterCleanSynonyms(
  rawSynonyms: string[],
  headword: string,
  pos = '',
  definition = ''
): string[] {
  const cleanHead = headword.trim().toLowerCase();
  const posLower = pos.trim().toLowerCase();
  const defLower = definition.trim().toLowerCase();
  const seen = new Set<string>();
  const out: string[] = [];

  for (const raw of rawSynonyms) {
    const candidate = (raw || '').trim();
    const low = candidate.toLowerCase();
    if (!low || low.length < 2) continue;
    if (low === cleanHead) continue;
    if (seen.has(low)) continue;
    if (/https?:\/\/|[0-9_=*@#]/.test(low)) continue;
    // Reject clumsy long gloss fragments masquerading as synonyms
    if (candidate.split(/\s+/).length > 3) continue;
    // Reject trivial inflectional echoes of short base words (e.g. dogs / dogged for dog)
    if (
      cleanHead.length >= 3 &&
      (low === `${cleanHead}s` || low === `${cleanHead}es` || low === `${cleanHead}ed` || low === `${cleanHead}ing`)
    ) {
      continue;
    }
    // Sense/POS guardrails against noisy external thesaurus leakage
    if (
      cleanHead === 'dog' &&
      posLower.includes('noun') &&
      /^(follow|chase|pursue|trail|track|hound\s+down|badger|harass|tail|tag)$/i.test(low)
    ) {
      continue;
    }
    if (
      cleanHead === 'apple' &&
      !/company|tech|computer|brand/.test(defLower) &&
      /^(mac|macintosh|iphone|ipad|tech|cupertino)$/i.test(low)
    ) {
      continue;
    }
    if (
      cleanHead === 'bank' &&
      /money|financial|deposit|loan/.test(defLower) &&
      /^(shore|riverbank|slope|embankment|coast)$/i.test(low)
    ) {
      continue;
    }
    seen.add(low);
    out.push(candidate);
  }
  return out;
}

/**
 * General Sense-Selection & POS Prioritization Engine.
 * Ensures everyday primary senses win #1 (e.g. "dog" = domesticated mammal pet rather than rare verb "follow annoyingly")
 * while preventing niche/specialized noun definitions (e.g., "creative (noun): A person directly involved in a creative marketing process")
 * from overriding broad everyday English meanings.
 */
export function selectBestPrimarySense(
  allPartsOfSpeech: PosDefinitionGroup[],
  _word = ''
): {
  orderedGroups: PosDefinitionGroup[];
  primaryPos: string;
  primaryDef: {
    definition: string;
    example?: string;
    synonyms?: string[];
    antonyms?: string[];
  } | null;
} {
  if (!allPartsOfSpeech || allPartsOfSpeech.length === 0) {
    return { orderedGroups: [], primaryPos: 'word', primaryDef: null };
  }

  const scoreDefinition = (
    pos: string,
    defText: string,
    hasExample: boolean,
    groupIdx: number
  ): number => {
    const lowerPos = pos.toLowerCase().trim();
    const lowerDef = defText.toLowerCase();
    let score = 50 + Math.max(0, 8 - groupIdx * 4);

    // Penalize niche/jargon/archaic/specialized/secondary harassing-verb senses
    if (
      /\b(marketing|advertising|agency|slang|archaic|obsolete|heraldry|dialect|baseball|cricket|nautical|law|computing|dated|vulgar|derogatory|humorous)\b/i.test(
        lowerDef
      )
    ) {
      score -= 42;
    }
    if (/^a person directly involved in\b/i.test(lowerDef)) {
      score -= 55;
    }
    if (/\b(plural of|alternative spelling|alternative form|archaic form|past tense of)\b/i.test(lowerDef)) {
      score -= 55;
    }
    if (
      lowerPos === 'verb' &&
      /\b(in an annoying way|to follow persistently|to pursue with the intent|to harass|to badger|to fasten with a)\b/i.test(
        lowerDef
      )
    ) {
      score -= 42;
    }

    // Boost concrete everyday animal/fruit/object/person core noun definitions
    if (
      lowerPos === 'noun' &&
      /\b(domesticated|mammal|animal|pet|four-legged|canine|feline|fruit|tree|plant|flower|vehicle|building|furniture|instrument|device|printed|written pages|season|body of water|person who)\b/i.test(
        lowerDef
      )
    ) {
      score += 18;
    }

    // Broad everyday POS weighting
    if (lowerPos === 'adjective') score += 14;
    else if (lowerPos === 'verb') score += 8;
    else if (lowerPos === 'noun') score += 9;
    else if (lowerPos === 'adverb') score += 4;

    if (hasExample) score += 6;
    if (defText.length >= 20 && defText.length <= 165) score += 6;

    return score;
  };

  const scoredGroups = allPartsOfSpeech
    .map((group, groupIdx) => {
      const scoredDefs = [...group.definitions]
        .map((def, idx) => ({
          def,
          score: scoreDefinition(group.partOfSpeech, def.definition, Boolean(def.example), groupIdx) - idx * 2,
        }))
        .sort((a, b) => b.score - a.score);

      return {
        group: {
          partOfSpeech: group.partOfSpeech,
          definitions: scoredDefs.map((d) => d.def),
        },
        topScore: scoredDefs[0]?.score ?? -100,
      };
    })
    .sort((a, b) => b.topScore - a.topScore);

  const orderedGroups = scoredGroups.map((item) => item.group);
  const primaryGroup = orderedGroups[0];
  return {
    orderedGroups,
    primaryPos: primaryGroup?.partOfSpeech || 'word',
    primaryDef: primaryGroup?.definitions?.[0] || null,
  };
}

function mapDatamusePosTag(tags?: string[]): string | undefined {
  const posList = extractPosFromTags(tags);
  return posList[0];
}

function trimShortMeaning(raw?: string): string {
  if (!raw) return '';
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 88) return cleaned;
  return `${cleaned.slice(0, 85).replace(/[,;:\s]+$/, '')}...`;
}

export async function fetchAutocompleteSuggestionsDetailed(
  query: string
): Promise<AutocompleteSuggestionItem[]> {
  const clean = query.trim();
  if (clean.length < 2) return [];
  const lower = clean.toLowerCase();
  const cacheKey = `sug_rich_v2:${lower}`;
  const cached = getCached<AutocompleteSuggestionItem[]>(cacheKey);
  if (cached) return cached;

  const isIpaLike = /^\/.*\/?$/.test(clean) || /[əɪʊʌɔæɛɑθðʃʒŋˈˌ]/.test(clean);
  const ipaToken = lower.replace(/^\/+|\/+$/g, '');

  const localLookup = new Map<string, AutocompleteSuggestionItem>();
  for (const item of CURATED_BILINGUAL_LEXICON) {
    localLookup.set(item.word.toLowerCase(), {
      word: item.word,
      partOfSpeech: item.pos,
      shortMeaning: trimShortMeaning(item.def),
      tamilMeaning: item.tamil,
      ipa: item.ipa,
    });
  }
  for (const item of FALLBACK_LEXICON) {
    if (!localLookup.has(item.word.toLowerCase())) {
      localLookup.set(item.word.toLowerCase(), {
        word: item.word,
        partOfSpeech: item.pos,
        shortMeaning: trimShortMeaning(item.def),
        tamilMeaning: item.tamil,
        ipa: item.ipa,
      });
    }
  }

  const exactSpellingMatches: AutocompleteSuggestionItem[] = [];
  const semanticLocalMatches: AutocompleteSuggestionItem[] = [];

  for (const entry of CURATED_BILINGUAL_LEXICON) {
    const wLow = entry.word.toLowerCase();
    const baseItem: AutocompleteSuggestionItem = {
      word: entry.word,
      partOfSpeech: entry.pos,
      shortMeaning: trimShortMeaning(entry.def),
      tamilMeaning: entry.tamil,
      ipa: entry.ipa,
    };

    if (!isIpaLike && wLow.startsWith(lower)) {
      exactSpellingMatches.push({ ...baseItem, matchType: 'spelling' });
      continue;
    }

    if (
      ipaToken.length >= 2 &&
      ((entry.ipa || '').toLowerCase().includes(ipaToken) ||
        (entry.phonetic || '').toLowerCase().includes(ipaToken))
    ) {
      semanticLocalMatches.push({
        ...baseItem,
        matchType: 'ipa',
        shortMeaning: `${entry.ipa || entry.phonetic} — ${trimShortMeaning(entry.def)}`,
      });
      continue;
    }

    if (!isIpaLike && wLow.includes(lower)) {
      semanticLocalMatches.push({ ...baseItem, matchType: 'spelling' });
    } else if (entry.syns.some((s) => s.toLowerCase().includes(lower))) {
      semanticLocalMatches.push({
        ...baseItem,
        matchType: 'synonym',
        shortMeaning: `Synonym match · ${trimShortMeaning(entry.def)}`,
      });
    } else if (
      entry.def.toLowerCase().includes(lower) ||
      entry.tamil.toLowerCase().includes(lower)
    ) {
      semanticLocalMatches.push({
        ...baseItem,
        matchType: hasTamilCharacters(clean) ? 'tamil' : 'meaning',
      });
    } else if (
      clean.length >= 4 &&
      entry.examples.some((ex) => ex.sentence.toLowerCase().includes(lower))
    ) {
      semanticLocalMatches.push({
        ...baseItem,
        matchType: 'example',
        shortMeaning: `In example · ${trimShortMeaning(entry.def)}`,
      });
    }
  }

  for (const fb of FALLBACK_LEXICON) {
    if (localLookup.has(fb.word.toLowerCase())) {
      const wLow = fb.word.toLowerCase();
      const base: AutocompleteSuggestionItem = {
        word: fb.word,
        partOfSpeech: fb.pos,
        shortMeaning: trimShortMeaning(fb.def),
        tamilMeaning: fb.tamil,
        ipa: fb.ipa,
      };
      if (!isIpaLike && wLow.startsWith(lower)) {
        if (!exactSpellingMatches.some((x) => x.word.toLowerCase() === wLow)) {
          exactSpellingMatches.push({ ...base, matchType: 'spelling' });
        }
      } else if (ipaToken.length >= 2 && (fb.ipa || '').toLowerCase().includes(ipaToken)) {
        if (!semanticLocalMatches.some((x) => x.word.toLowerCase() === wLow)) {
          semanticLocalMatches.push({ ...base, matchType: 'ipa' });
        }
      } else if (fb.def.toLowerCase().includes(lower) || (fb.tamil || '').toLowerCase().includes(lower)) {
        if (!semanticLocalMatches.some((x) => x.word.toLowerCase() === wLow)) {
          semanticLocalMatches.push({ ...base, matchType: 'meaning' });
        }
      }
    }
  }

  const merged: AutocompleteSuggestionItem[] = [];
  const seen = new Set<string>();
  const pushUnique = (item: AutocompleteSuggestionItem) => {
    const key = item.word.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    merged.push(item);
  };

  // Sentence/context-aware suggestion when user types a phrase or sentence
  const ctxMatch = extractContextualDisambiguation(clean);
  if (ctxMatch) {
    const ctxLocal = localLookup.get(ctxMatch.word.toLowerCase());
    pushUnique({
      word: ctxMatch.word,
      partOfSpeech: ctxMatch.expectedPos || ctxLocal?.partOfSpeech,
      shortMeaning: `${ctxMatch.domainLabel} · ${ctxMatch.matchReason}`,
      tamilMeaning: ctxLocal?.tamilMeaning,
      ipa: ctxLocal?.ipa,
      matchType: 'meaning',
    });
  }

  for (const item of exactSpellingMatches) {
    if (item.word.toLowerCase() === lower) pushUnique(item);
  }
  for (const item of exactSpellingMatches.slice(0, 4)) {
    pushUnique(item);
  }

  const isMultiWordClue = /\s+/.test(clean) && clean.length >= 5;
  if (!isIpaLike) {
    try {
      const dmKey = process.env.DATAMUSE_API_KEY?.trim();
      const sugParams = new URLSearchParams({ s: clean, max: '8' });
      const spParams = isMultiWordClue
        ? new URLSearchParams({ ml: clean, md: 'dp', max: '6' })
        : new URLSearchParams({ sp: `${clean}*`, md: 'dp', max: '8' });
      if (dmKey) {
        sugParams.set('k', dmKey);
        spParams.set('k', dmKey);
      }

      const [sugRes, spRes] = await Promise.all([
        isMultiWordClue
          ? Promise.resolve(null)
          : fetch(`https://api.datamuse.com/sug?${sugParams.toString()}`, {
              headers: buildDatamuseHeaders(),
              signal: AbortSignal.timeout(1200),
            }).catch(() => null),
        fetch(`https://api.datamuse.com/words?${spParams.toString()}`, {
          headers: buildDatamuseHeaders(),
          signal: AbortSignal.timeout(1200),
        }).catch(() => null),
      ]);

      const defIndex = new Map<string, { partOfSpeech?: string; shortMeaning?: string }>();
      if (spRes && spRes.ok) {
        const spItems = (await spRes.json()) as DatamuseWordRaw[];
        for (const raw of spItems) {
          const key = raw.word.toLowerCase();
          const defText = cleanDatamuseDef(raw.defs);
          defIndex.set(key, {
            partOfSpeech: mapDatamusePosTag(raw.tags),
            shortMeaning: trimShortMeaning(defText),
          });
          if (isMultiWordClue && raw.word) {
            const local = localLookup.get(key);
            pushUnique({
              word: local?.word || raw.word,
              partOfSpeech: local?.partOfSpeech || mapDatamusePosTag(raw.tags),
              shortMeaning: local?.shortMeaning || trimShortMeaning(defText),
              tamilMeaning: local?.tamilMeaning,
              matchType: 'meaning',
            });
          }
        }
      }

      if (sugRes && sugRes.ok) {
        const sugItems = (await sugRes.json()) as { word: string }[];
        for (const s of sugItems) {
          const w = s.word?.trim();
          if (!w) continue;
          const local = localLookup.get(w.toLowerCase());
          const dmMeta = defIndex.get(w.toLowerCase());
          pushUnique({
            word: local?.word || w,
            partOfSpeech: local?.partOfSpeech || dmMeta?.partOfSpeech,
            shortMeaning: local?.shortMeaning || dmMeta?.shortMeaning,
            tamilMeaning: local?.tamilMeaning,
            matchType: 'spelling',
          });
        }
      }
    } catch {
      // Graceful fallback to local matches
    }
  }

  for (const item of semanticLocalMatches) {
    pushUnique(item);
  }

  try {
    const dbHits = getDictionaryDb().searchSuggestions(clean, 6);
    for (const hit of dbHits) {
      pushUnique(hit);
    }
  } catch {
    // SQLite suggestion boost is optional
  }

  // Typo-correction fallback when single-word prefix hits are scarce
  if (merged.length < 3 && !isMultiWordClue && !isIpaLike && /^[a-z'-]{4,}$/i.test(clean)) {
    const fuzzyScored: { dist: number; item: AutocompleteSuggestionItem }[] = [];
    for (const [k, v] of localLookup.entries()) {
      if (Math.abs(k.length - lower.length) > 2) continue;
      let prev = Array.from({ length: k.length + 1 }, (_, j) => j);
      for (let i = 1; i <= lower.length; i++) {
        const curr = [i];
        for (let j = 1; j <= k.length; j++) {
          const cost = lower[i - 1] === k[j - 1] ? 0 : 1;
          curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
        }
        prev = curr;
      }
      const dist = prev[k.length];
      if (dist > 0 && dist <= 2) {
        fuzzyScored.push({
          dist,
          item: {
            ...v,
            matchType: 'spelling',
            shortMeaning: `Did you mean "${v.word}"? · ${v.shortMeaning || ''}`,
          },
        });
      }
    }
    fuzzyScored.sort((a, b) => a.dist - b.dist);
    for (const hit of fuzzyScored.slice(0, 3)) {
      pushUnique(hit.item);
    }
  }

  const out = merged.slice(0, 8);
  if (out.length > 0) setCached(cacheKey, out);
  return out;
}

export async function fetchAutocompleteSuggestions(query: string): Promise<string[]> {
  const items = await fetchAutocompleteSuggestionsDetailed(query);
  return items.map((i) => i.word);
}

export async function fetchWiktionaryDetails(word: string): Promise<{
  posGroups: PosDefinitionGroup[];
  etymology: string;
}> {
  const clean = word.trim().toLowerCase();
  if (!clean) return { posGroups: [], etymology: '' };
  const cacheKey = `wikt:${clean}`;
  const cached = getCached<{ posGroups: PosDefinitionGroup[]; etymology: string }>(cacheKey);
  if (cached) return cached;

  const posGroups: PosDefinitionGroup[] = [];
  let etymology = '';

  try {
    const [defRes, parseRes] = await Promise.all([
      fetch(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(clean)}`, {
        headers: {
          'User-Agent': 'SIMPS AI/2.0 (Educational English-Tamil Research Platform)',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(2500),
      }).catch(() => null),
      fetch(
        `https://en.wiktionary.org/w/api.php?action=parse&page=${encodeURIComponent(clean)}&prop=sections|wikitext&format=json&origin=*`,
        {
          headers: {
            'User-Agent': 'SIMPS AI/2.0 (Educational English-Tamil Research Platform)',
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(2500),
        }
      ).catch(() => null),
    ]);

    if (defRes && defRes.ok) {
      const defJson = (await defRes.json()) as { en?: WiktionaryDefItem[] };
      for (const item of defJson.en || []) {
        const pos = item.partOfSpeech || 'word';
        const defs = (item.definitions || [])
          .map((d) => ({
            definition: stripHtmlTags(d.definition),
            example: d.examples?.[0] ? stripHtmlTags(d.examples[0]) : undefined,
          }))
          .filter((d) => Boolean(d.definition))
          .slice(0, 5);
        if (defs.length > 0) {
          posGroups.push({ partOfSpeech: pos, definitions: defs });
        }
      }
    }

    if (parseRes && parseRes.ok) {
      const parseJson = (await parseRes.json()) as {
        parse?: { wikitext?: { '*': string } };
      };
      const wiki = parseJson.parse?.wikitext?.['*'] || '';
      const etymMatch = wiki.match(/===+Etymology\s*\d*===+\s*\n([\s\S]*?)(\n==|$)/i);
      if (etymMatch && etymMatch[1]) {
        const cleanedEtym = etymMatch[1]
          .replace(/\{\{(?:inh|der|bor|m|l|cog|mention|root)\|[^|}]*\|([^|}]+)[^}]*\}\}/g, '"$1"')
          .replace(/\{\{etyl\|([^|}]+)\|[^}]*\}\}/g, '$1')
          .replace(/\{\{[^}]+\}\}/g, '')
          .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
          .replace(/'''?/g, '')
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (cleanedEtym.length > 8) {
          etymology = cleanedEtym.slice(0, 320);
        }
      }
    }
  } catch {
    // Graceful fallback if Wiktionary is slow or unreachable
  }

  const out = { posGroups, etymology };
  if (posGroups.length > 0 || etymology) {
    setCached(cacheKey, out);
  }
  return out;
}

export function buildLocalDictionaryCore(cleanWord: string): FullExternalDictionaryData | null {
  const clean = cleanWord.trim().toLowerCase();
  if (!clean) return null;
  const curated = TAMIL_LEXICON_MAP.get(clean);
  const fb = FALLBACK_LEXICON.find((w) => w.word.toLowerCase() === clean);
  if (!curated && !fb) return null;

  const word = curated?.word || fb!.word;
  const pos = curated?.pos || fb!.pos;
  const def = curated?.def || fb!.def;
  const syns = curated?.syns || fb?.syns || [];
  const ants = curated?.ants || fb?.ants || [];
  const example = curated?.examples?.[0]?.sentence || fb?.example || '';
  const syllables = Math.max(1, (clean.match(/[aeiouy]+/gi) || []).length);

  return {
    word,
    phonetic: curated?.phonetic || fb?.phonetic || '',
    ipa: curated?.ipa || fb?.ipa || curated?.phonetic || fb?.phonetic || '',
    syllables,
    allPartsOfSpeech: [
      {
        partOfSpeech: pos,
        definitions: [{ definition: def, example, synonyms: syns, antonyms: ants }],
      },
    ],
    primaryPos: pos,
    shortDefinition: def,
    example,
    synonyms: syns,
    antonyms: ants,
    relatedWords: syns.slice(0, 6),
    rhymes: [],
    homophones: [],
    etymology: curated?.etymology || fb?.etymology || '',
    frequency: classifyFrequencyBand(curated ? 12 : 15),
    sources: [curated ? 'SIMPS AI Curated Dictionary' : 'SIMPS AI Core Lexicon'],
  };
}

/**
 * Ultra-fast Stage A Dictionary Lookup (<1ms for curated/cached words, <=2.2s parallel core for unknown words).
 * Deliberately skips Wiktionary wikitext scraping so initial student answers appear within 3 seconds.
 */
export async function fetchFastDictionaryCore(
  word: string
): Promise<{ data: FullExternalDictionaryData | null; timedOut: boolean }> {
  const clean = word.trim().toLowerCase();
  if (!clean) return { data: null, timedOut: false };

  const fullCached = getCached<FullExternalDictionaryData>(`fulldict:${clean}`);
  if (fullCached) return { data: fullCached, timedOut: false };

  const fastCached = getCached<FullExternalDictionaryData>(`fastdict:${clean}`);
  if (fastCached) return { data: fastCached, timedOut: false };

  const oxfordData = isOxfordConfigured() ? await fetchOxfordWordEntry(clean).catch(() => null) : null;
  if (oxfordData) {
    const curatedOxfordMerge = TAMIL_LEXICON_MAP.get(clean);
    const out: FullExternalDictionaryData = {
      word: oxfordData.word,
      phonetic: oxfordData.ipa,
      ipa: oxfordData.ipa,
      audioUrl: oxfordData.audioUrls.us || oxfordData.audioUrls.uk,
      audioUrls: oxfordData.audioUrls,
      ipaVariants: oxfordData.ipaVariants,
      inflections: oxfordData.inflections,
      usageLabels: oxfordData.usageLabels,
      regionalVariations: oxfordData.regionalVariations,
      sourceTier: 'oxford_verified',
      providerId: oxfordData.providerId,
      attributionText: oxfordData.attributionText,
      licenseNote: oxfordData.licenseNote,
      syllables: Math.max(1, (clean.match(/[aeiouy]+/gi) || []).length),
      allPartsOfSpeech: oxfordData.allPartsOfSpeech,
      primaryPos: oxfordData.primaryPos,
      shortDefinition: oxfordData.shortDefinition,
      example: oxfordData.example,
      synonyms: Array.from(new Set([...oxfordData.synonyms, ...(curatedOxfordMerge?.syns || [])])).slice(0, 14),
      antonyms: Array.from(new Set([...oxfordData.antonyms, ...(curatedOxfordMerge?.ants || [])])).slice(0, 10),
      relatedWords: oxfordData.inflections.slice(0, 8),
      rhymes: [],
      homophones: [],
      etymology: oxfordData.etymology || curatedOxfordMerge?.etymology || '',
      frequency: classifyFrequencyBand(curatedOxfordMerge ? 14 : 16),
      sources: ['Oxford Dictionaries API'],
    };
    setCached(`fastdict:${clean}`, out);
    return { data: out, timedOut: false };
  }

  const localCore = buildLocalDictionaryCore(clean);
  if (localCore) {
    const dbHit = (() => {
      try {
        return getDictionaryDb().getHeadword(clean);
      } catch {
        return null;
      }
    })();
    const enrichedLocal: FullExternalDictionaryData = {
      ...localCore,
      audioUrls: dbHit?.audioUrls || localCore.audioUrls,
      ipaVariants: dbHit?.ipaVariants || localCore.ipaVariants,
      sourceTier: dbHit?.sourceTier || 'verified_dictionary',
      providerId: 'simps_curated_lexicon',
      attributionText: 'Verified SIMPS AI Bilingual Lexicon & Curated Dictionary Reference',
    };
    setCached(`fastdict:${clean}`, enrichedLocal);
    return { data: enrichedLocal, timedOut: false };
  }

  // Check SQLite persistent dictionary database before external HTTP lookup
  try {
    const dbRecord = getDictionaryDb().getHeadword(clean);
    if (dbRecord && dbRecord.senses.length > 0) {
      const grouped = groupPosDefinitionsFromDb(dbRecord);
      const synonyms = dbRecord.relations.filter((r) => r.relationType === 'synonym').map((r) => r.relatedWord);
      const antonyms = dbRecord.relations.filter((r) => r.relationType === 'antonym').map((r) => r.relatedWord);
      const relatedWords = dbRecord.relations.filter((r) => r.relationType === 'related').map((r) => r.relatedWord);
      const inflections = dbRecord.relations.filter((r) => r.relationType === 'inflection').map((r) => r.relatedWord);
      const outDb: FullExternalDictionaryData = {
        word: dbRecord.word,
        phonetic: dbRecord.phonetic || dbRecord.ipa,
        ipa: dbRecord.ipa || dbRecord.phonetic,
        audioUrl: dbRecord.audioUrls.us || dbRecord.audioUrls.uk || dbRecord.audioUrls.in,
        audioUrls: dbRecord.audioUrls,
        ipaVariants: dbRecord.ipaVariants,
        inflections,
        usageLabels: dbRecord.senses[0]?.usageLabels,
        sourceTier: dbRecord.sourceTier,
        providerId: 'simps_sqlite_dictionary',
        attributionText: dbRecord.providerName,
        licenseNote: dbRecord.licenseNote || undefined,
        syllables: Math.max(1, (clean.match(/[aeiouy]+/gi) || []).length),
        allPartsOfSpeech: grouped,
        primaryPos: dbRecord.senses[0].partOfSpeech,
        shortDefinition: dbRecord.senses[0].definition,
        example: dbRecord.examples[0]?.sentence || '',
        synonyms,
        antonyms,
        relatedWords,
        rhymes: [],
        homophones: [],
        etymology: dbRecord.etymology,
        frequency: classifyFrequencyBand(16),
        sources: [dbRecord.providerName],
      };
      setCached(`fastdict:${clean}`, outDb);
      return { data: outDb, timedOut: false };
    }
  } catch {
    // Fall through cleanly to external lookup
  }

  let sawTimeout = false;
  const fdPromise = fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`, {
    headers: {
      'User-Agent': 'SIMPS AI/2.0 (Educational English-Tamil Research Platform)',
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(2200),
  }).catch((err) => {
    if (err instanceof Error && /abort|timeout/i.test(err.name + err.message)) {
      sawTimeout = true;
    }
    return null;
  });

  const [fdRes, dmExact, dmSyns, dmAnts] = await Promise.all([
    fdPromise,
    fetchDatamuseWords({ sp: clean, max: '3' }, 2000),
    fetchDatamuseWords({ rel_syn: clean, max: '10' }, 2000),
    fetchDatamuseWords({ rel_ant: clean, max: '6' }, 2000),
  ]);

  let fdEntries: FreeDictEntry[] = [];
  const sources: string[] = [];
  if (fdRes && fdRes.ok) {
    const parsed = (await fdRes.json().catch(() => [])) as FreeDictEntry[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      fdEntries = parsed;
      sources.push('Free Dictionary API');
    }
  }
  if (dmExact.length > 0 || dmSyns.length > 0) {
    sources.push('Datamuse Corpus');
  }

  const allPartsOfSpeech: PosDefinitionGroup[] = [];
  const synSet = new Set<string>(dmSyns.map((w) => w.word));
  const antSet = new Set<string>(dmAnts.map((w) => w.word));
  let origin = '';
  let phonetic = '';
  let ipa = '';
  let audioUrl: string | undefined;
  const audioUrls: { us?: string; uk?: string; in?: string } = {};

  for (const entry of fdEntries) {
    if (!origin && entry.origin) origin = entry.origin;
    if (!phonetic && entry.phonetic) phonetic = entry.phonetic;
    for (const p of entry.phonetics || []) {
      if (!ipa && p.text) ipa = p.text;
      if (!phonetic && p.text) phonetic = p.text;
      if (p.audio && p.audio.startsWith('http')) {
        if (!audioUrl) audioUrl = p.audio;
        if (/-us\.mp3/i.test(p.audio)) audioUrls.us = p.audio;
        else if (/-uk\.mp3/i.test(p.audio)) audioUrls.uk = p.audio;
        else if (/-in\.mp3/i.test(p.audio)) audioUrls.in = p.audio;
        else if (!audioUrls.us) audioUrls.us = p.audio;
      }
    }
    for (const m of entry.meanings || []) {
      const pos = m.partOfSpeech || 'word';
      for (const s of m.synonyms || []) synSet.add(s);
      for (const a of m.antonyms || []) antSet.add(a);
      const defs = (m.definitions || [])
        .filter((d) => Boolean(d.definition))
        .map((d) => ({
          definition: d.definition || '',
          example: d.example,
          synonyms: d.synonyms?.slice(0, 5),
          antonyms: d.antonyms?.slice(0, 5),
        }))
        .slice(0, 4);
      if (defs.length > 0) {
        const existing = allPartsOfSpeech.find((g) => g.partOfSpeech.toLowerCase() === pos.toLowerCase());
        if (existing) existing.definitions.push(...defs);
        else allPartsOfSpeech.push({ partOfSpeech: pos, definitions: defs });
      }
    }
  }

  const exactMatchDm = dmExact.find((d) => d.word.toLowerCase() === clean);
  if (allPartsOfSpeech.length === 0 && !exactMatchDm) {
    return { data: null, timedOut: sawTimeout };
  }

  const dmDefFallback = cleanDatamuseDef(exactMatchDm?.defs);
  if (allPartsOfSpeech.length === 0 && dmDefFallback) {
    const pos = extractPosFromTags(exactMatchDm?.tags)[0] || 'word';
    allPartsOfSpeech.push({ partOfSpeech: pos, definitions: [{ definition: dmDefFallback }] });
  }

  if (allPartsOfSpeech.length === 0) {
    return { data: null, timedOut: sawTimeout };
  }

  const { orderedGroups, primaryPos, primaryDef } = selectBestPrimarySense(allPartsOfSpeech, clean);
  const rawFreq = exactMatchDm ? extractFrequencyFromTags(exactMatchDm.tags) : undefined;
  const syllables =
    exactMatchDm?.numSyllables || Math.max(1, (clean.match(/[aeiouy]+/gi) || []).length);

  const resolvedPrimaryPos = primaryPos || extractPosFromTags(exactMatchDm?.tags)[0] || 'word';
  const resolvedShortDef = primaryDef?.definition || dmDefFallback || '';

  const out: FullExternalDictionaryData = {
    word: fdEntries[0]?.word || word.trim(),
    phonetic: phonetic || ipa,
    ipa: ipa || phonetic,
    audioUrl: audioUrls.us || audioUrls.uk || audioUrl,
    audioUrls: Object.keys(audioUrls).length > 0 ? audioUrls : undefined,
    sourceTier: sources.length > 0 ? 'verified_dictionary' : 'simps_ai',
    providerId: fdEntries.length > 0 ? 'free_dictionary_api' : 'datamuse_corpus',
    attributionText: sources.length > 0 ? `Verified External Dictionary (${sources.join(' & ')})` : 'SIMPS AI Core Corpus',
    syllables,
    allPartsOfSpeech: orderedGroups,
    primaryPos: resolvedPrimaryPos,
    shortDefinition: resolvedShortDef,
    example: primaryDef?.example || '',
    synonyms: filterCleanSynonyms(Array.from(synSet), clean, resolvedPrimaryPos, resolvedShortDef).slice(0, 12),
    antonyms: Array.from(antSet).filter((a) => a.toLowerCase() !== clean).slice(0, 8),
    relatedWords: [],
    rhymes: [],
    homophones: [],
    etymology: origin,
    frequency: classifyFrequencyBand(rawFreq),
    sources: sources.length > 0 ? sources : ['SIMPS AI Lexicon'],
  };

  setCached(`fastdict:${clean}`, out);
  return { data: out, timedOut: false };
}

export async function fetchFullDictionaryData(word: string): Promise<FullExternalDictionaryData | null> {
  const clean = word.trim().toLowerCase();
  if (!clean) return null;
  const cacheKey = `fulldict:${clean}`;
  const cached = getCached<FullExternalDictionaryData>(cacheKey);
  if (cached) return cached;

  const sources: string[] = [];

  const [fdRes, wikt, dmExact, dmSyns, dmAnts, dmTrg, dmRhy, dmHom] = await Promise.all([
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`, {
      headers: {
        'User-Agent': 'SIMPS AI/2.0 (Educational English-Tamil Research Platform)',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(2500),
    }).catch(() => null),
    fetchWiktionaryDetails(clean),
    fetchDatamuseWords({ sp: clean, max: '3' }),
    fetchDatamuseWords({ rel_syn: clean, max: '15' }),
    fetchDatamuseWords({ rel_ant: clean, max: '10' }),
    fetchDatamuseWords({ rel_trg: clean, max: '12' }),
    fetchDatamuseWords({ rel_rhy: clean, max: '10' }),
    fetchDatamuseWords({ rel_hom: clean, max: '8' }),
  ]);

  let fdEntries: FreeDictEntry[] = [];
  if (fdRes && fdRes.ok) {
    const parsed = (await fdRes.json().catch(() => [])) as FreeDictEntry[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      fdEntries = parsed;
      sources.push('Free Dictionary API');
    }
  }
  if (wikt.posGroups.length > 0 || wikt.etymology) {
    sources.push('Wiktionary');
  }
  if (dmExact.length > 0 || dmSyns.length > 0 || dmTrg.length > 0) {
    sources.push('Datamuse Corpus');
  }

  const primaryFd = fdEntries[0];
  const allPartsOfSpeech: PosDefinitionGroup[] = [];
  const synSet = new Set<string>(dmSyns.map((w) => w.word));
  const antSet = new Set<string>(dmAnts.map((w) => w.word));
  let origin = '';
  let phonetic = '';
  let ipa = '';
  let audioUrl: string | undefined;

  for (const entry of fdEntries) {
    if (!origin && entry.origin) origin = entry.origin;
    if (!phonetic && entry.phonetic) phonetic = entry.phonetic;
    for (const p of entry.phonetics || []) {
      if (!ipa && p.text) ipa = p.text;
      if (!phonetic && p.text) phonetic = p.text;
      if (!audioUrl && p.audio && p.audio.startsWith('http')) audioUrl = p.audio;
    }
    for (const m of entry.meanings || []) {
      const pos = m.partOfSpeech || 'word';
      for (const s of m.synonyms || []) synSet.add(s);
      for (const a of m.antonyms || []) antSet.add(a);
      const defs = (m.definitions || [])
        .filter((d) => Boolean(d.definition))
        .map((d) => {
          for (const s of d.synonyms || []) synSet.add(s);
          for (const a of d.antonyms || []) antSet.add(a);
          return {
            definition: d.definition || '',
            example: d.example,
            synonyms: d.synonyms?.slice(0, 6),
            antonyms: d.antonyms?.slice(0, 6),
          };
        })
        .slice(0, 5);
      if (defs.length > 0) {
        const existing = allPartsOfSpeech.find((g) => g.partOfSpeech.toLowerCase() === pos.toLowerCase());
        if (existing) {
          existing.definitions.push(...defs);
        } else {
          allPartsOfSpeech.push({ partOfSpeech: pos, definitions: defs });
        }
      }
    }
  }

  // Merge Wiktionary POS groups if missing
  for (const wg of wikt.posGroups) {
    const existing = allPartsOfSpeech.find(
      (g) => g.partOfSpeech.toLowerCase() === wg.partOfSpeech.toLowerCase()
    );
    if (!existing) {
      allPartsOfSpeech.push(wg);
    } else if (existing.definitions.length < 2) {
      for (const wd of wg.definitions) {
        if (!existing.definitions.some((d) => d.definition.toLowerCase() === wd.definition.toLowerCase())) {
          existing.definitions.push(wd);
        }
      }
    }
  }

  const curated = TAMIL_LEXICON_MAP.get(clean);
  const fb = FALLBACK_LEXICON.find((w) => w.word.toLowerCase() === clean);
  if (allPartsOfSpeech.length === 0 && curated) {
    allPartsOfSpeech.push({
      partOfSpeech: curated.pos,
      definitions: [
        {
          definition: curated.def,
          example: curated.examples[0]?.sentence,
          synonyms: curated.syns,
          antonyms: curated.ants,
        },
      ],
    });
    sources.push('SIMPS AI Curated Dictionary');
  } else if (allPartsOfSpeech.length === 0 && fb) {
    allPartsOfSpeech.push({
      partOfSpeech: fb.pos,
      definitions: [{ definition: fb.def, example: fb.example, synonyms: fb.syns, antonyms: fb.ants }],
    });
    sources.push('SIMPS AI Core Lexicon');
  }
  if (curated) {
    if (!phonetic && curated.phonetic) phonetic = curated.phonetic;
    if (!ipa && curated.ipa) ipa = curated.ipa;
    if (!origin && curated.etymology) origin = curated.etymology;
    for (const s of curated.syns) synSet.add(s);
    for (const a of curated.ants) antSet.add(a);
  }
  if (fb) {
    if (!phonetic && fb.phonetic) phonetic = fb.phonetic;
    if (!ipa && fb.ipa) ipa = fb.ipa;
    if (!origin && fb.etymology) origin = fb.etymology;
    for (const s of fb.syns) synSet.add(s);
    for (const a of fb.ants) antSet.add(a);
  }

  if (allPartsOfSpeech.length === 0 && dmExact.length === 0) {
    return null;
  }

  const exactMatchDm = dmExact.find((d) => d.word.toLowerCase() === clean) || dmExact[0];
  const rawFreq = exactMatchDm ? extractFrequencyFromTags(exactMatchDm.tags) : undefined;
  const syllables =
    exactMatchDm?.numSyllables || Math.max(1, (clean.match(/[aeiouy]+/gi) || []).length);

  const { orderedGroups, primaryPos, primaryDef } = selectBestPrimarySense(allPartsOfSpeech, clean);
  const dmDefFallback = cleanDatamuseDef(exactMatchDm?.defs);
  const shortDefinition = primaryDef?.definition || dmDefFallback || curated?.def || '';
  const example = curated?.examples?.[0]?.sentence || primaryDef?.example || fb?.example || '';

  const out: FullExternalDictionaryData = {
    word: primaryFd?.word || curated?.word || fb?.word || word.trim(),
    phonetic: phonetic || ipa,
    ipa: ipa || phonetic,
    audioUrl,
    syllables,
    allPartsOfSpeech: orderedGroups,
    primaryPos: primaryPos || curated?.pos || extractPosFromTags(exactMatchDm?.tags)[0] || 'word',
    shortDefinition,
    example,
    synonyms: filterCleanSynonyms(
      Array.from(synSet),
      clean,
      primaryPos || curated?.pos || 'word',
      shortDefinition
    ).slice(0, 15),
    antonyms: Array.from(antSet).filter((a) => a.toLowerCase() !== clean).slice(0, 10),
    relatedWords: dmTrg.map((w) => w.word).filter((r) => r.toLowerCase() !== clean).slice(0, 12),
    rhymes: dmRhy.map((w) => w.word).slice(0, 10),
    homophones: dmHom.map((w) => w.word).filter((h) => h.toLowerCase() !== clean).slice(0, 8),
    etymology: origin || wikt.etymology || '',
    frequency: classifyFrequencyBand(rawFreq),
    sources: sources.length > 0 ? Array.from(new Set(sources)) : ['SIMPS AI Lexicon'],
  };

  setCached(cacheKey, out);
  return out;
}

export async function fetchFreeDictionaryEntry(word: string): Promise<QuickDefinitionResult | null> {
  const full = await fetchFullDictionaryData(word);
  if (!full) return null;
  const cleanLower = word.trim().toLowerCase();
  const curatedTa = TAMIL_LEXICON_MAP.get(cleanLower)?.tamil;
  const fbTa = FALLBACK_LEXICON.find((f) => f.word === cleanLower)?.tamil;

  return {
    word: full.word,
    phonetic: full.phonetic,
    ipa: full.ipa,
    audioUrl: full.audioUrl,
    partOfSpeech: full.primaryPos,
    allPartsOfSpeech: full.allPartsOfSpeech,
    shortDefinition: full.shortDefinition,
    tamilMeaning: curatedTa || fbTa || '',
    example: full.example,
    relatedWords: full.relatedWords.slice(0, 8),
    synonyms: full.synonyms.slice(0, 10),
    antonyms: full.antonyms.slice(0, 8),
    syllables: full.syllables,
    origin: full.etymology || undefined,
    frequency: full.frequency,
    sourceLabel: full.sources.join(' + '),
  };
}

function mapRawToCandidate(
  raw: DatamuseWordRaw,
  relation: CandidateRelation,
  isBestMatch = false
): DiscoveryWordCandidate {
  return {
    word: raw.word,
    score: raw.score || 0,
    pos: extractPosFromTags(raw.tags),
    shortDef: cleanDatamuseDef(raw.defs),
    syllables: raw.numSyllables || Math.max(1, (raw.word.match(/[aeiouy]+/gi) || []).length),
    frequency: extractFrequencyFromTags(raw.tags),
    relation,
    isPhrase: raw.word.includes(' '),
    isBestMatch,
  };
}

export function applyCandidateFiltersAndSort(
  candidates: DiscoveryWordCandidate[],
  options: {
    tab?: ThesaurusPosTab;
    sort?: ThesaurusSort;
    filters?: DiscoveryFilters;
  }
): DiscoveryWordCandidate[] {
  const { tab = 'all', sort = 'similar', filters = {} } = options;

  const filtered = candidates.filter((c) => {
    const w = c.word.toLowerCase();
    if (tab === 'verb' && !c.pos.includes('verb')) return false;
    if (tab === 'adverb' && !c.pos.includes('adverb')) return false;
    if (tab === 'adjective' && !c.pos.includes('adjective')) return false;
    if (tab === 'noun' && !c.pos.includes('noun')) return false;
    if (tab === 'phrase' && !c.isPhrase) return false;
    if (tab === 'idiom' && !c.isPhrase) return false;

    if (filters.startsWith && !w.startsWith(filters.startsWith.toLowerCase().trim())) return false;
    if (filters.endsWith && !w.endsWith(filters.endsWith.toLowerCase().trim())) return false;
    if (filters.contains && !w.includes(filters.contains.toLowerCase().trim())) return false;
    if (filters.exactLength && filters.exactLength > 0) {
      const alphaLen = w.replace(/[^a-z]/g, '').length;
      if (alphaLen !== filters.exactLength) return false;
    }
    if (filters.excludeLetters) {
      const excl = filters.excludeLetters.toLowerCase().replace(/[^a-z]/g, '');
      for (const ch of excl) {
        if (w.includes(ch)) return false;
      }
    }
    if (filters.syllables && filters.syllables > 0 && c.syllables !== filters.syllables) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (sort) {
    case 'alpha':
      sorted.sort((a, b) => a.word.localeCompare(b.word));
      break;
    case 'shortest':
      sorted.sort((a, b) => a.word.length - b.word.length || b.score - a.score);
      break;
    case 'longest':
      sorted.sort((a, b) => b.word.length - a.word.length || b.score - a.score);
      break;
    case 'common':
      sorted.sort((a, b) => b.frequency - a.frequency || b.score - a.score);
      break;
    case 'unusual':
    case 'formal':
      sorted.sort((a, b) => a.frequency - b.frequency || b.word.length - a.word.length);
      break;
    case 'informal':
      sorted.sort((a, b) => a.word.length - b.word.length || a.frequency - b.frequency);
      break;
    case 'similar':
    default:
      sorted.sort((a, b) => b.score - a.score);
      break;
  }
  return sorted;
}

export async function runLinguisticDiscovery(options: {
  query: string;
  resolvedMode: 'word' | 'meaning' | 'pattern';
  patternInfo?: PatternParseResult;
  rhymeFilter?: string;
  soundsLikeFilter?: string;
}): Promise<Omit<DiscoverySearchResult, 'query' | 'resolvedMode' | 'detectedIntent'>> {
  const { query, resolvedMode, patternInfo, rhymeFilter, soundsLikeFilter } = options;
  const sources: string[] = [];

  if (resolvedMode === 'pattern' && patternInfo) {
    const dmParams: Record<string, string> = {};
    if (patternInfo.datamuseSp) dmParams.sp = patternInfo.datamuseSp;
    if (patternInfo.datamuseMl) dmParams.ml = patternInfo.datamuseMl;
    dmParams.max = '120';

    const dmResults = await fetchDatamuseWords(dmParams);
    if (dmResults.length > 0) sources.push('Datamuse Pattern Engine');

    const localFallbacks: DatamuseWordRaw[] = FALLBACK_LEXICON.map((item) => ({
      word: item.word,
      score: 500,
      tags: [item.pos],
      defs: [`${item.pos}\t${item.def}`],
    }));

    const combined = [...dmResults, ...localFallbacks];
    const seen = new Set<string>();
    const candidates: DiscoveryWordCandidate[] = [];

    for (const raw of combined) {
      const lower = raw.word.toLowerCase();
      if (seen.has(lower)) continue;
      if (!matchesParsedPattern(lower, patternInfo)) continue;
      seen.add(lower);
      candidates.push(mapRawToCandidate(raw, 'pattern_match', candidates.length === 0));
    }

    if (sources.length === 0) sources.push('SIMPS AI Pattern Lexicon');
    return {
      bestMatch: candidates[0]?.word,
      candidates: candidates.slice(0, 60),
      patternInfo,
      groupedRelated: {
        synonyms: [],
        nearSynonyms: [],
        antonyms: [],
        relatedConcepts: candidates.slice(0, 12).map((c) => c.word),
        idiomsAndPhrases: [],
        rhymes: [],
      },
      sources,
    };
  }

  if (resolvedMode === 'meaning') {
    const mlResults = await fetchDatamuseWords({ ml: query, max: '60' });
    if (mlResults.length > 0) sources.push('Datamuse Semantic Index');

    const seen = new Set<string>();
    const candidates: DiscoveryWordCandidate[] = [];
    for (const raw of mlResults) {
      const lower = raw.word.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      candidates.push(mapRawToCandidate(raw, 'reverse_match', candidates.length === 0));
    }

    if (candidates.length === 0) {
      const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
      for (const item of FALLBACK_LEXICON) {
        const hay = `${item.word} ${item.def} ${item.syns.join(' ')}`.toLowerCase();
        const hits = terms.filter((t) => hay.includes(t)).length;
        if (hits > 0) {
          candidates.push({
            word: item.word,
            score: hits * 1000,
            pos: [item.pos],
            shortDef: item.def,
            syllables: Math.max(1, (item.word.match(/[aeiouy]+/gi) || []).length),
            frequency: 15,
            relation: 'reverse_match',
            isPhrase: false,
            isBestMatch: false,
          });
        }
      }
      candidates.sort((a, b) => b.score - a.score);
      if (candidates[0]) candidates[0].isBestMatch = true;
      sources.push('SIMPS AI Core Lexicon');
    }

    const bestMatchWord = candidates[0]?.word;
    const snapshot = bestMatchWord ? await fetchFreeDictionaryEntry(bestMatchWord) : null;

    return {
      bestMatch: bestMatchWord,
      candidates: candidates.slice(0, 60),
      groupedRelated: {
        synonyms: candidates.slice(0, 10).map((c) => c.word),
        nearSynonyms: candidates.slice(10, 20).map((c) => c.word),
        antonyms: [],
        relatedConcepts: candidates.slice(20, 32).map((c) => c.word),
        idiomsAndPhrases: candidates.filter((c) => c.isPhrase).map((c) => c.word).slice(0, 10),
        rhymes: [],
      },
      dictionarySnapshot: snapshot || undefined,
      sources,
    };
  }

  const cleanWord = query.trim();
  const [synRaw, mlRaw, trgRaw, antRaw, rhyRaw, slRaw, dictSnapshot] = await Promise.all([
    fetchDatamuseWords({ rel_syn: cleanWord, max: '30' }),
    fetchDatamuseWords({ ml: cleanWord, max: '35' }),
    fetchDatamuseWords({ rel_trg: cleanWord, max: '20' }),
    fetchDatamuseWords({ rel_ant: cleanWord, max: '15' }),
    fetchDatamuseWords({ rel_rhy: rhymeFilter || cleanWord, max: '15' }),
    soundsLikeFilter ? fetchDatamuseWords({ sl: soundsLikeFilter, max: '25' }) : Promise.resolve([]),
    fetchFreeDictionaryEntry(cleanWord),
  ]);

  if (synRaw.length || mlRaw.length || trgRaw.length) sources.push('Datamuse Thesaurus');
  if (dictSnapshot?.sourceLabel) sources.push(dictSnapshot.sourceLabel);

  const seen = new Set<string>([cleanWord.toLowerCase()]);
  const candidates: DiscoveryWordCandidate[] = [];

  const pushGroup = (list: DatamuseWordRaw[], relation: CandidateRelation) => {
    for (const raw of list) {
      const lower = raw.word.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      candidates.push(mapRawToCandidate(raw, relation, false));
    }
  };

  pushGroup(synRaw, 'exact_synonym');
  pushGroup(mlRaw, 'near_synonym');
  pushGroup(trgRaw, 'related');
  pushGroup(antRaw, 'antonym');
  if (soundsLikeFilter) pushGroup(slRaw, 'rhyme');

  if (candidates.length === 0) {
    const fb = FALLBACK_LEXICON.find((item) => item.word === cleanWord.toLowerCase());
    if (fb) {
      for (const s of fb.syns) {
        candidates.push({
          word: s,
          score: 900,
          pos: [fb.pos],
          shortDef: `Similar to ${fb.word}`,
          syllables: Math.max(1, (s.match(/[aeiouy]+/gi) || []).length),
          frequency: 20,
          relation: 'exact_synonym',
          isPhrase: s.includes(' '),
        });
      }
      for (const a of fb.ants) {
        candidates.push({
          word: a,
          score: 700,
          pos: [fb.pos],
          shortDef: `Opposite of ${fb.word}`,
          syllables: Math.max(1, (a.match(/[aeiouy]+/gi) || []).length),
          frequency: 15,
          relation: 'antonym',
          isPhrase: false,
        });
      }
      sources.push('SIMPS AI Core Lexicon');
    }
  }

  return {
    bestMatch: dictSnapshot?.word || synRaw[0]?.word || candidates[0]?.word,
    candidates: candidates.slice(0, 80),
    groupedRelated: {
      synonyms: Array.from(new Set([...(dictSnapshot?.synonyms || []), ...synRaw.map((w) => w.word)])).slice(0, 14),
      nearSynonyms: mlRaw.map((w) => w.word).filter((w) => w.toLowerCase() !== cleanWord.toLowerCase()).slice(0, 14),
      antonyms: Array.from(new Set([...(dictSnapshot?.antonyms || []), ...antRaw.map((w) => w.word)])).slice(0, 10),
      relatedConcepts: trgRaw.map((w) => w.word).slice(0, 14),
      idiomsAndPhrases: candidates.filter((c) => c.isPhrase).map((c) => c.word).slice(0, 10),
      rhymes: rhyRaw.map((w) => w.word).slice(0, 10),
    },
    dictionarySnapshot: dictSnapshot || undefined,
    sources: Array.from(new Set(sources.length > 0 ? sources : ['SIMPS AI Lexicon'])),
  };
}

// Pure deterministic analyzers for Palindromes & Pangrams
export function isPalindromeString(input: string): boolean {
  const letters = input.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (letters.length < 2) return false;
  return letters === letters.split('').reverse().join('');
}

export function analyzePangramString(input: string): {
  isPangram: boolean;
  uniqueLetterCount: number;
  missingLetters: string[];
} {
  const letters = new Set(input.toLowerCase().replace(/[^a-z]/g, '').split(''));
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const missingLetters = alphabet.filter((ch) => !letters.has(ch));
  return {
    isPangram: missingLetters.length === 0,
    uniqueLetterCount: 26 - missingLetters.length,
    missingLetters,
  };
}

export async function runSpecialResearchMode(
  category: ResearchCategory,
  rawQuery: string
): Promise<ResearchSpecialResponse> {
  const q = rawQuery.trim();
  const qLower = q.toLowerCase();

  switch (category) {
    case 'palindrome': {
      const checked = q ? isPalindromeString(q) : null;
      const filtered = q
        ? CURATED_PALINDROMES.filter((p) => p.term.toLowerCase().includes(qLower) || p.summary.toLowerCase().includes(qLower))
        : CURATED_PALINDROMES;
      return {
        category,
        query: q,
        heading: 'Palindrome Research Lab',
        description: 'Words and phrases that read identically forward and backward.',
        entries: filtered.length > 0 ? filtered : CURATED_PALINDROMES,
        analyzerNote: q
          ? checked
            ? `"${q}" IS a true palindrome (${q.toLowerCase().replace(/[^a-z0-9]/g, '').length} alphanumeric characters symmetric).`
            : `"${q}" is NOT a palindrome when read in reverse.`
          : 'Enter any word or phrase to verify whether it reads identically in reverse.',
        sources: ['SIMPS AI Linguistic Bank'],
      };
    }

    case 'pangram': {
      const analysis = q ? analyzePangramString(q) : null;
      return {
        category,
        query: q,
        heading: 'Pangram Analyzer & Archive',
        description: 'Sentences containing every single letter of the 26-letter English alphabet.',
        entries: CURATED_PANGRAMS,
        analyzerNote: analysis
          ? analysis.isPangram
            ? `Verified Pangram! Uses all 26/26 letters.`
            : `Uses ${analysis.uniqueLetterCount}/26 letters. Missing: ${analysis.missingLetters.join(', ').toUpperCase()}.`
          : 'Paste any sentence to test whether it covers all 26 A–Z letters.',
        sources: ['SIMPS AI Alphabet Analyzer'],
      };
    }

    case 'contronyms': {
      const filtered = q
        ? CURATED_CONTRONYMS.filter(
            (c) =>
              c.term.toLowerCase().includes(qLower) ||
              c.summary.toLowerCase().includes(qLower)
          )
        : CURATED_CONTRONYMS;
      return {
        category,
        query: q,
        heading: 'Contronyms (Janus Words / Auto-Antonyms)',
        description: 'English words that carry two opposite meanings depending on sentence context.',
        entries: filtered.length > 0 ? filtered : CURATED_CONTRONYMS,
        sources: ['SIMPS AI Historical Lexicon'],
      };
    }

    case 'homonyms': {
      const filtered = q
        ? CURATED_HOMONYMS.filter(
            (h) =>
              h.term.toLowerCase().includes(qLower) ||
              h.summary.toLowerCase().includes(qLower)
          )
        : CURATED_HOMONYMS;
      return {
        category,
        query: q,
        heading: 'Homonyms & Multi-Origin Words',
        description: 'Words sharing identical spelling and sound but carrying distinct, often unrelated meanings.',
        entries: filtered.length > 0 ? filtered : CURATED_HOMONYMS,
        sources: ['SIMPS AI Lexicon'],
      };
    }

    case 'homophones': {
      const target = q || 'write';
      const homs = await fetchDatamuseWords({ rel_hom: target, max: '20' });
      const candidates = homs.map((h) => mapRawToCandidate(h, 'homophone'));
      const entries: ResearchSpecialEntry[] = candidates.map((c) => ({
        term: c.word,
        category: 'homophones',
        summary: c.shortDef || `Pronounced identically to "${target}".`,
        detail: `Homophone pair with "${target}" (${c.pos.join(', ') || 'word'}).`,
        metaTag: `${c.syllables} syl`,
      }));
      return {
        category,
        query: target,
        heading: `Homophones of "${target}"`,
        description: 'Words that sound identical when spoken aloud but differ in spelling and meaning.',
        entries,
        candidates,
        sources: ['Datamuse Phonetic Index'],
      };
    }

    case 'rhyme': {
      const target = q || 'light';
      const rhymes = await fetchDatamuseWords({ rel_rhy: target, max: '30' });
      const candidates = rhymes.map((r) => mapRawToCandidate(r, 'rhyme'));
      const entries: ResearchSpecialEntry[] = candidates.slice(0, 15).map((c) => ({
        term: c.word,
        category: 'rhyme',
        summary: c.shortDef || `Rhymes cleanly with "${target}".`,
        detail: `${c.syllables} syllable${c.syllables === 1 ? '' : 's'}`,
        metaTag: c.pos[0] || 'word',
      }));
      return {
        category,
        query: target,
        heading: `Rhymes with "${target}"`,
        description: 'Perfect and near-rhyme endings ranked by phonetic similarity.',
        entries,
        candidates,
        sources: ['Datamuse Rhyme Engine'],
      };
    }

    case 'roots': {
      const filtered = q
        ? CURATED_ROOTS.filter(
            (r) =>
              r.term.toLowerCase().includes(qLower) ||
              r.summary.toLowerCase().includes(qLower)
          )
        : CURATED_ROOTS;
      return {
        category,
        query: q,
        heading: 'Classical Word Roots (Greek & Latin)',
        description: 'Explore high-yield morphemes that unlock hundreds of academic English words.',
        entries: filtered.length > 0 ? filtered : CURATED_ROOTS,
        sources: ['SIMPS AI Etymology Reference'],
      };
    }

    case 'etymology': {
      const target = q || 'serendipity';
      const dict = await fetchFullDictionaryData(target);
      const entries: ResearchSpecialEntry[] = [
        {
          term: dict?.word || target,
          category: 'etymology',
          summary: dict?.etymology || 'Etymology could not be verified from retrieved sources.',
          detail: dict?.shortDefinition || 'Inspect full dossier for additional morphological details.',
          example: dict?.example,
          metaTag: dict?.sources.join(', ') || 'Dictionary Lookup',
        },
      ];
      return {
        category,
        query: target,
        heading: `Etymology & Word Origin: "${dict?.word || target}"`,
        description: 'Documented historical origin retrieved from Wiktionary and Free Dictionary sources.',
        entries,
        sources: dict?.sources || ['SIMPS AI'],
      };
    }

    case 'idioms': {
      const filtered = q
        ? CURATED_IDIOMS.filter(
            (i) => i.term.toLowerCase().includes(qLower) || i.summary.toLowerCase().includes(qLower)
          )
        : CURATED_IDIOMS;
      return {
        category,
        query: q,
        heading: 'English Idioms & Figurative Expressions',
        description: 'Expressions whose collective meaning differs from the individual words.',
        entries: filtered.length > 0 ? filtered : CURATED_IDIOMS,
        sources: ['SIMPS AI Phrase Bank'],
      };
    }

    case 'phrasal_verbs': {
      const filtered = q
        ? CURATED_PHRASAL_VERBS.filter(
            (p) => p.term.toLowerCase().includes(qLower) || p.summary.toLowerCase().includes(qLower)
          )
        : CURATED_PHRASAL_VERBS;
      return {
        category,
        query: q,
        heading: 'Essential Phrasal Verbs',
        description: 'Verb + particle combinations whose meaning shifts in everyday communication.',
        entries: filtered.length > 0 ? filtered : CURATED_PHRASAL_VERBS,
        sources: ['SIMPS AI Grammar Reference'],
      };
    }

    case 'collocations': {
      const target = q || 'decision';
      const [rightCtx, leftCtx] = await Promise.all([
        fetchDatamuseWords({ rel_jja: target, max: '12' }),
        fetchDatamuseWords({ rel_jjb: target, max: '12' }),
      ]);
      const collocs = [
        ...leftCtx.map((w) => `${w.word} ${target}`),
        ...rightCtx.map((w) => `${target} ${w.word}`),
      ].slice(0, 14);
      const entries: ResearchSpecialEntry[] = collocs.map((phrase) => ({
        term: phrase,
        category: 'collocations',
        summary: `Natural adjective–noun pairing around "${target}".`,
        detail: 'Retrieved from statistical corpus co-occurrence.',
        metaTag: 'Collocation',
      }));
      return {
        category,
        query: target,
        heading: `Natural Collocations for "${target}"`,
        description: 'Words that frequently appear naturally together in native English.',
        entries,
        sources: ['Datamuse Corpus Co-occurrence'],
      };
    }

    case 'unusual': {
      const filtered = q
        ? CURATED_UNUSUAL_WORDS.filter(
            (u) => u.term.toLowerCase().includes(qLower) || u.summary.toLowerCase().includes(qLower)
          )
        : CURATED_UNUSUAL_WORDS;
      return {
        category,
        query: q,
        heading: 'Unusual & Extraordinary English Words',
        description: 'Remarkable entries spanning extreme word length, missing vowels, and rare origins.',
        entries: filtered.length > 0 ? filtered : CURATED_UNUSUAL_WORDS,
        sources: ['SIMPS AI Linguistic Curiosities'],
      };
    }

    default: {
      // Delegate remaining standard discovery modes (dictionary, reverse, synonyms, antonyms, related, wildcard, anagram, patterns)
      const mode: 'word' | 'meaning' | 'pattern' =
        category === 'reverse'
          ? 'meaning'
          : category === 'wildcard' || category === 'anagram' || category === 'patterns'
            ? 'pattern'
            : 'word';
      const res = await runLinguisticDiscovery({
        query: q || 'meticulous',
        resolvedMode: mode,
      });
      return {
        category,
        query: q || 'meticulous',
        heading: `Word Research: ${category.replace('_', ' ')}`,
        description: 'Linguistic search across dictionary, semantic index, and pattern datasets.',
        entries: res.candidates.slice(0, 16).map((c) => ({
          term: c.word,
          category,
          summary: c.shortDef || `${c.relation.replace('_', ' ')}`,
          detail: `${c.pos.join(', ') || 'word'} · ${c.syllables} syllables`,
          metaTag: c.pos[0] || c.relation,
        })),
        candidates: res.candidates,
        sources: res.sources,
      };
    }
  }
}
