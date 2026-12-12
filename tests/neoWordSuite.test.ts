import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../server.ts';
import { resolveSvgTopic } from '../server/agents/visualAgents.ts';
import { invalidateVocabularyCacheEntry } from '../server/cache/vocabularyCache.ts';
import { selectBestPrimarySense } from '../server/dictionaryService.ts';
import { runSmartExploreSearch } from '../server/smartExplorerService.ts';
import { hasTamilCharacters } from '../server/validation.ts';
import { SEMANTIC_VISUAL_GUIDE } from '../src/shared/semanticVisualManifest.ts';
import type { AutocompleteSuggestionItem } from '../src/shared/types.ts';

const BENCHMARK_WORDS = [
  'Creative',
  'Metaphor',
  'Fragile',
  'Courage',
  'Ambiguous',
  'Ephemeral',
  'Serendipity',
  'Resilient',
  'Wander',
  'Benevolent',
  'Reluctant',
];

test('SIMPS Neo 2.0: All 10+ benchmark words return accurate general definition, Tamil, pronunciation, 3 examples, and semantic visual mapping', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    for (const rawWord of BENCHMARK_WORDS) {
      const lower = rawWord.toLowerCase();
      invalidateVocabularyCacheEntry(lower);
      const res = await runSmartExploreSearch(rawWord, 'intermediate');

      assert.ok(res.primaryWord, `Missing primaryWord for ${rawWord}`);
      const pw = res.primaryWord;
      assert.equal(pw.word.toLowerCase(), lower, `Word mismatch for ${rawWord}`);

      // Single crisp general primary definition without "undefined", multi-sense numbering, or marketing jargon for "creative"
      assert.ok(pw.englishMeaning.trim().length > 10, `Definition too short for ${rawWord}`);
      assert.equal(/\bundefined\b/i.test(pw.englishMeaning), false, `Undefined text in ${rawWord}`);
      assert.equal(/\b2\.\s/.test(pw.englishMeaning), false, `Multiple numbered definitions leaked into primary definition for ${rawWord}`);

      if (lower === 'creative') {
        assert.equal(pw.partOfSpeech.toLowerCase(), 'adjective', 'Expected "creative" primary POS to be adjective');
        assert.equal(
          /marketing process/i.test(pw.englishMeaning),
          false,
          'Expected "creative" primary meaning to avoid narrow marketing noun'
        );
        assert.ok(
          /imagination|original|invent|creating/i.test(pw.englishMeaning),
          `Expected general imaginative meaning for creative, got: ${pw.englishMeaning}`
        );
      }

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

      // Dedicated semantic illustration mapping (not generic fallback or random portrait)
      const svgTopic = pw.visualPlan?.svgTopic || resolveSvgTopic(pw.word, pw.englishMeaning);
      assert.ok(svgTopic && svgTopic.length > 1, `Missing semantic visual topic for ${rawWord}`);
      if (SEMANTIC_VISUAL_GUIDE[lower]) {
        assert.equal(svgTopic, SEMANTIC_VISUAL_GUIDE[lower].svgTopic, `Expected semantic topic match for ${rawWord}`);
      }
    }
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Sense selection accuracy: selectBestPrimarySense promotes general adjective over specialized marketing noun for creative', () => {
  const picked = selectBestPrimarySense(
    [
      {
        partOfSpeech: 'noun',
        definitions: [
          {
            definition: 'A person directly involved in a creative marketing process.',
            example: 'The agency hired a senior creative.',
          },
        ],
      },
      {
        partOfSpeech: 'adjective',
        definitions: [
          {
            definition: 'Using imagination and original ideas to make or invent something new.',
            example: 'She found a creative solution to the puzzle.',
          },
        ],
      },
    ],
    'creative'
  );

  assert.equal(picked.primaryPos, 'adjective');
  assert.ok(picked.primaryDef);
  assert.ok(picked.primaryDef.definition.toLowerCase().includes('imagination'));
});

test('Semantic generated illustration assets exist on disk with valid sizes', () => {
  const semanticAssetsDir = path.resolve('src/assets/images');
  const assetModuleCode = fs.readFileSync(path.resolve('src/lib/semanticImageAssets.ts'), 'utf8');
  const jpgMatches = assetModuleCode.match(/concept_[a-z_0-9]+\.jpg/g) || [];
  assert.ok(jpgMatches.length >= 14, `Expected at least 14 curated semantic illustration JPGs, got ${jpgMatches.length}`);

  for (const file of jpgMatches) {
    const fullPath = path.resolve(semanticAssetsDir, file);
    assert.ok(fs.existsSync(fullPath), `Missing semantic image asset on disk: ${fullPath}`);
    const stats = fs.statSync(fullPath);
    assert.ok(stats.size > 10_000, `Asset suspiciously small (${stats.size} bytes): ${file}`);
  }
});

