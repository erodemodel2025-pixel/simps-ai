import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import { createApp } from '../server.ts';
import {
  detectGrammarErrorQuery,
  discoverReverseCandidates,
  matchCuratedReverseConcept,
} from '../server/agents/queryAgents.ts';
import { isSafePublicImageUrl, planVisualSearch } from '../server/agents/visualAgents.ts';
import { extractContextualDisambiguation } from '../server/contextEngine.ts';
import { getDailyWordHistoryList, getOrCreateDailyWord } from '../server/dailyWordService.ts';
import { DictionaryDatabase, seedCuratedLexiconIntoDb } from '../server/dictionaryDb.ts';
import { runDeterministicGrammarCheck } from '../server/fallbacks.ts';
import {
  buildSentence,
  decodeParagraph,
  generateReadingPassage,
} from '../server/geminiService.ts';
import { runQaSuite } from '../server/qaRunner.ts';
import { runSmartExploreSearch } from '../server/smartExplorerService.ts';
import { hasTamilCharacters } from '../server/validation.ts';

test('Polysemy Visual & Context Separation: mouse, ring, bark, bank, spring', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';
  try {
    const cases = [
      {
        word: 'mouse',
        meaningA: 'a computer input device moved on a desk to click icons',
        matchA: /computer|mouse|cursor/i,
        meaningB: 'a small rodent animal with whiskers',
        matchB: /rodent|wildlife|animal/i,
        queryA: 'computer mouse click cursor',
        queryB: 'small rodent mouse with whiskers',
      },
      {
        word: 'ring',
        meaningA: 'a circular band worn on a finger as diamond jewelry',
        matchA: /ring|jewelry|diamond/i,
        meaningB: 'the loud sound of a bell or telephone ringing',
        matchB: /bell|sound|phone/i,
        queryA: 'diamond wedding ring on finger',
        queryB: 'loud phone bell ring sound',
      },
      {
        word: 'bark',
        meaningA: 'the tough outer wooden covering of a tree trunk',
        matchA: /tree|wood|botan|forest/i,
        meaningB: 'the sharp loud sound made by a dog',
        matchB: /dog|animal/i,
        queryA: 'rough oak tree bark wood texture',
        queryB: 'loud dog bark sound',
      },
      {
        word: 'bank',
        meaningA: 'a financial institution where people deposit money',
        matchA: /bank|finance|currency|money|architecture/i,
        meaningB: 'the sloping land beside a river stream',
        matchB: /river|water|shore/i,
        queryA: 'deposit money bank account finance',
        queryB: 'picnic on the river bank stream',
      },
      {
        word: 'spring',
        meaningA: 'natural fresh water flowing out of the ground',
        matchA: /water|spring|fountain|nature/i,
        meaningB: 'a spiral metal coil that bounces back when pressed',
        matchB: /coil|metal|spiral|mechanical/i,
        queryA: 'natural hot water spring stream',
        queryB: 'metal coil spring inside machine',
      },
    ];

    for (const c of cases) {
      const planA = planVisualSearch({ word: c.word, partOfSpeech: 'noun', intendedMeaning: c.meaningA });
      const planB = planVisualSearch({ word: c.word, partOfSpeech: 'noun', intendedMeaning: c.meaningB });
      const txtA = `${planA.svgTopic} ${planA.visualConcept} ${planA.searchQueries.join(' ')}`;
      const txtB = `${planB.svgTopic} ${planB.visualConcept} ${planB.searchQueries.join(' ')}`;
      assert.match(txtA, c.matchA, `${c.word} sense A failed: ${txtA}`);
      assert.match(txtB, c.matchB, `${c.word} sense B failed: ${txtB}`);
      assert.notEqual(planA.svgTopic, planB.svgTopic, `${c.word} senses must use distinct svgTopic`);

      const ctxA = extractContextualDisambiguation(c.queryA);
      const ctxB = extractContextualDisambiguation(c.queryB);
      assert.ok(ctxA && ctxB, `Missing context disambiguation for ${c.word}`);
      assert.notEqual(ctxA.domainLabel, ctxB.domainLabel);
    }

    // Verify smart-search picks botany meaning on "tree bark trunk"
    const barkSearch = await runSmartExploreSearch('tree bark trunk', 'intermediate');
    assert.ok(barkSearch.primaryWord);
    assert.equal(barkSearch.primaryWord.word.toLowerCase(), 'bark');
    assert.match(barkSearch.primaryWord.englishMeaning, /tree|wood|outer/i);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Deterministic Reading, Paragraph Decode & Sentence Build fast fallback guarantees', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';
  try {
    const t0 = performance.now();
    const reading = await generateReadingPassage({
      level: 'intermediate',
      genre: 'Science',
      topic: 'Solar Microgrids',
    });
    const elapsed = performance.now() - t0;
    assert.ok(elapsed < 2000, `Expected fast reading fallback, took ${elapsed}ms`);
    assert.ok(reading.passage.length > 80);
    assert.ok(reading.questions.length >= 3);
    for (const kv of reading.keyVocabulary) {
      assert.match(
        reading.passage,
        new RegExp(`\\b${kv.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
        `Key vocabulary word "${kv.word}" missing from reading passage`
      );
    }

    const decoded = await decodeParagraph(
      'Coastal wetlands absorb storm waves cleanly. Preserving wetlands protects towns nearby.',
      'intermediate'
    );
    assert.equal(decoded.sentences.length, 2);
    assert.ok(hasTamilCharacters(decoded.tamilSummary));

    const built = await buildSentence({
      subject: 'The engineer',
      verb: 'tested',
      object: 'the solar battery',
      place: 'in the lab',
      level: 'intermediate',
    });
    assert.ok(built.basicSentence.length > 10);
    assert.ok(hasTamilCharacters(built.tamilTranslation));
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Grammar engine catches repaired patterns without false positives on valid sentences', () => {
  const errorInputs: Array<[string, RegExp]> = [
    ['They was happy with their exam results.', /they were happy/i],
    ['There books are on the table.', /their books/i],
    ['Your very kind to help me.', /you're very kind/i],
    ['If I was rich, I would travel the world.', /if i were/i],
    ['She explained me the rule yesterday.', /explained to me/i],
  ];

  for (const [text, expected] of errorInputs) {
    const checked = runDeterministicGrammarCheck(text, 'check', 'intermediate');
    assert.equal(checked.hasErrors, true, `Expected error detection for "${text}"`);
    assert.match(checked.corrected, expected);
    assert.equal(detectGrammarErrorQuery(text), true, `Expected smart-search grammar detection for "${text}"`);
  }

  for (const valid of [
    'They are happy with their exam results.',
    'She explained the rule to me clearly.',
    'If I were you, I would read more books.',
  ]) {
    const checked = runDeterministicGrammarCheck(valid, 'check', 'intermediate');
    assert.equal(checked.hasErrors, false, `False positive on valid sentence: "${valid}"`);
    assert.equal(detectGrammarErrorQuery(valid), false, `Smart-search false positive on: "${valid}"`);
  }
});

test('Reverse dictionary fixes: generosity & veterinarian', async () => {
  const genMatch = matchCuratedReverseConcept('the act of giving something to others');
  assert.equal(genMatch?.entry.word, 'generosity');

  const genDiscover = await discoverReverseCandidates('the act of giving something to others', 'intermediate');
  assert.equal(genDiscover.bestCandidates[0]?.toLowerCase(), 'generosity');

  const vetDiscover = await discoverReverseCandidates('someone who treats sick animals', 'intermediate');
  assert.equal(vetDiscover.bestCandidates[0]?.toLowerCase(), 'veterinarian');
});

test('Daily Word 45-day rollover inside isolated :memory: SQLite DB without touching live DB', () => {
  const memDb = new DictionaryDatabase(':memory:');
  try {
    seedCuratedLexiconIntoDb(memDb);
    const baseDate = new Date('2026-01-01T00:00:00Z');
    for (let i = 0; i < 45; i++) {
      const dateKey = new Date(baseDate.getTime() + i * 86_400_000).toISOString().slice(0, 10);
      const { entry } = getOrCreateDailyWord(dateKey, memDb);
      assert.equal(entry.dateKey, dateKey);
      assert.ok(entry.word.length > 0);
      assert.ok(hasTamilCharacters(entry.tamilMeaning));
    }
    assert.equal(getDailyWordHistoryList(45, memDb).length, 45);
    assert.equal(getDailyWordHistoryList(-5, memDb).length, 1);
    assert.equal(getDailyWordHistoryList(9999, memDb).length, 45);
    assert.equal(getDailyWordHistoryList(Number.NaN, memDb).length, 30);
  } finally {
    memDb.close();
  }
});

test('Full Autonomous QA Runner meets 200+ Dictionary, 200+ Visual, 150+ Synonym, 150+ Tamil & Security checks', async () => {
  const app = createApp();
  const report = await runQaSuite({ expressApp: app });

  const catMap = new Map(report.categories.map((c) => [c.id, c]));
  assert.ok((catMap.get('dictionary')?.total || 0) >= 200, `Dictionary count ${catMap.get('dictionary')?.total} < 200`);
  assert.ok((catMap.get('visuals')?.total || 0) >= 200, `Visuals count ${catMap.get('visuals')?.total} < 200`);
  assert.ok((catMap.get('synonyms')?.total || 0) >= 150, `Synonyms count ${catMap.get('synonyms')?.total} < 150`);
  assert.ok((catMap.get('tamil')?.total || 0) >= 150, `Tamil count ${catMap.get('tamil')?.total} < 150`);

  assert.equal(
    report.totals.failed,
    0,
    `QA suite reported ${report.totals.failed} failure(s): ${report.checks
      .filter((c) => c.status === 'fail')
      .map((c) => `${c.id}: ${c.reason}`)
      .join(' | ')}`
  );

  // Also test live HTTP QA endpoints on ephemeral port
  const server = await new Promise<http.Server>((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  try {
    const port = (server.address() as AddressInfo).port;
    const summaryRes = await fetch(`http://127.0.0.1:${port}/api/qa/summary`);
    assert.equal(summaryRes.status, 200);
    const summaryJson = (await summaryRes.json()) as { latest?: { runId?: string } };
    assert.equal(summaryJson.latest?.runId, report.runId);

    const badCatRes = await fetch(`http://127.0.0.1:${port}/api/qa/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: 'nonexistent_category' }),
    });
    assert.equal(badCatRes.status, 400);

    assert.equal(isSafePublicImageUrl('https://127.0.0.1/internal.png'), false);
    assert.equal(isSafePublicImageUrl('https://upload.wikimedia.org/safe.jpg'), true);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
