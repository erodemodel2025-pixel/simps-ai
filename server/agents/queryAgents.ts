import type {
  QueryUnderstandingResult,
  SmartAlternativeWord,
  SmartSearchIntent,
  StudentLevel,
} from '../../src/shared/types.ts';
import { CURATED_BILINGUAL_LEXICON, TAMIL_LEXICON_MAP } from '../data/tamilLexicon.ts';
import {
  CURATED_IDIOMS,
  CURATED_PHRASAL_VERBS,
  FALLBACK_LEXICON,
  fetchDatamuseWords,
} from '../dictionaryService.ts';
import { hasTamilCharacters } from '../validation.ts';

export interface ReverseConceptEntry {
  word: string;
  englishPatterns: RegExp[];
  tamilPatterns: RegExp[];
  tanglishPatterns: RegExp[];
  alternatives: SmartAlternativeWord[];
}

export const REVERSE_CONCEPT_INDEX: ReverseConceptEntry[] = [
  {
    word: 'bibliophile',
    englishPatterns: [
      /\bloves?\s+books?\b/i,
      /\bcollects?\s+books?\b/i,
      /\bcollector\s+of\s+books?\b/i,
      /\bfond\s+of\s+(?:reading|books?)\b/i,
      /\blover\s+of\s+books?\b/i,
      /\bpassionate\s+about\s+books?\b/i,
    ],
    tamilPatterns: [/புத்தக.*(?:நேச|பிரிய|விரும்ப|காதல)/, /நூல்.*(?:நேச|பிரிய|விரும்ப)/],
    tanglishPatterns: [/book.*(?:pidikum|romba|lover|padikira|serkra)/i, /neraya\s+books/i],
    alternatives: [
      {
        word: 'bookworm',
        partOfSpeech: 'noun',
        tamilMeaning: 'புத்தகப் புழு; எப்போதும் படிப்பவர்',
        differenceNote: 'Informal affectionate term for an avid reader; bibliophile emphasizes loving and collecting books.',
      },
      {
        word: 'voracious',
        partOfSpeech: 'adjective',
        tamilMeaning: 'ஆர்வத்துடன் தொடர்ந்து படிக்கும்',
        differenceNote: 'Adjective describing an eager reader ("a voracious reader").',
      },
    ],
  },
  {
    word: 'polyglot',
    englishPatterns: [
      /\bspeaks?\s+(?:many|several|multiple)\s+languages\b/i,
      /\bknows?\s+(?:many|several|multiple)\s+languages\b/i,
      /\bfluent\s+in\s+(?:many|several|multiple)\s+languages\b/i,
      /\bperson\s+who\s+speaks\s+many\s+languages\b/i,
    ],
    tamilPatterns: [/பல\s*மொழி/, /பன்மொழி/],
    tanglishPatterns: [/neraya\s+(?:language|mozhi|bashai)/i],
    alternatives: [
      {
        word: 'multilingual',
        partOfSpeech: 'adjective',
        tamilMeaning: 'பன்மொழி சார்ந்த',
        differenceNote: 'Adjective used for either a speaker, school, or book in multiple languages.',
      },
      {
        word: 'linguist',
        partOfSpeech: 'noun',
        tamilMeaning: 'மொழியியலாளர்',
        differenceNote: 'Focuses on scientific study of language structure, alongside fluency.',
      },
    ],
  },
  {
    word: 'petrichor',
    englishPatterns: [
      /\b(?:pleasant|earthy|sweet|fresh)?\s*smell\s+(?:of|after)\s+(?:earth\s+after\s+)?rain\b/i,
      /\bearthy\s+(?:scent|smell|aroma).*\brain\b/i,
      /\brain\s+(?:falls?|falling)\s+on\s+dry\b/i,
      /\bsmell\s+of\s+(?:earth|soil|ground)\s+after\s+rain\b/i,
      /\bafter\s+rain.*smell\b/i,
    ],
    tamilPatterns: [/மழை.*மண்\s*(?:வாசனை|மணம்)/, /முதல்\s*மழை.*மண்/],
    tanglishPatterns: [/mazhai.*man\s*vaasanai/i, /rain.*smell/i],
    alternatives: [
      {
        word: 'aroma',
        partOfSpeech: 'noun',
        tamilMeaning: 'நறுமணம்',
        differenceNote: 'General pleasant fragrance, not specific to rain on dry soil.',
      },
    ],
  },
  {
    word: 'acrophobia',
    englishPatterns: [
      /\bfear\s+of\s+(?:great\s+)?heights?\b/i,
      /\bafraid\s+of\s+high\s+places\b/i,
      /\bintense\s+fear.*heights?\b/i,
    ],
    tamilPatterns: [/உயர.*(?:பயம்|அச்சம்)/],
    tanglishPatterns: [/height.*bayam/i, /uyaram.*bayam/i],
    alternatives: [
      {
        word: 'vertigo',
        partOfSpeech: 'noun',
        tamilMeaning: 'தலைசுற்றல் உணர்வு',
        differenceNote: 'Physical sensation of dizziness from heights rather than the phobia itself.',
      },
    ],
  },
  {
    word: 'monophobia',
    englishPatterns: [
      /\bfear\s+of\s+being\s+alone\b/i,
      /\bfear\s+of\s+(?:loneliness|solitude)\b/i,
      /\bafraid\s+of\s+being\s+alone\b/i,
    ],
    tamilPatterns: [/தனிமை.*(?:பயம்|அச்சம்)/],
    tanglishPatterns: [/thanimai.*bayam/i, /alone.*bayam/i],
    alternatives: [
      {
        word: 'autophobia',
        partOfSpeech: 'noun',
        tamilMeaning: 'தனிமை அச்சம்',
        differenceNote: 'Closely synonymous medical term emphasizing fear of solitude.',
      },
    ],
  },
  {
    word: 'astronomer',
    englishPatterns: [
      /\b(?:someone|scientist|person)\s+who\s+studies?\s+(?:stars|planets|space|cosmos|galaxies)\b/i,
      /\bstudies?\s+(?:stars|planets|space|cosmos|galaxies)\b/i,
    ],
    tamilPatterns: [/நட்சத்திர.*ஆராய/, /வானியல்/, /விண்மீன்/],
    tanglishPatterns: [/stars\s+path?i\s+padikira/i],
    alternatives: [
      {
        word: 'astrophysicist',
        partOfSpeech: 'noun',
        tamilMeaning: 'வான்இயற்பியலாளர்',
        differenceNote: 'Focuses specifically on the physics and chemistry of stars and galaxies.',
      },
    ],
  },
  {
    word: 'philosophy',
    englishPatterns: [
      /\blove\s+of\s+wisdom\b/i,
      /\bstudy\s+of\s+(?:existence|knowledge|truth|wisdom)\b/i,
    ],
    tamilPatterns: [/மெய்யியல்/, /தத்துவம்/, /அறிவின்\s+அடிப்படை/],
    tanglishPatterns: [/thaththuvam/i, /vazhkai\s+arivu/i],
    alternatives: [
      {
        word: 'ethics',
        partOfSpeech: 'noun',
        tamilMeaning: 'அறவியல்',
        differenceNote: 'Branch of philosophy specifically studying right and wrong conduct.',
      },
    ],
  },
  {
    word: 'entomologist',
    englishPatterns: [
      /\b(?:one|someone|scientist|person)\s+who\s+studies?\s+insects?\b/i,
      /\bstudies?\s+insects?\b/i,
      /\bstudy\s+of\s+insects?\b/i,
    ],
    tamilPatterns: [/பூச்சி.*(?:ஆராய|படிப்ப)/, /பூச்சியியல்/],
    tanglishPatterns: [/poochi.*padikira/i, /insect.*scientist/i],
    alternatives: [
      {
        word: 'zoologist',
        partOfSpeech: 'noun',
        tamilMeaning: 'விலங்கியல் அறிஞர்',
        differenceNote: 'Studies all animals broadly, while an entomologist specializes in insects.',
      },
    ],
  },
  {
    word: 'ephemeral',
    englishPatterns: [
      /\blasts?\s+(?:for\s+)?(?:only\s+)?(?:a\s+)?(?:very\s+)?(?:short\s+time|briefly)\b/i,
      /\bsomething\s+that\s+lasts?\s+(?:for\s+)?(?:a\s+)?(?:very\s+)?short\s+time\b/i,
      /\bsomething\s+that\s+lasts?\s+briefly\b/i,
      /\bfleeting\s+or\s+temporary\b/i,
    ],
    tamilPatterns: [/சிறு\s*நேரம்\s*(?:மட்டும்|நீடிக்கும்)/, /குறுகிய\s*காலம்/, /நிலையற்ற/],
    tanglishPatterns: [/konja\s+neram\s+dhan/i],
    alternatives: [
      {
        word: 'transient',
        partOfSpeech: 'adjective',
        tamilMeaning: 'தற்காலிகமான',
        differenceNote: 'Often used for temporary stays, feelings, or visitors.',
      },
      {
        word: 'fleeting',
        partOfSpeech: 'adjective',
        tamilMeaning: 'கணநேரத்தில் மறையும்',
        differenceNote: 'Emphasizes something passing swiftly like a glimpse or smile.',
      },
    ],
  },
  {
    word: 'serene',
    englishPatterns: [
      /\bcalm\s+and\s+peaceful\b/i,
      /\bextremely\s+(?:calm|peaceful)\b/i,
      /\bpeaceful\s+and\s+untroubled\b/i,
    ],
    tamilPatterns: [/அமைதியான.*தெளிவான/, /மன\s*அமைதி/],
    tanglishPatterns: [/romba\s+amaidhi/i],
    alternatives: [
      {
        word: 'tranquil',
        partOfSpeech: 'adjective',
        tamilMeaning: 'சலனமற்ற அமைதியான',
        differenceNote: 'Especially common for quiet landscapes, lakes, and villages.',
      },
    ],
  },
  {
    word: 'meticulous',
    englishPatterns: [
      /\b(?:very\s+)?careful\s+about\s+(?:every|small|tiny)?\s*details?\b/i,
      /\bpays?\s+attention\s+to\s+(?:every|small|tiny)?\s*details?\b/i,
      /\bnotices?\s+everything\b/i,
      /\bextreme\s+care\s+about\s+details?\b/i,
    ],
    tamilPatterns: [/நுணுக்க/, /மிகக்?\s*கவனம்/, /கவனமாகச்?\s*செயல்படு/],
    tanglishPatterns: [/chinna\s+vishayam\s+kooda\s+careful/i],
    alternatives: [
      {
        word: 'observant',
        partOfSpeech: 'adjective',
        tamilMeaning: 'கூர்ந்து கவனிக்கும்',
        differenceNote: 'Highlights noticing people or surroundings quickly.',
      },
      {
        word: 'scrupulous',
        partOfSpeech: 'adjective',
        tamilMeaning: 'மிக நேர்மையுடனும் கவனத்துடனும்',
        differenceNote: 'Adds ethical exactness alongside precision.',
      },
    ],
  },
  {
    word: 'elated',
    englishPatterns: [
      /\bvery,?\s*very\s+happy\b/i,
      /\bextremely\s+(?:happy|joyful|glad|excited)\b/i,
      /\boverjoyed\b/i,
    ],
    tamilPatterns: [/மிகுந்த\s*மகிழ்ச்சி/, /மட்டற்ற\s*மகிழ்ச்சி/, /உற்சாக/],
    tanglishPatterns: [/romba\s+(?:sandhosham|happy)/i],
    alternatives: [
      {
        word: 'ecstatic',
        partOfSpeech: 'adjective',
        tamilMeaning: 'மட்டற்ற பரவசமான',
        differenceNote: 'Even stronger intensity of overwhelming joy.',
      },
      {
        word: 'delighted',
        partOfSpeech: 'adjective',
        tamilMeaning: 'அகமகிழ்ந்த',
        differenceNote: 'Warm and pleased, calmer than ecstatic.',
      },
      {
        word: 'jubilant',
        partOfSpeech: 'adjective',
        tamilMeaning: 'வெற்றிக் களிப்புள்ள',
        differenceNote: 'Celebratory joy after success or good news.',
      },
    ],
  },
  {
    word: 'obscure',
    englishPatterns: [
      /\b(?:very|extremely)\s+(?:difficult|hard)\s+to\s+understand\b/i,
      /\bhard\s+to\s+understand\b/i,
    ],
    tamilPatterns: [/புரிந்துகொள்ள.*கடின/, /தெளிவற்ற/],
    tanglishPatterns: [/purinjika.*kashtam/i],
    alternatives: [
      {
        word: 'esoteric',
        partOfSpeech: 'adjective',
        tamilMeaning: 'சிலருக்கு மட்டுமே புரியும் நுட்பமான',
        differenceNote: 'Understood mainly by specialists or an inner circle.',
      },
      {
        word: 'cryptic',
        partOfSpeech: 'adjective',
        tamilMeaning: 'மறைபொருளான',
        differenceNote: 'Intentionally puzzling like a riddle.',
      },
    ],
  },
  {
    word: 'nostalgia',
    englishPatterns: [
      /\b(?:sad|longing|missing).*(?:childhood|past|memories)\b/i,
      /\bfeeling.*looking\s+back\s+at\s+(?:memories|past)\b/i,
    ],
    tamilPatterns: [/பழைய\s*நினைவு/, /இளமை\s*நினைவு/],
    tanglishPatterns: [/pazhaya\s+ninaivu/i],
    alternatives: [
      {
        word: 'reminiscence',
        partOfSpeech: 'noun',
        tamilMeaning: 'நினைவுகூர்தல்',
        differenceNote: 'Sharing fond memories without necessarily feeling bittersweet ache.',
      },
    ],
  },
  {
    word: 'enormous',
    englishPatterns: [/\bextremely\s+(?:big|large|huge)\b/i],
    tamilPatterns: [/மிகப்\s*பெரிய/, /பிரம்மாண்ட/],
    tanglishPatterns: [/romba\s+periya/i],
    alternatives: [
      {
        word: 'colossal',
        partOfSpeech: 'adjective',
        tamilMeaning: 'பிரம்மாண்டமான',
        differenceNote: 'Suggests awe-inspiring monumentality.',
      },
    ],
  },
  {
    word: 'furious',
    englishPatterns: [/\bextremely\s+angry\b/i, /\bvery\s+angry\b/i, /\bfull\s+of\s+anger\b/i],
    tamilPatterns: [/மிகுந்த\s*கோப/, /ஆத்திர/, /கடும்\s*கோப/],
    tanglishPatterns: [/\bkovam\w*\b/i, /\baaththiram\b/i],
    alternatives: [
      {
        word: 'angry',
        partOfSpeech: 'adjective',
        tamilMeaning: 'கோபமான',
        differenceNote: 'Everyday direct adjective; "furious" expresses intense, blazing anger.',
      },
      {
        word: 'indignant',
        partOfSpeech: 'adjective',
        tamilMeaning: 'அநீதியால் எழுந்த கோபம்',
        differenceNote: 'Anger triggered specifically by unfairness or disrespect.',
      },
      {
        word: 'irate',
        partOfSpeech: 'adjective',
        tamilMeaning: 'கொதித்தெழுந்த சினம் கொண்ட',
        differenceNote: 'Formal adjective often used for outraged customers or speakers.',
      },
    ],
  },
  {
    word: 'anxious',
    englishPatterns: [/\bvery\s+(?:scared|nervous|worried)\b/i, /\bfeeling\s+uneasy\b/i],
    tamilPatterns: [/பதற்றம்/, /கவலை/, /பயமாக/],
    tanglishPatterns: [/\bbayam\w*\b/i, /\bpadhattam\b/i],
    alternatives: [
      {
        word: 'nervous',
        partOfSpeech: 'adjective',
        tamilMeaning: 'பதற்றமான',
        differenceNote: 'Common everyday feeling before tests, interviews, or speaking.',
      },
      {
        word: 'apprehensive',
        partOfSpeech: 'adjective',
        tamilMeaning: 'தயக்கமான அச்சம் கொண்ட',
        differenceNote: 'Measured worry about how something upcoming might turn out.',
      },
    ],
  },
  {
    word: 'generosity',
    englishPatterns: [
      /\bthe\s+act\s+of\s+giving\b/i,
      /\bgiving\s+(?:something|freely|kindly|money|help)?\s*to\s+others\b/i,
      /\bwillingness\s+to\s+give\b/i,
      /\bquality\s+of\s+being\s+kind\s+and\s+giving\b/i,
    ],
    tamilPatterns: [/தாராள\s*(?:மனம்|குணம்)/, /கொடை/, /ஈகை/],
    tanglishPatterns: [/dhaaraalama/i, /kodukura\s+gunam/i],
    alternatives: [
      {
        word: 'charity',
        partOfSpeech: 'noun',
        tamilMeaning: 'ஈகை / நன்கொடை',
        differenceNote: 'Focuses on giving help, money, or resources specifically to people in need.',
      },
      {
        word: 'benevolence',
        partOfSpeech: 'noun',
        tamilMeaning: 'நல்லெண்ணம் / கருணை',
        differenceNote: 'Formal noun emphasizing goodwill and kind disposition toward others.',
      },
    ],
  },
  {
    word: 'veterinarian',
    englishPatterns: [
      /\b(?:someone|person|doctor)\s+who\s+(?:treats?|heals?|cares?\s+for)\s+(?:sick\s+)?animals?\b/i,
      /\banimal\s+doctor\b/i,
    ],
    tamilPatterns: [/கால்நடை\s*மருத்துவர்/, /விலங்கு\s*மருத்துவர்/],
    tanglishPatterns: [/animal\s*doctor/i, /naai\s*doctor/i],
    alternatives: [
      {
        word: 'zoologist',
        partOfSpeech: 'noun',
        tamilMeaning: 'விலங்கியல் அறிஞர்',
        differenceNote: 'Studies animal biology and behavior rather than treating sick animals medically.',
      },
    ],
  },
];

