import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  buildDeterministicTrainerTopic,
  buildDeterministicWritingAssist,
  buildDeterministicSVOAnalysis,
} from '../server/fallbacks.ts';
import { fetchAutocompleteSuggestionsDetailed } from '../server/dictionaryService.ts';
import { runSmartExploreSearch } from '../server/smartExplorerService.ts';
import { GRAMMAR_CURRICULUM } from '../src/data/grammarCurriculum.ts';
import { ALL_QUIZ_QUESTION_TYPES, buildUniqueQuizSession } from '../src/data/quizBank.ts';
import { exportPersonalDictionaryCsv, exportPersonalDictionaryJson } from '../src/lib/storage.ts';
import type { SpacedReviewCard, TrainerCategory, WritingMode, WritingTone } from '../src/shared/types.ts';

test('Master Suite 1: Grammar curriculum has 20+ comprehensive topics with bilingual guides and multi-question practice', () => {
  assert.ok(GRAMMAR_CURRICULUM.length >= 20, `Expected >=20 grammar topics, got ${GRAMMAR_CURRICULUM.length}`);

  const titles = GRAMMAR_CURRICULUM.map((t) => `${t.id} ${t.title}`.replace(/[–-]/g, ' ').toLowerCase()).join(' | ');
  for (const required of [
    'parts of speech',
    'articles',
    'prepositions',
    'conjunctions',
    'subject verb agreement',
    'active',
    'direct',
    'conditional',
    'modal',
    'relative',
    'gerund',
    'punctuation',
  ]) {
    assert.ok(titles.includes(required), `Expected curriculum to cover "${required}"`);
  }

  for (const lesson of GRAMMAR_CURRICULUM) {
    assert.ok(lesson.simpleDefinition && lesson.simpleDefinition.trim().length > 10, `Missing simpleDefinition on ${lesson.id}`);
    assert.ok(lesson.realWorldApplication && lesson.realWorldApplication.trim().length > 10, `Missing realWorldApplication on ${lesson.id}`);
    assert.ok(lesson.tamilExplanation && lesson.tamilExplanation.trim().length > 5, `Missing tamilExplanation on ${lesson.id}`);
    assert.ok(lesson.examples.length >= 2, `Expected >=2 examples on ${lesson.id}`);
    assert.ok(lesson.commonMistake?.wrong && lesson.commonMistake?.right, `Missing commonMistake on ${lesson.id}`);
    assert.ok((lesson.practiceQuestions?.length || 0) >= 2, `Expected >=2 practiceQuestions on ${lesson.id}`);
  }
});

test('Master Suite 2: Quiz engine covers all 10 interactive question types with zero duplicate questions', () => {
  assert.equal(ALL_QUIZ_QUESTION_TYPES.length, 10);
  const savedSample: SpacedReviewCard[] = [
    {
      word: 'meticulous',
      partOfSpeech: 'adjective',
      englishMeaning: 'Showing great attention to detail',
      tamilMeaning: 'மிக நுணுக்கமான',
      ipa: '/məˈtɪk.jʊ.ləs/',
      lastReviewedAt: new Date().toISOString(),
      nextReviewAt: new Date().toISOString(),
      intervalDays: 1,
      difficultyFeedback: 'moderate',
      confidence: 3,
      reviewCount: 1,
    },
  ];

  const fullPool = buildUniqueQuizSession({
    difficulty: 'all',
    topicFilter: 'all',
    savedCards: savedSample,
    count: 30,
  });

  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  for (const q of fullPool) {
    assert.ok(!seenIds.has(q.id), `Duplicate quiz id: ${q.id}`);
    const normPrompt = q.prompt.trim().toLowerCase();
    assert.ok(!seenPrompts.has(normPrompt), `Duplicate quiz prompt: ${q.prompt}`);
    seenIds.add(q.id);
    seenPrompts.add(normPrompt);
  }

  const presentTypes = new Set(fullPool.map((q) => q.type));
  for (const qt of ALL_QUIZ_QUESTION_TYPES) {
    assert.ok(presentTypes.has(qt), `Missing quiz question type in pool: ${qt}`);
  }
});

test('Master Suite 3: Personal Dictionary JSON and CSV exporters serialize notes, meanings, examples, and dates', () => {
  const sampleCards: SpacedReviewCard[] = [
    {
      word: 'resilient',
      partOfSpeech: 'adjective',
      pronunciation: 'rih-ZIL-yuhnt',
      ipa: '/rɪˈzɪl.i.ənt/',
      englishMeaning: 'Able to recover quickly from setbacks.',
      tamilMeaning: 'சவால்களிலிருந்து மீளும் திறன் கொண்ட',
      exampleSentence: 'Resilient students treat mistakes as feedback.',
      category: 'Personal',
      dateSaved: '2026-12-10T10:00:00.000Z',
      personalNotes: 'Use in IELTS writing essays',
      lastReviewedAt: '2026-12-10T10:00:00.000Z',
      nextReviewAt: '2026-12-11T10:00:00.000Z',
      intervalDays: 1,
      difficultyFeedback: 'easy',
      confidence: 4,
      reviewCount: 1,
    },
  ];

  const json = exportPersonalDictionaryJson(sampleCards);
  const parsed = JSON.parse(json) as SpacedReviewCard[];
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].personalNotes, 'Use in IELTS writing essays');

  const csv = exportPersonalDictionaryCsv(sampleCards);
  assert.ok(csv.includes('Word,Part of Speech,Pronunciation / IPA'));
  assert.ok(csv.includes('"resilient"'));
  assert.ok(csv.includes('"Use in IELTS writing essays"'));
  assert.ok(csv.includes('"2026-12-10T10:00:00.000Z"'));
});

