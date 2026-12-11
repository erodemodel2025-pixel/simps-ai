import type {
  AssistantDepth,
  AssistantIntent,
  LearningAssistantResponse,
  LearningProfile,
  MascotCharacterId,
  StudentLevel,
} from '../../src/shared/types.ts';
import {
  analyzeSVO,
  assistWriting,
  compareWords,
  correctGrammar,
  enhanceWordInsight,
  isAiQuotaAvailable,
} from '../geminiService.ts';
import { runSmartExploreSearch } from '../smartExplorerService.ts';
import { hasTamilCharacters } from '../validation.ts';
import { analyzeWordPronunciationAsync } from './pronunciationAgent.ts';
import { generateLearningRecommendations } from './recommendationAgent.ts';
import { weaveVocabularyStory } from './storyAgent.ts';

function detectRequestedDepth(query: string, profile?: LearningProfile): AssistantDepth {
  const lower = query.toLowerCase();
  if (/(like i('| a)m a beginner|in simple words|for kids|very simply|easy explanation)/i.test(lower)) {
    return 'simple';
  }
  if (/(academic|in deep detail|advanced nuance|linguistic detail|c1|c2)/i.test(lower)) {
    return 'advanced';
  }
  return profile?.complexity || 'detailed';
}

export function classifyAssistantIntent(query: string): AssistantIntent {
  const q = query.trim();
  const lower = q.toLowerCase();

  if (/(what should i learn|recommend|suggest words|study plan|next word)/i.test(lower)) {
    return 'recommendations';
  }
  if (/(pronounce|pronunciation|syllable|stress|silent letter|how do you say|how to say)/i.test(lower)) {
    return 'pronunciation';
  }
  if (/(in a story|write a story|create a story|teach .* story|make a story|dialogue with)/i.test(lower)) {
    return 'story';
  }
  if (/(subject\s*verb\s*object|\bsvo\b|sentence structure|break down this sentence|parts of speech in)/i.test(lower)) {
    return 'sentence_analysis';
  }
  if (/(fix|correct grammar|check my grammar|is this sentence correct|grammatically)/i.test(lower)) {
    return 'grammar';
  }
  if (
    /(better words?|suggest better|upgrade this|upgrade|sound more professional|replace .* with|writing upgrade|stronger way to say|make this sound better|more vivid words?|improve this sentence|rephrase)/i.test(
      lower
    )
  ) {
    return 'writing_upgrade';
  }
  if (/\b(vs|versus|difference between|compare)\b/i.test(lower)) {
    return 'comparison';
  }
  if (hasTamilCharacters(q) || /\bin tamil\b|\btamil meaning\b|\btamil explanation\b/i.test(lower)) {
    return 'tamil';
  }
  return 'vocabulary';
}

function extractComparisonPair(query: string): [string, string] | null {
  const betweenMatch = query.match(
    /(?:difference between|compare)\s+["']?([a-zA-Z-]+)["']?\s+(?:and|with|vs\.?|versus|&)\s+["']?([a-zA-Z-]+)["']?/i
  );
  if (betweenMatch) return [betweenMatch[1], betweenMatch[2]];

  const vsMatch = query.match(/["']?([a-zA-Z-]+)["']?\s+(?:vs\.?|versus)\s+["']?([a-zA-Z-]+)["']?/i);
  if (vsMatch) return [vsMatch[1], vsMatch[2]];

  return null;
}

function extractTargetWordsFromPrompt(query: string): string[] {
  const cleaned = query
    .replace(
      /(teach me|explain|what does|what is the|what is|define|definition of|tell me about|mean|means|how do you pronounce|how to pronounce|pronunciation of|say|in a story|write a story using|write a story with|create a story|in tamil|tamil meaning of|tamil meaning|meaning of|difference between|compare|please|can you|for me|like i am a beginner|like i'm a beginner|in simple words|very simply)/gi,
      ' '
    )
    .replace(/[?"'.,!:;]/g, ' ')
    .trim();

  const words = cleaned
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => /^[a-zA-Z-]{2,28}$/.test(w))
    .filter((w) => !['and', 'the', 'with', 'for', 'into', 'from', 'vs', 'versus', 'or', 'word', 'words'].includes(w.toLowerCase()));

  return Array.from(new Set(words));
}

function extractQuotedOrTrailingText(query: string, stripPrefixes: RegExp): string {
  const quoted = query.match(/["“']([^"”']{4,})["”']/);
  if (quoted?.[1]) return quoted[1].trim();
  return query.replace(stripPrefixes, '').replace(/^[:\s-]+/, '').trim() || query.trim();
}

export async function askLearningAssistant(input: {
  query: string;
  level: StudentLevel;
  profile?: LearningProfile;
  recentWords?: string[];
  recentQuestions?: string[];
}): Promise<LearningAssistantResponse> {
  const query = input.query.trim();
  const level = input.profile?.level || input.level || 'intermediate';
  const depth = detectRequestedDepth(query, input.profile);
  const intent = classifyAssistantIntent(query);

  // 1. Pronunciation Tutor Route
  if (intent === 'pronunciation') {
    const candidates = extractTargetWordsFromPrompt(query);
    const targetWord = candidates[0] || query.split(/\s+/).pop()?.replace(/[^a-zA-Z-]/g, '') || 'meticulous';
    const dossier = await analyzeWordPronunciationAsync(targetWord);

    return {
      query,
      intent,
      depth,
      leadMascot: 'pronunciation_master',
      leadExpression: 'explaining',
      leadPose: 'teaching',
      mascotHeadline: `Pronouncing "${dossier.word}" step by step`,
      mascotIntro: `Listen closely to the stressed beat: ${dossier.syllableDisplay}. Follow my mouth and tongue tips below!`,
      directAnswer: `"${dossier.word}" is pronounced ${dossier.simplePhoneticGuide} (${dossier.ipa}). ${dossier.stressExplanation}`,
      tamilSummary: `தமிழில் தோராய உச்சரிப்பு: ${dossier.tamilApproximation}. துல்லிய ஒலிக்கு ஆங்கில ஆடியோவைக் கேட்கவும்.`,
      pronunciationCard: dossier,
      recommendations: generateLearningRecommendations({
        ...input,
        intent,
        currentWord: dossier.word,
      }),
      followUpPrompts: [
        `What does ${dossier.word} mean?`,
        `Teach me ${dossier.word} in a story`,
        `What is the Tamil meaning of ${dossier.word}?`,
      ],
    };
  }

  // 2. Story Teaching Route
  if (intent === 'story') {
    const candidates = extractTargetWordsFromPrompt(query);
    const words =
      candidates.length > 0
        ? candidates.slice(0, 6)
        : (input.recentWords || []).slice(0, 3).length > 0
          ? (input.recentWords || []).slice(0, 3)
          : ['petrichor', 'serene', 'ephemeral'];

    const story = await weaveVocabularyStory({
      words,
      format: 'auto',
      depth,
      level,
    });

    return {
      query,
      intent,
      depth,
      leadMascot: 'story_weaver',
      leadExpression: 'excited',
      leadPose: 'reading',
      mascotHeadline: story.title,
      mascotIntro: `I wove ${words.join(', ')} into an illustrated 3-scene story so every word makes sense naturally.`,
      directAnswer: story.summary,
      tamilSummary: story.tamilSummary,
      storyCard: story,
      recommendations: generateLearningRecommendations({
        ...input,
        intent,
        currentWord: words[0],
      }),
      followUpPrompts: [
        `How do I pronounce ${words[0]}?`,
        `Show me synonyms for ${words[0]}`,
        `Give me another story with meticulous and resilient`,
      ],
    };
  }

  // 3. Grammar Checker Route
  if (intent === 'grammar') {
    const sentence = extractQuotedOrTrailingText(
      query,
      /^(please\s+)?(fix|correct grammar|correct|check my grammar|check grammar|is this sentence correct)\s*(for|in|of)?/i
    );

    let grammarCard;
    try {
      grammarCard = await correctGrammar(sentence, depth === 'simple' ? 'correct' : 'explain', level);
    } catch {
      // Deterministic gentle fallback if AI key or quota unavailable
      const fixed = sentence
        .replace(/\bdidn't went\b/gi, "didn't go")
        .replace(/\bhe don't\b/gi, "he doesn't")
        .replace(/\bshe don't\b/gi, "she doesn't")
        .replace(/\bi am go\b/gi, 'I am going');
      const changed = fixed !== sentence;
      grammarCard = {
        original: sentence,
        corrected: fixed,
        mode: 'explain' as const,
        hasErrors: changed,
        errors: changed
          ? [
              {
                originalSegment: sentence,
                correctedSegment: fixed,
                category: 'Grammar' as const,
                rule: 'Use base verb after "did not / didn\'t" and match third-person singular "does not".',
                englishExplanation: 'After auxiliary "did" or "does", keep the main verb in its base dictionary form.',
                tamilExplanation: '"did" அல்லது "does" துணை வினைச்சொல்லுக்குப் பிறகு மூல வினைச்சொல்லை மட்டுமே பயன்படுத்த வேண்டும்.',
              },
            ]
          : [],
        overallSummary: changed
          ? 'Corrected verb agreement and auxiliary tense cleanly while keeping your original meaning.'
          : 'Your sentence structure looks clear! Try testing more complex sentences in Word Lab > Grammar Coach.',
        overallTamilExplanation: 'வாக்கியத்தின் பொருள் மாறாமல் இலக்கணத் தெளிவு சரிபார்க்கப்பட்டது.',
        additionalExample: fixed,
        meaningPreservedNote: 'Original learner meaning preserved.',
      };
    }

    return {
      query,
      intent,
      depth,
      leadMascot: 'grammar_guardian',
      leadExpression: grammarCard.hasErrors ? 'explaining' : 'happy',
      leadPose: 'teaching',
      mascotHeadline: grammarCard.hasErrors ? 'Let us polish that sentence together!' : 'Your sentence looks natural!',
      mascotIntro: grammarCard.overallSummary,
      directAnswer: `Corrected sentence: "${grammarCard.corrected}"`,
      tamilSummary: grammarCard.overallTamilExplanation,
      grammarCard,
      recommendations: generateLearningRecommendations({ ...input, intent }),
      followUpPrompts: [
        `Break down "${grammarCard.corrected}" into Subject-Verb-Object`,
        `Make "${grammarCard.corrected}" sound more professional`,
        'Compare affect vs effect',
      ],
    };
  }

  // 4. Sentence Structure (SVO) Analysis Route
  if (intent === 'sentence_analysis') {
    const sentence = extractQuotedOrTrailingText(
      query,
      /^(please\s+)?(break down this sentence|analyze|svo of|sentence structure of|parts of speech in)/i
    );

    let svoCard;
    try {
      svoCard = await analyzeSVO(sentence, level);
    } catch {
      const words = sentence.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean);
      svoCard = {
        sentence,
        pattern: 'SVO' as const,
        patternDescription: 'Subject + Verb + Object / Complement flow',
        hasObject: words.length >= 3,
        noObjectReason: words.length < 3 ? 'Short clause without a separate direct object.' : '',
        tense: 'Simple statement',
        sentenceType: 'Declarative',
        tokens: words.map((w, i) => ({
          text: w,
          role: i === 0 ? ('subject' as const) : i === 1 ? ('main_verb' as const) : ('object' as const),
          label: i === 0 ? 'Subject' : i === 1 ? 'Verb' : 'Phrase / Object',
          tamilLabel: i === 0 ? 'எழுவாய்' : i === 1 ? 'பயனிலை' : 'செயப்படுபொருள்',
        })),
        components: {
          subject: words[0] || '',
          helpingVerb: '',
          mainVerb: words[1] || '',
          object: words.slice(2).join(' '),
          complement: '',
          adjectives: [],
          adverbs: [],
          prepositions: [],
          conjunctions: [],
        },
        tamilBreakdown: {
          subjectTamil: words[0] || '',
          verbTamil: words[1] || '',
          objectOrComplementTamil: words.slice(2).join(' '),
          fullMeaningTamil: 'வாக்கிய அமைப்பு பகுப்பாய்வு தயாராக உள்ளது.',
        },
        structureExplanation: 'English typically orders statements as Subject → Verb → Object.',
      };
    }

    return {
      query,
      intent,
      depth,
      leadMascot: 'grammar_guardian',
      leadExpression: 'thinking',
      leadPose: 'pointing',
      mascotHeadline: `Sentence Blueprint: ${svoCard.pattern}`,
      mascotIntro: svoCard.structureExplanation,
      directAnswer: `${svoCard.patternDescription} (${svoCard.tense})`,
      tamilSummary: svoCard.tamilBreakdown.fullMeaningTamil,
      sentenceAnalysisCard: svoCard,
      recommendations: generateLearningRecommendations({ ...input, intent }),
      followUpPrompts: [
        `Fix any grammar mistakes in "${sentence}"`,
        'Compare simple vs compound sentences',
        'Give me an academic word for today',
      ],
    };
  }

  // 5. Writing & Synonym Upgrade Route ("I am very happy", "better word for nice")
  if (intent === 'writing_upgrade') {
    const targetPhrase = extractQuotedOrTrailingText(
      query,
      /^(please\s+)?(what is a )?(better word for|upgrade this|upgrade|sound more professional|writing upgrade|stronger way to say|make this sound better)/i
    );

    let upgradedResult;
    if (isAiQuotaAvailable()) {
      upgradedResult = await enhanceWordInsight('upgrade', targetPhrase, level).catch(() => null);
    }

    const lower = targetPhrase.toLowerCase();
    const curatedUpgrades = lower.includes('happy')
      ? [
          {
            wordOrPhrase: 'delighted',
            nuance: 'Warm, polite joy — great for everyday conversation and thank-you notes.',
            tamilMeaning: 'மிகுந்த மகிழ்ச்சி அடைந்த',
            example: 'I am delighted to accept your invitation to the science fair.',
          },
          {
            wordOrPhrase: 'elated',
            nuance: 'High-energy excitement after wonderful news or achievement.',
            tamilMeaning: 'உற்சாகமும் பெருமகிழ்ச்சியும் அடைந்த',
            example: 'The robotics team felt elated when their rover crossed the ramp.',
          },
          {
            wordOrPhrase: 'content',
            nuance: 'Quiet, peaceful satisfaction rather than loud excitement.',
            tamilMeaning: 'மனநிறைவான; அமைதியான மகிழ்ச்சி',
            example: 'She sat content by the sunlit window with a cup of tea.',
          },
          {
            wordOrPhrase: 'ecstatic',
            nuance: 'Overwhelming joy — save for huge milestones.',
            tamilMeaning: 'அளவற்ற பரவசம் அடைந்த',
            example: 'They were ecstatic after winning the state debate trophy.',
          },
        ]
      : upgradedResult?.alternatives?.map((a) => ({
          wordOrPhrase: a.word,
          nuance: `${a.intensity} · ${a.tone} — ${a.whenToUse}`,
          tamilMeaning: a.tamilMeaning,
          example: a.example,
        })) || [
          {
            wordOrPhrase: 'meticulous',
            nuance: 'Precision & care instead of plain "very careful".',
            tamilMeaning: 'நுணுக்கமான, மிகக் கவனமான',
            example: 'She kept meticulous notes throughout the project.',
          },
          {
            wordOrPhrase: 'eloquent',
            nuance: 'Graceful expression instead of plain "good speaker".',
            tamilMeaning: 'சொல்வளம் மிக்க',
            example: 'He delivered an eloquent closing speech.',
          },
          {
            wordOrPhrase: 'benevolent',
            nuance: 'Warm generosity instead of plain "very nice".',
            tamilMeaning: 'நல்மனம் கொண்ட',
            example: 'A benevolent mentor guided the first-year students.',
          },
        ];

    return {
      query,
      intent,
      depth,
      leadMascot: 'word_explorer',
      leadExpression: 'excited',
      leadPose: 'holding_card',
      mascotHeadline: 'Stronger, clearer ways to express that idea',
      mascotIntro:
        upgradedResult?.summary ||
        `Instead of repeating generic intensifiers like "very", pick the exact shade of tone and intensity below.`,
      directAnswer:
        upgradedResult?.rewrittenSentence ||
        `Try choosing between ${curatedUpgrades.map((u) => `"${u.wordOrPhrase}"`).join(', ')} depending on your exact tone.`,
      tamilSummary:
        upgradedResult?.tamilSummary ||
        'உங்கள் கருத்தின் உணர்விற்கும் சூழலுக்கும் ஏற்பத் துல்லியமான ஆங்கிலச் சொல்லைத் தேர்ந்தெடுக்கலாம்.',
      writingUpgradeCard: {
        original: targetPhrase,
        improved:
          upgradedResult?.rewrittenSentence ||
          (lower.includes('happy')
            ? 'I am truly delighted!'
            : `Consider replacing "${targetPhrase}" with "${curatedUpgrades[0].wordOrPhrase}".`),
        alternatives: curatedUpgrades,
        grammarNote:
          'Match intensity to the moment: "pleased" or "content" fits calm everyday talk, while "elated" or "ecstatic" fits big celebrations.',
      },
      recommendations: generateLearningRecommendations({ ...input, intent }),
      followUpPrompts: [
        `Compare pleased vs delighted vs elated`,
        'Teach me elated and serene in a story',
        `How do I pronounce ${curatedUpgrades[0].wordOrPhrase}?`,
      ],
    };
  }

  // 6. Adaptive Recommendations Route
  if (intent === 'recommendations') {
    const recs = generateLearningRecommendations({ ...input, intent });
    const recentNote =
      input.recentWords && input.recentWords.length > 0
        ? `Based on words you explored (${input.recentWords.slice(0, 3).join(', ')}), here are your sharpest next steps.`
        : 'Here is a balanced mini-track combining vivid vocabulary, pronunciation clarity, and bilingual story practice.';
    return {
      query,
      intent,
      depth,
      leadMascot: 'simps_sensei',
      leadExpression: 'happy',
      leadPose: 'teaching',
      mascotHeadline: 'Your Personal Learning Next Steps',
      mascotIntro: recentNote,
      directAnswer: recs.map((r, i) => `${i + 1}. ${r.title} — ${r.reason}`).join(' '),
      tamilSummary: 'உங்கள் கற்றல் ஆர்வத்திற்கேற்ற அடுத்த சொற்களும் பயிற்சிகளும் கீழே உள்ளன.',
      recommendations: recs,
      followUpPrompts: recs.map((r) => r.actionQuery),
    };
  }

  // 7. Comparison, Tamil, & Vocabulary Discovery Route (backed by existing SmartExplorer 9-Agent Pipeline!)
  let smartSearchQuery = query;
  if (intent === 'comparison') {
    const pair = extractComparisonPair(query);
    if (pair) {
      smartSearchQuery = `${pair[0]} vs ${pair[1]}`;
    }
  } else if (!hasTamilCharacters(query)) {
    const isDirectWordQuestion =
      /\b(what does|what is the|define|definition of|explain|meaning of|tamil meaning|tell me about)\b/i.test(
        query
      );
    const extracted = extractTargetWordsFromPrompt(query);
    if (isDirectWordQuestion && extracted.length === 1) {
      smartSearchQuery = extracted[0];
    }
  }

  const smart = await runSmartExploreSearch(smartSearchQuery, level);

  if (smart.comparison) {
    return {
      query,
      intent: 'comparison',
      depth,
      leadMascot: 'word_explorer',
      leadExpression: 'thinking',
      leadPose: 'teaching',
      mascotHeadline: `Comparing ${smart.comparison.words.join(' vs ')}`,
      mascotIntro: smart.comparison.overview,
      directAnswer: smart.comparison.keyDifferences.join(' · '),
      tamilSummary: smart.comparison.tamilExplanation,
      comparisonCard: smart.comparison,
      vocabularyCard: smart.primaryWord || undefined,
      recommendations: generateLearningRecommendations({
        ...input,
        intent: 'comparison',
        currentWord: smart.comparison.words[0],
      }),
      followUpPrompts: [
        `Teach me ${smart.comparison.words.join(' and ')} in a story`,
        `How do I pronounce ${smart.comparison.words[0]}?`,
        `More examples of ${smart.comparison.words[1] || smart.comparison.words[0]}`,
      ],
    };
  }

  if (smart.primaryWord) {
    const w = smart.primaryWord;
    const isTamilFocus = intent === 'tamil' || smart.intent === 'tamil_to_english';
    const leadMascot: MascotCharacterId = isTamilFocus ? 'tamil_bridge' : 'simps_sensei';

    const directAnswer =
      depth === 'simple'
        ? `${w.word} (${w.partOfSpeech}) simply means: ${w.englishMeaning}`
        : depth === 'advanced'
          ? `${w.word} (${w.partOfSpeech}, ${w.cefrLevel}): ${w.englishMeaning}${w.etymology ? ` Origin: ${w.etymology}` : ''}`
          : `${w.word} (${w.partOfSpeech}) means ${w.englishMeaning}`;

    return {
      query,
      intent,
      depth,
      leadMascot,
      leadExpression: 'explaining',
      leadPose: 'holding_book',
      mascotHeadline: isTamilFocus
        ? `${w.word} — Tamil & English Meaning`
        : `Let's explore "${w.word}"`,
      mascotIntro:
        depth === 'simple'
          ? `Think of "${w.word}" in simple everyday terms—here is the clearest meaning plus real examples.`
          : `I gathered verified English meanings, natural Tamil translation, syllable pronunciation, and real examples for "${w.word}".`,
      directAnswer,
      tamilSummary: `${w.tamilMeaning}${w.tamilSimpleExplanation ? ` — ${w.tamilSimpleExplanation}` : ''}`,
      quickExamples: w.examples.slice(0, 2).map((e) => ({
        english: e.sentence,
        tamil: e.tamilTranslation,
      })),
      vocabularyCard: w,
      pronunciationCard: w.pronunciation,
      recommendations: generateLearningRecommendations({
        ...input,
        intent,
        currentWord: w.word,
      }),
      followUpPrompts: [
        `How do I pronounce ${w.word}?`,
        `Teach me ${w.word} in a short story`,
        w.synonyms[0] ? `Compare ${w.word} vs ${w.synonyms[0].word}` : `Show me another vivid word`,
      ],
    };
  }

  // Helpful spelling or clarification fallback
  return {
    query,
    intent,
    depth,
    leadMascot: 'curious_scholar',
    leadExpression: 'thinking',
    leadPose: 'standing',
    mascotHeadline: 'Let us narrow that down together',
    mascotIntro: smart.clarificationNote || 'Tell me a word, a sentence to check, or words for a story.',
    directAnswer:
      smart.spellingSuggestions && smart.spellingSuggestions.length > 0
        ? `Did you mean ${smart.spellingSuggestions.map((s) => `"${s.word}"`).join(', ')}?`
        : smart.clarificationNote || 'Try asking for any word meaning, pronunciation, grammar check, or story!',
    tamilSummary: 'நீங்கள் தேடும் சொல் அல்லது வாக்கியத்தைச் சிறிது தெளிவாகத் தட்டச்சு செய்யவும்.',
    recommendations: generateLearningRecommendations({ ...input, intent }),
    followUpPrompts: [
      smart.spellingSuggestions?.[0]
        ? `Explain ${smart.spellingSuggestions[0].word}`
        : 'What does meticulous mean?',
      'How do you pronounce conscientious?',
      'Teach me ephemeral and serene in a story',
    ],
  };
}