export function matchCuratedReverseConcept(raw: string): {
  entry: ReverseConceptEntry;
  intent: SmartSearchIntent;
} | null {
  const clean = raw.trim();
  const isTamil = hasTamilCharacters(clean);
  for (const entry of REVERSE_CONCEPT_INDEX) {
    if (isTamil && entry.tamilPatterns.some((p) => p.test(clean))) {
      return { entry, intent: 'tamil_to_english' };
    }
    if (entry.tanglishPatterns.some((p) => p.test(clean))) {
      return { entry, intent: 'tanglish_to_english' };
    }
    if (entry.englishPatterns.some((p) => p.test(clean))) {
      return { entry, intent: 'reverse_meaning' };
    }
  }
  return null;
}

export function parseComparisonQuery(raw: string): string[] | null {
  const clean = raw.trim();
  const vsSplit = clean.split(/\s+(?:vs\.?|versus)\s+/i).map((s) => s.trim()).filter(Boolean);
  if (vsSplit.length >= 2 && vsSplit.every((p) => p.split(/\s+/).length <= 2)) {
    return vsSplit.slice(0, 3);
  }
  const compareMatch = clean.match(/^compare\s+([a-zA-Z-]+)\s+(?:and|with|&)\s+([a-zA-Z-]+)$/i);
  if (compareMatch) {
    return [compareMatch[1], compareMatch[2]];
  }
  return null;
}

