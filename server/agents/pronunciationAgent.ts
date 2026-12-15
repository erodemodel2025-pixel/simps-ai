import type {
  DifficultSoundGuide,
  PronunciationDossier,
  SyllableUnit,
} from '../../src/shared/types.ts';
import { TAMIL_LEXICON_MAP } from '../data/tamilLexicon.ts';
import { fetchFullDictionaryData } from '../dictionaryService.ts';

interface CuratedPronunciationSpec {
  ipa: string;
  ukIpa: string;
  usIpa: string;
  ukPronunciation: string;
  usPronunciation: string;
  simplePhoneticGuide: string;
  syllables: SyllableUnit[];
  stressedSyllableIndex: number;
  stressExplanation: string;
  soundBreakdown: { segment: string; sound: string; tip: string }[];
  tamilApproximation: string;
}

const TAMIL_DISCLAIMER =
  'Tamil script shows an approximate sound guide—listen to the audio above for exact English vowel quality, th/v/w articulation, and stress.';

const CURATED_PRONUNCIATIONS: Record<string, CuratedPronunciationSpec> = {
  meticulous: {
    ipa: '/məˈtɪkjʊləs/',
    ukIpa: '/məˈtɪkjʊləs/',
    usIpa: '/məˈtɪkjələs/',
    ukPronunciation: 'muh-TIK-yoo-luhs',
    usPronunciation: 'muh-TIK-yuh-luhs',
    simplePhoneticGuide: 'muh-TIK-yuh-luhs',
    syllables: [
      { text: 'me', phonetic: 'muh', stressed: false },
      { text: 'tic', phonetic: 'TIK', stressed: true },
      { text: 'u', phonetic: 'yoo / yuh', stressed: false },
      { text: 'lous', phonetic: 'luhs', stressed: false },
    ],
    stressedSyllableIndex: 1,
    stressExplanation:
      'Put clear energy on the second syllable ("TIC"). The first ("me") and final ("lous") syllables stay relaxed with a soft "uh" sound.',
    soundBreakdown: [
      { segment: 'me-', sound: '/mə/', tip: 'Short relaxed "muh", not "mee".' },
      { segment: '-tic-', sound: '/ˈtɪk/', tip: 'Main stress! Sharp short "i" like "tick".' },
      { segment: '-u-', sound: '/jʊ/ or /jə/', tip: 'Includes a gentle "y" glide: "yoo" (UK) or "yuh" (US).' },
      { segment: '-lous', sound: '/ləs/', tip: 'Smooth soft ending "luhs", not "louse".' },
    ],
    tamilApproximation: 'மெ-டிக்-யு-லஸ்',
  },
  conscientious: {
    ipa: '/ˌkɒnʃiˈɛnʃəs/',
    ukIpa: '/ˌkɒnʃiˈɛnʃəs/',
    usIpa: '/ˌkɑːnʃiˈɛnʃəs/',
    ukPronunciation: 'kon-shee-EN-shuhs',
    usPronunciation: 'kahn-shee-EN-shuhs',
    simplePhoneticGuide: 'kon-shee-EN-shuhs',
    syllables: [
      { text: 'con', phonetic: 'kon', stressed: false },
      { text: 'sci', phonetic: 'shee', stressed: false },
      { text: 'en', phonetic: 'EN', stressed: true },
      { text: 'tious', phonetic: 'shuhs', stressed: false },
    ],
    stressedSyllableIndex: 2,
    stressExplanation:
      'Primary stress lands strongly on the third syllable ("EN"). Notice that both "-sci-" and "-tious" make a soft "sh" sound.',
    soundBreakdown: [
      { segment: 'con-', sound: '/ˌkɒn/ or /ˌkɑːn/', tip: 'Light secondary stress: "kon" (UK) or open "kahn" (US).' },
      { segment: '-sci-', sound: '/ʃi/', tip: 'Pronounced "shee" — the "c" blends into a "sh" sound.' },
      { segment: '-en-', sound: '/ˈɛn/', tip: 'Strongest beat! Clear short "e" as in "pen".' },
      { segment: '-tious', sound: '/ʃəs/', tip: 'Sounds like "shuhs", never "tee-us".' },
    ],
    tamilApproximation: 'கான்-ஷி-என்-ஷஸ்',
  },
  ephemeral: {
    ipa: '/ɪˈfɛmərəl/',
    ukIpa: '/ɪˈfɛmərəl/',
    usIpa: '/ɪˈfɛmərəl/',
    ukPronunciation: 'ih-FEM-uh-ruhl',
    usPronunciation: 'ih-FEM-uh-ruhl',
    simplePhoneticGuide: 'ih-FEM-er-uhl',
    syllables: [
      { text: 'e', phonetic: 'ih', stressed: false },
      { text: 'phem', phonetic: 'FEM', stressed: true },
      { text: 'er', phonetic: 'uh', stressed: false },
      { text: 'al', phonetic: 'ruhl', stressed: false },
    ],
    stressedSyllableIndex: 1,
    stressExplanation:
      'Remember "ph" sounds like /f/. Stress the second syllable ("FEM") cleanly and keep the last two syllables light.',
    soundBreakdown: [
      { segment: 'e-', sound: '/ɪ/', tip: 'Soft short "ih" sound.' },
      { segment: '-phem-', sound: '/ˈfɛm/', tip: '"ph" makes a clear /f/ sound; main stress on FEM.' },
      { segment: '-er-', sound: '/ə/ or /ɚ/', tip: 'Light "uh" (UK) or gentle "er" (US).' },
      { segment: '-al', sound: '/əl/', tip: 'Soft ending "uhl".' },
    ],
    tamilApproximation: 'இ-ஃபெம்-அ-ரல்',
  },
  bibliophile: {
    ipa: '/ˈbɪbliəfaɪl/',
    ukIpa: '/ˈbɪbliəfaɪl/',
    usIpa: '/ˈbɪbliəˌfaɪl/',
    ukPronunciation: 'BIB-lee-uh-fyl',
    usPronunciation: 'BIB-lee-uh-fyl',
    simplePhoneticGuide: 'BIB-lee-uh-fyl',
    syllables: [
      { text: 'bib', phonetic: 'BIB', stressed: true },
      { text: 'li', phonetic: 'lee', stressed: false },
      { text: 'o', phonetic: 'uh', stressed: false },
      { text: 'phile', phonetic: 'fyl', stressed: false },
    ],
    stressedSyllableIndex: 0,
    stressExplanation:
      'Stress the opening syllable ("BIB"). Remember "-phile" ends with a long "eye" vowel ("fyl"), not "feel".',
    soundBreakdown: [
      { segment: 'bib-', sound: '/ˈbɪb/', tip: 'Main stress on the first beat.' },
      { segment: '-li-', sound: '/li/', tip: 'Quick crisp "lee".' },
      { segment: '-o-', sound: '/ə/', tip: 'Relaxed linking "uh".' },
      { segment: '-phile', sound: '/faɪl/', tip: 'Pronounced "fyl" (rhymes with "smile").' },
    ],
    tamilApproximation: 'பிப்-லி-அ-ஃபைல்',
  },
  polyglot: {
    ipa: '/ˈpɒlɪɡlɒt/',
    ukIpa: '/ˈpɒlɪɡlɒt/',
    usIpa: '/ˈpɑːliˌɡlɑːt/',
    ukPronunciation: 'POL-ee-glot',
    usPronunciation: 'PAH-lee-glaht',
    simplePhoneticGuide: 'POL-ee-glot',
    syllables: [
      { text: 'pol', phonetic: 'POL', stressed: true },
      { text: 'y', phonetic: 'ee', stressed: false },
      { text: 'glot', phonetic: 'glot', stressed: false },
    ],
    stressedSyllableIndex: 0,
    stressExplanation: 'Main beat hits the first syllable ("POL"); keep "-glot" crisp with a clear /ɡl/ blend.',
    soundBreakdown: [
      { segment: 'pol-', sound: '/ˈpɒl/ or /ˈpɑːl/', tip: 'Short open "o" (UK) or wider "ah" (US).' },
      { segment: '-y-', sound: '/i/', tip: 'Clean short "ee".' },
      { segment: '-glot', sound: '/ɡlɒt/', tip: 'Blend "g" and "l" smoothly without adding an extra vowel.' },
    ],
    tamilApproximation: 'பால்-இ-க்லாட்',
  },
  petrichor: {
    ipa: '/ˈpɛtrɪkɔːr/',
    ukIpa: '/ˈpɛtrɪkɔː/',
    usIpa: '/ˈpɛtrɪkɔːr/',
    ukPronunciation: 'PET-ri-kaw',
    usPronunciation: 'PET-ri-kor',
    simplePhoneticGuide: 'PET-ri-kor',
    syllables: [
      { text: 'pet', phonetic: 'PET', stressed: true },
      { text: 'ri', phonetic: 'ri', stressed: false },
      { text: 'chor', phonetic: 'kor', stressed: false },
    ],
    stressedSyllableIndex: 0,
    stressExplanation: 'Watch out: "ch" here sounds like /k/, NOT "ch" as in "chair"! Stress "PET".',
    soundBreakdown: [
      { segment: 'pet-', sound: '/ˈpɛt/', tip: 'Main beat, like the word "pet".' },
      { segment: '-ri-', sound: '/rɪ/', tip: 'Quick short "ri".' },
      { segment: '-chor', sound: '/kɔːr/', tip: 'Hard /k/ sound ("kor"), never "chor".' },
    ],
    tamilApproximation: 'பெட்-ரி-கோர்',
  },
  acrophobia: {
    ipa: '/ˌækrəˈfəʊbiə/',
    ukIpa: '/ˌækrəˈfəʊbiə/',
    usIpa: '/ˌækroʊˈfoʊbiə/',
    ukPronunciation: 'ak-ruh-FOH-bee-uh',
    usPronunciation: 'ak-roh-FOH-bee-uh',
    simplePhoneticGuide: 'ak-ruh-FOH-bee-uh',
    syllables: [
      { text: 'ac', phonetic: 'ak', stressed: false },
      { text: 'ro', phonetic: 'ruh', stressed: false },
      { text: 'pho', phonetic: 'FOH', stressed: true },
      { text: 'bi', phonetic: 'bee', stressed: false },
      { text: 'a', phonetic: 'uh', stressed: false },
    ],
    stressedSyllableIndex: 2,
    stressExplanation: 'Words ending in "-phobia" always stress the syllable "-pho-" ("FOH").',
    soundBreakdown: [
      { segment: 'ac-', sound: '/ˌæk/', tip: 'Flat crisp "a" like "cat".' },
      { segment: '-ro-', sound: '/rə/', tip: 'Light linking vowel.' },
      { segment: '-pho-', sound: '/ˈfəʊ/ or /ˈfoʊ/', tip: 'Main stress! Clear /f/ + rounded "oh".' },
      { segment: '-bi-a', sound: '/biə/', tip: 'Two quick final syllables: "bee-uh".' },
    ],
    tamilApproximation: 'ஆக்-ர-ஃபோ-பி-யா',
  },
  ubiquitous: {
    ipa: '/juːˈbɪkwɪtəs/',
    ukIpa: '/juːˈbɪkwɪtəs/',
    usIpa: '/juːˈbɪkwɪtəs/',
    ukPronunciation: 'yoo-BIK-wi-tuhs',
    usPronunciation: 'yoo-BIK-wi-tuhs',
    simplePhoneticGuide: 'yoo-BIK-wi-tuhs',
    syllables: [
      { text: 'u', phonetic: 'yoo', stressed: false },
      { text: 'biq', phonetic: 'BIK', stressed: true },
      { text: 'ui', phonetic: 'wi', stressed: false },
      { text: 'tous', phonetic: 'tuhs', stressed: false },
    ],
    stressedSyllableIndex: 1,
    stressExplanation: 'Starts with "yoo", then jumps strongly onto "BIK". "qu" makes a crisp /kw/ sound.',
    soundBreakdown: [
      { segment: 'u-', sound: '/juː/', tip: 'Sounds like "you", not "uh".' },
      { segment: '-biq-', sound: '/ˈbɪk/', tip: 'Stressed beat: "bik".' },
      { segment: '-ui-', sound: '/wɪ/', tip: 'Rounded lips /w/ + short "i".' },
      { segment: '-tous', sound: '/təs/', tip: 'Soft ending "tuhs".' },
    ],
    tamilApproximation: 'யூ-பிக்-வி-டஸ்',
  },
  thoughtful: {
    ipa: '/ˈθɔːtfʊl/',
    ukIpa: '/ˈθɔːtfʊl/',
    usIpa: '/ˈθɔːtfəl/',
    ukPronunciation: 'THAWT-ful',
    usPronunciation: 'THAWT-fuhl',
    simplePhoneticGuide: 'THAWT-fuhl',
    syllables: [
      { text: 'thought', phonetic: 'THAWT', stressed: true },
      { text: 'ful', phonetic: 'fuhl', stressed: false },
    ],
    stressedSyllableIndex: 0,
    stressExplanation: 'Notice "gh" is completely silent! Start with an airy unvoiced "th" and stress the first syllable.',
    soundBreakdown: [
      { segment: 'th-', sound: '/θ/', tip: 'Airy dental sound — tongue tip lightly between teeth.' },
      { segment: '-ough-', sound: '/ɔː/', tip: 'Long rounded "aw" sound ("gh" is silent!).' },
      { segment: '-tful', sound: '/tfəl/', tip: 'Crisp /t/ followed by soft "fuhl".' },
    ],
    tamilApproximation: 'தாட்-ஃபுல்',
  },
  knight: {
    ipa: '/naɪt/',
    ukIpa: '/naɪt/',
    usIpa: '/naɪt/',
    ukPronunciation: 'nyte',
    usPronunciation: 'nyte',
    simplePhoneticGuide: 'NYTE (identical to "night")',
    syllables: [{ text: 'knight', phonetic: 'NYTE', stressed: true }],
    stressedSyllableIndex: 0,
    stressExplanation: 'Single stressed syllable. Both the initial "k" and middle "gh" are silent in modern English.',
    soundBreakdown: [
      { segment: 'kn-', sound: '/n/', tip: 'Silent "k" — begin directly with /n/.' },
      { segment: '-igh-', sound: '/aɪ/', tip: 'Long "eye" vowel ("gh" is silent!).' },
      { segment: '-t', sound: '/t/', tip: 'Clean final /t/ release.' },
    ],
    tamilApproximation: 'நைட்',
  },
};

