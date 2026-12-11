import type {
  MoreToKnowCategory,
  MoreToKnowInsight,
  WordExplorationResult,
} from '../../src/shared/types.ts';
import { TAMIL_LEXICON_MAP } from '../data/tamilLexicon.ts';

interface InternalQualityScores {
  relevance: number; // 0..1
  reliability: number; // 0..1
  novelty: number; // 0..1
  educationalUsefulness: number; // 0..1
  clarity: number; // 0..1
}

const CURATED_HIGHLIGHT_INSIGHTS: Record<
  string,
  {
    category: MoreToKnowCategory;
    title: 'Did you know?' | 'More to discover';
    summary: string;
    tamilSummary: string;
    detailPoints: string[];
  }
> = {
  petrichor: {
    category: 'historical_origin',
    title: 'Did you know?',
    summary:
      'Australian researchers Isabel Bear and Richard Thomas coined "petrichor" in a 1964 Nature paper from Greek "petra" (stone) and "ichor" (mythological fluid), describing the compound released from dry soil when rain arrives.',
    tamilSummary:
      '1964-இல் ஆஸ்திரேலிய ஆய்வாளர்கள் கிரேக்கச் சொற்களான petra (கல்) + ichor ஆகியவற்றை இணைத்து "petrichor" என்ற சொல்லை உருவாக்கினர்.',
    detailPoints: [
      'Watch the spelling-sound quirk: "ch" in petrichor is pronounced /k/ ("PET-ri-kor"), not "ch" as in chair.',
    ],
  },
  bibliophile: {
    category: 'etymology',
    title: 'Did you know?',
    summary:
      '"Bibliophile" pairs the Greek root "biblion" (book — the same root behind bibliography and Bible) with "philos" (loving, found in philosophy and philanthropy).',
    tamilSummary:
      'கிரேக்க வேர்ச்சொற்களான biblion (புத்தகம்) மற்றும் philos (நேசம்) இணைந்து "bibliophile" உருவானது.',
    detailPoints: [
      'Contrast with "bookworm" (casual reader) — a bibliophile admires both reading and collecting fine books.',
    ],
  },
  ephemeral: {
    category: 'etymology',
    title: 'Did you know?',
    summary:
      'From Greek "ephēmeros" meaning "lasting only a single day" ("epi-" upon + "hēmera" day) — originally used in biology for flowers and mayflies that bloom or live for just one day.',
    tamilSummary:
      'கிரேக்கச் சொல்லான ephēmeros ("ஒரு நாள் மட்டுமே நீடிப்பது") என்பதிலிருந்து "ephemeral" வந்தது.',
    detailPoints: [
      'Even though it starts with "ph", pronounce it /ɪˈfɛmərəl/ ("ih-FEM-er-uhl") with an /f/ sound.',
    ],
  },
  meticulous: {
    category: 'semantic_shift',
    title: 'Did you know?',
    summary:
      'A classic meaning shift: Latin "meticulōsus" originally meant "fearful or timid" (from "metus", fear). Over centuries in English, fearful hesitation over tiny mistakes evolved into positive precision and care.',
    tamilSummary:
      'லத்தீன் மொழியில் "பயம்" என்ற பொருளிலிருந்த meticulōsus, ஆங்கிலத்தில் "மிக நுணுக்கமான கவனம்" என நேர்மறைப் பொருளாக மாறியது.',
    detailPoints: [
      'Common learner mix-up: "meticulous" praises healthy precision, whereas "fussy" or "pedantic" implies annoying nitpicking.',
    ],
  },
  serendipity: {
    category: 'historical_origin',
    title: 'Did you know?',
    summary:
      'Author Horace Walpole invented "serendipity" in a 1754 letter after reading the Persian fairy tale "The Three Princes of Serendip" (an old name for Sri Lanka), whose heroes kept discovering wisdom by fortunate chance.',
    tamilSummary:
      '1754-இல் இலங்கையின் பழைய பெயரான Serendip தொடர்பான கதையிலிருந்து ஹோரேஸ் வால்போல் இச்சொல்லை உருவாக்கினார்.',
    detailPoints: [
      'Serendipity specifically means finding something good you were NOT actively searching for.',
    ],
  },
  rhythm: {
    category: 'linguistic_structure',
    title: 'Did you know?',
    summary:
      'At six letters, "rhythm" is the longest everyday English word written without any of the standard vowel letters A, E, I, O, or U — relying entirely on "y" for its vowel sound (/ˈrɪðəm/).',
    tamilSummary:
      'A, E, I, O, U ஆகிய உயிரெழுத்துகள் எதுவுமின்றி "y" எழுத்தால் ஒலிக்கும் மிகவும் பிரபலமான ஆங்கிலச் சொல் "rhythm".',
    detailPoints: [
      'Derived from Greek "rhythmos" ("measured flow"), closely related to the root for flowing water.',
    ],
  },
  pneumonoultramicroscopicsilicovolcanoconiosis: {
    category: 'linguistic_structure',
    title: 'Did you know?',
    summary:
      'Coined in 1935 by puzzler Everett M. Smith at 45 letters, it holds the record as the longest word printed in major English dictionaries — built from Greek and Latin medical roots for lung dust disease.',
    tamilSummary:
      '45 எழுத்துகள் கொண்ட இது முக்கிய ஆங்கில அகராதிகளில் இடம்பெற்ற மிக நீளமான சொல்லாகும்.',
    detailPoints: [
      'Break it into familiar parts: pneumono (lung) + ultra + microscopic + silico + volcano + konis (dust) + -osis (condition).',
    ],
  },
  meander: {
    category: 'historical_origin',
    title: 'Did you know?',
    summary:
      'Named directly after the ancient Maeander River (modern Büyük Menderes in Turkey), famous in classical times for its dramatic winding S-curves.',
    tamilSummary:
      'பண்டைய மேயண்டர் (Maeander) நதியின் வளைந்து நெளியும் ஓட்டத்திலிருந்து "meander" என்ற சொல் வந்தது.',
    detailPoints: [],
  },
  volcano: {
    category: 'historical_origin',
    title: 'Did you know?',
    summary:
      'Named after Vulcano, a volcanic island near Sicily that Romans believed was the fiery forge of Vulcan, the Roman god of fire and metalworking.',
    tamilSummary:
      'ரோமானிய நெருப்புக் கடவுளான Vulcan பெயரிலிருந்த தீவிலிருந்து "volcano" உருவானது.',
    detailPoints: [],
  },
  conscientious: {
    category: 'unusual_pronunciation',
    title: 'More to discover',
    summary:
      'Despite looking complex, both "-sci-" and "-tious" collapse into soft "sh" sounds: /ˌkɒnʃiˈɛnʃəs/ ("kon-shee-EN-shuhs"). Do not confuse it with "conscious" (awake/aware).',
    tamilSummary:
      'இதில் உள்ள -sci- மற்றும் -tious இரண்டும் "ஷ" (sh) ஒலியாகவே உச்சரிக்கப்படுகின்றன; conscious உடன் குழப்பிக்கொள்ளக் கூடாது.',
    detailPoints: [
      'Built from Latin "con-" (together) + "scientia" (knowledge) — acting with inner moral awareness.',
    ],
  },
  knight: {
    category: 'unusual_pronunciation',
    title: 'Did you know?',
    summary:
      'Both the starting "k" and middle "gh" were actually pronounced in Old English ("cniht"), before disappearing in speech over centuries while the older spelling stayed frozen.',
    tamilSummary:
      'பழைய ஆங்கிலத்தில் இதில் உள்ள "k" மற்றும் "gh" இரண்டும் உச்சரிக்கப்பட்டன; காலப்போக்கில் ஒலி மறைந்தாலும் எழுத்துக்கூட்டல் மாறவில்லை.',
    detailPoints: [],
  },
};

