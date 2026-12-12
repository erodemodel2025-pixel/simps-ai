import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../server.ts';
import { askLearningAssistant, classifyAssistantIntent } from '../server/agents/assistantAgent.ts';
import { buildPronunciationDossier } from '../server/agents/pronunciationAgent.ts';
import { generateLearningRecommendations } from '../server/agents/recommendationAgent.ts';
import { weaveVocabularyStory } from '../server/agents/storyAgent.ts';
import { hasTamilCharacters } from '../server/validation.ts';
import { scheduleNextReview } from '../src/lib/storage.ts';

test('Pronunciation Engine builds accurate syllable stress, UK/US phonetics, difficult sound articulation guides, and Tamil approximation', () => {
  const met = buildPronunciationDossier({ word: 'meticulous' });
  assert.equal(met.word, 'meticulous');
  assert.equal(met.syllableDisplay, 'me – TIC – u – lous');
  assert.equal(met.stressedSyllableIndex, 1);
  assert.ok(hasTamilCharacters(met.tamilApproximation));
  assert.ok(/approximate/i.test(met.tamilDisclaimer));

  const cons = buildPronunciationDossier({ word: 'conscientious' });
  assert.equal(cons.stressedSyllableIndex, 2);
  assert.equal(cons.syllableDisplay, 'con – sci – EN – tious');
  assert.ok(cons.difficultSounds.some((d) => d.diagramType === 'sh_palatal'));

  const thWord = buildPronunciationDossier({ word: 'thoughtful' });
  assert.ok(thWord.difficultSounds.some((d) => d.diagramType === 'th_dental'));
  assert.ok(thWord.difficultSounds.some((d) => d.diagramType === 'silent_letter'));
});

test('Story Weaver weaves multiple target words naturally across bilingual anime-companion scenes', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    const words = ['petrichor', 'meticulous', 'ephemeral', 'serene'];
    const story = await weaveVocabularyStory({
      words,
      format: 'science',
      depth: 'detailed',
      level: 'intermediate',
    });

    assert.equal(story.format, 'science');
    assert.ok(story.scenes.length >= 2);
    const fullStoryText = story.scenes
      .map((s) => `${s.narration} ${s.dialogueLine || ''}`)
      .join(' ')
      .toLowerCase();

    for (const w of words) {
      assert.ok(fullStoryText.includes(w), `Expected target word "${w}" to appear naturally in story`);
    }

    for (const scene of story.scenes) {
      assert.ok(hasTamilCharacters(scene.tamilTranslation), `Missing Tamil translation in scene ${scene.sceneNumber}`);
      assert.ok(scene.highlightedWords.length >= 1, `Missing highlightedWords in scene ${scene.sceneNumber}`);
    }
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Learning Assistant intent classifier and orchestrator route diverse natural-language prompts accurately', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    assert.equal(classifyAssistantIntent('How do you pronounce conscientious?'), 'pronunciation');
    assert.equal(classifyAssistantIntent('Teach me ephemeral and serene in a story'), 'story');
    assert.equal(classifyAssistantIntent('Difference between affect and effect'), 'comparison');
    assert.equal(classifyAssistantIntent('Fix this sentence: She did not went there'), 'grammar');
    assert.equal(classifyAssistantIntent('I am very happy — suggest better words'), 'writing_upgrade');
    assert.equal(classifyAssistantIntent('What is the Tamil meaning of meticulous?'), 'tamil');
    assert.equal(classifyAssistantIntent('What should I learn next?'), 'recommendations');

    const pronRes = await askLearningAssistant({
      query: 'How do you pronounce conscientious? Explain like I am a beginner',
      level: 'intermediate',
    });
    assert.equal(pronRes.intent, 'pronunciation');
    assert.equal(pronRes.depth, 'simple');
    assert.equal(pronRes.leadMascot, 'pronunciation_master');
    assert.ok(pronRes.pronunciationCard);
    assert.equal(pronRes.pronunciationCard?.word, 'conscientious');

    const storyRes = await askLearningAssistant({
      query: 'Teach me petrichor and serene in a story',
      level: 'intermediate',
    });
    assert.equal(storyRes.intent, 'story');
    assert.equal(storyRes.leadMascot, 'story_weaver');
    assert.ok(storyRes.storyCard);

    const upgradeRes = await askLearningAssistant({
      query: 'I am very happy — upgrade this writing',
      level: 'intermediate',
    });
    assert.equal(upgradeRes.intent, 'writing_upgrade');
    assert.ok(upgradeRes.writingUpgradeCard);
    assert.ok(upgradeRes.writingUpgradeCard!.alternatives.length >= 3);

    const recs = generateLearningRecommendations({
      recentWords: ['bibliophile'],
      intent: 'tamil',
    });
    assert.ok(recs.length >= 2);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Spaced Review scheduler advances intervals deterministically without gamified XP/coins', () => {
  const baseCard = {
    word: 'meticulous',
    partOfSpeech: 'adjective',
    englishMeaning: 'Careful about tiny details',
    tamilMeaning: 'நுணுக்கமான',
    ipa: '/məˈtɪkjʊləs/',
    intervalDays: 1,
    reviewCount: 0,
  };

  const step1 = scheduleNextReview(baseCard, 'easy', 5, new Date('2026-01-01T00:00:00Z'));
  assert.equal(step1.intervalDays, 3);
  assert.equal(step1.reviewCount, 1);

  const step2 = scheduleNextReview(step1, 'easy', 5, new Date('2026-01-04T00:00:00Z'));
  assert.equal(step2.intervalDays, 7);

  const resetOnHard = scheduleNextReview(step2, 'challenging', 2, new Date('2026-01-11T00:00:00Z'));
  assert.equal(resetOnHard.intervalDays, 1);
});