function detectDifficultSounds(word: string, ipa: string): DifficultSoundGuide[] {
  const lower = word.toLowerCase();
  const guides: DifficultSoundGuide[] = [];

  if (lower.includes('th')) {
    const isVoiced = /ð/.test(ipa) || /^(the|this|that|they|them|then|there|these|those)$/.test(lower) || /the$|ther$/.test(lower);
    guides.push({
      soundLabel: isVoiced ? 'Voiced "th" /ð/' : 'Airy unvoiced "th" /θ/',
      pattern: 'th',
      diagramType: 'th_dental',
      mouthTip: 'Part your lips slightly and rest the tip of your tongue gently under your upper front teeth.',
      tongueTip: isVoiced
        ? 'Buzz your vocal cords while letting warm air pass around your tongue tip (not a hard "d"!).'
        : 'Blow a soft whisper of air over your tongue tip without pressing hard (not a heavy Tamil "த").',
      tamilComparison: 'English "th" places the tongue forward between the teeth, whereas Tamil "த" rests further back against the upper gums.',
      commonMistake: isVoiced ? 'Saying /d/ ("dis") instead of /ð/ ("this").' : 'Saying hard /t̪/ ("tawt") instead of airy /θ/ ("thought").',
      practicePair: isVoiced ? 'then / den' : 'thin / tin',
    });
  }

  if (/\b(kn|gn|wr|ps)|mb\b|gh/.test(lower)) {
    const match = lower.match(/\b(kn|gn|wr|ps)|mb\b|igh|ough|augh/);
    guides.push({
      soundLabel: `Silent letters ("${match?.[0] || 'silent'}")`,
      pattern: match?.[0] || 'silent',
      diagramType: 'silent_letter',
      mouthTip: 'Keep your lips and tongue completely silent on the hidden letter—skip straight to the spoken sound.',
      tongueTip: 'Spelling keeps old English history here, so read the sound cluster rather than sounding out every letter.',
      tamilComparison: 'Unlike Tamil script where every written letter is pronounced, English preserves silent historical letters.',
      commonMistake: 'Trying to pronounce "k" in knight, "w" in write, or "gh" in thought.',
      practicePair: 'knight / night · write / right',
    });
  }

  if (/v/.test(lower) && !/qu/.test(lower)) {
    guides.push({
      soundLabel: 'Crisp "V" /v/ sound',
      pattern: 'v',
      diagramType: 'v_labiodental',
      mouthTip: 'Rest your upper front teeth lightly on your lower lip and buzz gently.',
      tongueTip: 'Your tongue stays relaxed low inside your mouth—lips do not pucker into a circle.',
      tamilComparison: 'Tamil "வ" often blends V and W; for English V, clearly touch upper teeth to lower lip.',
      commonMistake: 'Rounding both lips into a "W" sound when saying words like "very" or "voice".',
      practicePair: 'vine / wine · vest / west',
    });
  } else if (/\bw|qu/.test(lower)) {
    guides.push({
      soundLabel: 'Rounded "W" /w/ glide',
      pattern: 'w',
      diagramType: 'w_bilabial',
      mouthTip: 'Pucker both lips into a small round circle (like blowing out a candle) without touching your teeth.',
      tongueTip: 'Lift the back of your tongue slightly, then open smoothly into the next vowel.',
      tamilComparison: 'Keep your top teeth OFF your lower lip so W sounds smooth rather than like V.',
      commonMistake: 'Biting the lower lip and turning "water" or "wander" into a V sound.',
      practicePair: 'west / vest · wet / vet',
    });
  }

  if (/(tion|sion|tious|cious|sh|sci)/.test(lower)) {
    guides.push({
      soundLabel: 'Soft "sh" /ʃ/ sound',
      pattern: 'sh / tion / tious',
      diagramType: 'sh_palatal',
      mouthTip: 'Round and gently push both lips slightly forward while channeling a quiet stream of air.',
      tongueTip: 'Raise the broad middle of your tongue close to the roof of your mouth just behind the front ridge.',
      tamilComparison: 'Similar to a smooth gentle "ஷ" sound without rolling the tongue too far back.',
      commonMistake: 'Breaking "-tious" or "-tion" into two clunky sounds like "tee-us" instead of flowing "shuhs".',
      practicePair: 'caution · conscientious · ship / sip',
    });
  }

  if (/(^r|tr|dr|pr|br|cr|fr|gr|r$)/.test(lower) && guides.length < 3) {
    guides.push({
      soundLabel: 'Smooth English "R" /ɹ/',
      pattern: 'r',
      diagramType: 'r_retroflex_glide',
      mouthTip: 'Keep lips softly rounded; avoid letting your tongue tap the roof of your mouth.',
      tongueTip: 'Curl or bunch the tongue tip slightly back without touching the palate.',
      tamilComparison: 'Tamil "ர" taps lightly once, while English "R" glides smoothly without contact.',
      commonMistake: 'Rolling or tapping "r" too strongly in middle positions.',
      practicePair: 'rain / lane · bright / blight',
    });
  }

  if (/(^[bcdfghjklmnpqrstvwxyz]{2,3}|[bcdfghjklmnpqrstvwxyz]{2,3}$)/.test(lower) && guides.length < 3) {
    guides.push({
      soundLabel: 'Consonant blend flow',
      pattern: 'cluster',
      diagramType: 'consonant_cluster',
      mouthTip: 'Link adjacent consonants smoothly in one breath without inserting an extra vowel in front or between.',
      tongueTip: 'Move swiftly from the first consonant contact into the second.',
      tamilComparison: 'Avoid adding an extra "இ" or "உ" before blends like "st-", "sp-", or "gl-" (say "school", not "iskool").',
      commonMistake: 'Adding an extra vowel sound before starting consonant clusters.',
      practicePair: 'sport / support · glide / guide',
    });
  }

  if (guides.length === 0) {
    guides.push({
      soundLabel: 'Relaxed unstressed vowel (Schwa /ə/)',
      pattern: 'unstressed vowel',
      diagramType: 'schwa_relaxed',
      mouthTip: 'Keep jaw and lips completely neutral for unstressed syllables, like a very soft "uh".',
      tongueTip: 'Save your energy for the ONE main stressed syllable so the word sounds natural and rhythmic.',
      tamilComparison: 'Tamil gives clearer equal weight to each vowel; natural English contrasts strong beats with soft "uh" beats.',
      commonMistake: 'Giving heavy equal stress to every single syllable.',
      practicePair: 'a-BOUT · SE-rene · be-NEV-o-lent',
    });
  }

  return guides.slice(0, 3);
}