export function detectGrammarErrorQuery(raw: string): boolean {
  const clean = raw.trim();
  if (!clean || clean.split(/\s+/).length < 3 || hasTamilCharacters(clean)) return false;
  if (/\b(?:he|she|it)\s+don't\b/i.test(clean)) return true;
  if (/\b(?:he|she|it)\s+have\b/i.test(clean)) return true;
  if (/\b(?:i|you|we|they)\s+has\b/i.test(clean)) return true;
  if (/\b(?:they|we|you)\s+was\b/i.test(clean)) return true;
  if (/(?<!\b(?:does|did|will|would|can|could|should|may|might|must)\s+)\b(?:he|she|it)\s+go\b/i.test(clean)) return true;
  if (/\b(?:did not|didn't)\s+(?:went|ate|came|saw)\b/i.test(clean)) return true;
  if (/\bi\s+am\s+agree\b/i.test(clean)) return true;
  if (/\bmore\s+(?:better|faster|easier|stronger|taller)\b/i.test(clean)) return true;
  if (/\ba\s+(?:apple|orange|umbrella|elephant|hour|honest|idea|ant|egg)\b/i.test(clean)) return true;
  if (/\b(?:explain|explained|explains)\s+(?:me|him|her|us|them)\b/i.test(clean)) return true;
  if (/\bthere\s+(?:books|friends|cars|bags|pens|students|keys|ideas|clothes|parents|teachers)\b/i.test(clean)) return true;
  if (/\byour\s+(?:very\s+|so\s+|really\s+|too\s+)?(?:kind|welcome|right|wrong|amazing|smart|late|early|helpful|ready)\b/i.test(clean)) return true;
  if (/\bif\s+i\s+was\b[^.!?]*\bwould\b/i.test(clean)) return true;
  if (
    /\b(yesterday|last\s+(?:night|week|month|year)|ago)\b/i.test(clean) &&
    /\b(?:he|she|it|i|you|we|they)\s+(?:go|come|eat|see)\b/i.test(clean)
  ) {
    return true;
  }
  return false;
}

export function detectPhraseSituationQuery(raw: string): {
  focusWord: string;
  phrase: string;
  category: string;
} | null {
  const clean = raw.trim();
  if (!clean || clean.split(/\s+/).length < 2 || hasTamilCharacters(clean)) return null;
  if (detectGrammarErrorQuery(clean)) return null;

  const feelingMatch = clean.match(
    /^(?:i\s+(?:am|feel|felt|get|getting)|feeling)\s+(?:very\s+|so\s+|really\s+|a\s+bit\s+)?([a-zA-Z-]{3,24})[.!?]*$/i
  );
  if (feelingMatch?.[1]) {
    const emotionWord = feelingMatch[1].toLowerCase();
    if (
      /^(nervous|anxious|tired|exhausted|happy|sad|angry|excited|bored|confused|lonely|stressed|worried|proud|grateful|sorry|scared|afraid)$/.test(
        emotionWord
      )
    ) {
      return {
        focusWord: emotionWord,
        phrase: clean,
        category: 'feeling',
      };
    }
  }

  const howToSayMatch = clean.match(
    /^(?:how\s+(?:do|can|to)\s+say|polite\s+way\s+to\s+say|better\s+way\s+to\s+say|another\s+way\s+to\s+say)\s+["']?(.+?)["']?\s*\??$/i
  );
  if (howToSayMatch?.[1]) {
    const inner = howToSayMatch[1].toLowerCase();
    const keyWord =
      /\bsorry\b/.test(inner)
        ? 'apologize'
        : /\bthank\b/.test(inner)
          ? 'grateful'
          : /\bhelp\b/.test(inner)
            ? 'assist'
            : /\bno\b/.test(inner)
              ? 'decline'
              : /\bnervous\b/.test(inner)
                ? 'nervous'
                : /\btired\b/.test(inner)
                  ? 'exhausted'
                  : inner.split(/\s+/).pop() || clean;
    return {
      focusWord: keyWord.replace(/[^a-zA-Z-]/g, '') || 'courteous',
      phrase: clean,
      category: 'expression',
    };
  }

  return null;
}

function detectLanguageStyle(raw: string): QueryUnderstandingResult['language'] {
  const hasTamil = hasTamilCharacters(raw);
  const hasLatin = /[a-zA-Z]/.test(raw);
  if (hasTamil && hasLatin) return 'Mixed';
  if (hasTamil) return 'Tamil';
  if (/\b(?:romba|neraya|mazhai|bayam\w*|thanimai|pidikum|path?i|pazhaya|padikira|kashtam\w*|avan|aval|irukan|iruku|irukanga|kovam\w*|enaku|santhosham\w*)\b/i.test(raw)) {
    return 'Tanglish';
  }
  return 'English';
}

/**
 * Agent 1: Query Understanding Agent
 * Automatically determines language, intent, ambiguity, and search strategy
 * so users never have to configure manual search modes.
 */
export function understandQuery(rawQuery: string): QueryUnderstandingResult {
  const normalized = rawQuery.trim();
  const language = detectLanguageStyle(normalized);
  const comparisonWords = parseComparisonQuery(normalized) || [];
  const tokens = normalized.split(/\s+/).filter(Boolean);
  const isSingleWord = tokens.length === 1 && !hasTamilCharacters(normalized) && /^[a-zA-Z'-]+$/.test(normalized);

  if (comparisonWords.length >= 2) {
    return {
      rawQuery,
      normalizedQuery: normalized,
      intent: 'comparison',
      language,
      targetConcept: comparisonWords.join(' vs '),
      comparisonWords,
      isSingleWord: false,
      ambiguous: false,
    };
  }

  const lower = normalized.toLowerCase();
  const idiomHit = [...CURATED_IDIOMS, ...CURATED_PHRASAL_VERBS].find(
    (entry) => entry.term.toLowerCase() === lower
  );
  if (idiomHit) {
    return {
      rawQuery,
      normalizedQuery: normalized,
      intent: 'phrase_idiom',
      language,
      targetConcept: idiomHit.term,
      comparisonWords: [],
      isSingleWord: false,
      ambiguous: false,
    };
  }

  if (language === 'Tamil') {
    return {
      rawQuery,
      normalizedQuery: normalized,
      intent: 'tamil_to_english',
      language,
      targetConcept: normalized,
      comparisonWords: [],
      isSingleWord: false,
      ambiguous: false,
    };
  }

  if (language === 'Tanglish') {
    return {
      rawQuery,
      normalizedQuery: normalized,
      intent: 'tanglish_to_english',
      language,
      targetConcept: normalized,
      comparisonWords: [],
      isSingleWord: false,
      ambiguous: false,
    };
  }

  if (detectGrammarErrorQuery(normalized)) {
    return {
      rawQuery,
      normalizedQuery: normalized,
      intent: 'grammar_check',
      language: 'English',
      targetConcept: normalized,
      comparisonWords: [],
      isSingleWord: false,
      ambiguous: false,
    };
  }

  const phraseSituation = detectPhraseSituationQuery(normalized);
  if (phraseSituation) {
    return {
      rawQuery,
      normalizedQuery: normalized,
      intent: 'phrase_alternatives',
      language: 'English',
      targetConcept: phraseSituation.focusWord,
      comparisonWords: [],
      isSingleWord: false,
      ambiguous: false,
    };
  }

  if (isSingleWord) {
    const lex = TAMIL_LEXICON_MAP.get(lower);
    const polysemous = Boolean(lex?.multipleMeanings && lex.multipleMeanings.length > 1);
    return {
      rawQuery,
      normalizedQuery: normalized,
      intent: polysemous ? 'multiple_meanings' : 'word_lookup',
      language: 'English',
      targetConcept: lower,
      comparisonWords: [],
      isSingleWord: true,
      ambiguous: polysemous,
    };
  }

  return {
    rawQuery,
    normalizedQuery: normalized,
    intent: 'reverse_meaning',
    language: 'English',
    targetConcept: normalized,
    comparisonWords: [],
    isSingleWord: false,
    ambiguous: tokens.length <= 2,
  };
}

export function normalizeReverseQueryForDatamuse(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[?"'.,!]+/g, ' ')
    .replace(/\s+/g, ' ');
  const withoutLead = cleaned
    .replace(/^(?:what\s+is\s+(?:a|an|the)?\s*word\s+for|word\s+for|someone\s+who|a\s+person\s+who|person\s+who|something\s+that|thing\s+that)\s+/i, '')
    .trim();
  return withoutLead.length >= 4 ? withoutLead : cleaned;
}

/**
 * Agent 2: Word Discovery Agent
 * Discovers and ranks candidate English words using semantic Datamuse queries,
 * curated reverse concepts, dictionary definition compatibility, POS alignment,
 * and lexical clarity—never exposing fake numeric confidence percentages.
 */
export async function discoverReverseCandidates(
  query: string,
  _level: StudentLevel
): Promise<{
  bestCandidates: string[];
  alternatives: SmartAlternativeWord[];
  datamuseHints: string[];
  matchReason?: string;
}> {
  const curated = matchCuratedReverseConcept(query);
  if (curated) {
    return {
      bestCandidates: [curated.entry.word],
      alternatives: curated.entry.alternatives,
      datamuseHints: [curated.entry.word, ...curated.entry.alternatives.map((a) => a.word)],
      matchReason: `Closest single-word match for "${query}".`,
    };
  }

  const queryLower = query.toLowerCase();
  const stopWords = new Set(['someone', 'person', 'who', 'something', 'that', 'with', 'about', 'very', 'from', 'every', 'word']);
  const queryTerms = queryLower
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !stopWords.has(t));

  // Score curated bilingual entries + fallback lexicon semantically before hitting network
  const curatedScored = [...CURATED_BILINGUAL_LEXICON.map((c) => ({ word: c.word, def: c.def, pos: c.pos })), ...FALLBACK_LEXICON]
    .map((entry) => {
      const hay = `${entry.word} ${entry.def}`.toLowerCase();
      const hits = queryTerms.filter((t) => hay.includes(t)).length;
      return { word: entry.word, hits, def: entry.def, pos: entry.pos };
    })
    .filter((x) => x.hits >= 2 || (queryTerms.length === 1 && x.hits === 1))
    .sort((a, b) => b.hits - a.hits);

  const normalizedMl = normalizeReverseQueryForDatamuse(query);
  const dmRaw = !hasTamilCharacters(query)
    ? await fetchDatamuseWords({ ml: normalizedMl, max: '14' })
    : [];

  // Re-rank Datamuse candidates using definition compatibility + POS preference + single-word clarity
  const expectsNoun = /^(?:the\s+(?:act|quality|state)\s+of|someone\s+who|a\s+person\s+who|person\s+who|doctor\s+who|an?\s+)/i.test(
    query.trim()
  );
  const rankedDm = dmRaw
    .filter((d) => !d.word.includes(' ') && /^[a-zA-Z'-]+$/.test(d.word))
    .filter((d) => {
      const def = (d.defs?.[0] || '').toLowerCase();
      // Filter rare/noisy technical mismatches when query is clear everyday English
      return !/\b(?:fear of|obsolete|archaic)\b/i.test(def) || queryLower.includes('fear');
    })
    .map((item, idx) => {
      const rawDef = (item.defs?.[0] || '').toLowerCase();
      const posTag = item.tags?.find((t) => ['n', 'v', 'adj', 'adv'].includes(t)) || '';
      const defHits = queryTerms.filter((t) => rawDef.includes(t)).length;
      const basePosRank = Math.max(0, 14 - idx);
      const nounBonus = expectsNoun && posTag === 'n' ? 5 : 0;
      const curatedBonus = curatedScored.some((c) => c.word.toLowerCase() === item.word.toLowerCase()) ? 8 : 0;
      const rankScore = basePosRank + defHits * 4 + curatedBonus + nounBonus;
      return {
        word: item.word,
        pos: posTag,
        def: rawDef.includes('\t') ? rawDef.split('\t')[1] : rawDef,
        rankScore,
        defHits,
      };
    })
    .sort((a, b) => b.rankScore - a.rankScore);

  const combinedNames = Array.from(
    new Set([...curatedScored.map((c) => c.word), ...rankedDm.map((d) => d.word)])
  );

  const topCandidate = rankedDm[0];
  const matchReason =
    combinedNames[0] && topCandidate?.def
      ? `Matched "${combinedNames[0]}" because its definition (${topCandidate.def}) closely aligns with your description.`
      : combinedNames[0]
        ? `Best vocabulary match identified for "${query}".`
        : undefined;

  const alternatives: SmartAlternativeWord[] = rankedDm.slice(1, 5).map((item) => ({
    word: item.word,
    partOfSpeech:
      item.pos === 'n'
        ? 'noun'
        : item.pos === 'v'
          ? 'verb'
          : item.pos === 'adj'
            ? 'adjective'
            : item.pos === 'adv'
              ? 'adverb'
              : undefined,
    differenceNote: item.def || `Closely related concept matching "${query}".`,
  }));

  return {
    bestCandidates: combinedNames.slice(0, 6),
    alternatives,
    datamuseHints: rankedDm.map((d) => d.word).slice(0, 12),
    matchReason,
  };
}