function isBoilerplateEtymology(etym?: string): boolean {
  if (!etym) return true;
  const trimmed = etym.trim();
  if (trimmed.length < 22) return true;
  if (/unavailable|not retrieved|origin varies|unknown origin|no additional/i.test(trimmed)) {
    return true;
  }
  return false;
}

function isDefinitionEcho(summary: string, definition: string): boolean {
  const sWords = new Set(
    summary
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3)
  );
  const dWords = definition
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3);
  if (dWords.length === 0) return false;
  const overlap = dWords.filter((w) => sWords.has(w)).length / dWords.length;
  return overlap > 0.72;
}

function scoreInsightQuality(
  summary: string,
  definition: string,
  category: MoreToKnowCategory,
  hasCuratedOrigin: boolean
): InternalQualityScores {
  const noveltyByCategory: Record<MoreToKnowCategory, number> = {
    historical_origin: 0.96,
    semantic_shift: 0.94,
    linguistic_structure: 0.92,
    unusual_pronunciation: 0.88,
    cultural_significance: 0.9,
    etymology: 0.86,
    common_misunderstanding: 0.84,
    word_distinction: 0.8,
    root_connection: 0.78,
    unusual_grammar: 0.82,
  };

  const echoPenalty = isDefinitionEcho(summary, definition) ? 0.45 : 0;
  return {
    relevance: 0.9,
    reliability: hasCuratedOrigin ? 0.96 : 0.85,
    novelty: Math.max(0.2, (noveltyByCategory[category] ?? 0.75) - echoPenalty),
    educationalUsefulness: summary.length >= 45 ? 0.88 : 0.65,
    clarity: summary.length <= 320 ? 0.92 : 0.75,
  };
}

function passesQualityGate(scores: InternalQualityScores): boolean {
  const avg =
    (scores.relevance +
      scores.reliability +
      scores.novelty +
      scores.educationalUsefulness +
      scores.clarity) /
    5;
  return avg >= 0.78 && scores.novelty >= 0.65 && scores.reliability >= 0.8;
}

/**
 * Evaluates whether a resolved vocabulary word truly merits a "Did you know?" / "More to discover" card.
 * Returns null if there is no verified, genuinely interesting linguistic, historical, usage, or phonetic fact —
 * ensuring the student UI hides the panel completely instead of showing generic filler or letter counts.
 */
