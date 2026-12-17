import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { invalidateVocabularyCacheEntry } from '../server/cache/vocabularyCache.ts';
import { runSmartExploreSearch } from '../server/smartExplorerService.ts';
import { hasTamilCharacters } from '../server/validation.ts';

test('Universal Search auto-routes grammar mistakes, feeling alternatives, Tanglish clues, idioms, polysemy, and comparisons', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    // 1. Broken grammar sentence
    const grammarRes = await runSmartExploreSearch('He go to school yesterday', 'intermediate');
    assert.equal(grammarRes.intent, 'grammar_check');
    assert.ok(grammarRes.grammarCorrection);
    assert.equal(grammarRes.grammarCorrection.corrected, 'He went to school yesterday.');
    assert.ok(grammarRes.grammarCorrection.errors.length >= 1);
    assert.ok(hasTamilCharacters(grammarRes.grammarCorrection.overallTamilExplanation));

    // 2. Feeling phrase -> natural upgrades + word dossier
    const nervousRes = await runSmartExploreSearch('I feel nervous', 'intermediate');
    assert.equal(nervousRes.intent, 'phrase_alternatives');
    assert.ok(nervousRes.phraseAlternatives);
    assert.ok((nervousRes.phraseAlternatives.alternatives?.length || 0) >= 3);
    assert.ok(
      nervousRes.phraseAlternatives.alternatives?.some((a) =>
        /anxious|apprehensive|on edge/i.test(a.word)
      )
    );
    assert.ok(nervousRes.primaryWord);

    // 3. Tanglish clue -> furious / angry with Tamil meaning
    const tanglishRes = await runSmartExploreSearch('Avan romba kovama irukan', 'intermediate');
    assert.equal(tanglishRes.intent, 'tanglish_to_english');
    assert.ok(tanglishRes.primaryWord);
    assert.ok(/furious|angry/i.test(tanglishRes.primaryWord.word));
    assert.ok(hasTamilCharacters(tanglishRes.primaryWord.tamilMeaning));

    // 4. Idioms route accurately with non-abstract visualPlan.svgTopic
    invalidateVocabularyCacheEntry('break the ice');
    const iceRes = await runSmartExploreSearch('Break the ice', 'intermediate');
    assert.equal(iceRes.intent, 'phrase_idiom');
    assert.ok(iceRes.primaryWord);
    assert.equal(iceRes.primaryWord.visualPlan?.svgTopic, 'conversation');

    invalidateVocabularyCacheEntry('under the weather');
    const weatherRes = await runSmartExploreSearch('Under the weather', 'intermediate');
    assert.equal(weatherRes.intent, 'phrase_idiom');
    assert.ok(weatherRes.primaryWord);
    assert.equal(weatherRes.primaryWord.visualPlan?.svgTopic, 'wellness');

    // 5. Concrete noun "Apple" resolves food visual motif
    invalidateVocabularyCacheEntry('apple');
    const appleRes = await runSmartExploreSearch('Apple', 'intermediate');
    assert.ok(appleRes.primaryWord);
    assert.equal(appleRes.primaryWord.visualPlan?.svgTopic, 'food');

    // 6. Word comparison "Happy vs joyful"
    const compRes = await runSmartExploreSearch('Happy vs joyful', 'intermediate');
    assert.equal(compRes.intent, 'comparison');
    assert.ok(compRes.comparison);
    assert.equal(compRes.comparison.words.length, 2);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Cloudflare Worker parity module uses SIMPS AI branding, microphone=(self), and dictionary/smart-search routes', () => {
  const workerCode = fs.readFileSync(path.resolve('worker/index.ts'), 'utf8');
  assert.ok(workerCode.includes('SIMPS AI Worker'));
  assert.ok(workerCode.includes('microphone=(self)'));
  assert.ok(workerCode.includes('/api/dictionary/lookup'));
  assert.ok(workerCode.includes('/api/explorer/smart-search'));
  assert.ok(workerCode.includes('/api/grammar/correct'));
});
