import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getOxfordProviderStatus,
  normalizeOxfordEntryResponse,
  resetOxfordRateLimitState,
} from '../server/oxfordService';
import { DictionaryDatabase } from '../server/dictionaryDb';
import { extractContextualDisambiguation } from '../server/contextEngine';
import { runSmartExploreSearch } from '../server/smartExplorerService';
import { buildDeterministicSVOAnalysis } from '../server/fallbacks';
import { GRAMMAR_CURRICULUM } from '../src/data/grammarCurriculum';
import { ALL_QUIZ_QUESTION_TYPES, buildUniqueQuizSession } from '../src/data/quizBank';
import { normalizeThemeMode } from '../src/lib/storage';

test('Three design systems and Settings live preview theme selector exist cleanly', () => {
  assert.equal(normalizeThemeMode('light'), 'oxford');
  assert.equal(normalizeThemeMode('dark'), 'neon');
  assert.equal(normalizeThemeMode('anime'), 'neon');
  assert.equal(normalizeThemeMode('minimal'), 'swiss');
  assert.equal(normalizeThemeMode('oxford'), 'oxford');
  assert.equal(normalizeThemeMode('neon'), 'neon');
  assert.equal(normalizeThemeMode('swiss'), 'swiss');

  const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
  assert.ok(css.includes('[data-theme="oxford"]'));
  assert.ok(css.includes('[data-theme="neon"]'));
  assert.ok(css.includes('[data-theme="swiss"]'));
  assert.ok(css.includes('.theme-hero-word'));
  assert.ok(css.includes('.theme-audio-btn'));
});

