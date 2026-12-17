import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateSpokenMatch,
  resolveDictionaryAudioForAccent,
  selectPreferredVoice,
  splitTextIntoSpeechChunks,
} from '../src/lib/speech.ts';

test('splitTextIntoSpeechChunks segments single words, phrases, and multi-sentence passages cleanly', () => {
  assert.deepEqual(splitTextIntoSpeechChunks('resilient'), ['resilient']);
  assert.deepEqual(splitTextIntoSpeechChunks('break the ice'), ['break the ice']);

  const longPassage =
    'Resilient learners do not avoid mistakes; instead, they treat every error as a clue that guides them toward mastery. Although reading unfamiliar academic texts can feel overwhelming at first, breaking complex sentences into smaller ideas makes comprehension clear and rewarding.';
  const chunks = splitTextIntoSpeechChunks(longPassage, 150);
  assert.ok(chunks.length >= 2, `Expected multiple speech chunks, got ${chunks.length}`);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 150, `Chunk exceeded 150 chars: ${chunk.length}`);
  }
  assert.equal(chunks.join(' '), longPassage);

  // Run-on clause fallback without sentence punctuation
  const runOn = Array.from({ length: 40 }, () => 'vocabulary').join(' ');
  const runOnChunks = splitTextIntoSpeechChunks(runOn, 120);
  assert.ok(runOnChunks.length >= 3);
  assert.ok(runOnChunks.every((c) => c.length <= 120));
});

test('resolveDictionaryAudioForAccent separates US, UK, and IN recordings accurately', () => {
  const urls = {
    us: 'https://api.dictionaryapi.dev/media/pronunciations/en/water-us.mp3',
    uk: 'https://api.dictionaryapi.dev/media/pronunciations/en/water-uk.mp3',
  };

  assert.equal(resolveDictionaryAudioForAccent('en-US', undefined, urls), urls.us);
  assert.equal(resolveDictionaryAudioForAccent('en-GB', undefined, urls), urls.uk);
  assert.equal(resolveDictionaryAudioForAccent('en-IN', undefined, urls), undefined);

  // Never mistakenly serve a -uk.mp3 URL when user selects en-US
  assert.equal(
    resolveDictionaryAudioForAccent('en-US', 'https://example.com/schedule-uk.mp3'),
    undefined
  );
  assert.equal(
    resolveDictionaryAudioForAccent('en-GB', 'https://example.com/schedule-uk.mp3'),
    'https://example.com/schedule-uk.mp3'
  );
});

test('selectPreferredVoice picks exact accent or named regional voice cleanly without silent mismatches', () => {
  const mockVoices = [
    { name: 'Samantha', lang: 'en-US', localService: true, voiceURI: 'samantha-us', default: true },
    { name: 'Google UK English Male', lang: 'en-GB', localService: false, voiceURI: 'uk-male', default: false },
    { name: 'Rishi', lang: 'en-IN', localService: true, voiceURI: 'rishi-in', default: false },
  ] as unknown as SpeechSynthesisVoice[];

  const uk = selectPreferredVoice(mockVoices, 'en-GB');
  assert.equal(uk.exactMatch, true);
  assert.equal(uk.voice?.lang, 'en-GB');

  const inVoice = selectPreferredVoice(mockVoices, 'en-IN');
  assert.equal(inVoice.exactMatch, true);
  assert.equal(inVoice.voice?.voiceURI, 'rishi-in');

  const auFallback = selectPreferredVoice(mockVoices, 'en-AU');
  assert.equal(auFallback.exactMatch, false);
  assert.equal(auFallback.voice?.voiceURI, 'samantha-us');
});

test('evaluateSpokenMatch scores spoken attempts accurately across match levels', () => {
  assert.equal(evaluateSpokenMatch('resilient', 'resilient').status, 'close_match');
  assert.equal(evaluateSpokenMatch('resilient', 'resilint').status, 'partial_match');
  assert.equal(evaluateSpokenMatch('bibliophile', 'umbrella').status, 'needs_practice');
});