test('Visual accuracy engine: expanded semantic SVG topics & homonym-safe visual relevance scoring', async () => {
  const { scoreVisualRelevance } = await import('../src/shared/semanticVisualManifest.ts');

  const fruitAppleScore = scoreVisualRelevance(
    {
      id: 'wp-apple',
      title: 'Apple',
      provider: 'Wikipedia',
      attribution: 'Wikipedia',
      concept: 'Edible fruit',
      englishCaption: 'Apple: Edible fruit.',
      tamilCaption: '',
      kind: 'photo',
      verification: {
        target_word: 'apple',
        intended_meaning: 'A round crisp fruit grown on apple trees.',
        visual_description: 'Red and green apples',
        detected_objects: ['apple'],
        semantic_match: true,
        directness_of_match: 'direct',
        misleading_content: false,
        decision: 'APPROVE',
        verifiedBy: 'metadata-filter',
      },
    },
    { word: 'apple', englishMeaning: 'A round crisp fruit grown on apple trees.' }
  );

  const techAppleScore = scoreVisualRelevance(
    {
      id: 'wm-apple-ii',
      title: 'Apple II at Musée Bolo',
      provider: 'Wikimedia Commons',
      attribution: 'Wikimedia',
      concept: 'apple computer',
      englishCaption: 'Apple II computer display',
      tamilCaption: '',
      kind: 'photo',
      verification: {
        target_word: 'apple',
        intended_meaning: 'A round crisp fruit grown on apple trees.',
        visual_description: 'Retro computer',
        detected_objects: ['computer'],
        semantic_match: true,
        directness_of_match: 'metaphorical',
        misleading_content: false,
        decision: 'APPROVE',
        verifiedBy: 'metadata-filter',
      },
    },
    { word: 'apple', englishMeaning: 'A round crisp fruit grown on apple trees.' }
  );

  assert.ok(fruitAppleScore > techAppleScore, 'Expected Wikipedia edible fruit photo to outrank Apple II homonym');

  const expectedTopics: Array<[string, string, string]> = [
    ['guitar', 'A stringed musical instrument', 'music'],
    ['lantern', 'A portable lamp emitting bright light', 'light'],
    ['ocean', 'A vast body of salt water', 'water'],
    ['eagle', 'A large bird soaring high with wide wings', 'flight'],
    ['apple', 'A crisp sweet fruit', 'food'],
    ['heirloom', 'A treasured family memory object passed down', 'memory'],
    ['fortress', 'A strong defensive shield building', 'strength'],
    ['whisper', 'Speaking quietly in peace', 'peace'],
    ['velocity', 'Rapid swift speed of movement', 'speed'],
  ];

  for (const [w, def, expected] of expectedTopics) {
    assert.equal(resolveSvgTopic(w, def), expected, `Expected semantic topic "${expected}" for "${w}"`);
  }
});

test('Autocomplete API, edge cases (polysemy, misspellings, ultra-long word), and grounded assistant endpoint', async () => {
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

    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const base = `http://127.0.0.1:${addr.port}`;

    // 4. Autocomplete /api/discover/suggest returns rich items AND backward-compatible suggestions[]
    const suggestRes = await fetch(`${base}/api/discover/suggest?q=creat`);
    assert.equal(suggestRes.status, 200);
    const suggestBody = (await suggestRes.json()) as {
      suggestions?: string[];
      items?: AutocompleteSuggestionItem[];
    };
    assert.ok(Array.isArray(suggestBody.suggestions), 'Expected suggestions array');
    assert.ok(suggestBody.suggestions.some((w) => w.toLowerCase() === 'creative'));
    assert.ok(Array.isArray(suggestBody.items), 'Expected rich items array');
    const creativeItem = suggestBody.items.find((i) => i.word.toLowerCase() === 'creative');
    assert.ok(creativeItem, 'Expected "creative" inside rich autocomplete items');
    assert.equal(creativeItem.partOfSpeech, 'adjective');
    assert.ok((creativeItem.shortMeaning || '').length > 5, 'Expected concise shortMeaning on creative autocomplete item');

    // 5. Offline grounded /api/word/assistant works cleanly for simple and professor styles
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

test('Modular UI architecture: Portal SearchAutocomplete, semantic visual engine, and Neo dictionary sub-components wired cleanly', () => {
  const expectedFiles = [
    'highlightWord.tsx',
    'AudioPlayer.tsx',
    'WordActions.tsx',
    'WordHeader.tsx',
    'PrimaryDefinition.tsx',
    'TamilMeaning.tsx',
    'AnimeIllustration.tsx',
    'SearchAutocomplete.tsx',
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
    'SearchAutocomplete',
    'TamilMeaning',
    'ExampleSentence',
    'SynonymList',
    'RelatedWords',
    'ExpandableMeanings',
    'AnimeIllustration',
    'ImageGalleryModal',
    'fetchWordVisualsApi',
    'AbortController',
  ]) {
    assert.ok(explorerCode.includes(symbol), `WordExplorer missing component integration: ${symbol}`);
  }
  assert.equal(
    explorerCode.includes('recentSearches'),
    false,
    'WordExplorer input bar must not render search history'
  );
  assert.equal(
    explorerCode.includes('PronunciationCoachPanel'),
    false,
    'Pronunciation training belongs in Pronunciation Studio, not inline in normal dictionary results'
  );

  const autocompleteCode = fs.readFileSync(
    path.resolve('src/components/dictionary/SearchAutocomplete.tsx'),
    'utf8'
  );
  assert.ok(autocompleteCode.includes('createPortal'), 'SearchAutocomplete must render via ReactDOM createPortal');
  assert.ok(autocompleteCode.includes('document.body'), 'SearchAutocomplete portal must attach to document.body');
  assert.ok(autocompleteCode.includes('z-[9999]'), 'SearchAutocomplete portal must float above opaque containers');
  assert.equal(
    autocompleteCode.includes('recentSearches'),
    false,
    'SearchAutocomplete must not render history dropdown inside search input'
  );

  const illustrationCode = fs.readFileSync(
    path.resolve('src/components/dictionary/AnimeIllustration.tsx'),
    'utf8'
  );
  assert.ok(
    illustrationCode.includes('resolveCuratedSemanticAsset'),
    'Visual card must check curated semantic illustration assets'
  );
  assert.ok(
    illustrationCode.includes('scoreVisualRelevance'),
    'Visual card must rank photos by semantic relevance'
  );
  assert.equal(
    illustrationCode.includes('matchAnimeAssetForWord'),
    false,
    'Visual card must NOT default to unrelated anime portraits'
  );
});