function splitSyllablesHeuristic(word: string): string[] {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (clean.length <= 3) return [word];

  // Break cleanly around vowel groups while keeping common suffixes whole
  let working = clean
    .replace(/(tious|cious|tion|sion|ous|ment|ness|ful|less|able|ible|ing|est)$/i, '-$1')
    .replace(/([aeiouy]+)([^aeiouy-])([aeiouy])/gi, '$1-$2$3')
    .replace(/([aeiouy])([^aeiouy-]{2})([aeiouy])/gi, (_, v1, c2, v2) => {
      if (['ch', 'sh', 'th', 'ph', 'qu', 'tr', 'br', 'cr', 'gr', 'pr', 'pl', 'cl'].includes(c2)) {
        return `${v1}-${c2}${v2}`;
      }
      return `${v1}${c2[0]}-${c2[1]}${v2}`;
    });

  const parts = working
    .split('-')
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : [clean];
}

function estimateStressedIndex(syllables: string[], word: string): number {
  if (syllables.length <= 1) return 0;
  const lower = word.toLowerCase();
  if (/(tion|sion|tious|cious|ic|ity|logy|graphy|phobia)$/.test(lower) && syllables.length >= 2) {
    return Math.max(0, syllables.length - 2);
  }
  if (/^(un|in|im|re|be|en|de|pre|dis|con|ab)/.test(lower) && syllables.length >= 2) {
    return 1;
  }
  return 0;
}

