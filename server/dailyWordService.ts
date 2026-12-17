import { CURATED_BILINGUAL_LEXICON } from './data/tamilLexicon.ts';
import { type DictionaryDatabase, getDictionaryDb } from './dictionaryDb.ts';
import { FALLBACK_LEXICON } from './dictionaryService.ts';
import { planVisualSearch } from './agents/visualAgents.ts';
import { loadVerifiedLibraryVisuals } from './agents/visualIntelligenceAgent.ts';
import { mapSvgTopicToMotif } from './imageService.ts';

export interface DailyWordEntry {
  dateKey: string;
  word: string;
  partOfSpeech: string;
  phonetic: string;
  ipa: string;
  meaning: string;
  tamilMeaning: string;
  exampleSentence: string;
  exampleTamil: string;
  synonyms: string[];
  antonyms: string[];
  visualUrl: string;
  visualCaption: string;
  createdAt: number;
}

export interface DailyWordHistoryItem {
  dateKey: string;
  word: string;
  partOfSpeech: string;
  ipa: string;
  meaning: string;
  tamilMeaning: string;
  exampleSentence: string;
  visualUrl: string;
}

export function formatLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidDateKey(raw?: string): raw is string {
  return Boolean(raw && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim()));
}

function dateSeedIndex(dateKey: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return length > 0 ? hash % length : 0;
}

export function getOrCreateDailyWord(
  requestedDate?: string,
  db: DictionaryDatabase = getDictionaryDb()
): {
  entry: DailyWordEntry;
  history: DailyWordHistoryItem[];
} {
  const dateKey = isValidDateKey(requestedDate) ? requestedDate.trim() : formatLocalDateKey();

  const existing = db.getDailyWordByDate(dateKey);
  if (existing) {
    return {
      entry: existing,
      history: db.getDailyWordHistory(14),
    };
  }

  const usedWords = db.getUsedDailyWordsSet();

  const pool = [
    ...CURATED_BILINGUAL_LEXICON.map((c) => ({
      word: c.word,
      pos: c.pos,
      phonetic: c.phonetic || '',
      ipa: c.ipa || '',
      meaning: c.def,
      tamilMeaning: c.tamil,
      exampleSentence: c.examples[0]?.sentence || `Use "${c.word}" thoughtfully in daily conversation.`,
      exampleTamil: c.examples[0]?.tamilTranslation || '',
      synonyms: c.syns.slice(0, 6),
      antonyms: c.ants.slice(0, 4),
    })),
    ...FALLBACK_LEXICON.filter((f) => f.def && f.tamil && f.example).map((f) => ({
      word: f.word,
      pos: f.pos,
      phonetic: f.phonetic || '',
      ipa: f.ipa || '',
      meaning: f.def,
      tamilMeaning: f.tamil || '',
      exampleSentence: f.example || `Learn "${f.word}" in natural context.`,
      exampleTamil: '',
      synonyms: f.syns.slice(0, 6),
      antonyms: f.ants.slice(0, 4),
    })),
  ].filter(
    (item, idx, arr) =>
      arr.findIndex((other) => other.word.toLowerCase() === item.word.toLowerCase()) === idx
  );

  const unusedPool = pool.filter((item) => !usedWords.has(item.word.toLowerCase()));
  const selectionPool = unusedPool.length > 0 ? unusedPool : pool;
  const chosen = selectionPool[dateSeedIndex(dateKey, selectionPool.length)];

  const visualPlan = planVisualSearch({
    word: chosen.word,
    partOfSpeech: chosen.pos,
    intendedMeaning: chosen.meaning,
  });
  const diskVisual = loadVerifiedLibraryVisuals(chosen.word, chosen.meaning, chosen.pos);
  const motif = mapSvgTopicToMotif(visualPlan.svgTopic);
  const plateParams = new URLSearchParams({
    word: chosen.word,
    motif,
    accent: '#5B21B6',
    caption: chosen.meaning.slice(0, 96),
  });
  const visualUrl = diskVisual?.items[0]?.imageUrl || `/api/visuals/plate?${plateParams.toString()}`;
  const visualCaption = diskVisual?.items[0]?.englishCaption || visualPlan.visualConcept;

  db.insertDailyWord({
    dateKey,
    word: chosen.word,
    partOfSpeech: chosen.pos,
    phonetic: chosen.phonetic,
    ipa: chosen.ipa,
    meaning: chosen.meaning,
    tamilMeaning: chosen.tamilMeaning,
    exampleSentence: chosen.exampleSentence,
    exampleTamil: chosen.exampleTamil,
    synonyms: chosen.synonyms,
    antonyms: chosen.antonyms,
    visualUrl,
    visualCaption,
  });

  const stored = db.getDailyWordByDate(dateKey) || {
    dateKey,
    word: chosen.word,
    partOfSpeech: chosen.pos,
    phonetic: chosen.phonetic,
    ipa: chosen.ipa,
    meaning: chosen.meaning,
    tamilMeaning: chosen.tamilMeaning,
    exampleSentence: chosen.exampleSentence,
    exampleTamil: chosen.exampleTamil,
    synonyms: chosen.synonyms,
    antonyms: chosen.antonyms,
    visualUrl,
    visualCaption,
    createdAt: Date.now(),
  };

  return {
    entry: stored,
    history: db.getDailyWordHistory(14),
  };
}

export function getDailyWordHistoryList(
  limit = 30,
  db: DictionaryDatabase = getDictionaryDb()
): DailyWordHistoryItem[] {
  return db.getDailyWordHistory(limit);
}
