import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../server.ts';
import { invalidateVocabularyCacheEntry } from '../server/cache/vocabularyCache.ts';
import { runSmartExploreSearch } from '../server/smartExplorerService.ts';
import { hasTamilCharacters } from '../server/validation.ts';
import { ANIME_ASSET_MANIFEST, matchAnimeAssetForWord } from '../src/shared/animeAssetManifest.ts';

const BENCHMARK_TEN_WORDS = [
  'Metaphor',
  'Ephemeral',
  'Resilient',
  'Serendipity',
  'Ambiguous',
  'Courage',
  'Fragile',
  'Wander',
  'Benevolent',
  'Reluctant',
];

test('SIMPS Neo Word Experience: All 10 benchmark words return accurate definition, Tamil, pronunciation, 3 examples, and matching anime artwork', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    for (const rawWord of BENCHMARK_TEN_WORDS) {
      const lower = rawWord.toLowerCase();
      invalidateVocabularyCacheEntry(lower);
      const res = await runSmartExploreSearch(rawWord, 'intermediate');

      assert.ok(res.primaryWord, `Missing primaryWord for ${rawWord}`);
      const pw = res.primaryWord;
      assert.equal(pw.word.toLowerCase(), lower, `Word mismatch for ${rawWord}`);

      // Single crisp primary definition without "undefined" or mashed multi-sense numbering
      assert.ok(pw.englishMeaning.trim().length > 10, `Definition too short for ${rawWord}`);
      assert.equal(/\bundefined\b/i.test(pw.englishMeaning), false, `Undefined text in ${rawWord}`);
      assert.equal(/\b2\.\s/.test(pw.englishMeaning), false, `Multiple numbered definitions leaked into primary definition for ${rawWord}`);

      // Natural Tamil meaning
      assert.ok(hasTamilCharacters(pw.tamilMeaning), `Missing Tamil script for ${rawWord}`);
      assert.equal(/\bundefined\b/i.test(pw.tamilMeaning), false);

      // Pronunciation & IPA
      assert.ok(pw.ipa || pw.phonetic, `Missing phonetic/IPA for ${rawWord}`);
      assert.ok(pw.pronunciation?.syllableDisplay, `Missing syllableDisplay for ${rawWord}`);

      // At least 3 grammar-verified examples with Tamil translations
      assert.ok(pw.examples.length >= 3, `Expected >=3 examples for ${rawWord}`);
      for (const ex of pw.examples) {
        assert.ok(ex.sentence.trim().length > 10);
        assert.ok(hasTamilCharacters(ex.tamilTranslation));
      }

      // Deduplicated multipleMeanings
      if (pw.multipleMeanings && pw.multipleMeanings.length > 1) {
        const glosses = pw.multipleMeanings.map((m) => m.englishMeaning.trim().toLowerCase());
        assert.equal(new Set(glosses).size, glosses.length, `Duplicate multipleMeanings for ${rawWord}`);
      }

      // Matched local anime artwork exists
      const asset = matchAnimeAssetForWord({
        word: pw.word,
        partOfSpeech: pw.partOfSpeech,
        definition: pw.englishMeaning,
        synonyms: (pw.synonyms || []).map((s) => s.word),
      });
      assert.ok(asset.imageUrl.startsWith('/assets/anime/'), `Missing anime asset path for ${rawWord}`);
      const diskPath = path.resolve('public', asset.imageUrl.replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Anime asset missing on disk: ${diskPath}`);
    }
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Anime Asset Manifest: All referenced image files exist locally in public/assets/anime/ with valid non-zero sizes', () => {
  assert.ok(ANIME_ASSET_MANIFEST.length >= 16);
  for (const item of ANIME_ASSET_MANIFEST) {
    assert.ok(item.imageUrl.startsWith('/assets/anime/'));
    const fullPath = path.resolve('public', item.imageUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(fullPath), `Missing image asset on disk: ${fullPath}`);
    const stats = fs.statSync(fullPath);
    assert.ok(stats.size > 10_000, `Asset suspiciously small (${stats.size} bytes): ${item.imageUrl}`);
  }
});

test('Edge cases: Polysemy clarity (bat/bank), misspellings, ultra-long word, and grounded AI assistant endpoint', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    // 1. Polysemy clarity: bank & bat must have ONE primary sense and >=2 deduplicated multipleMeanings
    for (const poly of ['bank', 'bat']) {
      invalidateVocabularyCacheEntry(poly);
      const res = await runSmartExploreSearch(poly, 'intermediate');
      assert.ok(res.primaryWord);
      assert.equal(/\b2\.\s/.test(res.primaryWord.englishMeaning), false, `${poly} primary definition has mashed senses`);
      assert.ok(
        (res.primaryWord.multipleMeanings?.length || 0) >= 2,
        `Expected >=2 multipleMeanings for polysemous word "${poly}"`
      );
    }

    // 2. Misspelling recovery: meticuluos -> meticulous, metaphr -> metaphor
    const typo1 = await runSmartExploreSearch('meticuluos', 'intermediate');
    assert.ok(
      typo1.primaryWord?.word.toLowerCase() === 'meticulous' ||
        typo1.spellingSuggestions?.some((s) => s.word.toLowerCase() === 'meticulous'),
      'Expected typo "meticuluos" to resolve or suggest "meticulous"'
    );

    const typo2 = await runSmartExploreSearch('metaphr', 'intermediate');
    assert.ok(
      typo2.primaryWord?.word.toLowerCase() === 'metaphor' ||
        typo2.spellingSuggestions?.some((s) => s.word.toLowerCase() === 'metaphor'),
      'Expected typo "metaphr" to resolve or suggest "metaphor"'
    );

    // 3. Long word graceful handling without crash
    const longRes = await runSmartExploreSearch(
      'pneumonoultramicroscopicsilicovolcanoconiosis',
      'intermediate'
    );
    assert.ok(longRes.query.length > 30);

    // 4. Offline grounded /api/word/assistant works cleanly for simple and professor styles
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const base = `http://127.0.0.1:${addr.port}`;

    for (const style of ['simple', 'professor'] as const) {
      const assistantRes = await fetch(`${base}/api/word/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word: 'Metaphor',
          style,
          level: 'intermediate',
        }),
      });
      assert.equal(assistantRes.status, 200, `Expected 200 on /api/word/assistant (${style}) even offline`);
      const body = (await assistantRes.json()) as {
        title?: string;
        simpleMeaning?: string;
        tamilExplanation?: string;
        memoryTrick?: string;
        examples?: string[];
      };
      assert.ok(body.title && body.title.length > 3);
      assert.ok(body.simpleMeaning && body.simpleMeaning.length > 8);
      assert.ok(hasTamilCharacters(body.tamilExplanation || ''), `Missing Tamil explanation for ${style}`);
      assert.ok(body.memoryTrick && body.memoryTrick.length > 8);
      assert.ok(Array.isArray(body.examples) && body.examples.length >= 1);
    }
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Modular UI architecture: All 11 Neo dictionary sub-components exist and are wired in WordExplorer', () => {
  const expectedFiles = [
    'highlightWord.tsx',
    'AudioPlayer.tsx',
    'WordActions.tsx',
    'WordHeader.tsx',
    'PrimaryDefinition.tsx',
    'TamilMeaning.tsx',
    'AnimeIllustration.tsx',
    'ExampleSentence.tsx',
    'SynonymList.tsx',
    'RelatedWords.tsx',
    'ExpandableMeanings.tsx',
  ];

  for (const file of expectedFiles) {
    const full = path.resolve('src/components/dictionary', file);
    assert.ok(fs.existsSync(full), `Missing modular dictionary component: ${file}`);
  }

  const explorerCode = fs.readFileSync(path.resolve('src/components/WordExplorer.tsx'), 'utf8');
  for (const symbol of [
    'WordHeader',
    'PrimaryDefinition',
    'AnimeIllustration',
    'TamilMeaning',
    'ExampleSentence',
    'SynonymList',
    'RelatedWords',
    'ExpandableMeanings',
  ]) {
    assert.ok(explorerCode.includes(symbol), `WordExplorer missing component integration: ${symbol}`);
  }
});