const ENGLISH_CHUNK_TO_TAMIL: [RegExp, string][] = [
  [/tious|cious/g, 'ஷஸ்'],
  [/tion|sion/g, 'ஷன்'],
  [/ph/g, 'ஃப்'],
  [/sh/g, 'ஷ்'],
  [/ch/g, 'ச்'],
  [/th/g, 'த்'],
  [/qu/g, 'க்வ்'],
  [/ee|ea/g, 'ஈ'],
  [/oo/g, 'ஊ'],
  [/ou|ow/g, 'அவ்'],
  [/ai|ay/g, 'ஏ'],
  [/b/g, 'ப்'],
  [/c|k/g, 'க்'],
  [/d/g, 'ட்'],
  [/f/g, 'ஃப்'],
  [/g/g, 'க்'],
  [/h/g, 'ஹ்'],
  [/j/g, 'ஜ்'],
  [/l/g, 'ல்'],
  [/m/g, 'ம்'],
  [/n/g, 'ன்'],
  [/p/g, 'ப்'],
  [/r/g, 'ர்'],
  [/s/g, 'ஸ்'],
  [/t/g, 'ட்'],
  [/v|w/g, 'வ்'],
  [/y/g, 'ய்'],
  [/z/g, 'ஸ்'],
];

function approximateTamilSyllables(syllables: string[]): string {
  const approxParts = syllables.map((s) => {
    const clean = s.toLowerCase();
    // Clean high-readability common Tamil syllable endings
    if (clean === 'tion' || clean === 'sion') return 'ஷன்';
    if (clean === 'tious' || clean === 'cious') return 'ஷஸ்';
    if (clean === 'ous' || clean === 'lous') return clean.startsWith('l') ? 'லஸ்' : 'அஸ்';
    if (clean === 'ment') return 'மென்ட்';
    if (clean === 'ness') return 'நெஸ்';
    if (clean === 'ful') return 'ஃபுல்';
    if (clean === 'less') return 'லெஸ்';
    if (clean === 'ing') return 'இங்';
    if (clean === 'con') return 'கான்';
    if (clean === 'pro') return 'ப்ரோ';
    if (clean === 'pre') return 'ப்ரி';
    if (clean === 're') return 'ரீ';
    if (clean === 'be') return 'பி';

    let out = '';
    let i = 0;
    while (i < clean.length) {
      const rest = clean.slice(i);
      const matched = ENGLISH_CHUNK_TO_TAMIL.find(([rx]) => {
        rx.lastIndex = 0;
        const m = rx.exec(rest);
        return m && m.index === 0;
      });
      if (matched) {
        matched[0].lastIndex = 0;
        const m = matched[0].exec(rest)!;
        out += matched[1];
        i += m[0].length;
        continue;
      }
      const ch = clean[i];
      if (ch === 'a') out += 'அ';
      else if (ch === 'e') out += 'எ';
      else if (ch === 'i') out += 'இ';
      else if (ch === 'o') out += 'ஓ';
      else if (ch === 'u') out += 'உ';
      i++;
    }
    return out || clean;
  });
  return approxParts.join('-');
}

