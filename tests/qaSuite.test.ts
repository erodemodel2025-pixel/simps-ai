import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ensureThreeVerifiedExamples } from '../server/agents/exampleAgent.ts';
import { finalizeAndAuditDossier } from '../server/agents/qaAgent.ts';
import { understandQuery } from '../server/agents/queryAgents.ts';
import { resolveAndVerifyTamilTranslation } from '../server/agents/tamilAgent.ts';
import {
  evaluateVisualMetadataRules,
  isSafePublicImageUrl,
  planVisualSearch,
  verifyVisualCandidate,
} from '../server/agents/visualAgents.ts';
import { retrieveRelevantVisuals } from '../server/imageService.ts';
import { runSmartExploreSearch } from '../server/smartExplorerService.ts';
import { hasTamilCharacters } from '../server/validation.ts';
import type { VisualImageItem } from '../src/shared/types.ts';

const BENCHMARK_CASES: { input: string; expectedWord: string; expectedTopic: string }[] = [
  { input: 'Someone who loves books', expectedWord: 'bibliophile', expectedTopic: 'books' },
  { input: 'Someone who speaks many languages', expectedWord: 'polyglot', expectedTopic: 'polyglot' },
  { input: 'Pleasant smell after rain', expectedWord: 'petrichor', expectedTopic: 'weather' },
  { input: 'Fear of heights', expectedWord: 'acrophobia', expectedTopic: 'acrophobia' },
  { input: 'Something that lasts briefly', expectedWord: 'ephemeral', expectedTopic: 'ephemeral' },
  { input: 'Calm and peaceful', expectedWord: 'serene', expectedTopic: 'nature' },
  { input: 'Very careful about details', expectedWord: 'meticulous', expectedTopic: 'meticulous' },
  { input: 'Someone who studies stars', expectedWord: 'astronomer', expectedTopic: 'astronomer' },
  { input: 'Love of wisdom', expectedWord: 'philosophy', expectedTopic: 'philosophy' },
  { input: 'One who studies insects', expectedWord: 'entomologist', expectedTopic: 'entomologist' },
  { input: 'Extremely happy', expectedWord: 'elated', expectedTopic: 'emotions' },
  { input: 'Someone who collects books', expectedWord: 'bibliophile', expectedTopic: 'books' },
];

test('Benchmark Suite: All 12 core meanings resolve accurately with Tamil, 3 verified examples, and safe visual plans', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    for (const bench of BENCHMARK_CASES) {
      const res = await runSmartExploreSearch(bench.input, 'intermediate');
      assert.ok(res.primaryWord, `Missing primaryWord for "${bench.input}"`);
      assert.equal(
        res.primaryWord.word.toLowerCase(),
        bench.expectedWord,
        `Expected ${bench.expectedWord} for "${bench.input}", got ${res.primaryWord.word}`
      );
      assert.ok(
        hasTamilCharacters(res.primaryWord.tamilMeaning),
        `Missing natural Tamil script for ${bench.expectedWord}`
      );
      assert.ok(
        !/configure server ai key/i.test(res.primaryWord.tamilSimpleExplanation || ''),
        `Internal key notice leaked into Tamil field for ${bench.expectedWord}`
      );
      assert.equal(
        res.primaryWord.examples.length,
        3,
        `Expected exactly 3 verified examples for ${bench.expectedWord}`
      );
      for (const ex of res.primaryWord.examples) {
        assert.ok(ex.sentence.trim().length > 10, `Empty example sentence for ${bench.expectedWord}`);
        assert.ok(hasTamilCharacters(ex.tamilTranslation), `Missing Tamil translation in example for ${bench.expectedWord}`);
      }
      assert.equal(res.primaryWord.visualPlan?.svgTopic, bench.expectedTopic);
      assert.equal(res.primaryWord.qaReport?.examplesVerifiedOk, true);
      assert.equal(res.primaryWord.qaReport?.noMisleadingVisuals, true);
    }
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Visual Verification Agent rejects silverfish/insects on bibliophile, ocean sunset on petrichor, and SSRF URLs', async () => {
  const bibPlan = planVisualSearch({
    word: 'bibliophile',
    partOfSpeech: 'noun',
    intendedMeaning: 'A person who collects or has a great love of books.',
  });
  assert.ok(bibPlan.forbiddenVisualElements.includes('silverfish'));
  assert.ok(bibPlan.searchQueries.some((q) => q.toLowerCase().includes('book')));

  const silverfishCandidate: VisualImageItem = {
    id: 'bad-silverfish',
    title: 'Lepisma saccharina (Silverfish insect)',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/silverfish.jpg',
    attribution: 'Wikimedia Commons',
    provider: 'Wikimedia Commons',
    concept: 'silverfish bug',
    englishCaption: 'Silverfish pest eating paper',
    tamilCaption: '',
    kind: 'photo',
  };
  const metaReject = evaluateVisualMetadataRules(silverfishCandidate, bibPlan);
  assert.ok(metaReject, 'Expected silverfish on bibliophile to be rejected');
  assert.equal(metaReject?.decision, 'REJECT');
  assert.equal(metaReject?.misleading_content, true);

  const fullVerifyReject = await verifyVisualCandidate(silverfishCandidate, bibPlan);
  assert.equal(fullVerifyReject.approved, false);
  assert.equal(fullVerifyReject.report.decision, 'REJECT');

  const petrichorPlan = planVisualSearch({
    word: 'petrichor',
    partOfSpeech: 'noun',
    intendedMeaning: 'A pleasant smell that frequently accompanies the first rain after dry weather.',
  });
  const oceanSunset: VisualImageItem = {
    id: 'bad-sunset',
    title: 'Calm ocean sunset at beach resort',
    imageUrl: 'https://example.com/ocean-sunset.jpg',
    attribution: 'Stock',
    provider: 'Openverse',
    concept: 'ocean sunset',
    englishCaption: 'Tropical ocean sunset',
    tamilCaption: '',
    kind: 'photo',
  };
  const sunsetReject = evaluateVisualMetadataRules(oceanSunset, petrichorPlan);
  assert.ok(sunsetReject);
  assert.equal(sunsetReject?.decision, 'REJECT');

  assert.equal(isSafePublicImageUrl('https://upload.wikimedia.org/test.jpg'), true);
  assert.equal(isSafePublicImageUrl('http://upload.wikimedia.org/test.jpg'), false);
  assert.equal(isSafePublicImageUrl('https://127.0.0.1/secret.png'), false);
  assert.equal(isSafePublicImageUrl('https://192.168.1.10/img.jpg'), false);
  assert.equal(isSafePublicImageUrl('https://localhost:3000/img.jpg'), false);
});

