import { GoogleGenAI, Type } from '@google/genai';
import type {
  AssistantDepth,
  MascotCharacterId,
  MascotExpression,
  MascotPose,
  StoryFormat,
  StoryScene,
  StoryWeaverResult,
  StoryWordHighlight,
  StudentLevel,
} from '../../src/shared/types.ts';
import { resolveSvgTopic } from './visualAgents.ts';
import { TAMIL_LEXICON_MAP } from '../data/tamilLexicon.ts';
import { FALLBACK_LEXICON, fetchFullDictionaryData } from '../dictionaryService.ts';
import { resolveAndVerifyTamilTranslation } from './tamilAgent.ts';
import { extractSafeJson, wrapUntrustedStudentText } from '../validation.ts';
import { isAiQuotaAvailable } from '../geminiService.ts';

const VALID_FORMATS: StoryFormat[] = [
  'short',
  'dialogue',
  'adventure',
  'mystery',
  'science',
  'everyday',
  'school',
  'fantasy',
];

function inferBestStoryFormat(words: string[], topic?: string): StoryFormat {
  const joined = `${words.join(' ')} ${topic || ''}`.toLowerCase();
  if (/astronom|science|entomolog|photosyn|lab|planet|petrichor/.test(joined)) return 'science';
  if (/mystery|clue|hidden|shadow|secret|detective/.test(joined)) return 'mystery';
  if (/dragon|magic|ephemeral|enchant|star|kingdom/.test(joined)) return 'fantasy';
  if (/school|exam|library|classroom|teacher|study/.test(joined)) return 'school';
  if (/journey|mountain|expedition|ocean|map|wander/.test(joined)) return 'adventure';
  if (words.length <= 2) return 'dialogue';
  return 'everyday';
}

interface WordLookupBrief {
  word: string;
  partOfSpeech: string;
  englishMeaning: string;
  tamilMeaning: string;
  sampleSentence?: string;
}

async function resolveWordBriefs(words: string[], level: StudentLevel): Promise<WordLookupBrief[]> {
  const unique = Array.from(new Set(words.map((w) => w.trim()).filter(Boolean))).slice(0, 6);
  return Promise.all(
    unique.map(async (w) => {
      const lower = w.toLowerCase();
      const curated = TAMIL_LEXICON_MAP.get(lower);
      if (curated) {
        return {
          word: curated.word,
          partOfSpeech: curated.pos,
          englishMeaning: curated.def,
          tamilMeaning: curated.tamil,
          sampleSentence: curated.examples[0]?.sentence,
        };
      }
      const fb = FALLBACK_LEXICON.find((f) => f.word.toLowerCase() === lower);
      const dict = await fetchFullDictionaryData(w).catch(() => null);
      const englishMeaning =
        dict?.shortDefinition || fb?.def || `A helpful expressive English word (${w}).`;
      const pos = dict?.primaryPos || fb?.pos || 'word';
      const tamilRes = await resolveAndVerifyTamilTranslation({
        word: dict?.word || w,
        partOfSpeech: pos,
        englishDefinition: englishMeaning,
        existingTamilMeaning: fb?.tamil,
        level,
      });
      return {
        word: dict?.word || w,
        partOfSpeech: pos,
        englishMeaning,
        tamilMeaning: tamilRes.tamilMeaning,
        sampleSentence: dict?.example || fb?.example,
      };
    })
  );
}

function buildNaturalFallbackSentence(brief: WordLookupBrief, idx: number, settingNoun: string): string {
  if (brief.sampleSentence && idx === 0) {
    return brief.sampleSentence;
  }
  const pos = brief.partOfSpeech.toLowerCase();
  if (pos === 'adjective') {
    return `Word Explorer noticed a ${brief.word} detail in ${settingNoun}, pausing to write down its meaning ("${brief.englishMeaning.split(';')[0]}").`;
  }
  if (pos === 'verb') {
    return `During their walk through ${settingNoun}, they began to ${brief.word} with calm curiosity.`;
  }
  if (pos === 'adverb') {
    return `Every member of the team worked ${brief.word} across ${settingNoun} before dusk arrived.`;
  }
  return `In the heart of ${settingNoun}, SIMPS Sensei pointed gently to an example of ${brief.word} (${brief.englishMeaning.split('.')[0].toLowerCase()}).`;
}