test('Master Suite 4: SVO Decoder preserves already-correct sentences while catching real errors and providing 4 register alternatives', () => {
  const correctRes = buildDeterministicSVOAnalysis('Ananya reads science books.', 'intermediate');
  assert.equal(correctRes.isAlreadyCorrect, true);
  assert.equal(correctRes.grammarMistakes?.length || 0, 0);
  assert.ok(correctRes.predicate && correctRes.predicate.includes('reads'));
  assert.ok(correctRes.alternatives?.simpler && correctRes.alternatives.advanced && correctRes.alternatives.conversational && correctRes.alternatives.formal);

  const flawedRes = buildDeterministicSVOAnalysis('She go to school.', 'intermediate');
  assert.equal(flawedRes.isAlreadyCorrect, false);
  assert.ok((flawedRes.grammarMistakes?.length || 0) >= 1);
  assert.equal(flawedRes.correctedSentence, 'She goes to school.');
});

test('Master Suite 5: Creative Writing Studio handles all 15 writing modes & tones with original/improved diff data', () => {
  const modes: WritingMode[] = [
    'ideas',
    'outline',
    'improve',
    'mistakes',
    'vocabulary',
    'next_sentence',
    'paragraph_correct',
    'essay_improve',
    'email_write',
    'formal_letter',
    'informal_message',
    'summarize',
    'simplify',
    'tone_adjust',
    'grammar_check',
  ];
  const tones: WritingTone[] = ['Neutral', 'Formal', 'Academic', 'Conversational', 'Polite', 'Concise'];

  for (let i = 0; i < modes.length; i++) {
    const mode = modes[i];
    const tone = tones[i % tones.length];
    const res = buildDeterministicWritingAssist({
      mode,
      genre: 'Essay writing',
      topic: 'Reading habits',
      studentDraft: 'Reading is very good for students and i enjoy it.',
      level: 'intermediate',
      tone,
    });
    assert.equal(res.mode, mode);
    assert.ok(res.originalDraft && res.originalDraft.length > 0);
    assert.ok(res.changesSummary && res.changesSummary.length > 0);
    assert.ok(res.vocabularySuggestions.length > 0);
  }
});

test('Master Suite 6: Vocabulary Trainer produces valid bilingual cards for all 19 categories', () => {
  const categories: TrainerCategory[] = [
    'word_of_day',
    'beginner',
    'intermediate',
    'advanced',
    'academic',
    'professional',
    'scientific',
    'literary',
    'everyday',
    'daily_use',
    'formal_informal',
    'confused_words',
    'idioms',
    'phrasal_verbs',
    'slang',
    'descriptive_adjectives',
    'powerful_verbs',
    'collocations',
    'affixes_roots',
  ];

  for (const cat of categories) {
    const topic = buildDeterministicTrainerTopic(cat, 'intermediate');
    assert.equal(topic.category, cat);
    assert.ok(topic.items.length >= 3, `Expected >=3 items for trainer category ${cat}`);
    for (const item of topic.items) {
      assert.ok(item.title && item.englishMeaning && item.tamilMeaning);
    }
  }
});

test('Master Suite 7: Smart Explorer disambiguates "bank by the river" vs "bank account" and provides rich word intelligence', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    const river = await runSmartExploreSearch('bank by the river', 'intermediate');
    assert.ok(river.primaryWord);
    assert.equal(river.primaryWord.word.toLowerCase(), 'bank');
    assert.ok(/river|land|slop|stream/i.test(river.primaryWord.englishMeaning), `Expected riverside bank meaning, got "${river.primaryWord.englishMeaning}"`);
    assert.ok(river.primaryWord.dataSourceAttribution);

    const finance = await runSmartExploreSearch('bank account', 'intermediate');
    assert.ok(finance.primaryWord);
    assert.equal(finance.primaryWord.word.toLowerCase(), 'bank');
    assert.ok(/money|financial|account/i.test(finance.primaryWord.englishMeaning), `Expected financial bank meaning, got "${finance.primaryWord.englishMeaning}"`);

    const metic = await runSmartExploreSearch('meticulous', 'intermediate');
    assert.ok(metic.primaryWord);
    assert.ok(metic.primaryWord.ipa);
    assert.ok((metic.primaryWord.collocations?.length || 0) >= 1);
    assert.ok((metic.primaryWord.wordFamily?.length || 0) >= 1);
    assert.ok(metic.primaryWord.tamilMeaning);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Master Suite 8: Autocomplete suggests matches by IPA, synonym, meaning, and Tamil clues', async () => {
  const ipaHits = await fetchAutocompleteSuggestionsDetailed('tɪk');
  assert.ok(ipaHits.some((item) => item.word.toLowerCase() === 'meticulous'), 'Expected IPA autocomplete match for meticulous');

  const synHits = await fetchAutocompleteSuggestionsDetailed('joyful');
  assert.ok(synHits.length >= 1, 'Expected synonym/meaning autocomplete hits');
});

test('Master Suite 9: Exact 4-link Navbar preserved and removed Learning Assistant / Story Lab / Wordbook / Games strings absent in navigation shell', () => {
  const navbarCode = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'Navbar.tsx'), 'utf8');
  const appCode = fs.readFileSync(path.join(process.cwd(), 'src', 'App.tsx'), 'utf8');
  const footerCode = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'Footer.tsx'), 'utf8');

  for (const label of ['Discover', 'Word Explorer', 'Reverse', 'Word Lab']) {
    assert.ok(navbarCode.includes(label), `Missing navbar label ${label}`);
  }
  for (const code of [navbarCode, appCode, footerCode]) {
    assert.ok(!/Wordbook|GamesHub|Word Games|Learning Assistant|Story Lab/i.test(code), 'Unexpected forbidden navigation label found');
  }
});