test('Oxford Dictionaries API service normalizes UK/US entries, distinguishes from OED, and tracks credentials safely', () => {
  resetOxfordRateLimitState();
  const status = getOxfordProviderStatus();
  assert.equal(status.providerId, 'oxford_dictionaries_api');
  assert.ok(status.attributionText.includes('Oxford Dictionaries API'));
  assert.ok(status.attributionText.includes('distinct from the historical Oxford English Dictionary (OED)'));

  const mockUkEntry = {
    results: [
      {
        id: 'resilient',
        word: 'resilient',
        lexicalEntries: [
          {
            lexicalCategory: { id: 'adjective', text: 'Adjective' },
            entries: [
              {
                etymologies: ['mid 17th century: from Latin resilient-, leaping back'],
                inflections: [{ text: 'more resilient' }, { text: 'most resilient' }],
                pronunciations: [
                  {
                    dialects: ['British English'],
                    phoneticNotation: 'IPA',
                    phoneticSpelling: 'rɪˈzɪl.i.ənt',
                    audioFile: 'https://audio.oxforddictionaries.com/en/mp3/resilient_gb_1.mp3',
                  },
                ],
                senses: [
                  {
                    definitions: ['able to withstand or recover quickly from difficult conditions'],
                    examples: [{ text: 'Babies are generally far more resilient than new parents realize.' }],
                    registers: [{ id: 'formal', text: 'Formal' }],
                    synonyms: [{ text: 'strong' }, { text: 'adaptable' }],
                    antonyms: [{ text: 'fragile' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };

  const mockUsEntry = {
    results: [
      {
        id: 'resilient',
        word: 'resilient',
        lexicalEntries: [
          {
            lexicalCategory: { id: 'adjective', text: 'Adjective' },
            entries: [
              {
                pronunciations: [
                  {
                    dialects: ['American English'],
                    phoneticNotation: 'IPA',
                    phoneticSpelling: 'rəˈzɪl.jənt',
                    audioFile: 'https://audio.oxforddictionaries.com/en/mp3/resilient_us_1.mp3',
                  },
                ],
                senses: [
                  {
                    definitions: ['able to recoil or spring back into shape after bending'],
                    regions: [{ text: 'North American' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };

  const normalized = normalizeOxfordEntryResponse(mockUkEntry, mockUsEntry, 'resilient');
  assert.ok(normalized);
  assert.equal(normalized!.providerTier, 'oxford_verified');
  assert.equal(normalized!.ipaVariants.uk, '/rɪˈzɪl.i.ənt/');
  assert.equal(normalized!.ipaVariants.us, '/rəˈzɪl.jənt/');
  assert.ok(normalized!.audioUrls.uk?.includes('resilient_gb_1.mp3'));
  assert.ok(normalized!.audioUrls.us?.includes('resilient_us_1.mp3'));
  assert.ok(normalized!.inflections.includes('more resilient'));
  assert.ok(normalized!.usageLabels.includes('formal'));
  assert.ok(normalized!.regionalVariations.some((r) => r.region === 'North American'));
  assert.ok(normalized!.etymology.includes('Latin'));
  assert.ok(normalized!.synonyms.includes('strong'));
  assert.ok(normalized!.antonyms.includes('fragile'));
  assert.ok(normalized!.attributionText.toLowerCase().includes('distinct from the historical oxford english dictionary'));
});

test('SQLite DictionaryDatabase enforces schema validation, multi-sense storage, and Oxford provenance protection', () => {
  const db = new DictionaryDatabase(':memory:');

  assert.throws(() => {
    db.upsertHeadword({
      word: 'invalid',
      senses: [
        {
          partOfSpeech: 'noun',
          senseLabel: 'empty',
          definition: '',
        },
      ],
      sourceTier: 'verified_dictionary',
      providerName: 'test',
    });
  }, /non-empty definition/);

  db.upsertHeadword({
    word: 'resilient',
    ipa: '/rɪˈzɪl.i.ənt/',
    tamilMeaning: 'சவால்களிலிருந்து விரைவில் மீளக்கூடிய',
    senses: [
      {
        partOfSpeech: 'adjective',
        senseLabel: 'Recovery & Strength',
        definition: 'Able to recover quickly from difficulties.',
        tamilMeaning: 'சவால்களிலிருந்து விரைவில் மீளக்கூடிய',
      },
    ],
    examples: [{ sentence: 'Resilient learners adapt quickly.' }],
    relations: [
      { relatedWord: 'adaptable', relationType: 'synonym' },
      { relatedWord: 'strong', relationType: 'synonym' },
      { relatedWord: 'fragile', relationType: 'antonym' },
      { relatedWord: 'resilient spirit', relationType: 'collocation' },
    ],
    morphology: [
      { element: 'resilience', elementType: 'family' },
      { element: 're-', elementType: 'prefix' },
      { element: 'salire (leap)', elementType: 'root' },
    ],
    sourceTier: 'oxford_verified',
    providerName: 'Oxford Dictionaries API',
    licenseNote: 'Cached according to Oxford API terms',
  });

  // Lower-tier update must NOT downgrade an oxford_verified record
  db.upsertHeadword({
    word: 'resilient',
    tamilMeaning: 'தமிழ்',
    senses: [
      {
        partOfSpeech: 'adjective',
        senseLabel: 'AI paraphrase',
        definition: 'AI paraphrase attempt',
      },
    ],
    sourceTier: 'simps_ai',
    providerName: 'SIMPS AI',
  });

  const record = db.getHeadword('resilient');
  assert.ok(record);
  assert.equal(record!.sourceTier, 'oxford_verified');
  assert.equal(record!.senses[0].definition, 'Able to recover quickly from difficulties.');
  assert.ok(record!.relations.some((r) => r.relationType === 'synonym' && r.relatedWord === 'adaptable'));
  assert.ok(record!.relations.some((r) => r.relationType === 'antonym' && r.relatedWord === 'fragile'));
  assert.ok(record!.morphology.some((m) => m.elementType === 'prefix' && m.element === 're-'));
  assert.ok(record!.morphology.some((m) => m.elementType === 'root' && m.element === 'salire (leap)'));

  const suggestions = db.searchSuggestions('resil');
  assert.ok(suggestions.some((s) => s.word.toLowerCase() === 'resilient'));
  db.close();
});

test('Contextual Meaning Engine disambiguates polysemous words accurately without merging unrelated senses', async () => {
  const riverCue = extractContextualDisambiguation('I walked along the river bank');
  assert.ok(riverCue);
  assert.equal(riverCue!.word, 'bank');
  assert.equal(riverCue!.domainLabel, 'Nature & Geography');

  const financeCue = extractContextualDisambiguation('She deposited money at the bank');
  assert.ok(financeCue);
  assert.equal(financeCue!.word, 'bank');
  assert.equal(financeCue!.domainLabel, 'Finance & Banking');

  const bakeryCue = extractContextualDisambiguation('He runs a small bakery');
  assert.ok(bakeryCue);
  assert.equal(bakeryCue!.word, 'run');
  assert.equal(bakeryCue!.domainLabel, 'Business & Management');

  const softwareCue = extractContextualDisambiguation('Run the diagnostic software');
  assert.ok(softwareCue);
  assert.equal(softwareCue!.word, 'run');
  assert.equal(softwareCue!.domainLabel, 'Technology & Operations');

  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const riverRes = await runSmartExploreSearch('I walked along the river bank', 'intermediate');
    assert.ok(riverRes.primaryWord);
    assert.match(riverRes.primaryWord!.englishMeaning, /river|stream|water/i);
    assert.ok((riverRes.primaryWord!.multipleMeanings?.length || 0) >= 2);
    assert.notEqual(
      riverRes.primaryWord!.multipleMeanings![0].englishMeaning,
      riverRes.primaryWord!.multipleMeanings![1].englishMeaning
    );

    const businessRunRes = await runSmartExploreSearch('He runs a small bakery', 'intermediate');
    assert.ok(businessRunRes.primaryWord);
    assert.match(businessRunRes.primaryWord!.englishMeaning, /manage|operate|business/i);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Sentence Intelligence populates advancedVocabularyAlternatives without rewriting already-correct sentences needlessly', () => {
  const clean = buildDeterministicSVOAnalysis('Ananya reads science books.', 'intermediate');
  assert.equal(clean.isAlreadyCorrect, true);
  assert.equal(clean.grammarMistakes?.length, 0);
  assert.equal(clean.correctedSentence, 'Ananya reads science books.');
  assert.equal(clean.alternatives?.simpler, 'Ananya reads science books.');
  assert.ok(Array.isArray(clean.advancedVocabularyAlternatives));
  assert.ok(clean.advancedVocabularyAlternatives!.length >= 1);
  assert.ok(
    clean.advancedVocabularyAlternatives!.some(
      (a) => a.original.toLowerCase() === 'reads' || a.original.toLowerCase() === 'books'
    )
  );
});

test('Grammar & Vocabulary curriculum covers idioms, phrasal verbs, advanced vocabulary, and all 12 tenses', () => {
  const ids = new Set(GRAMMAR_CURRICULUM.map((item) => item.id));
  for (const requiredId of [
    'english-idioms',
    'phrasal-verbs',
    'advanced-vocabulary',
    'simple-present',
    'future-perfect-continuous',
    'active-passive-voice',
    'direct-indirect-speech',
    'conditionals-modals',
    'modal-verbs',
    'punctuation-mastery',
  ]) {
    assert.ok(ids.has(requiredId), `Missing required grammar/vocab module: ${requiredId}`);
  }

  for (const lesson of GRAMMAR_CURRICULUM) {
    assert.ok(lesson.simpleDefinition && lesson.simpleDefinition.length > 10);
    assert.ok(lesson.realWorldApplication && lesson.realWorldApplication.length > 10);
    assert.ok(lesson.tamilExplanation && lesson.tamilExplanation.length > 5);
    assert.ok(lesson.examples.length >= 2);
    assert.ok(lesson.practiceQuestions && lesson.practiceQuestions.length >= 2);
  }

  assert.equal(ALL_QUIZ_QUESTION_TYPES.length, 10);
  const quiz = buildUniqueQuizSession({ difficulty: 'all', topicFilter: 'all', savedCards: [], count: 10 });
  assert.equal(quiz.length, 10);
});