function buildCuratedOfflineStory(options: {
  briefs: WordLookupBrief[];
  format: StoryFormat;
  topic?: string;
  depth: AssistantDepth;
}): StoryWeaverResult {
  const { briefs, format, topic, depth } = options;
  const targetWords = briefs.map((b) => b.word);

  const settingMap: Record<StoryFormat, { title: string; setting: string; topicVisual: string }> = {
    science: {
      title: `The Observatory Rain Notebook`,
      setting: 'the hilltop science garden after a warm monsoon shower',
      topicVisual: 'astronomer',
    },
    mystery: {
      title: `The Whispering Archive Clue`,
      setting: 'the quiet brass-lamp reading archive',
      topicVisual: 'books',
    },
    adventure: {
      title: `Lanterns Over the Winding Trail`,
      setting: 'the misty mountain trail above the valley',
      topicVisual: 'mountain',
    },
    fantasy: {
      title: `The Moonlit Paper Lantern`,
      setting: 'the glowing courtyard of floating ink lanterns',
      topicVisual: 'ephemeral',
    },
    school: {
      title: `Afternoon Discovery in Room 4B`,
      setting: 'the sunlit school library study table',
      topicVisual: 'books',
    },
    dialogue: {
      title: `Two Friends & New Words Over Tea`,
      setting: 'the breezy verandah bookshop café',
      topicVisual: 'books',
    },
    everyday: {
      title: `Notes from a Quiet Neighborhood Walk`,
      setting: 'the tree-lined community lane',
      topicVisual: 'nature',
    },
    short: {
      title: `A Pocketful of Vivid Words`,
      setting: 'a sunlit reading bench',
      topicVisual: 'books',
    },
  };

  const chosenSetting = settingMap[format] || settingMap.everyday;
  const primaryTitle = topic ? `${chosenSetting.title}: ${topic}` : chosenSetting.title;

  const sceneMascots: {
    narrator: MascotCharacterId;
    expr: MascotExpression;
    pose: MascotPose;
    companion: MascotCharacterId;
    compPose: MascotPose;
    speakerName: string;
  }[] = [
    {
      narrator: 'story_weaver',
      expr: 'happy',
      pose: 'reading',
      companion: 'curious_scholar',
      compPose: 'standing',
      speakerName: 'Curious Scholar',
    },
    {
      narrator: 'word_explorer',
      expr: 'excited',
      pose: 'pointing',
      companion: 'simps_sensei',
      compPose: 'teaching',
      speakerName: 'SIMPS Sensei',
    },
    {
      narrator: 'tamil_bridge',
      expr: 'explaining',
      pose: 'holding_book',
      companion: 'simps_sensei',
      compPose: 'celebrating',
      speakerName: 'Tamil Bridge',
    },
  ];

  // Partition briefs across 3 cohesive scenes so EVERY target word appears naturally
  const buckets: WordLookupBrief[][] = [[], [], []];
  briefs.forEach((b, i) => {
    buckets[i % 3].push(b);
  });

  const scenes: StoryScene[] = [0, 1, 2]
    .map((sceneIdx): StoryScene | null => {
      const chunk = buckets[sceneIdx];
      if (chunk.length === 0 && sceneIdx > 0) return null;

      const activeBriefs = chunk.length > 0 ? chunk : [briefs[0]];
      const cast = sceneMascots[sceneIdx];
      const lead = activeBriefs[0];
      const secondary = activeBriefs[1];

      const opener =
        sceneIdx === 0
          ? `Story Weaver opened a cloth-bound notebook in ${chosenSetting.setting}. `
          : sceneIdx === 1
            ? `Moments later, Word Explorer spotted a fresh clue nearby. `
            : `Before heading home, SIMPS Sensei gathered everyone to reflect on what they had noticed. `;

      const line1 = buildNaturalFallbackSentence(lead, sceneIdx === 0 ? 1 : sceneIdx, chosenSetting.setting);
      const line2 = secondary
        ? ` Beside that discovery, they also paused to admire how "${secondary.word}" fit the scene naturally.`
        : depth === 'advanced'
          ? ` Notice how choosing "${lead.word}" captures nuance more precisely than an ordinary everyday word.`
          : '';

      const narration = `${opener}${line1}${line2}`;
      const dialogueLine =
        sceneIdx === 0
          ? `"Wait—look closely at how ${lead.word} works in real life!"`
          : sceneIdx === 1
            ? `"Once you connect '${lead.word}' to a clear scene, you never forget it."`
            : `"And in Tamil, '${lead.word}' translates naturally as ${lead.tamilMeaning}."`;

      const highlights: StoryWordHighlight[] = activeBriefs.map((b) => ({
        word: b.word,
        meaning: b.englishMeaning,
        tamilMeaning: b.tamilMeaning,
        partOfSpeech: b.partOfSpeech,
      }));

      const visualTopic = resolveSvgTopic(lead.word, chosenSetting.topicVisual);

      return {
        sceneNumber: sceneIdx + 1,
        title:
          sceneIdx === 0
            ? `Scene 1: Setting Out (${activeBriefs.map((w) => w.word).join(', ')})`
            : sceneIdx === 1
              ? `Scene 2: Closer Discovery (${activeBriefs.map((w) => w.word).join(', ')})`
              : `Scene 3: Meaning & Memory (${activeBriefs.map((w) => w.word).join(', ')})`,
        narrator: cast.narrator,
        narratorExpression: cast.expr,
        narratorPose: cast.pose,
        companion: cast.companion,
        companionPose: cast.compPose,
        narration,
        dialogueSpeaker: cast.speakerName,
        dialogueLine,
        tamilTranslation:
          activeBriefs
            .map((b) => `• ${b.word}: ${b.tamilMeaning}`)
            .join('  ') +
          ` — ${chosenSetting.setting} சூழலில் இச்சொற்கள் இயல்பாகப் பயன்படுத்தப்பட்டுள்ளன.`,
        highlightedWords: highlights,
        difficultPhrases: [
          {
            phrase: lead.word,
            meaning: lead.englishMeaning,
            tamilMeaning: lead.tamilMeaning,
          },
        ],
        visualTopic,
        sceneCaption: `Scene ${sceneIdx + 1} illustration featuring ${lead.word}`,
      };
    })
    .filter((s): s is StoryScene => Boolean(s));

  return {
    title: primaryTitle,
    format,
    targetWords,
    summary: `An illustrated ${format} story teaching ${targetWords.join(', ')} through natural bilingual scenes narrated by the SIMPS AI companions.`,
    tamilSummary: `${targetWords.join(', ')} ஆகிய சொற்களை எளிதில் நினைவில் நிறுத்த உதவும் சித்திரக் கதை.`,
    scenes,
    takeawayTip: `Try writing one personal sentence tomorrow using "${targetWords[0]}" to lock it into active memory.`,
    mascotNote: `Story Weaver & Tamil Bridge paired English context with clear Tamil meanings for all ${targetWords.length} target word${targetWords.length === 1 ? '' : 's'}.`,
  };
}