export function evaluateMoreToKnow(
  dossier: Partial<WordExplorationResult> & { word: string; englishMeaning: string }
): MoreToKnowInsight | null {
  const cleanLower = (dossier.correctSpelling || dossier.word).trim().toLowerCase();
  if (!cleanLower) return null;

  // 1. Curated high-interest linguistic/historical entries
  const curatedInsight = CURATED_HIGHLIGHT_INSIGHTS[cleanLower];
  if (curatedInsight) {
    return {
      visible: true,
      title: curatedInsight.title,
      category: curatedInsight.category,
      summary: curatedInsight.summary,
      tamilSummary: curatedInsight.tamilSummary,
      detailPoints: curatedInsight.detailPoints,
    };
  }

  const lexCurated = TAMIL_LEXICON_MAP.get(cleanLower);
  const etymology = (dossier.etymology || lexCurated?.etymology || '').trim();
  const commonMistakes = (dossier.commonMistakes || lexCurated?.commonMistakes || '').trim();
  const wordRoots = dossier.wordRoots?.length ? dossier.wordRoots : lexCurated?.wordRoots || [];
  const wordFamily = dossier.wordFamily?.length ? dossier.wordFamily : lexCurated?.wordFamily || [];
  const collocations = dossier.collocations?.length
    ? dossier.collocations
    : lexCurated?.collocations || [];

  // 2. Unusual word structure (only genuinely extraordinary lengths >=25 letters or rare vowel-free English)
  const alphaOnly = cleanLower.replace(/[^a-z]/g, '');
  if (alphaOnly.length >= 25) {
    return {
      visible: true,
      title: 'Did you know?',
      category: 'linguistic_structure',
      summary: `"${dossier.word}" spans ${alphaOnly.length} letters, placing it among English's rare long-form compound coinages.`,
      detailPoints: wordRoots.length > 0 ? [`Roots: ${wordRoots.join(' · ')}`] : undefined,
    };
  }

  // 3. Verified common learner misconception / distinction
  if (commonMistakes.length >= 28) {
    const scores = scoreInsightQuality(
      commonMistakes,
      dossier.englishMeaning,
      'common_misunderstanding',
      Boolean(lexCurated)
    );
    if (passesQualityGate(scores)) {
      const detailPoints: string[] = [];
      if (!isBoilerplateEtymology(etymology)) {
        detailPoints.push(`Origin: ${etymology}`);
      }
      if (collocations.length >= 2) {
        detailPoints.push(`Natural pairings: ${collocations.slice(0, 4).join(' · ')}`);
      }
      return {
        visible: true,
        title: 'More to discover',
        category: 'common_misunderstanding',
        summary: commonMistakes,
        detailPoints: detailPoints.length > 0 ? detailPoints : undefined,
      };
    }
  }

  // 4. Genuine verified etymology & root family connection
  if (!isBoilerplateEtymology(etymology)) {
    const hasYearOrRootLanguage =
      /\b(?:greek|latin|old english|french|sanskrit|arabic|persian|norse|german|1[5-9]\d{2}|20\d{2})\b/i.test(
        etymology
      );
    if (hasYearOrRootLanguage) {
      const scores = scoreInsightQuality(
        etymology,
        dossier.englishMeaning,
        'etymology',
        Boolean(lexCurated)
      );
      if (passesQualityGate(scores)) {
        const detailPoints: string[] = [];
        if (wordRoots.length > 0) {
          detailPoints.push(`Core roots: ${wordRoots.join(' · ')}`);
        }
        if (wordFamily.length >= 2) {
          detailPoints.push(
            `Word family: ${wordFamily
              .slice(0, 4)
              .map((w) => `${w.form} (${w.partOfSpeech})`)
              .join(' · ')}`
          );
        }
        return {
          visible: true,
          title: 'Did you know?',
          category: 'etymology',
          summary: etymology,
          detailPoints: detailPoints.length > 0 ? detailPoints : undefined,
        };
      }
    }
  }

  // 5. Polysemous usage distinction when multiple distinct senses exist (>=3)
  if (dossier.multipleMeanings && dossier.multipleMeanings.length >= 3) {
    const summary = `"${dossier.word}" shifts meaning across ${dossier.multipleMeanings.length} contexts (e.g., ${dossier.multipleMeanings
      .slice(0, 2)
      .map((m) => `${m.partOfSpeech}: ${m.englishMeaning.replace(/\.$/, '')}`)
      .join(' vs. ')}).`;
    const scores = scoreInsightQuality(
      summary,
      dossier.englishMeaning,
      'word_distinction',
      Boolean(lexCurated)
    );
    if (passesQualityGate(scores)) {
      return {
        visible: true,
        title: 'More to discover',
        category: 'word_distinction',
        summary,
        detailPoints:
          collocations.length > 0
            ? [`Frequent collocations: ${collocations.slice(0, 4).join(' · ')}`]
            : undefined,
      };
    }
  }

  // Nothing genuinely verified and interesting — cleanly return null so UI omits the section!
  return null;
}