test('Express v4 API routes work cleanly and Permissions-Policy permits self microphone on explicit trigger', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';
  const app = createApp();
  const server = app.listen(0);

  try {
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const base = `http://127.0.0.1:${addr.port}`;

    const healthRes = await fetch(`${base}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.match(healthRes.headers.get('permissions-policy') || '', /microphone=\(self\)/);

    const pronRes = await fetch(`${base}/api/pronunciation/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word: 'meticulous' }),
    });
    assert.equal(pronRes.status, 200);
    const pronData = (await pronRes.json()) as { syllableDisplay: string };
    assert.equal(pronData.syllableDisplay, 'me – TIC – u – lous');

    const storyRes = await fetch(`${base}/api/story/weave`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ words: ['ephemeral', 'serene'], format: 'short' }),
    });
    assert.equal(storyRes.status, 200);
    const storyData = (await storyRes.json()) as { scenes: unknown[] };
    assert.ok(storyData.scenes.length >= 2);

    const assistRes = await fetch(`${base}/api/assistant/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'What does bibliophile mean?', level: 'intermediate' }),
    });
    assert.equal(assistRes.status, 200);
    const assistData = (await assistRes.json()) as { vocabularyCard?: { word: string } };
    assert.equal(assistData.vocabularyCard?.word.toLowerCase(), 'bibliophile');
  } finally {
    server.close();
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('UI Audit: 4-link Navbar, all 7 anime mascots present, zero Games, Wordbook, Story Lab, or Learning Assistant leftovers', () => {
  const navbar = fs.readFileSync(path.resolve('src/components/Navbar.tsx'), 'utf8');
  for (const label of ['Discover', 'Word Explorer', 'Reverse', 'Word Lab']) {
    assert.ok(navbar.includes(label), `Navbar missing label: ${label}`);
  }
  assert.equal(/Wordbook|Games|Learning Assistant|Story Lab/i.test(navbar), false);

  const mascots = fs.readFileSync(path.resolve('src/components/AnimeMascotSystem.tsx'), 'utf8');
  for (const id of [
    'simps_sensei',
    'word_explorer',
    'grammar_guardian',
    'pronunciation_master',
    'story_weaver',
    'tamil_bridge',
    'curious_scholar',
  ]) {
    assert.ok(mascots.includes(id), `Missing anime mascot character: ${id}`);
  }
});