test('Offline/unverified visual retrieval withholds unverified external stock images and relies on curated conceptual safety', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    const visuals = await retrieveRelevantVisuals({
      word: 'bibliophile',
      partOfSpeech: 'noun',
      definitionHint: 'A person who loves and collects books.',
      concepts: ['bibliophile'],
      visualScenes: [],
      isAbstract: false,
    });
    assert.ok(
      visuals.every((v) => v.kind === 'conceptual'),
      'External unverified stock images must never be shown without pixel verification'
    );
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('QA Agent strips unapproved external visuals and enforces 3 verified examples across POS categories', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    // Test Tamil & 3-example guarantees across verb, adverb, idiom, phrasal verb, polysemous word
    const posSamples = [
      { word: 'discover', pos: 'verb', def: 'To find something unexpectedly or during a search.' },
      { word: 'meticulously', pos: 'adverb', def: 'In a way that shows great attention to detail.' },
      { word: 'break the ice', pos: 'idiom', def: 'To make people feel relaxed in a social setting.' },
      { word: 'figure out', pos: 'phrasal verb', def: 'To understand or solve a problem after thinking.' },
      { word: 'bat', pos: 'noun', def: 'A wooden implement used for hitting a ball, or a nocturnal flying mammal.' },
    ];

    for (const sample of posSamples) {
      const tamil = await resolveAndVerifyTamilTranslation({
        word: sample.word,
        partOfSpeech: sample.pos,
        englishDefinition: sample.def,
      });
      assert.ok(hasTamilCharacters(tamil.tamilMeaning), `Missing Tamil for ${sample.word}`);

      const examples = await ensureThreeVerifiedExamples({
        word: sample.word,
        partOfSpeech: sample.pos,
        englishDefinition: sample.def,
        tamilMeaning: tamil.tamilMeaning,
        level: 'intermediate',
      });
      assert.equal(examples.length, 3, `Expected 3 examples for ${sample.word}`);
      assert.ok(examples.every((e) => e.sentence.length > 8 && hasTamilCharacters(e.tamilTranslation)));
    }

    // Ensure QA Agent drops any unapproved image item cleanly
    const mockDossier = (await runSmartExploreSearch('bibliophile', 'intermediate')).primaryWord!;
    const audited = finalizeAndAuditDossier({
      ...mockDossier,
      images: [
        {
          id: 'unverified-ext',
          title: 'Random Photo',
          imageUrl: 'https://example.com/random.jpg',
          attribution: 'External',
          provider: 'Openverse',
          concept: 'random',
          englishCaption: 'Random',
          tamilCaption: '',
          kind: 'photo',
          verification: {
            target_word: 'bibliophile',
            intended_meaning: 'book lover',
            visual_description: 'random',
            detected_objects: [],
            semantic_match: false,
            directness_of_match: 'weak',
            misleading_content: false,
            decision: 'REVIEW',
            verifiedBy: 'safety-block',
          },
        },
        ...mockDossier.images,
      ],
    });
    assert.ok(
      audited.images.every((img) => img.kind === 'conceptual' || img.verification?.decision === 'APPROVE')
    );
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Query Understanding Agent routes word lookup, Tamil descriptions, English clues, and comparisons automatically', () => {
  const single = understandQuery('ephemeral');
  assert.equal(single.intent, 'word_lookup');
  assert.equal(single.language, 'English');

  const tamilDesc = understandQuery('மழைக்குப் பிறகு வரும் மண் வாசனை');
  assert.equal(tamilDesc.intent, 'tamil_to_english');
  assert.equal(tamilDesc.language, 'Tamil');

  const engDesc = understandQuery('Someone who studies insects');
  assert.equal(engDesc.intent, 'reverse_meaning');

  const cmp = understandQuery('happy vs joyful');
  assert.equal(cmp.intent, 'comparison');
  assert.deepEqual(cmp.comparisonWords, ['happy', 'joyful']);
});

test('UI Editorial Audit: WordExplorer removes universal word-length trivia and static pill clutter', () => {
  const explorerCode = fs.readFileSync(path.resolve('src/components/WordExplorer.tsx'), 'utf8');
  assert.equal(explorerCode.includes('Word Structure Fact'), false);
  assert.equal(explorerCode.includes('vowelCount'), false);
  assert.ok(explorerCode.includes('renderHighlightedSentence'));
  assert.ok(explorerCode.includes('More to know about this word'));

  const libraryCode = fs.readFileSync(path.resolve('src/components/WordIllustrationsLibrary.tsx'), 'utf8');
  for (const topic of [
    'books',
    'polyglot',
    'weather',
    'acrophobia',
    'ephemeral',
    'meticulous',
    'astronomer',
    'philosophy',
    'entomologist',
  ]) {
    assert.ok(libraryCode.includes(`'${topic}'`), `Missing vector artwork topic: ${topic}`);
  }
});