export function buildPronunciationDossier(input: {
  word: string;
  ipa?: string;
  phonetic?: string;
  audioUrl?: string;
  audioUrls?: { us?: string; uk?: string; in?: string };
}): PronunciationDossier {
  const cleanWord = input.word.trim().split(/\s+/)[0] || input.word.trim();
  const key = cleanWord.toLowerCase();
  const curated = CURATED_PRONUNCIATIONS[key];
  const lexCurated = TAMIL_LEXICON_MAP.get(key);

  if (curated) {
    return {
      word: cleanWord,
      ipa: curated.ipa,
      ukIpa: curated.ukIpa,
      usIpa: curated.usIpa,
      ukPronunciation: curated.ukPronunciation,
      usPronunciation: curated.usPronunciation,
      simplePhoneticGuide: curated.simplePhoneticGuide,
      syllableDisplay: curated.syllables
        .map((s, idx) => (idx === curated.stressedSyllableIndex ? s.text.toUpperCase() : s.text))
        .join(' – '),
      syllables: curated.syllables,
      stressedSyllableIndex: curated.stressedSyllableIndex,
      stressExplanation: curated.stressExplanation,
      soundBreakdown: curated.soundBreakdown,
      difficultSounds: detectDifficultSounds(cleanWord, curated.ipa),
      tamilApproximation: curated.tamilApproximation,
      tamilDisclaimer: TAMIL_DISCLAIMER,
      audioUrl: input.audioUrl,
      audioUrls: input.audioUrls,
    };
  }

  const rawSylls = splitSyllablesHeuristic(cleanWord);
  const stressedIdx = estimateStressedIndex(rawSylls, cleanWord);
  const ipa = input.ipa || lexCurated?.ipa || `/${cleanWord.toLowerCase()}/`;
  const simplePhonetic =
    input.phonetic ||
    lexCurated?.phonetic ||
    rawSylls.map((s, i) => (i === stressedIdx ? s.toUpperCase() : s.toLowerCase())).join('-');

  const syllables: SyllableUnit[] = rawSylls.map((seg, i) => ({
    text: seg,
    phonetic: i === stressedIdx ? seg.toUpperCase() : seg.toLowerCase(),
    stressed: i === stressedIdx,
  }));

  const syllableDisplay = syllables
    .map((s) => (s.stressed ? s.text.toUpperCase() : s.text.toLowerCase()))
    .join(' – ');

  return {
    word: cleanWord,
    ipa,
    ukIpa: ipa,
    usIpa: ipa,
    ukPronunciation: simplePhonetic,
    usPronunciation: simplePhonetic,
    simplePhoneticGuide: simplePhonetic,
    syllableDisplay,
    syllables,
    stressedSyllableIndex: stressedIdx,
    stressExplanation:
      syllables.length === 1
        ? `Single syllable word ("${cleanWord.toUpperCase()}"). Pronounce the vowel cleanly and release any final consonant gently.`
        : `Emphasize syllable #${stressedIdx + 1} ("${syllables[stressedIdx].text.toUpperCase()}") slightly louder and longer than the neighboring syllables.`,
    soundBreakdown: syllables.map((s, i) => ({
      segment: s.text,
      sound: s.stressed ? `Stressed "${s.text.toUpperCase()}"` : `Light "${s.text}"`,
      tip: s.stressed
        ? 'Primary stress beat — clear vowel and steady breath.'
        : i === syllables.length - 1
          ? 'Keep the ending smooth and relaxed.'
          : 'Unstressed linking syllable.',
    })),
    difficultSounds: detectDifficultSounds(cleanWord, ipa),
    tamilApproximation: approximateTamilSyllables(rawSylls),
    tamilDisclaimer: TAMIL_DISCLAIMER,
    audioUrl: input.audioUrl,
    audioUrls: input.audioUrls,
  };
}

export async function analyzeWordPronunciationAsync(rawWord: string): Promise<PronunciationDossier> {
  const cleanWord = rawWord.trim();
  const key = cleanWord.toLowerCase();

  if (CURATED_PRONUNCIATIONS[key]) {
    const dict = await fetchFullDictionaryData(cleanWord).catch(() => null);
    return buildPronunciationDossier({
      word: dict?.word || cleanWord,
      audioUrl: dict?.audioUrl,
      audioUrls: dict?.audioUrls,
    });
  }

  const dict = await fetchFullDictionaryData(cleanWord).catch(() => null);
  return buildPronunciationDossier({
    word: dict?.word || cleanWord,
    ipa: dict?.ipa,
    phonetic: dict?.phonetic,
    audioUrl: dict?.audioUrl,
    audioUrls: dict?.audioUrls,
  });
}