export async function weaveVocabularyStory(options: {
  words: string[];
  format?: StoryFormat | 'auto';
  topic?: string;
  depth?: AssistantDepth;
  level?: StudentLevel;
}): Promise<StoryWeaverResult> {
  const cleanWords = Array.from(
    new Set(
      (options.words || [])
        .map((w) => w.trim())
        .filter((w) => w.length >= 2)
    )
  ).slice(0, 6);

  const safeWords = cleanWords.length > 0 ? cleanWords : ['ephemeral', 'serene', 'meticulous'];
  const level = options.level || 'intermediate';
  const depth = options.depth || 'detailed';
  const resolvedFormat: StoryFormat =
    options.format && VALID_FORMATS.includes(options.format as StoryFormat)
      ? (options.format as StoryFormat)
      : inferBestStoryFormat(safeWords, options.topic);

  const briefs = await resolveWordBriefs(safeWords, level);

  if (isAiQuotaAvailable() && process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const schema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          tamilSummary: { type: Type.STRING },
          takeawayTip: { type: Type.STRING },
          mascotNote: { type: Type.STRING },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sceneNumber: { type: Type.INTEGER },
                title: { type: Type.STRING },
                narrator: {
                  type: Type.STRING,
                  enum: ['simps_sensei', 'word_explorer', 'story_weaver', 'tamil_bridge', 'curious_scholar'],
                },
                narratorExpression: {
                  type: Type.STRING,
                  enum: ['happy', 'thinking', 'explaining', 'surprised', 'excited'],
                },
                narratorPose: {
                  type: Type.STRING,
                  enum: ['standing', 'pointing', 'reading', 'teaching', 'celebrating', 'holding_book'],
                },
                narration: { type: Type.STRING },
                dialogueSpeaker: { type: Type.STRING },
                dialogueLine: { type: Type.STRING },
                tamilTranslation: { type: Type.STRING },
                visualTopic: { type: Type.STRING },
                sceneCaption: { type: Type.STRING },
                highlightedWords: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      word: { type: Type.STRING },
                      meaning: { type: Type.STRING },
                      tamilMeaning: { type: Type.STRING },
                      partOfSpeech: { type: Type.STRING },
                    },
                    required: ['word', 'meaning', 'tamilMeaning', 'partOfSpeech'],
                  },
                },
                difficultPhrases: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      phrase: { type: Type.STRING },
                      meaning: { type: Type.STRING },
                      tamilMeaning: { type: Type.STRING },
                    },
                    required: ['phrase', 'meaning', 'tamilMeaning'],
                  },
                },
              },
              required: [
                'sceneNumber',
                'title',
                'narrator',
                'narratorExpression',
                'narratorPose',
                'narration',
                'dialogueSpeaker',
                'dialogueLine',
                'tamilTranslation',
                'visualTopic',
                'sceneCaption',
                'highlightedWords',
                'difficultPhrases',
              ],
            },
          },
        },
        required: ['title', 'summary', 'tamilSummary', 'takeawayTip', 'mascotNote', 'scenes'],
      };

      const wordContextBlock = briefs
        .map((b) => `- ${b.word} (${b.partOfSpeech}): ${b.englishMeaning} | Tamil: ${b.tamilMeaning}`)
        .join('\n');

      const prompt = `Create a vivid, natural 3-scene educational English story in the "${resolvedFormat}" style for a "${level}" learner (depth: "${depth}").
Target vocabulary words (ALL must appear naturally in the narration or dialogue with exact correct grammar):
${wordContextBlock}
${options.topic ? `Requested theme/topic: ${wrapUntrustedStudentText(options.topic)}` : ''}

Characters available: SIMPS Sensei (simps_sensei), Word Explorer (word_explorer), Story Weaver (story_weaver), Tamil Bridge (tamil_bridge), Curious Scholar (curious_scholar).
Every scene must include natural Tamil translation in Tamil script (தமிழ்) and accurate highlighted target words.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are Story Weaver for SIMPS AI. Write warm, vivid, grammatically spotless educational stories that naturally teach target vocabulary and accurate Tamil translations.',
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      });

      const parsed = extractSafeJson<Omit<StoryWeaverResult, 'format' | 'targetWords'>>(response.text);
      const fullText = parsed.scenes.map((s) => `${s.narration} ${s.dialogueLine || ''}`).join(' ').toLowerCase();
      const missingWord = briefs.find((b) => !fullText.includes(b.word.toLowerCase()));
      if (!missingWord && parsed.scenes.length >= 2) {
        return {
          ...parsed,
          format: resolvedFormat,
          targetWords: safeWords,
          scenes: parsed.scenes.map((sc, i) => ({
            ...sc,
            sceneNumber: i + 1,
            visualTopic: resolveSvgTopic(sc.visualTopic || briefs[0].word, 'books'),
          })),
        };
      }
    } catch {
      // Gracefully fall back to curated multi-scene bilingual story engine below
    }
  }

  return buildCuratedOfflineStory({
    briefs,
    format: resolvedFormat,
    topic: options.topic,
    depth,
  });
}
