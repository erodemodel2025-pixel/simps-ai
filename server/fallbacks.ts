import type {
  CreativeWritingResult,
  GrammarCorrectionMode,
  GrammarCorrectionResult,
  GrammarErrorDetail,
  ParagraphDecodeResult,
  ReadingPassageResult,
  SentenceBuilderResult,
  StudentLevel,
  SVOAnalysisResult,
  SVOToken,
  TrainerCategory,
  TrainerCollectionResult,
  TrainerItem,
  WordComparisonResult,
  WordConnectionGraph,
  WordConnectionNode,
  WordEnhanceMode,
  WordEnhanceResult,
  WritingTone,
} from '../src/shared/types.ts';
import { CURATED_BILINGUAL_LEXICON, TAMIL_LEXICON_MAP } from './data/tamilLexicon.ts';

function normalizeSentenceSpacing(text: string): string {
  return text.replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
}

export function runDeterministicGrammarCheck(
  rawText: string,
  mode: GrammarCorrectionMode,
  _level: StudentLevel
): GrammarCorrectionResult {
  const original = rawText.trim();
  let corrected = normalizeSentenceSpacing(original);
  const errors: GrammarErrorDetail[] = [];

  const hasPastMarker = /\b(yesterday|last\s+(?:night|week|month|year)|ago)\b/i.test(corrected);

  const rules: Array<{
    pattern: RegExp;
    replace: string;
    category: GrammarErrorDetail['category'];
    rule: string;
    englishExplanation: string;
    tamilExplanation: string;
  }> = [
    ...(hasPastMarker
      ? ([
          {
            pattern: /(?<!\b(?:did|didn't|did not|would|could|to)\s+)\b(he|she|it|i|you|we|they)\s+go\b/gi,
            replace: '$1 went',
            category: 'Tense',
            rule: 'Use the past tense "went" when describing a finished past time (e.g. yesterday).',
            englishExplanation: 'Time markers like "yesterday" require past tense "went" instead of base "go".',
            tamilExplanation: '"Yesterday" போன்ற கடந்த காலச் சொற்களுடன் "go" அல்ல, "went" பயன்படுத்த வேண்டும்.',
          },
          {
            pattern: /(?<!\b(?:did|didn't|did not|would|could|to)\s+)\b(he|she|it|i|you|we|they)\s+come\b/gi,
            replace: '$1 came',
            category: 'Tense',
            rule: 'Use the past tense "came" with past time expressions.',
            englishExplanation: 'With finished past time markers, "come" becomes "came".',
            tamilExplanation: 'கடந்த காலத்தைக் குறிக்கும் போது "come" என்பது "came" என மாறும்.',
          },
          {
            pattern: /(?<!\b(?:did|didn't|did not|would|could|to)\s+)\b(he|she|it|i|you|we|they)\s+eat\b/gi,
            replace: '$1 ate',
            category: 'Tense',
            rule: 'Use the past tense "ate" with past time expressions.',
            englishExplanation: 'With finished past time markers, "eat" becomes "ate".',
            tamilExplanation: 'கடந்த காலத்தில் "eat" என்பதற்குப் பதிலாக "ate" பயன்படுத்த வேண்டும்.',
          },
          {
            pattern: /(?<!\b(?:did|didn't|did not|would|could|to)\s+)\b(he|she|it|i|you|we|they)\s+see\b/gi,
            replace: '$1 saw',
            category: 'Tense',
            rule: 'Use the past tense "saw" with past time expressions.',
            englishExplanation: 'With finished past time markers, "see" becomes "saw".',
            tamilExplanation: 'கடந்த காலத்தில் "see" என்பதற்குப் பதிலாக "saw" பயன்படுத்த வேண்டும்.',
          },
        ] as Array<{
          pattern: RegExp;
          replace: string;
          category: GrammarErrorDetail['category'];
          rule: string;
          englishExplanation: string;
          tamilExplanation: string;
        }>)
      : []),
    {
      pattern: /\b(he|she|it)\s+don't\b/gi,
      replace: "$1 doesn't",
      category: 'Subject-verb agreement',
      rule: 'Use "doesn\'t" (does not) with singular third-person subjects (he, she, it).',
      englishExplanation: 'Singular third-person subjects require "doesn\'t" instead of "don\'t".',
      tamilExplanation: '"He / She / It" ஆகிய ஒருமை எழுவாய்களுடன் "don\'t" அல்ல, "doesn\'t" பயன்படுத்த வேண்டும்.',
    },
    {
      pattern: /\b(he|she|it)\s+have\b/gi,
      replace: '$1 has',
      category: 'Subject-verb agreement',
      rule: 'Use "has" with singular third-person subjects (he, she, it).',
      englishExplanation: 'With singular third-person subjects, "have" changes to "has".',
      tamilExplanation: '"He / She / It" உடன் நிகழ்காலத்தில் "has" பயன்படுத்த வேண்டும்.',
    },
    {
      pattern: /\b(i|you|we|they)\s+has\b/gi,
      replace: '$1 have',
      category: 'Subject-verb agreement',
      rule: 'Use "have" with I, you, we, and they.',
      englishExplanation: 'With I, you, we, or they, use "have" instead of "has".',
      tamilExplanation: '"I / You / We / They" உடன் "have" பயன்படுத்த வேண்டும்.',
    },
    {
      pattern: /(?<!\b(?:does|did|will|would|can|could|should|may|might|must)\s+)\b(he|she|it)\s+go\b/gi,
      replace: '$1 goes',
      category: 'Subject-verb agreement',
      rule: 'Add "-es" to "go" in simple present with singular subjects (he, she, it).',
      englishExplanation: 'With singular third-person subjects in simple present, "go" becomes "goes".',
      tamilExplanation: '"He / She / It" உடன் நிகழ்காலத்தில் "go" என்பது "goes" என மாறும்.',
    },
    {
      pattern: /\b(did not|didn't)\s+went\b/gi,
      replace: '$1 go',
      category: 'Tense',
      rule: 'After "did not / didn\'t", always use the base form of the verb ("go").',
      englishExplanation: '"Did" already carries the past tense, so use the base verb "go", not "went".',
      tamilExplanation: '"did not" வந்த பிறகு வினைச்சொல்லின் அடிப்படை வடிவமான "go" பயன்படுத்த வேண்டும்.',
    },
    {
      pattern: /\b(did not|didn't)\s+ate\b/gi,
      replace: '$1 eat',
      category: 'Tense',
      rule: 'After "did not / didn\'t", use the base form "eat".',
      englishExplanation: 'Use the base verb "eat" after "did not", because "did" shows past time.',
      tamilExplanation: '"did not" உடன் "ate" அல்ல, "eat" எனும் அடிப்படை வடிவமே சரி.',
    },
    {
      pattern: /\b(did not|didn't)\s+came\b/gi,
      replace: '$1 come',
      category: 'Tense',
      rule: 'After "did not / didn\'t", use the base form "come".',
      englishExplanation: 'Use "come" after "did not" rather than the past form "came".',
      tamilExplanation: '"did not" பிறகு "come" பயன்படுத்த வேண்டும்.',
    },
    {
      pattern: /\b(did not|didn't)\s+saw\b/gi,
      replace: '$1 see',
      category: 'Tense',
      rule: 'After "did not / didn\'t", use the base form "see".',
      englishExplanation: 'Use "see" after "did not" since "did" marks past tense.',
      tamilExplanation: '"did not" பிறகு "see" பயன்படுத்த வேண்டும்.',
    },
    {
      pattern: /\bi\s+am\s+agree\b/gi,
      replace: 'I agree',
      category: 'Grammar',
      rule: '"Agree" is a verb, not an adjective, so do not pair it with "am".',
      englishExplanation: 'Say "I agree" directly without "am".',
      tamilExplanation: '"Agree" ஒரு வினைச்சொல் என்பதால் "I am agree" அல்ல, "I agree" என்பதே சரி.',
    },
    {
      pattern: /\bmore\s+(better|faster|easier|stronger|taller)\b/gi,
      replace: '$1',
      category: 'Grammar',
      rule: 'Avoid double comparatives like "more better".',
      englishExplanation: 'Comparative adjectives ending in "-er" or "better" already show degree without "more".',
      tamilExplanation: '"better" போன்ற ஒப்பீட்டுச் சொற்களுக்கு முன் "more" சேர்க்கத் தேவையில்லை.',
    },
    {
      pattern: /\ba\s+(apple|orange|umbrella|elephant|hour|honest|idea|ant|egg)\b/gi,
      replace: 'an $1',
      category: 'Grammar',
      rule: 'Use "an" before vowel sounds.',
      englishExplanation: 'Use the article "an" before words starting with a vowel sound.',
      tamilExplanation: 'உயிர் ஒலியில் தொடங்கும் சொற்களுக்கு முன் "an" பயன்படுத்த வேண்டும்.',
    },
    {
      pattern: /\b(they|we|you)\s+was\b/gi,
      replace: '$1 were',
      category: 'Subject-verb agreement',
      rule: 'Use "were" (plural past tense of "be") with they, we, and you.',
      englishExplanation: 'Plural subjects and "you" require "were", not "was".',
      tamilExplanation: '"They / We / You" உடன் கடந்த காலத்தில் "was" அல்ல, "were" பயன்படுத்த வேண்டும்.',
    },
    {
      pattern: /\bthere\s+(books|bags|pens|keys|friends|parents|children|shoes|clothes|exams|results|ideas|notes|chairs|tables)\b/gi,
      replace: 'their $1',
      category: 'Word choice',
      rule: 'Use "their" (possessive) to show ownership, and "there" for place or existence.',
      englishExplanation: '"Their" indicates ownership before a plural noun; "there" refers to a location.',
      tamilExplanation: '"அவர்களுடைய" என உரிமையைக் குறிக்க "there" அல்ல, "their" பயன்படுத்த வேண்டும்.',
    },
    {
      pattern: /\byour\s+((?:very|so|really|quite|extremely|always|too)\s+)?(kind|welcome|right|wrong|late|early|smart|brave|amazing|helpful|busy|ready|sure|tired|happy)\b/gi,
      replace: "you're $1$2",
      category: 'Word choice',
      rule: 'Use "you\'re" (short for "you are") before adjectives, and "your" to show possession.',
      englishExplanation: '"You\'re" means "you are"; "your" shows ownership.',
      tamilExplanation: '"நீங்கள் இருக்கிறீர்கள்" ("you are") என்பதன் சுருக்கம் "you\'re"; "your" என்பது "உங்களுடைய" ஆகும்.',
    },
    {
      pattern: /\bif\s+i\s+was\b(?=.*\bwould\b)/gi,
      replace: 'if I were',
      category: 'Grammar',
      rule: 'Use the subjunctive "if I were" for hypothetical or imaginary conditions paired with "would".',
      englishExplanation: 'Hypothetical unreal conditions with "would" traditionally take "if I were".',
      tamilExplanation: 'கற்பனை அல்லது நிபந்தனை வாக்கியங்களில் "would" உடன் "if I were" பயன்படுத்துவது முறையானது.',
    },
    {
      pattern: /\b(explain|explained|explains)\s+(me|him|her|us|them)\b/gi,
      replace: '$1 to $2',
      category: 'Grammar',
      rule: 'Use "explain something to someone" or "explain to me", never "explain me".',
      englishExplanation: 'The verb "explain" takes "to" before the listener (e.g., "explained to me").',
      tamilExplanation: '"Explain" வினைச்சொல்லுக்குப் பிறகு கேட்பவரைக் குறிப்பிட "to" சேர்க்க வேண்டும் ("explained to me").',
    },
    {
      pattern: /\bi\b/g,
      replace: 'I',
      category: 'Capitalisation',
      rule: 'Always capitalize the pronoun "I".',
      englishExplanation: 'The standalone pronoun "I" is always capitalized in English.',
      tamilExplanation: 'ஆங்கிலத்தில் "I" (நான்) எப்போதும் பெரிய எழுத்தில் (Capital I) எழுதப்பட வேண்டும்.',
    },
  ];

  for (const r of rules) {
    const match = corrected.match(r.pattern);
    if (match) {
      const prev = match[0];
      const next = corrected.replace(r.pattern, r.replace);
      if (next !== corrected) {
        const replacedMatch = next.match(new RegExp(r.replace.replace('$1', '\\S+'), 'i'));
        errors.push({
          originalSegment: prev,
          correctedSegment: replacedMatch ? replacedMatch[0] : r.replace,
          category: r.category,
          rule: r.rule,
          englishExplanation: r.englishExplanation,
          tamilExplanation: r.tamilExplanation,
        });
        corrected = next;
      }
    }
  }

  if (corrected.length > 0 && /^[a-z]/.test(corrected)) {
    const cap = corrected[0].toUpperCase() + corrected.slice(1);
    errors.push({
      originalSegment: corrected.slice(0, Math.min(12, corrected.length)),
      correctedSegment: cap.slice(0, Math.min(12, cap.length)),
      category: 'Capitalisation',
      rule: 'Start sentences with a capital letter.',
      englishExplanation: 'Begin the sentence with an uppercase letter.',
      tamilExplanation: 'வாக்கியத்தின் முதல் எழுத்து பெரிய எழுத்தாக இருக்க வேண்டும்.',
    });
    corrected = cap;
  }

  if (corrected.length > 0 && !/[.!?]$/.test(corrected)) {
    errors.push({
      originalSegment: corrected.slice(-Math.min(12, corrected.length)),
      correctedSegment: `${corrected.slice(-Math.min(12, corrected.length))}.`,
      category: 'Punctuation',
      rule: 'End declarative sentences with a period (or ? / !).',
      englishExplanation: 'Added ending punctuation for a complete sentence.',
      tamilExplanation: 'வாக்கியத்தின் இறுதியில் முற்றுப்புள்ளி (.) அல்லது தகுந்த நிறுத்தற்குறி இடவும்.',
    });
    corrected = `${corrected}.`;
  }

  const hasErrors = errors.length > 0 && corrected !== original;

  return {
    original,
    corrected: hasErrors ? corrected : original,
    mode,
    hasErrors,
    errors,
    overallSummary: hasErrors
      ? `Found ${errors.length} clear improvement${errors.length === 1 ? '' : 's'} while preserving your exact meaning.`
      : 'No grammar or punctuation errors detected — your original sentence is already clear and correct.',
    overallTamilExplanation: hasErrors
      ? `உங்கள் வாக்கியத்தின் பொருளை மாற்றாமல் ${errors.length} இலக்கண/நிறுத்தற்குறி திருத்தங்கள் வழங்கப்பட்டுள்ளன.`
      : 'இந்த வாக்கியம் இலக்கணப்படி தெளிவாகவும் சரியாகவும் உள்ளது.',
    additionalExample: hasErrors ? corrected : original,
    meaningPreservedNote: 'Original meaning preserved faithfully.',
  };
}

const HELP_VERBS = new Set([
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did',
  'can', 'could', 'will', 'would', 'shall', 'should', 'may', 'might', 'must',
]);
const DETERMINERS = new Set(['a', 'an', 'the', 'this', 'that', 'these', 'those', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'every', 'each', 'some', 'any', 'many']);
const PREPOSITIONS = new Set(['in', 'on', 'at', 'by', 'for', 'with', 'from', 'to', 'into', 'onto', 'of', 'under', 'over', 'after', 'before', 'during', 'through', 'between', 'among', 'beside', 'along']);
const CONJUNCTIONS = new Set(['and', 'but', 'or', 'so', 'yet', 'nor', 'because', 'although', 'though', 'while', 'when', 'if', 'since', 'unless', 'that', 'which', 'who']);
const LINKING_VERBS = new Set(['am', 'is', 'are', 'was', 'were', 'seem', 'seems', 'seemed', 'become', 'becomes', 'became', 'appear', 'appears', 'feel', 'feels', 'look', 'looks']);

export function buildDeterministicSVOAnalysis(
  rawSentence: string,
  level: StudentLevel
): SVOAnalysisResult {
  const cleanSentence = normalizeSentenceSpacing(rawSentence);
  const grammar = runDeterministicGrammarCheck(cleanSentence, 'correct', level);
  const analysisTarget = grammar.corrected || cleanSentence;
  const rawWords = analysisTarget.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean);

  const tokens: SVOToken[] = [];
  let verbIndex = -1;
  let helpingIdx = -1;

  for (let i = 0; i < rawWords.length; i++) {
    const low = rawWords[i].toLowerCase().replace(/[,;:"'()]/g, '');
    if (HELP_VERBS.has(low) && helpingIdx === -1 && i > 0) {
      helpingIdx = i;
      if (i + 1 < rawWords.length && !PREPOSITIONS.has(rawWords[i + 1].toLowerCase()) && !DETERMINERS.has(rawWords[i + 1].toLowerCase())) {
        verbIndex = i + 1;
      } else {
        verbIndex = i;
      }
      break;
    }
  }

  if (verbIndex === -1) {
    for (let i = 0; i < rawWords.length; i++) {
      const low = rawWords[i].toLowerCase().replace(/[,;:"'()]/g, '');
      if (i === 0 && !DETERMINERS.has(low) && ['read', 'open', 'close', 'listen', 'write', 'speak', 'check', 'learn'].includes(low)) {
        verbIndex = 0;
        break;
      }
      if (
        i > 0 &&
        !DETERMINERS.has(low) &&
        !PREPOSITIONS.has(low) &&
        !CONJUNCTIONS.has(low) &&
        (/(ed|ing|es|s)$/.test(low) || LINKING_VERBS.has(low) || ['wrote', 'gave', 'made', 'took', 'saw', 'reads', 'read', 'run', 'runs', 'love', 'loves', 'enjoy', 'enjoys', 'study', 'studies', 'built', 'finished', 'completed', 'walked'].includes(low))
      ) {
        verbIndex = i;
        break;
      }
    }
  }

  if (verbIndex === -1 && rawWords.length > 1) {
    verbIndex = Math.min(1, rawWords.length - 1);
  }

  const adjectives: string[] = [];
  const adverbs: string[] = [];
  const prepositions: string[] = [];
  const conjunctions: string[] = [];

  for (let i = 0; i < rawWords.length; i++) {
    const word = rawWords[i];
    const low = word.toLowerCase().replace(/[,;:"'()]/g, '');

    if (i === helpingIdx && helpingIdx !== verbIndex) {
      tokens.push({ text: word, role: 'helping_verb', label: 'Helping Verb', tamilLabel: 'துணை வினை' });
    } else if (i === verbIndex) {
      tokens.push({ text: word, role: 'main_verb', label: 'Main Verb', tamilLabel: 'வினைச்சொல்' });
    } else if (CONJUNCTIONS.has(low)) {
      conjunctions.push(word);
      tokens.push({ text: word, role: 'conjunction', label: 'Conjunction', tamilLabel: 'இணைப்புச் சொல்' });
    } else if (PREPOSITIONS.has(low)) {
      prepositions.push(word);
      tokens.push({ text: word, role: 'preposition', label: 'Preposition', tamilLabel: 'வேற்றுமை உருபு / முன்னிடை' });
    } else if (DETERMINERS.has(low)) {
      tokens.push({ text: word, role: 'determiner', label: 'Determiner', tamilLabel: 'சுட்டு / கட்டுரைச் சொல்' });
    } else if (low.endsWith('ly') || ['very', 'always', 'often', 'never', 'usually', 'today', 'yesterday'].includes(low)) {
      adverbs.push(word);
      tokens.push({ text: word, role: 'adverb', label: 'Adverb', tamilLabel: 'வினையுரிச்சொல்' });
    } else if (verbIndex > 0 && i < verbIndex) {
      tokens.push({ text: word, role: 'subject', label: 'Subject', tamilLabel: 'எழுவாய்' });
    } else if (verbIndex >= 0 && i > verbIndex) {
      const mainVLow = (rawWords[verbIndex] || '').toLowerCase();
      if (LINKING_VERBS.has(mainVLow)) {
        tokens.push({ text: word, role: 'complement', label: 'Complement', tamilLabel: 'நிரப்புச்சொல்' });
      } else {
        const prevLow = i > 0 ? rawWords[i - 1].toLowerCase() : '';
        if (DETERMINERS.has(prevLow) && i + 1 < rawWords.length && !PREPOSITIONS.has(rawWords[i + 1].toLowerCase())) {
          adjectives.push(word);
          tokens.push({ text: word, role: 'adjective', label: 'Adjective', tamilLabel: 'பெயரடை' });
        } else {
          tokens.push({ text: word, role: 'object', label: 'Object', tamilLabel: 'செயப்படுபொருள்' });
        }
      }
    } else {
      tokens.push({ text: word, role: 'other', label: 'Phrase Part', tamilLabel: 'சொற்றொடர்' });
    }
  }

  const subjectText =
    verbIndex === 0
      ? '(Implied "You")'
      : rawWords.slice(0, helpingIdx !== -1 ? helpingIdx : Math.max(1, verbIndex)).join(' ');
  const helpingVerbText = helpingIdx !== -1 && helpingIdx !== verbIndex ? rawWords[helpingIdx] : '';
  const mainVerbText = verbIndex >= 0 ? rawWords[verbIndex] : '';
  const afterVerb = verbIndex >= 0 ? rawWords.slice(verbIndex + 1).join(' ') : '';
  const mainVLow = mainVerbText.toLowerCase();
  const isLinking = LINKING_VERBS.has(mainVLow);
  const isQuestion = analysisTarget.endsWith('?');
  const isPassive = Boolean(
    helpingVerbText && ['is', 'are', 'was', 'were', 'been'].includes(helpingVerbText.toLowerCase()) && /(ed|en|written|done|made|built)$/.test(mainVLow)
  );
  const hasClause = conjunctions.length > 0;
  const pattern: SVOAnalysisResult['pattern'] = isQuestion
    ? 'Question'
    : verbIndex === 0
      ? 'Imperative'
      : isPassive
        ? 'Passive'
        : hasClause
          ? conjunctions.some((c) => ['because', 'although', 'though', 'while', 'when', 'if', 'since', 'that', 'which', 'who'].includes(c.toLowerCase()))
            ? 'Complex'
            : 'Compound'
          : !afterVerb
            ? 'SV'
            : isLinking
              ? 'SVC'
              : 'SVO';

  const objectText = !isLinking && afterVerb ? afterVerb : '';
  const complementText = isLinking && afterVerb ? afterVerb : '';
  const predicateText = [helpingVerbText, mainVerbText, afterVerb].filter(Boolean).join(' ');

  // Extract prepositional phrases & clauses cleanly
  const phrases: { type: string; text: string }[] = [];
  for (let i = 0; i < rawWords.length; i++) {
    if (PREPOSITIONS.has(rawWords[i].toLowerCase())) {
      const end = Math.min(rawWords.length, i + 4);
      phrases.push({
        type: 'Prepositional Phrase',
        text: rawWords.slice(i, end).join(' '),
      });
      break;
    }
  }
  const clauses: { type: string; text: string }[] = [
    { type: 'Main Clause', text: analysisTarget.replace(/[.!?]+$/, '') },
  ];
  if (conjunctions.length > 0) {
    const conjIdx = rawWords.findIndex((w) => CONJUNCTIONS.has(w.toLowerCase()));
    if (conjIdx > 0) {
      clauses.push({
        type: pattern === 'Complex' ? 'Subordinate / Dependent Clause' : 'Coordinated Clause',
        text: rawWords.slice(conjIdx).join(' '),
      });
    }
  }

  const tense =
    /\b(will|shall|going to)\b/i.test(analysisTarget)
      ? 'Future Tense'
      : /\b(was|were|did|had)\b/i.test(analysisTarget) || /ed\b/i.test(mainVerbText)
        ? 'Past Tense'
        : /\b(have|has)\b/i.test(analysisTarget)
          ? 'Present Perfect'
          : /\b(am|is|are)\b.*\w+ing\b/i.test(analysisTarget)
            ? 'Present Continuous'
            : 'Simple Present';

  const coreBase = analysisTarget.replace(/[.!?]+$/, '');
  const trimmedFirstLower = coreBase.charAt(0).toLowerCase() + coreBase.slice(1);

  const VOCAB_UPGRADES: Array<{
    pattern: RegExp;
    originalWord: string;
    upgrade: string;
    nuance: string;
    tamilMeaning: string;
  }> = [
    {
      pattern: /\breads\b/i,
      originalWord: 'reads',
      upgrade: 'peruses / explores',
      nuance: 'Conveys attentive, thoughtful reading rather than skimming.',
      tamilMeaning: 'ஆழ்ந்து வாசிக்கிறார்',
    },
    {
      pattern: /\bgood\b/i,
      originalWord: 'good',
      upgrade: 'exemplary / commendable',
      nuance: 'Stronger academic or professional praise for quality.',
      tamilMeaning: 'பாராட்டத்தக்க / மிகச் சிறந்த',
    },
    {
      pattern: /\bbad\b/i,
      originalWord: 'bad',
      upgrade: 'adverse / detrimental',
      nuance: 'Clear, formal way to describe harmful outcomes.',
      tamilMeaning: 'பாதகமான / தீமையான',
    },
    {
      pattern: /\bbig\b/i,
      originalWord: 'big',
      upgrade: 'substantial / significant',
      nuance: 'Emphasizes meaningful scale or importance.',
      tamilMeaning: 'கணிசமான / முக்கியத்துவம் வாய்ந்த',
    },
    {
      pattern: /\bvery\b/i,
      originalWord: 'very',
      upgrade: 'remarkably / exceedingly',
      nuance: 'Adds crisp precision instead of overusing "very".',
      tamilMeaning: 'குறிப்பிடத்தக்க வகையில்',
    },
    {
      pattern: /\bimportant\b/i,
      originalWord: 'important',
      upgrade: 'pivotal / essential',
      nuance: 'Highlights central value or necessity.',
      tamilMeaning: 'மிக இன்றியமையாத',
    },
    {
      pattern: /\bbooks\b/i,
      originalWord: 'books',
      upgrade: 'volumes / literature',
      nuance: 'Academic or literary collective phrasing.',
      tamilMeaning: 'நூல்கள் / இலக்கியம்',
    },
    {
      pattern: /\bbook\b/i,
      originalWord: 'book',
      upgrade: 'volume / monograph',
      nuance: 'Refined publishing term for a focused book.',
      tamilMeaning: 'நூல் / புத்தகம்',
    },
    {
      pattern: /\bhappy\b/i,
      originalWord: 'happy',
      upgrade: 'elated / delighted',
      nuance: 'Expresses brighter, warmer emotional energy.',
      tamilMeaning: 'மிகுந்த மகிழ்ச்சியான',
    },
    {
      pattern: /\bmakes\b/i,
      originalWord: 'makes',
      upgrade: 'creates / produces',
      nuance: 'More exact verb for crafting or generating results.',
      tamilMeaning: 'உருவாக்குகிறது',
    },
  ];

  const matchedUpgrades = VOCAB_UPGRADES.filter((u) => u.pattern.test(analysisTarget)).map(
    ({ originalWord, upgrade, nuance, tamilMeaning }) => ({
      original: originalWord,
      upgraded: upgrade,
      nuance,
      tamilMeaning,
    })
  );

  const advancedVocabularyAlternatives =
    matchedUpgrades.length > 0
      ? matchedUpgrades.slice(0, 4)
      : [
          {
            original: mainVerbText || 'action',
            upgraded: isLinking ? 'remains / proves to be' : 'executes / carries out',
            nuance: 'Optional formal verb alternative when writing reports or essays.',
            tamilMeaning: 'மேம்படுத்தப்பட்ட வினைச்சொல் மாற்று',
          },
        ];

  return {
    sentence: cleanSentence,
    pattern,
    patternDescription:
      pattern === 'SVO'
        ? 'Subject + Verb + Object: subject performs the action directly on the object.'
        : pattern === 'SVC'
          ? 'Subject + Linking Verb + Complement: describes or identifies the subject.'
          : pattern === 'SV'
            ? 'Subject + Intransitive Verb: complete action without a direct object.'
            : `${pattern} sentence structure showing clear English clause and phrase order.`,
    hasObject: Boolean(objectText),
    noObjectReason: objectText ? '' : isLinking ? 'Uses a linking verb followed by a subject complement instead of a direct object.' : 'No direct object appears after the main verb.',
    tense,
    sentenceType: isQuestion ? 'Interrogative Question' : verbIndex === 0 ? 'Imperative Command/Request' : hasClause ? `${pattern} Sentence` : 'Declarative Statement',
    tokens,
    components: {
      subject: subjectText || 'Not explicit',
      helpingVerb: helpingVerbText,
      mainVerb: mainVerbText,
      object: objectText,
      complement: complementText,
      adjectives,
      adverbs,
      prepositions,
      conjunctions,
    },
    tamilBreakdown: {
      subjectTamil: `${subjectText} (செயலைச் செய்பவர் / எழுவாய்)`,
      verbTamil: `${[helpingVerbText, mainVerbText].filter(Boolean).join(' ')} (செயல் / வினைச்சொல்)`,
      objectOrComplementTamil: objectText
        ? `${objectText} (செயப்படுபொருள்)`
        : complementText
          ? `${complementText} (நிரப்புச்சொல்)`
          : 'நேரடி செயப்படுபொருள் இல்லை',
      fullMeaningTamil: grammar.hasErrors
        ? `திருத்திய வடிவம்: "${analysisTarget}" — எழுவாய் "${subjectText}" முதலில், வினைச்சொல் "${mainVerbText}" அடுத்து வருகிறது.`
        : `"${analysisTarget}" — எழுவாய் (${subjectText}) + வினை (${mainVerbText}) என்ற தெளிவான ஆங்கில அமைப்பில் உள்ளது.`,
    },
    structureExplanation: `In English, this ${pattern} sentence puts the subject ("${subjectText || 'you'}") before the predicate ("${predicateText}"). Notice how ${isLinking ? 'the linking verb connects the subject to its description' : objectText ? 'the action flows from subject to verb to object' : 'the verb completes the idea cleanly'}.`,
    predicate: predicateText,
    directObject: objectText || undefined,
    indirectObject: undefined,
    clauses,
    phrases,
    grammarMistakes: grammar.errors.map((e) => ({
      issue: e.originalSegment,
      correction: e.correctedSegment,
      explanation: e.englishExplanation,
    })),
    correctedSentence: grammar.corrected,
    isAlreadyCorrect: !grammar.hasErrors,
    alternatives: {
      simpler: grammar.hasErrors ? grammar.corrected : cleanSentence,
      advanced: `Notably, ${trimmedFirstLower}.`,
      conversational: `Honestly, ${trimmedFirstLower}.`,
      formal: `Please note that ${trimmedFirstLower}.`,
    },
    advancedVocabularyAlternatives,
  };
}

export function buildDeterministicWritingAssist(options: {
  mode: CreativeWritingResult['mode'];
  genre: string;
  topic: string;
  studentDraft: string;
  level: StudentLevel;
  tone?: WritingTone;
}): CreativeWritingResult {
  const { mode, genre, topic, studentDraft, level, tone = 'Neutral' } = options;
  const baseText = (studentDraft || topic || 'A thoughtful piece of writing').trim();
  const grammarCheck = runDeterministicGrammarCheck(baseText, 'improve', level);
  const cleanDraft = grammarCheck.corrected;

  const tonePrefix =
    tone === 'Formal' || tone === 'Academic'
      ? 'Furthermore, it is important to emphasize that '
      : tone === 'Polite'
        ? 'Kindly note that '
        : tone === 'Conversational'
          ? 'At the end of the day, '
          : '';

  const wordReplacements: Array<[RegExp, string, string, string]> = [
    [/\bvery good\b/gi, 'exceptional', 'Remarkably high in quality', 'மிகச் சிறந்த'],
    [/\bvery happy\b/gi, 'elated', 'Filled with deep joy and excitement', 'மிகவும் மகிழ்ச்சியான'],
    [/\bvery big\b/gi, 'immense', 'Extremely large in scale or impact', 'மிகப் பெரிய'],
    [/\bvery bad\b/gi, 'adverse', 'Harmful or unfavourable', 'பாதகமான / மோசமான'],
    [/\ba lot of\b/gi, 'numerous', 'Many; a large count', 'எண்ணற்ற / பல'],
    [/\bmake\b/gi, tone === 'Formal' || tone === 'Academic' ? 'produce' : 'create', 'Bring something clear into existence', 'உருவாக்கு'],
    [/\bget\b/gi, tone === 'Formal' || tone === 'Academic' ? 'obtain' : 'receive', 'Gain or acquire thoughtfully', 'பெறு'],
  ];

  let improved = cleanDraft;
  const vocabSuggestions: CreativeWritingResult['vocabularySuggestions'] = [];
  const changesSummary: string[] = [];

  for (const e of grammarCheck.errors) {
    changesSummary.push(`${e.category}: "${e.originalSegment}" → "${e.correctedSegment}" (${e.englishExplanation})`);
  }

  for (const [pat, rep, meaning, tamilMeaning] of wordReplacements) {
    const matched = improved.match(pat);
    if (matched) {
      vocabSuggestions.push({
        original: matched[0],
        upgraded: rep,
        meaning,
        tamilMeaning,
      });
      if (['improve', 'vocabulary', 'essay_improve', 'tone_adjust', 'formal_letter', 'email_write'].includes(mode)) {
        improved = improved.replace(pat, rep);
        changesSummary.push(`Stronger word choice: "${matched[0]}" → "${rep}".`);
      }
    }
  }

  if (mode === 'email_write' && !/dear|subject|regards/i.test(improved)) {
    improved = `Subject: ${topic || 'Quick Update'}\n\nDear Reader,\n\n${improved}\n\nWarm regards,\n[Your Name]`;
    changesSummary.push('Structured into a clear email greeting, body, and sign-off.');
  } else if (mode === 'formal_letter' && !/dear|sincerely/i.test(improved)) {
    improved = `Dear Sir or Madam,\n\nI am writing regarding ${topic || 'this matter'}. ${improved}\n\nYours sincerely,\n[Your Name]`;
    changesSummary.push('Formatted as a polite formal letter with standard salutation and closing.');
  } else if (mode === 'informal_message') {
    improved = `Hey! Just wanted to share: ${cleanDraft.charAt(0).toLowerCase()}${cleanDraft.slice(1)}`;
    changesSummary.push('Adapted into a friendly conversational message.');
  } else if (mode === 'summarize') {
    const firstSentence = cleanDraft.split(/(?<=[.!?])\s+/)[0] || cleanDraft;
    improved = `Key takeaway: ${firstSentence}`;
    changesSummary.push('Condensed the draft down to its central point.');
  } else if (mode === 'simplify') {
    improved = cleanDraft
      .replace(/\butilize\b/gi, 'use')
      .replace(/\bcommence\b/gi, 'start')
      .replace(/\bnevertheless\b/gi, 'however')
      .replace(/\bconsequently\b/gi, 'so');
    changesSummary.push('Replaced complex wording with clear, direct everyday words.');
  } else if (mode === 'tone_adjust' && tonePrefix && !improved.startsWith(tonePrefix.trim())) {
    improved = `${tonePrefix}${improved.charAt(0).toLowerCase()}${improved.slice(1)}`;
    changesSummary.push(`Adjusted opening tone to match "${tone}" style.`);
  }

  if (vocabSuggestions.length === 0) {
    vocabSuggestions.push(
      { original: 'good', upgraded: 'insightful', meaning: 'Showing clear understanding', tamilMeaning: 'ஆழமான புரிதல் கொண்ட' },
      { original: 'help', upgraded: 'support', meaning: 'Strengthen or assist effectively', tamilMeaning: 'ஆதரி / உதவு' }
    );
  }

  const shouldReturnDraft = !['ideas', 'outline', 'next_sentence'].includes(mode);
  if (changesSummary.length === 0) {
    changesSummary.push(
      grammarCheck.hasErrors
        ? 'Applied grammar and punctuation polish while keeping your exact voice.'
        : 'Your original phrasing is already grammatically sound and clear.'
    );
  }

  return {
    mode,
    title: `${genre} — Writing Studio (${mode.replace(/_/g, ' ')})`,
    guidance:
      mode === 'ideas'
        ? `Explore "${topic || 'your topic'}" from 3 fresh angles: a vivid opening observation, one concrete example, and a personal takeaway.`
        : mode === 'outline'
          ? `Use this 4-step structure to organize your ${genre.toLowerCase()} clearly.`
          : mode === 'next_sentence'
            ? 'Choose a natural bridge sentence below to continue your paragraph smoothly.'
            : `Reviewed your ${genre.toLowerCase()} with ${tone.toLowerCase()} tone clarity while preserving your core voice.`,
    tamilTip: 'உங்கள் சொந்தக் கருத்தை எளிய, தெளிவான ஆங்கில வாக்கியங்களால் தொடங்கி, பின்னர் வலுவான சொற்களால் மெருகேற்றவும்.',
    outline: [
      `1. Opening hook introducing ${topic || 'the main idea'}`,
      '2. Clear supporting example or personal observation',
      '3. Key contrast, turning point, or reflection',
      '4. Memorable concluding thought',
    ],
    vocabularySuggestions: vocabSuggestions,
    improvedDraft: shouldReturnDraft ? improved : studentDraft || '',
    originalDraft: studentDraft || topic,
    toneApplied: tone,
    changesSummary,
    mistakeNotes: grammarCheck.errors.map((e) => `${e.originalSegment} → ${e.correctedSegment}: ${e.englishExplanation}`),
    nextSentenceOptions: [
      'What stood out most was how a small detail changed the entire outcome.',
      'Looking back, that moment taught a lesson that still applies today.',
      'As a result, every step forward felt clearer and more purposeful.',
    ],
    encouragement: 'Great effort! Clear writing begins with honest ideas and steady revision.',
  };
}

const TRAINER_CURATED_BANK: Partial<Record<TrainerCategory, { heading: string; description: string; items: TrainerItem[] }>> = {
  word_of_day: {
    heading: 'Word of the Day Spotlight',
    description: 'High-impact English words to learn deeply with pronunciation and bilingual usage.',
    items: [
      {
        title: 'Meticulous',
        subtitle: 'Precision & care',
        phonetic: 'muh-TIK-yuh-luhs',
        partOfSpeech: 'adjective',
        difficulty: 'Intermediate',
        englishMeaning: 'Showing great attention to every small detail.',
        tamilMeaning: 'மிக நுணுக்கமான மற்றும் கவனமான',
        usageComparison: 'Stronger and more formal than "careful".',
        examples: [
          'She kept meticulous notes during the chemistry experiment.',
          'His meticulous editing caught every spelling mistake.',
        ],
        practicePrompt: 'Fill in: The watchmaker was ____ with each tiny gear.',
        practiceAnswer: 'meticulous',
      },
      {
        title: 'Petrichor',
        subtitle: 'Nature & sensory beauty',
        phonetic: 'PEH-truh-kor',
        partOfSpeech: 'noun',
        difficulty: 'Advanced',
        englishMeaning: 'The pleasant earthy scent produced when rain falls on dry soil.',
        tamilMeaning: 'முதல் மழைக்குப் பிறகு வரும் மண் வாசனை',
        usageComparison: 'Literary & descriptive noun for rain aroma.',
        examples: ['We stepped onto the porch to breathe in the fresh petrichor.'],
        practicePrompt: 'What phenomenon creates petrichor?',
        practiceAnswer: 'Rain falling on dry warm earth.',
      },
      {
        title: 'Resilient',
        subtitle: 'Inner strength',
        phonetic: 'rih-ZIL-yuhnt',
        partOfSpeech: 'adjective',
        difficulty: 'Intermediate',
        englishMeaning: 'Able to recover quickly after difficulty or setbacks.',
        tamilMeaning: 'சவால்களிலிருந்து விரைந்து மீளும் திறன் கொண்ட',
        usageComparison: 'Focuses on bouncing back, unlike rigid "tough".',
        examples: ['Resilient learners treat mistakes as stepping stones.'],
        practicePrompt: 'Name a synonym for resilient:',
        practiceAnswer: 'adaptable / hardy / buoyant',
      },
      {
        title: 'Eloquent',
        subtitle: 'Clear & persuasive speech',
        phonetic: 'EL-uh-kwuhnt',
        partOfSpeech: 'adjective',
        difficulty: 'Intermediate',
        englishMeaning: 'Fluent, expressive, and persuasive in speaking or writing.',
        tamilMeaning: 'சொல்வளம் மிக்க மற்றும் மனதைக் கவரும் பேச்சுத் திறன் கொண்ட',
        usageComparison: 'Goes beyond "fluent" by adding emotional clarity.',
        examples: ['Her eloquent speech inspired every student in the hall.'],
        practicePrompt: 'True or false: Eloquent applies only to loud speeches.',
        practiceAnswer: 'False — quiet writing can also be deeply eloquent.',
      },
    ],
  },
  slang: {
    heading: 'Everyday & Modern Internet Slang',
    description: 'Understand natural casual expressions without mistaking them for formal academic English.',
    items: [
      {
        title: 'Low-key',
        subtitle: 'Casual understatement',
        phonetic: 'LOH-kee',
        partOfSpeech: 'adverb / adjective',
        difficulty: 'Beginner',
        englishMeaning: 'Quietly, modestly, or a little bit without making a big show.',
        tamilMeaning: 'அமைதியாக / சற்று அளவாக / உள்ளூர',
        usageComparison: 'Informal conversation/texting; in formal writing say "subtly" or "modestly".',
        examples: ['I was low-key nervous before presenting my project.'],
        practicePrompt: 'Formal replacement for "low-key excited":',
        practiceAnswer: 'quietly enthusiastic',
      },
      {
        title: 'Spot on',
        subtitle: 'Exact agreement',
        phonetic: 'SPOT-on',
        partOfSpeech: 'adjective / idiom',
        difficulty: 'Beginner',
        englishMeaning: 'Completely accurate and exact.',
        tamilMeaning: 'மிகத் துல்லியமான / நூற்றுக்கு நூறு சரியான',
        usageComparison: 'Friendly spoken praise; formal equivalent is "precise" or "accurate".',
        examples: ['Your pronunciation of "ephemeral" was spot on!'],
        practicePrompt: 'Use "spot on" to praise a friend’s answer.',
        practiceAnswer: 'Your answer to question three was spot on.',
      },
      {
        title: 'Wrap your head around',
        subtitle: 'Comprehension slang',
        phonetic: 'rap yur hed uh-ROWND',
        partOfSpeech: 'idiom',
        difficulty: 'Intermediate',
        englishMeaning: 'To understand or accept a surprising or complex idea.',
        tamilMeaning: 'சிக்கலான கருத்தை நன்கு புரிந்துகொள்ளுதல்',
        usageComparison: 'Everyday spoken English; academic equivalent: "grasp" or "comprehend".',
        examples: ['It took me a moment to wrap my head around English idioms.'],
        practicePrompt: 'Formal single-verb replacement:',
        practiceAnswer: 'comprehend / grasp',
      },
    ],
  },
  confused_words: {
    heading: 'Commonly Confused Words',
    description: 'Master subtle pairs that learners and writers frequently mix up.',
    items: [
      {
        title: 'Affect vs. Effect',
        subtitle: 'Action vs. Result',
        phonetic: 'uh-FEKT vs. ih-FEKT',
        partOfSpeech: 'verb / noun',
        difficulty: 'Intermediate',
        englishMeaning: '"Affect" (usually a verb) means to influence; "effect" (usually a noun) is the result.',
        tamilMeaning: 'Affect = பாதிப்பை ஏற்படுத்து (வினை); Effect = விளைவு / பயன் (பெயர்)',
        usageComparison: 'Memory cue: Affect = Action (Verb); Effect = End result (Noun).',
        examples: ['Rain affects our travel plans.', 'The positive effect of daily reading is clear.'],
        practicePrompt: 'Choose: Lack of sleep can ____ your focus.',
        practiceAnswer: 'affect',
      },
      {
        title: 'Complement vs. Compliment',
        subtitle: 'Complete vs. Praise',
        phonetic: 'KOM-pluh-muhnt vs. KOM-pluh-muhnt',
        partOfSpeech: 'verb / noun',
        difficulty: 'Intermediate',
        englishMeaning: '"Complement" (with an E) means to complete or pair well; "compliment" (with an I) is kind praise.',
        tamilMeaning: 'Complement = முழுமையாக்கும் இணை; Compliment = பாராட்டுச் சொல்',
        usageComparison: 'Remember: complemEnt = complEte; complIment = I praise.',
        examples: ['Good examples complement a clear definition.', 'Thank you for the kind compliment!'],
        practicePrompt: 'Choose: Her calm tone ____ed her clear argument.',
        practiceAnswer: 'complemented',
      },
      {
        title: 'Lose vs. Loose',
        subtitle: 'Misplace vs. Not Tight',
        phonetic: 'looz vs. loos',
        partOfSpeech: 'verb / adjective',
        difficulty: 'Beginner',
        englishMeaning: '"Lose" (with one O) means to misplace or fail to win; "loose" (two O’s) means not tight.',
        tamilMeaning: 'Lose = இழ / தொலை; Loose = தளர்வான',
        usageComparison: 'Remember: Loose has an extra "o" making it roomy and not tight.',
        examples: ['Do not lose your notebook.', 'The shoelace came loose.'],
        practicePrompt: 'Choose: Check your bag so you do not ____ your keys.',
        practiceAnswer: 'lose',
      },
    ],
  },
};

export function buildDeterministicTrainerTopic(
  category: TrainerCategory,
  level: StudentLevel,
  customFocus?: string
): TrainerCollectionResult {
  if (TRAINER_CURATED_BANK[category]) {
    const chosen = TRAINER_CURATED_BANK[category]!;
    return {
      category,
      heading: customFocus ? `${chosen.heading}: ${customFocus}` : chosen.heading,
      description: chosen.description,
      items: chosen.items,
    };
  }

  const categoryDifficulty: TrainerItem['difficulty'] =
    category === 'beginner' || category === 'daily_use' || category === 'everyday'
      ? 'Beginner'
      : category === 'advanced' || category === 'scientific' || category === 'literary'
        ? 'Advanced'
        : 'Intermediate';

  // Pick curated items filtered or ordered cleanly for the chosen category
  const matches = CURATED_BILINGUAL_LEXICON.filter((entry) => {
    if (category === 'descriptive_adjectives') return entry.pos.toLowerCase().includes('adjective');
    if (category === 'powerful_verbs') return entry.pos.toLowerCase().includes('verb');
    if (category === 'scientific') return ['petrichor', 'astronomer', 'entomologist', 'ephemeral', 'ubiquitous'].includes(entry.word);
    if (category === 'literary') return ['serene', 'melancholy', 'ephemeral', 'eloquent', 'wanderlust'].includes(entry.word);
    if (category === 'academic') return ['meticulous', 'ambiguous', 'conscientious', 'resilient', 'pragmatic'].includes(entry.word);
    if (category === 'affixes_roots') return Boolean((entry.prefixes && entry.prefixes.length) || (entry.suffixes && entry.suffixes.length) || (entry.wordRoots && entry.wordRoots.length));
    return true;
  });

  const pool = (matches.length >= 3 ? matches : CURATED_BILINGUAL_LEXICON).slice(0, 4);

  const items: TrainerItem[] = pool.map((entry) => ({
    title: entry.word.charAt(0).toUpperCase() + entry.word.slice(1),
    subtitle: `${entry.pos} · ${category.replace(/_/g, ' ')}`,
    phonetic: entry.phonetic || entry.ipa,
    partOfSpeech: entry.pos,
    difficulty: categoryDifficulty,
    englishMeaning: entry.def,
    tamilMeaning: entry.tamil,
    usageComparison:
      category === 'formal_informal'
        ? `Formal: Use "${entry.word}" in essays/reports. Informal alternative: ${entry.syns[0] || 'simple everyday phrasing'}.`
        : category === 'collocations' && entry.collocations?.length
          ? `Natural pairings: ${entry.collocations.slice(0, 3).join(' · ')}`
          : category === 'affixes_roots'
            ? `Roots: ${(entry.wordRoots || []).join(', ') || 'Classical root'} | Prefixes: ${(entry.prefixes || []).join(', ') || 'none'} | Suffixes: ${(entry.suffixes || []).join(', ') || 'none'}`
            : entry.commonMistakes || `Synonyms: ${entry.syns.slice(0, 3).join(', ')}`,
    examples: entry.examples.slice(0, 2).map((e) => e.sentence),
    practicePrompt: `Write or recall a sentence using "${entry.word}" (${entry.def.slice(0, 60)}...).`,
    practiceAnswer: entry.examples[0]?.sentence || `Use "${entry.word}" naturally in context.`,
  }));

  const label = category.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    category,
    heading: customFocus ? `${label} Focus: ${customFocus}` : `${label} Builder`,
    description: `Curated ${level}-friendly vocabulary set for ${label.toLowerCase()} mastery.`,
    items,
  };
}

export function buildDeterministicConnectionGraph(
  centerWord: string,
  datamuseHints: { synonyms: string[]; antonyms: string[]; related: string[] }
): WordConnectionGraph {
  const lower = centerWord.trim().toLowerCase();
  const curated = TAMIL_LEXICON_MAP.get(lower);
  const nodes: WordConnectionNode[] = [];
  const seen = new Set<string>([lower]);

  const pushNode = (word: string, relation: WordConnectionNode['relation'], note: string) => {
    const clean = word.trim();
    if (!clean || seen.has(clean.toLowerCase())) return;
    seen.add(clean.toLowerCase());
    const hit = TAMIL_LEXICON_MAP.get(clean.toLowerCase());
    nodes.push({
      id: `${relation}-${clean.toLowerCase()}`,
      word: clean,
      relation,
      tamil: hit?.tamil || '',
      note,
    });
  };

  for (const s of [...(curated?.syns || []), ...datamuseHints.synonyms].slice(0, 4)) {
    pushNode(s, 'synonym', `Similar meaning to "${centerWord}" — check context before swapping.`);
  }
  for (const a of [...(curated?.ants || []), ...datamuseHints.antonyms].slice(0, 3)) {
    pushNode(a, 'antonym', `Contrasting meaning opposite to "${centerWord}".`);
  }
  for (const f of curated?.wordFamily || []) {
    pushNode(f.form, 'family', `${f.partOfSpeech}: ${f.meaning}`);
  }
  for (const root of curated?.wordRoots || []) {
    pushNode(root, 'root', `Historical root element carrying core meaning.`);
  }
  for (const pre of curated?.prefixes || []) {
    pushNode(pre, 'prefix', `Prefix pattern helping unlock related words.`);
  }
  for (const suf of curated?.suffixes || []) {
    pushNode(suf, 'suffix', `Suffix pattern shaping part of speech.`);
  }
  for (const r of datamuseHints.related.slice(0, 4)) {
    pushNode(r, 'related', `Frequently appears in the same topic or idea cluster.`);
  }

  return {
    centerWord,
    centerTamil: curated?.tamil || '',
    centerMeaning: curated?.def || `Exploring word family, synonyms, opposites, and roots for "${centerWord}".`,
    rootInfo: curated?.etymology || 'Root origin gathered from verified morphological patterns.',
    nodes: nodes.slice(0, 14),
  };
}

export function buildDeterministicWordComparison(words: string[]): WordComparisonResult {
  const rows = words.map((w) => {
    const c = TAMIL_LEXICON_MAP.get(w.trim().toLowerCase());
    return {
      word: w,
      phonetic: c?.ipa || c?.phonetic || '',
      intensity: 'Context-dependent',
      formality: 'General to Formal',
      bestContext: c?.def || `Use "${w}" when its specific nuance fits your sentence best.`,
      tamilMeaning: c?.tamil || `"${w}"`,
      nuance: c?.commonMistakes || c?.def || `Distinct nuance in tone and emphasis.`,
      example: c?.examples?.[0]?.sentence || `She chose the word "${w}" intentionally in her essay.`,
    };
  });
  return {
    words,
    areExactSynonyms: false,
    overview: `${words.join(' and ')} are connected in meaning, yet each highlights a distinct tone, strength, or situation.`,
    tamilExplanation: rows.map((r) => `${r.word}: ${r.tamilMeaning}`).join(' · '),
    comparisonTable: rows,
    similarities: [`Both express related shades of the same broad concept.`],
    keyDifferences: rows.map((r) => `${r.word}: ${r.bestContext}`),
  };
}

export function buildDeterministicEnhanceInsight(
  mode: WordEnhanceMode,
  input: string
): WordEnhanceResult {
  const clean = input.trim();
  const low = clean.toLowerCase();
  const c = TAMIL_LEXICON_MAP.get(low);

  let curatedAlternatives: WordEnhanceResult['alternatives'] | null = null;
  let rewritten = mode === 'sound_better'
    ? `${clean.charAt(0).toUpperCase()}${clean.slice(1).replace(/\bvery good\b/gi, 'exceptional')}`
    : undefined;
  let summary = c?.def || `Linguistic insight and expression upgrade for "${clean}".`;
  let tamilSummary = c?.tamilSimpleExplanation || c?.tamil || `"${clean}" என்பதற்கான சொல் மேம்பாடு.`;

  if (/\b(nervous|anxious|uneasy|worried|butterflies)\b/.test(low)) {
    summary = 'Natural everyday, polite, and expressive ways to express feeling nervous depending on the situation.';
    tamilSummary = 'பதற்றம் அல்லது தயக்க உணர்வை சூழலுக்கு ஏற்ப இயல்பாகவும் தெளிவாகவும் வெளிப்படுத்தும் ஆங்கில மாற்றுகள்.';
    rewritten = 'I feel a bit anxious before my presentation, so I am taking a steady breath.';
    curatedAlternatives = [
      {
        word: 'anxious',
        intensity: 'Moderate–High',
        tone: 'Natural & Clear',
        tamilMeaning: 'கவலையும் பதற்றமும் கொண்ட',
        whenToUse: 'Everyday & professional speech when worried about an upcoming result.',
        example: 'I feel slightly anxious before the interview begins.',
      },
      {
        word: 'apprehensive',
        intensity: 'Thoughtful',
        tone: 'Polite / Formal',
        tamilMeaning: 'தயக்கத்துடன் கூடிய அச்சம்',
        whenToUse: 'Academic or workplace situations expressing cautious hesitation.',
        example: 'She was apprehensive about speaking in front of the large panel.',
      },
      {
        word: 'on edge',
        intensity: 'Conversational',
        tone: 'Everyday Idiom',
        tamilMeaning: 'மன அமைதியற்ற / படபடப்பான',
        whenToUse: 'Casual conversation when tension makes it hard to relax.',
        example: 'Everyone felt a little on edge waiting for the exam results.',
      },
      {
        word: 'jittery',
        intensity: 'Light–Playful',
        tone: 'Conversational',
        tamilMeaning: 'சிறு நடுக்கமும் உற்சாகப் பதற்றமும் உள்ள',
        whenToUse: 'Friendly everyday talk right before a stage talk, game, or coffee.',
        example: 'My hands felt jittery right before my name was called.',
      },
    ];
  } else if (/\b(tired|exhausted|sleepy|fatigue)\b/.test(low)) {
    summary = 'Clear ways to express tiredness from mild fatigue to complete exhaustion.';
    tamilSummary = 'களைப்பை இயல்பாகவும் மென்மையாகவும் அல்லது வலுவாகவும் கூறும் ஆங்கில வெளிப்பாடுகள்.';
    rewritten = 'I am feeling completely drained after today’s schedule.';
    curatedAlternatives = [
      {
        word: 'exhausted',
        intensity: 'Strong',
        tone: 'Natural Everyday',
        tamilMeaning: 'முற்றிலும் சோர்வடைந்த',
        whenToUse: 'When your energy is completely spent after heavy effort.',
        example: 'After studying all afternoon, I felt completely exhausted.',
      },
      {
        word: 'fatigued',
        intensity: 'Moderate–Formal',
        tone: 'Professional / Medical',
        tamilMeaning: 'உடல் மற்றும் மனச் சோர்வுற்ற',
        whenToUse: 'Work reports or health discussions.',
        example: 'Long screen hours left the team mentally fatigued.',
      },
      {
        word: 'drained',
        intensity: 'Expressive',
        tone: 'Conversational',
        tamilMeaning: 'ஆற்றல் முற்றிலும் வடிந்த',
        whenToUse: 'Mental or emotional tiredness after intense conversation.',
        example: 'I feel emotionally drained after the long meeting.',
      },
    ];
  } else if (/\b(sorry|apologize|apology|forgive)\b/.test(low)) {
    summary = 'Polite, sincere, and professional ways to apologize cleanly in English.';
    tamilSummary = 'மன்னிப்பை பணிவாகவும் நாகரிகமாகவும் தெரிவிக்கும் ஆங்கில வாக்கிய மாற்றுகள்.';
    rewritten = 'I sincerely apologize for the delay and appreciate your patience.';
    curatedAlternatives = [
      {
        word: 'I sincerely apologize',
        intensity: 'Sincere',
        tone: 'Formal & Respectful',
        tamilMeaning: 'மனமார்ந்த மன்னிப்பு கேட்டுக்கொள்கிறேன்',
        whenToUse: 'Emails, teachers, managers, or clients.',
        example: 'I sincerely apologize for the confusion in my earlier message.',
      },
      {
        word: 'Please accept my apologies',
        intensity: 'High Politeness',
        tone: 'Official / Written',
        tamilMeaning: 'தயவுசெய்து என் மன்னிப்பை ஏற்றுக்கொள்ளுங்கள்',
        whenToUse: 'Formal correspondence or written apologies.',
        example: 'Please accept my apologies for arriving late to the session.',
      },
      {
        word: 'My apologies for the inconvenience',
        intensity: 'Balanced',
        tone: 'Workplace',
        tamilMeaning: 'ஏற்பட்ட சிரமத்திற்கு மன்னிக்கவும்',
        whenToUse: 'Customer support, colleagues, or team updates.',
        example: 'My apologies for the inconvenience caused by the schedule change.',
      },
    ];
  } else if (/\b(happy|glad|excited|joyful)\b/.test(low)) {
    summary = 'Expressive alternatives to express joy clearly across casual and formal contexts.';
    tamilSummary = 'மகிழ்ச்சியை சூழலுக்கு ஏற்ப நுட்பமாக வெளிப்படுத்தும் ஆங்கில சொற்கள்.';
    rewritten = 'I am genuinely delighted to hear this wonderful news.';
    curatedAlternatives = [
      {
        word: 'delighted',
        intensity: 'Warm',
        tone: 'Polite & Natural',
        tamilMeaning: 'அகமகிழ்ந்த',
        whenToUse: 'Gracious spoken or written pleasure.',
        example: 'We are delighted to welcome you to the seminar.',
      },
      {
        word: 'elated',
        intensity: 'High',
        tone: 'Expressive',
        tamilMeaning: 'மிகுந்த உற்சாக மகிழ்ச்சியுள்ள',
        whenToUse: 'Describing strong joy after success or good news.',
        example: 'She felt elated when her scholarship was approved.',
      },
      {
        word: 'overjoyed',
        intensity: 'Very Strong',
        tone: 'Warm & Personal',
        tamilMeaning: 'மட்டற்ற மகிழ்ச்சியடைந்த',
        whenToUse: 'Family or personal celebrations.',
        example: 'Her parents were overjoyed at her graduation.',
      },
    ];
  }

  return {
    mode,
    title: `${mode.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())} — ${clean}`,
    summary,
    tamilSummary,
    wordDna:
      mode === 'dna'
        ? {
            root: (c?.wordRoots || [])[0] || clean,
            prefix: (c?.prefixes || [])[0] || 'None',
            suffix: (c?.suffixes || [])[0] || 'None',
            origin: c?.etymology || 'Standard English formation',
            family: (c?.wordFamily || []).map((f) => f.form),
          }
        : undefined,
    alternatives: curatedAlternatives || [
      {
        word: c?.syns?.[0] || 'thoughtful',
        intensity: 'Balanced',
        tone: 'Natural',
        tamilMeaning: c?.tamil || 'பொருத்தமான சொல்',
        whenToUse: 'Clear everyday & academic expression',
        example: c?.examples?.[0]?.sentence || `This offers a clear alternative for "${clean}".`,
      },
    ],
    rewrittenSentence: rewritten,
  };
}

function splitCleanSentences(text: string): string[] {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [text.trim()];
}

export function buildDeterministicReadingPassage(options: {
  level: StudentLevel;
  genre: string;
  customText?: string;
  topic?: string;
}): ReadingPassageResult {
  const cleanTopic = (options.topic || 'Curiosity & Careful Observation').trim();
  const levelMap: Record<StudentLevel, ReadingPassageResult['level']> = {
    beginner: 'beginner',
    elementary: 'elementary',
    intermediate: 'intermediate',
    'upper-intermediate': 'upper-intermediate',
    advanced: 'advanced',
    expert: 'advanced',
  };
  const resolvedLevel = levelMap[options.level] || 'intermediate';

  const passage = options.customText?.trim()
    ? options.customText.trim()
    : `${cleanTopic} shapes how careful learners understand new ideas every single day. Instead of rushing through unfamiliar material, observant readers pause to examine context clues, connect related concepts, and question how details support the main claim. When students practice deliberate attention across short passages, complicated sentences gradually reveal clear structure and purpose. Even modest daily effort builds lasting confidence, sharper comprehension, and thoughtful expression in both academic study and everyday conversation.`;

  const words = passage.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const readingTimeMinutes = Math.max(1, Math.round(wordCount / 140));

  const candidateVocab = [
    { word: 'observant', meaning: 'Quick to notice important details carefully.', tamilMeaning: 'கூர்ந்து கவனிக்கும் திறன் கொண்ட' },
    { word: 'context', meaning: 'The surrounding words or situation that clarify meaning.', tamilMeaning: 'சூழல் / பொருள் விளக்கும் பின்னணி' },
    { word: 'deliberate', meaning: 'Done thoughtfully and intentionally rather than hastily.', tamilMeaning: 'சிந்தித்துத் திட்டமிட்டுச் செய்யப்படும்' },
    { word: 'comprehension', meaning: 'The ability to understand written or spoken ideas clearly.', tamilMeaning: 'பொருள் புரிந்துகொள்ளும் திறன்' },
  ];

  // Ensure every returned keyVocabulary word literally appears in passage
  let keyVocabulary = candidateVocab.filter((item) =>
    new RegExp(`\\b${item.word}\\b`, 'i').test(passage)
  );
  if (keyVocabulary.length < 3) {
    const stop = new Set(['about', 'after', 'every', 'there', 'their', 'which', 'would', 'could', 'these', 'those', 'through', 'while', 'where']);
    const extracted = Array.from(
      new Set(
        passage
          .toLowerCase()
          .replace(/[^a-z\s]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 6 && !stop.has(w))
      )
    );
    for (const token of extracted) {
      if (keyVocabulary.length >= 4) break;
      if (keyVocabulary.some((k) => k.word.toLowerCase() === token)) continue;
      const lex = TAMIL_LEXICON_MAP.get(token);
      keyVocabulary.push({
        word: token,
        meaning: lex?.def || `Key term used in this passage ("${token}").`,
        tamilMeaning: lex?.tamil || `"${token}" (பத்தியில் வரும் முக்கியச் சொல்)`,
      });
    }
  }

  const firstSentence = splitCleanSentences(passage)[0] || passage;
  const focusWord = keyVocabulary[0]?.word || 'careful';

  return {
    title: options.customText ? 'Custom Reading Study' : `${cleanTopic}: Guided Reading`,
    level: resolvedLevel,
    genre: options.genre || 'informative article',
    passage,
    wordCount,
    readingTimeMinutes,
    keyVocabulary: keyVocabulary.slice(0, 4),
    questions: [
      {
        id: 'q1',
        category: 'Main idea',
        question: 'What is the central focus of this passage?',
        options: [
          'How careful, attentive reading strengthens understanding over time.',
          'Why dictionaries should never be opened while studying.',
          'How memorizing random letters replaces reading comprehension.',
          'Why rushing through long books guarantees fluency.',
        ],
        correctIndex: 0,
        correctExplanation: 'The passage centers on attentive, context-guided reading and gradual comprehension growth.',
        incorrectReasons: [
          'This option captures the core message.',
          'The passage encourages careful context analysis rather than skipping tools.',
          'Random memorization contradicts the passage.',
          'The text advises pausing to inspect details rather than rushing.',
        ],
        tamilExplanation: 'கூர்ந்து கவனித்து, சூழலைப் புரிந்து படிப்பது ஆழ்ந்த புரிதலை வளர்க்கிறது என்பதே மையக் கருத்து.',
      },
      {
        id: 'q2',
        category: 'Supporting details',
        question: 'According to the opening ideas in the passage, what supports clear understanding?',
        options: [
          'Ignoring unfamiliar words completely.',
          'Examining context and connecting related ideas carefully.',
          'Reading only one sentence per month.',
          'Skipping punctuation marks.',
        ],
        correctIndex: 1,
        correctExplanation: `Supported directly by the opening context: "${firstSentence.slice(0, 110)}..."`,
        incorrectReasons: [
          'Ignoring unfamiliar ideas is never recommended.',
          'Directly supported by the passage.',
          'Consistent regular reading is emphasized, not once a month.',
          'Structure and punctuation help reveal meaning.',
        ],
        tamilExplanation: 'சூழல் குறிப்புகளையும் தொடர்புடைய கருத்துகளையும் இணைத்துப் பார்ப்பது புரிதலைத் தெளிவாக்கும்.',
      },
      {
        id: 'q3',
        category: 'Vocabulary in context',
        question: `In this passage, which best describes the role of the word "${focusWord}"?`,
        options: [
          keyVocabulary[0]?.meaning || 'Carrying a key descriptive idea inside the passage.',
          'A mathematical symbol used in equations.',
          'An unrelated historical date.',
          'A brand name.',
        ],
        correctIndex: 0,
        correctExplanation: `"${focusWord}" contributes the key sense: ${keyVocabulary[0]?.meaning || 'central meaning in context.'}`,
        incorrectReasons: [
          'Correct contextual meaning.',
          'Not a mathematical symbol here.',
          'Not a historical date.',
          'Not a proper brand name.',
        ],
        tamilExplanation: `"${focusWord}" என்ற சொல் இந்தப் பத்தியில் அதன் இயல்பான பொருளில் தெளிவாகப் பயன்படுகிறது.`,
      },
      {
        id: 'q4',
        category: 'Inference',
        question: 'What can a reader reasonably infer from the passage?',
        options: [
          'Steady patient attention makes complex English easier to unpack.',
          'Difficult sentences can only be understood by native speakers.',
          'Effort has no effect on language confidence.',
          'Short passages contain no useful structure.',
        ],
        correctIndex: 0,
        correctExplanation: 'The passage implies that deliberate daily engagement gradually makes complex ideas clear.',
        incorrectReasons: [
          'Directly supported inference.',
          'Learners of any background benefit from careful reading.',
          'The passage notes steady effort builds confidence.',
          'Short passages specifically highlight structure clearly.',
        ],
        tamilExplanation: 'பொறுமையுடன் தொடர்ந்து வாசித்தால் கடினமான ஆங்கில வாக்கியங்களும் எளிதாகப் புரியும்.',
      },
      {
        id: 'q5',
        category: "Author's purpose",
        question: 'Why did the author write this passage?',
        options: [
          'To encourage practical, thoughtful reading habits for learners.',
          'To discourage people from asking questions.',
          'To sell electronic devices.',
          'To list historical battles.',
        ],
        correctIndex: 0,
        correctExplanation: 'The tone is encouraging and instructional, aimed at building practical reading skills.',
        incorrectReasons: [
          'Matches the author’s clear educational purpose.',
          'The passage actually encourages questioning how details connect.',
          'No products are promoted.',
          'History/battles are unrelated.',
        ],
        tamilExplanation: 'மாணவர்களிடம் தெளிவான, சிந்தனையுள்ள வாசிப்புப் பழக்கத்தை ஊக்குவிப்பதே ஆசிரியரின் நோக்கம்.',
      },
    ],
  };
}

export function buildDeterministicParagraphDecode(
  paragraph: string,
  level: StudentLevel
): ParagraphDecodeResult {
  const clean = normalizeSentenceSpacing(paragraph);
  const rawSentences = splitCleanSentences(clean);
  const sentences = rawSentences.map((orig, index) => {
    const svo = buildDeterministicSVOAnalysis(orig, level);
    const hardWords = Array.from(
      new Set(
        orig
          .toLowerCase()
          .replace(/[^a-z\s]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 7)
      )
    )
      .slice(0, 3)
      .map((w) => {
        const lex = TAMIL_LEXICON_MAP.get(w);
        return {
          word: w,
          meaning: lex?.def || `Important descriptive word ("${w}") in this sentence.`,
          tamilMeaning: lex?.tamil || `"${w}" (சூழல் சார்ந்த முக்கியச் சொல்)`,
        };
      });

    return {
      index: index + 1,
      original: orig,
      simpleEnglish: svo.correctedSentence || orig,
      tamilMeaning: svo.tamilBreakdown.fullMeaningTamil,
      difficultVocabulary: hardWords,
      grammarStructure: `${svo.pattern} · ${svo.tense}`,
      sentencePattern: `${svo.pattern} (Subject: ${svo.components.subject}, Verb: ${svo.components.mainVerb || 'verb'})`,
      mainIdea: `Explains: ${svo.components.subject} → ${svo.predicate || orig.slice(0, 60)}.`,
      connectors: svo.components.conjunctions,
      contextualInterpretation: svo.structureExplanation,
    };
  });

  const firstSummary = sentences[0]?.original || clean;
  return {
    summary: `This paragraph presents ${sentences.length} connected idea${sentences.length === 1 ? '' : 's'}, centered on: ${firstSummary}`,
    tamilSummary: `இந்தப் பத்தி ${sentences.length} வாக்கியங்களில் மையக் கருத்தைத் தெளிவாக விளக்குகிறது: ${firstSummary}`,
    centralTheme: 'Clear progression from main claim to supporting detail.',
    keyArguments: sentences.slice(0, 3).map((s) => s.original),
    importantFacts: sentences.slice(0, 3).map((s) => `${s.sentencePattern}`),
    authorIntention: 'To inform the reader clearly step-by-step.',
    inference: 'Understanding each clause separately reveals how the paragraph builds its point.',
    difficultExpressions: sentences.flatMap((s) =>
      s.difficultVocabulary.map((v) => ({
        expression: v.word,
        meaning: v.meaning,
        tamilMeaning: v.tamilMeaning,
      }))
    ).slice(0, 5),
    sentences,
  };
}

export function buildDeterministicSentenceBuild(
  components: {
    subject?: string;
    verb?: string;
    object?: string;
    adjective?: string;
    adverb?: string;
    time?: string;
    place?: string;
    freeText?: string;
  },
  level: StudentLevel
): SentenceBuilderResult {
  if (components.freeText?.trim()) {
    const g = runDeterministicGrammarCheck(components.freeText.trim(), 'improve', level);
    const basic = g.corrected;
    return {
      basicSentence: basic,
      expandedSentence: `${basic.replace(/[.!?]+$/, '')}, carefully expressing the idea with clarity.`,
      advancedSentence: `Thoughtfully framed, ${basic.charAt(0).toLowerCase()}${basic.slice(1)}`,
      tamilTranslation: `"${basic}" — தெளிவான ஆங்கில வாக்கிய அமைப்பு.`,
      grammarAnalysis: g.overallSummary,
      wordOrderNote: 'English normally places Subject + Verb + Object before Place and Time expressions.',
      tamilWordOrderNote: 'ஆங்கிலத்தில் பொதுவாக எழுவாய் + வினைச்சொல் + செயப்படுபொருள் என்ற வரிசையில் சொற்கள் அமையும்.',
      isGrammaticalInput: !g.hasErrors,
      inputFeedback: g.overallSummary,
    };
  }

  const subj = (components.subject || 'The student').trim();
  const verb = (components.verb || 'writes').trim();
  const adj = components.adjective?.trim();
  const objRaw = (components.object || 'notes').trim();
  const objPhrase = adj ? `${adj} ${objRaw}` : objRaw;
  const adv = components.adverb?.trim();
  const place = components.place?.trim();
  const time = components.time?.trim();

  const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const basicSentence = `${cap(subj)} ${verb} ${objRaw}.`.replace(/\s+/g, ' ');
  const expandedParts = [cap(subj), adv, verb, objPhrase, place, time].filter(Boolean);
  const expandedSentence = `${expandedParts.join(' ').replace(/\s+/g, ' ').trim()}.`;
  const advancedSentence = `With focus, ${subj.toLowerCase()} ${adv || 'thoughtfully'} ${verb} ${objPhrase}${place ? ` ${place}` : ''}${time ? ` ${time}` : ''}.`.replace(/\s+/g, ' ');

  return {
    basicSentence,
    expandedSentence,
    advancedSentence,
    tamilTranslation: `"${expandedSentence}" — (${subj} · ${verb} · ${objPhrase}) என்ற அமைப்பில் உருவான வாக்கியம்.`,
    grammarAnalysis: `Core Subject ("${subj}") performs the verb ("${verb}") followed naturally by "${objPhrase}".`,
    wordOrderNote: 'Standard English order follows: Subject → Adverb/Verb → Adjective + Object → Place → Time.',
    tamilWordOrderNote: 'ஆங்கில வாக்கிய வரிசை: எழுவாய் → வினை → பெயரடை + செயப்படுபொருள் → இடம் → நேரம்.',
    isGrammaticalInput: true,
    inputFeedback: 'Well-structured English word order built cleanly from your chosen parts.',
  };
}

