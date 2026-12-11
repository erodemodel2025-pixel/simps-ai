import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../server.ts';
import { evaluateMoreToKnow } from '../server/agents/moreToKnowAgent.ts';
import {
  getGoogleFlowProviderStatus,
  resolveSafeVisualAssetPath,
  selectMascotForWord,
} from '../server/agents/visualIntelligenceAgent.ts';
import { invalidateVocabularyCacheEntry } from '../server/cache/vocabularyCache.ts';
import {
  runSmartExploreSearch,
  runStageBEnrichment,
  runStageBVisuals,
} from '../server/smartExplorerService.ts';
import { hasTamilCharacters } from '../server/validation.ts';

test('V5 Stage A resolves all 10 core direct words rapidly with meaning, Tamil, IPA, and 3 verified examples', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  const words = [
    'bibliophile',
    'meticulous',
    'ephemeral',
    'serene',
    'conscientious',
    'ubiquitous',
    'resilient',
    'ambiguous',
    'benevolent',
    'elated',
  ];

  try {
    for (const word of words) {
      invalidateVocabularyCacheEntry(word);
      const res = await runSmartExploreSearch(word, 'intermediate');
      assert.ok(res.primaryWord, `Expected primaryWord for "${word}"`);
      assert.equal(res.primaryWord.word.toLowerCase(), word);
      assert.ok(res.primaryWord.englishMeaning.trim().length > 8, `Missing meaning for ${word}`);
      assert.ok(hasTamilCharacters(res.primaryWord.tamilMeaning), `Missing Tamil meaning for ${word}`);
      assert.ok(res.primaryWord.ipa || res.primaryWord.phonetic, `Missing phonetics for ${word}`);
      assert.ok(res.primaryWord.examples.length >= 3, `Expected >=3 examples for ${word}`);
      assert.ok(res.timingMs, `Missing timingMs breakdown for ${word}`);
      assert.ok(
        res.timingMs.initialResponseMs < 1000,
        `Expected Stage A curated lookup <1000ms for ${word}, got ${res.timingMs.initialResponseMs}ms`
      );
    }
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('V5 Stage A resolves English reverse clues, "X meaning" queries, and Tamil clues accurately', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  const cases: Array<{ query: string; expectedWord: string }> = [
    { query: 'Someone who loves books', expectedWord: 'bibliophile' },
    { query: 'Someone who speaks many languages', expectedWord: 'polyglot' },
    { query: 'Something that lasts for a very short time', expectedWord: 'ephemeral' },
    { query: 'A person who pays attention to every detail', expectedWord: 'meticulous' },
    { query: 'The smell of earth after rain', expectedWord: 'petrichor' },
    { query: 'Fear of being alone', expectedWord: 'monophobia' },
    { query: 'Meticulous meaning', expectedWord: 'meticulous' },
    { query: 'புத்தகங்களை மிகவும் விரும்புபவர்', expectedWord: 'bibliophile' },
    { query: 'மழைக்குப் பிறகு வரும் மண் வாசனை', expectedWord: 'petrichor' },
    { query: 'மிகவும் கவனமாகச் செயல்படுபவர்', expectedWord: 'meticulous' },
  ];

  try {
    for (const c of cases) {
      const res = await runSmartExploreSearch(c.query, 'intermediate');
      assert.ok(res.primaryWord, `Expected match for query "${c.query}"`);
      assert.equal(
        res.primaryWord.word.toLowerCase(),
        c.expectedWord,
        `Query "${c.query}" resolved to "${res.primaryWord.word}" instead of "${c.expectedWord}"`
      );
      assert.ok(hasTamilCharacters(res.primaryWord.tamilMeaning));
      assert.ok(res.timingMs && res.timingMs.initialResponseMs < 1500);
    }
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('V5 Multi-layer vocabulary cache serves warm repeated queries cleanly under 50ms', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    invalidateVocabularyCacheEntry('melancholy');
    const cold = await runSmartExploreSearch('melancholy', 'intermediate');
    assert.equal(cold.primaryWord?.word.toLowerCase(), 'melancholy');
    assert.equal(cold.timingMs?.cacheHit, false);

    const warm = await runSmartExploreSearch('melancholy', 'intermediate');
    assert.equal(warm.primaryWord?.word.toLowerCase(), 'melancholy');
    assert.equal(warm.timingMs?.cacheHit, true);
    assert.ok(
      (warm.timingMs?.initialResponseMs ?? 999) < 50,
      `Expected warm cache hit <50ms, got ${warm.timingMs?.initialResponseMs}ms`
    );
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('V5 MoreToKnow quality gate elevates genuine origins/quirks and omits filler when nothing verified exists', () => {
  for (const w of ['petrichor', 'bibliophile', 'ephemeral', 'meticulous', 'rhythm']) {
    const insight = evaluateMoreToKnow({ word: w, englishMeaning: 'Verified vocabulary item.' });
    assert.ok(insight && insight.visible, `Expected verified highlight insight for ${w}`);
    assert.ok(insight.summary.length > 30);
    assert.equal(/letter\s*count|vowelCount|starts with the letter/i.test(insight.summary), false);
  }

  const genericStub = evaluateMoreToKnow({
    word: 'table',
    englishMeaning: 'A piece of furniture with a flat top supported by legs.',
  });
  assert.equal(genericStub, null, 'Generic entry with no verified quirk/origin must return null');
});

test('V5 Visual Intelligence Agent enforces honest Google Flow status, mascot selection, path confinement, and zero unverified leaks', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    const flowStatus = getGoogleFlowProviderStatus();
    assert.equal(flowStatus.provider, 'Google Flow');
    assert.equal(flowStatus.supported, false);

    assert.equal(
      selectMascotForWord({ word: 'petrichor', partOfSpeech: 'noun', definition: 'smell of rain in nature science' }),
      'curious_scholar'
    );
    assert.equal(
      selectMascotForWord({ word: 'rhythm', partOfSpeech: 'noun', definition: 'sound pattern' }),
      'pronunciation_master'
    );
    assert.equal(
      selectMascotForWord({ word: 'serene', partOfSpeech: 'adjective', definition: 'calm', isTamilQuery: true }),
      'tamil_bridge'
    );

    assert.equal(resolveSafeVisualAssetPath('../etc', 'passwd'), null);
    assert.equal(resolveSafeVisualAssetPath('bibliophile', '../../secret.png'), null);
    assert.equal(resolveSafeVisualAssetPath('bibliophile', 'script.js'), null);
    const validAsset = resolveSafeVisualAssetPath('Bibliophile', 'ai-1.png');
    assert.ok(validAsset && validAsset.filePath.includes('cache'));
    assert.equal(validAsset?.mimeType, 'image/png');

    const visualWords = [
      { word: 'bibliophile', pos: 'noun', def: 'a person who collects or has a great love of books' },
      { word: 'polyglot', pos: 'noun', def: 'knowing and able to use several languages' },
      { word: 'petrichor', pos: 'noun', def: 'pleasant earthy scent after rain' },
      { word: 'acrophobia', pos: 'noun', def: 'fear of heights' },
      { word: 'ephemeral', pos: 'adjective', def: 'lasting for a very short time' },
      { word: 'serene', pos: 'adjective', def: 'calm and peaceful' },
      { word: 'meticulous', pos: 'adjective', def: 'showing great attention to detail' },
      { word: 'astronomer', pos: 'noun', def: 'scientist who studies stars and planets' },
      { word: 'philosophy', pos: 'noun', def: 'study of wisdom and fundamental truth' },
      { word: 'entomologist', pos: 'noun', def: 'scientist who studies insects' },
    ];

    // Check offline / clean conceptual fallback + verification discipline across visual set
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new Error('offline test fetch');
    }) as typeof fetch;

    try {
      for (const item of visualWords) {
        const res = await runStageBVisuals({
          word: item.word,
          partOfSpeech: item.pos,
          definition: item.def,
          allowAiGeneration: false,
        });
        assert.equal(res.flowSupported, false);
        assert.ok(res.recommendedMascot);
        assert.ok(res.images.length >= 1);
        for (const img of res.images) {
          assert.ok(
            img.kind === 'conceptual' || img.verification?.decision === 'APPROVE',
            `Unverified non-conceptual image leaked for ${item.word}`
          );
        }
      }
    } finally {
      globalThis.fetch = origFetch;
    }
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('V5 Express endpoints expose Stage B enrichment, visuals, path-confined asset serving, metrics, and categorized errors', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const base = `http://127.0.0.1:${addr.port}`;

    const badSearch = await fetch(`${base}/api/explorer/smart-search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '   ' }),
    });
    assert.equal(badSearch.status, 400);
    const badJson = (await badSearch.json()) as { errorCategory?: string };
    assert.equal(badJson.errorCategory, 'invalid_word');

    const fastRes = await fetch(`${base}/api/explorer/smart-search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'bibliophile', level: 'intermediate' }),
    });
    assert.equal(fastRes.status, 200);
    const fastJson = (await fastRes.json()) as {
      primaryWord?: { word: string; moreToKnow?: { visible: boolean } | null };
      timingMs?: { initialResponseMs: number };
    };
    assert.equal(fastJson.primaryWord?.word.toLowerCase(), 'bibliophile');
    assert.equal(fastJson.primaryWord?.moreToKnow?.visible, true);
    assert.ok((fastJson.timingMs?.initialResponseMs ?? 9999) < 2000);

    const enrichRes = await fetch(`${base}/api/explorer/enrich`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word: 'meticulous', level: 'intermediate' }),
    });
    assert.equal(enrichRes.status, 200);
    const enrichJson = (await enrichRes.json()) as {
      word: string;
      examples: unknown[];
      moreToKnow?: { visible: boolean } | null;
    };
    assert.equal(enrichJson.word.toLowerCase(), 'meticulous');
    assert.ok(enrichJson.examples.length >= 3);
    assert.equal(enrichJson.moreToKnow?.visible, true);

    const visRes = await fetch(`${base}/api/explorer/visuals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        word: 'bibliophile',
        partOfSpeech: 'noun',
        definition: 'A person who loves books',
      }),
    });
    assert.equal(visRes.status, 200);
    const visJson = (await visRes.json()) as {
      flowSupported: boolean;
      images: unknown[];
      recommendedMascot: string;
    };
    assert.equal(visJson.flowSupported, false);
    assert.ok(visJson.images.length >= 1);
    assert.ok(visJson.recommendedMascot);

    const traversalRes = await fetch(`${base}/api/visuals/asset/..%2Fetc/passwd`);
    assert.equal(traversalRes.status, 404);

    const metricsRes = await fetch(`${base}/api/metrics/performance`);
    assert.equal(metricsRes.status, 200);
    const metricsJson = (await metricsRes.json()) as {
      metrics: { sampleCount: number; p50InitialMs: number; p95InitialMs: number; cacheHitRatio: number };
      googleFlow: { supported: boolean };
    };
    assert.ok(metricsJson.metrics.sampleCount >= 1);
    assert.equal(typeof metricsJson.metrics.p50InitialMs, 'number');
    assert.equal(typeof metricsJson.metrics.p95InitialMs, 'number');
    assert.equal(metricsJson.googleFlow.supported, false);

    // Ensure runStageBEnrichment direct call cleans up cache cleanly too
    const directEnrich = await runStageBEnrichment('ephemeral', 'intermediate');
    assert.equal(directEnrich.word.toLowerCase(), 'ephemeral');
    assert.ok(directEnrich.examples.length >= 3);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
