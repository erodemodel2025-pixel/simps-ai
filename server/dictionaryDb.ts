import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import type {
  AutocompleteSuggestionItem,
  DictionarySourceTier,
  PosDefinitionGroup,
  WordExplorationResult,
} from '../src/shared/types.ts';
import { CURATED_BILINGUAL_LEXICON } from './data/tamilLexicon.ts';

export interface DbSenseInput {
  partOfSpeech: string;
  senseLabel: string;
  definition: string;
  tamilMeaning?: string;
  domainTag?: string;
  usageLabels?: string[];
  regionalNote?: string;
  rankOrder?: number;
  sourceTier?: DictionarySourceTier;
}

export interface DbExampleInput {
  sentence: string;
  tamilTranslation?: string;
  difficulty?: string;
  usageNote?: string;
  sourceTier?: DictionarySourceTier;
}

export interface DbRelationInput {
  relatedWord: string;
  relationType: 'synonym' | 'antonym' | 'related' | 'collocation' | 'inflection' | 'confused' | 'derived';
  note?: string;
  sourceTier?: DictionarySourceTier;
}

export interface DbMorphologyInput {
  element: string;
  elementType: 'root' | 'prefix' | 'suffix' | 'family';
  partOfSpeech?: string;
  meaning?: string;
  tamilMeaning?: string;
  example?: string;
}

export interface DbHeadwordInput {
  word: string;
  phonetic?: string;
  ipa?: string;
  ipaUs?: string;
  ipaUk?: string;
  ipaIn?: string;
  syllables?: string;
  audioUs?: string;
  audioUk?: string;
  audioIn?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  cefrLevel?: string;
  frequencyBand?: string;
  etymology?: string;
  tamilMeaning?: string;
  tamilSimpleExplanation?: string;
  regionalUsage?: string;
  sourceTier: DictionarySourceTier;
  providerName: string;
  licenseNote?: string;
  senses: DbSenseInput[];
  examples?: DbExampleInput[];
  relations?: DbRelationInput[];
  morphology?: DbMorphologyInput[];
}

export interface DbStoredHeadwordRecord {
  word: string;
  phonetic: string;
  ipa: string;
  ipaVariants: { us?: string; uk?: string; in?: string };
  syllables: string;
  audioUrls: { us?: string; uk?: string; in?: string };
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  cefrLevel: string;
  frequencyBand: string;
  etymology: string;
  tamilMeaning: string;
  tamilSimpleExplanation: string;
  regionalUsage: string;
  sourceTier: DictionarySourceTier;
  providerName: string;
  licenseNote: string;
  senses: DbSenseInput[];
  examples: DbExampleInput[];
  relations: DbRelationInput[];
  morphology: DbMorphologyInput[];
}

export function validateHeadwordInput(input: DbHeadwordInput): string | null {
  const clean = (input.word || '').trim();
  if (!clean || clean.length > 80) {
    return 'Headword must be a non-empty string up to 80 characters.';
  }
  if (!Array.isArray(input.senses) || input.senses.length === 0) {
    return 'At least one validated dictionary sense is required (missing definitions are never fabricated).';
  }
  const hasRealDef = input.senses.some((s) => Boolean(s.definition && s.definition.trim().length > 2));
  if (!hasRealDef) {
    return 'Headword senses must include a non-empty definition.';
  }
  return null;
}

export class DictionaryDatabase {
  private db: DatabaseSync;

  constructor(dbPath: string) {
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS headwords (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        word TEXT NOT NULL,
        lower_word TEXT NOT NULL UNIQUE,
        phonetic TEXT DEFAULT '',
        ipa TEXT DEFAULT '',
        ipa_us TEXT DEFAULT '',
        ipa_uk TEXT DEFAULT '',
        ipa_in TEXT DEFAULT '',
        syllables TEXT DEFAULT '',
        audio_us TEXT DEFAULT '',
        audio_uk TEXT DEFAULT '',
        audio_in TEXT DEFAULT '',
        difficulty TEXT DEFAULT 'Intermediate',
        cefr_level TEXT DEFAULT 'B1',
        frequency_band TEXT DEFAULT 'Moderate',
        etymology TEXT DEFAULT '',
        tamil_meaning TEXT DEFAULT '',
        tamil_simple_explanation TEXT DEFAULT '',
        regional_usage TEXT DEFAULT '',
        source_tier TEXT NOT NULL DEFAULT 'verified_dictionary',
        provider_name TEXT NOT NULL DEFAULT 'SIMPS AI Lexicon',
        license_note TEXT DEFAULT '',
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_headwords_lower_word ON headwords(lower_word);
      CREATE INDEX IF NOT EXISTS idx_headwords_source_tier ON headwords(source_tier);

      CREATE TABLE IF NOT EXISTS senses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        headword_id INTEGER NOT NULL REFERENCES headwords(id) ON DELETE CASCADE,
        part_of_speech TEXT NOT NULL,
        sense_label TEXT NOT NULL,
        definition TEXT NOT NULL,
        tamil_meaning TEXT DEFAULT '',
        domain_tag TEXT DEFAULT '',
        usage_labels_json TEXT DEFAULT '[]',
        regional_note TEXT DEFAULT '',
        rank_order INTEGER NOT NULL DEFAULT 0,
        source_tier TEXT NOT NULL DEFAULT 'verified_dictionary'
      );

      CREATE INDEX IF NOT EXISTS idx_senses_headword ON senses(headword_id, rank_order);
      CREATE INDEX IF NOT EXISTS idx_senses_pos ON senses(part_of_speech);

      CREATE TABLE IF NOT EXISTS examples (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        headword_id INTEGER NOT NULL REFERENCES headwords(id) ON DELETE CASCADE,
        sentence TEXT NOT NULL,
        tamil_translation TEXT DEFAULT '',
        difficulty TEXT DEFAULT 'intermediate',
        usage_note TEXT DEFAULT '',
        source_tier TEXT NOT NULL DEFAULT 'verified_dictionary'
      );

      CREATE INDEX IF NOT EXISTS idx_examples_headword ON examples(headword_id);

      CREATE TABLE IF NOT EXISTS lexical_relations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        headword_id INTEGER NOT NULL REFERENCES headwords(id) ON DELETE CASCADE,
        related_word TEXT NOT NULL,
        relation_type TEXT NOT NULL CHECK(relation_type IN ('synonym','antonym','related','collocation','inflection','confused','derived')),
        note TEXT DEFAULT '',
        source_tier TEXT NOT NULL DEFAULT 'verified_dictionary'
      );

      CREATE INDEX IF NOT EXISTS idx_relations_headword_type ON lexical_relations(headword_id, relation_type);
      CREATE INDEX IF NOT EXISTS idx_relations_target ON lexical_relations(related_word);

      CREATE TABLE IF NOT EXISTS morphology (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        headword_id INTEGER NOT NULL REFERENCES headwords(id) ON DELETE CASCADE,
        element TEXT NOT NULL,
        element_type TEXT NOT NULL CHECK(element_type IN ('root','prefix','suffix','family')),
        part_of_speech TEXT DEFAULT '',
        meaning TEXT DEFAULT '',
        tamil_meaning TEXT DEFAULT '',
        example TEXT DEFAULT ''
      );

      CREATE INDEX IF NOT EXISTS idx_morphology_headword ON morphology(headword_id, element_type);

      CREATE TABLE IF NOT EXISTS daily_words (
        date_key TEXT PRIMARY KEY,
        word TEXT NOT NULL,
        lower_word TEXT NOT NULL,
        part_of_speech TEXT NOT NULL,
        phonetic TEXT DEFAULT '',
        ipa TEXT DEFAULT '',
        meaning TEXT NOT NULL,
        tamil_meaning TEXT NOT NULL,
        example_sentence TEXT NOT NULL,
        example_tamil TEXT DEFAULT '',
        synonyms_json TEXT DEFAULT '[]',
        antonyms_json TEXT DEFAULT '[]',
        visual_url TEXT DEFAULT '',
        visual_caption TEXT DEFAULT '',
        created_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_daily_words_lower ON daily_words(lower_word);
      CREATE INDEX IF NOT EXISTS idx_daily_words_created ON daily_words(created_at DESC);

      CREATE TABLE IF NOT EXISTS visual_feedback (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        word TEXT NOT NULL,
        lower_word TEXT NOT NULL,
        sense_key TEXT DEFAULT '',
        image_url TEXT DEFAULT '',
        provider TEXT DEFAULT '',
        reason TEXT NOT NULL,
        reported_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_visual_feedback_word ON visual_feedback(lower_word, reported_at DESC);
    `);

    // Migrate legacy daily_words tables that had UNIQUE(lower_word) blocking multi-cycle rollover
    const tableRow = this.db
      .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'daily_words'")
      .get() as { sql?: string } | undefined;
    if (tableRow?.sql && /lower_word\s+TEXT\s+NOT\s+NULL\s+UNIQUE/i.test(tableRow.sql)) {
      this.db.exec(`
        BEGIN;
        CREATE TABLE daily_words_migrated (
          date_key TEXT PRIMARY KEY,
          word TEXT NOT NULL,
          lower_word TEXT NOT NULL,
          part_of_speech TEXT NOT NULL,
          phonetic TEXT DEFAULT '',
          ipa TEXT DEFAULT '',
          meaning TEXT NOT NULL,
          tamil_meaning TEXT NOT NULL,
          example_sentence TEXT NOT NULL,
          example_tamil TEXT DEFAULT '',
          synonyms_json TEXT DEFAULT '[]',
          antonyms_json TEXT DEFAULT '[]',
          visual_url TEXT DEFAULT '',
          visual_caption TEXT DEFAULT '',
          created_at INTEGER NOT NULL
        );
        INSERT INTO daily_words_migrated SELECT * FROM daily_words;
        DROP TABLE daily_words;
        ALTER TABLE daily_words_migrated RENAME TO daily_words;
        CREATE INDEX IF NOT EXISTS idx_daily_words_lower ON daily_words(lower_word);
        CREATE INDEX IF NOT EXISTS idx_daily_words_created ON daily_words(created_at DESC);
        COMMIT;
      `);
    }
  }

  public hasHeadword(word: string): boolean {
    const clean = word.trim().toLowerCase();
    if (!clean) return false;
    const row = this.db
      .prepare('SELECT 1 FROM headwords WHERE lower_word = ? LIMIT 1')
      .get(clean);
    return Boolean(row);
  }

  public getDailyWordByDate(dateKey: string): {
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
  } | null {
    const row = this.db
      .prepare('SELECT * FROM daily_words WHERE date_key = ? LIMIT 1')
      .get(dateKey) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      dateKey: String(row.date_key),
      word: String(row.word),
      partOfSpeech: String(row.part_of_speech),
      phonetic: String(row.phonetic || ''),
      ipa: String(row.ipa || ''),
      meaning: String(row.meaning),
      tamilMeaning: String(row.tamil_meaning),
      exampleSentence: String(row.example_sentence),
      exampleTamil: String(row.example_tamil || ''),
      synonyms: JSON.parse(String(row.synonyms_json || '[]')) as string[],
      antonyms: JSON.parse(String(row.antonyms_json || '[]')) as string[],
      visualUrl: String(row.visual_url || ''),
      visualCaption: String(row.visual_caption || ''),
      createdAt: Number(row.created_at || Date.now()),
    };
  }

  public getUsedDailyWordsSet(): Set<string> {
    const rows = this.db
      .prepare('SELECT lower_word FROM daily_words')
      .all() as { lower_word: string }[];
    return new Set(rows.map((r) => r.lower_word));
  }

  public insertDailyWord(record: {
    dateKey: string;
    word: string;
    partOfSpeech: string;
    phonetic?: string;
    ipa?: string;
    meaning: string;
    tamilMeaning: string;
    exampleSentence: string;
    exampleTamil?: string;
    synonyms?: string[];
    antonyms?: string[];
    visualUrl?: string;
    visualCaption?: string;
  }): void {
    this.db
      .prepare(`
        INSERT OR IGNORE INTO daily_words (
          date_key, word, lower_word, part_of_speech, phonetic, ipa,
          meaning, tamil_meaning, example_sentence, example_tamil,
          synonyms_json, antonyms_json, visual_url, visual_caption, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        record.dateKey,
        record.word.trim(),
        record.word.trim().toLowerCase(),
        record.partOfSpeech,
        record.phonetic || '',
        record.ipa || '',
        record.meaning,
        record.tamilMeaning,
        record.exampleSentence,
        record.exampleTamil || '',
        JSON.stringify(record.synonyms || []),
        JSON.stringify(record.antonyms || []),
        record.visualUrl || '',
        record.visualCaption || '',
        Date.now()
      );
  }

  public getDailyWordHistory(limit = 30): Array<{
    dateKey: string;
    word: string;
    partOfSpeech: string;
    ipa: string;
    meaning: string;
    tamilMeaning: string;
    exampleSentence: string;
    visualUrl: string;
  }> {
    const rawLimit = Number(limit);
    const safeLimit = Number.isFinite(rawLimit)
      ? Math.max(1, Math.min(365, Math.floor(rawLimit)))
      : 30;
    const rows = this.db
      .prepare(`
        SELECT date_key, word, part_of_speech, ipa, meaning, tamil_meaning, example_sentence, visual_url
        FROM daily_words
        ORDER BY date_key DESC
        LIMIT ?
      `)
      .all(safeLimit) as Record<string, unknown>[];
    return rows.map((row) => ({
      dateKey: String(row.date_key),
      word: String(row.word),
      partOfSpeech: String(row.part_of_speech),
      ipa: String(row.ipa || ''),
      meaning: String(row.meaning),
      tamilMeaning: String(row.tamil_meaning),
      exampleSentence: String(row.example_sentence),
      visualUrl: String(row.visual_url || ''),
    }));
  }

  public recordVisualFeedback(input: {
    word: string;
    senseKey?: string;
    imageUrl?: string;
    provider?: string;
    reason: string;
  }): void {
    const clean = input.word.trim();
    if (!clean) return;
    this.db
      .prepare(`
        INSERT INTO visual_feedback (word, lower_word, sense_key, image_url, provider, reason, reported_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        clean,
        clean.toLowerCase(),
        input.senseKey || '',
        input.imageUrl || '',
        input.provider || '',
        input.reason.trim().slice(0, 320),
        Date.now()
      );
  }

  public upsertHeadword(input: DbHeadwordInput): void {
    const validationErr = validateHeadwordInput(input);
    if (validationErr) {
      throw new Error(validationErr);
    }

    const cleanWord = input.word.trim();
    const lowerWord = cleanWord.toLowerCase();
    const now = Date.now();

    // Never overwrite oxford_verified provenance with a lower tier unless replacing with oxford_verified
    const existingTierRow = this.db
      .prepare('SELECT id, source_tier FROM headwords WHERE lower_word = ?')
      .get(lowerWord) as { id: number; source_tier: string } | undefined;

    if (
      existingTierRow &&
      existingTierRow.source_tier === 'oxford_verified' &&
      input.sourceTier !== 'oxford_verified'
    ) {
      return;
    }

    this.db
      .prepare(`
        INSERT INTO headwords (
          word, lower_word, phonetic, ipa, ipa_us, ipa_uk, ipa_in,
          syllables, audio_us, audio_uk, audio_in,
          difficulty, cefr_level, frequency_band, etymology,
          tamil_meaning, tamil_simple_explanation, regional_usage,
          source_tier, provider_name, license_note, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(lower_word) DO UPDATE SET
          word = excluded.word,
          phonetic = CASE WHEN excluded.phonetic != '' THEN excluded.phonetic ELSE headwords.phonetic END,
          ipa = CASE WHEN excluded.ipa != '' THEN excluded.ipa ELSE headwords.ipa END,
          ipa_us = CASE WHEN excluded.ipa_us != '' THEN excluded.ipa_us ELSE headwords.ipa_us END,
          ipa_uk = CASE WHEN excluded.ipa_uk != '' THEN excluded.ipa_uk ELSE headwords.ipa_uk END,
          ipa_in = CASE WHEN excluded.ipa_in != '' THEN excluded.ipa_in ELSE headwords.ipa_in END,
          syllables = CASE WHEN excluded.syllables != '' THEN excluded.syllables ELSE headwords.syllables END,
          audio_us = CASE WHEN excluded.audio_us != '' THEN excluded.audio_us ELSE headwords.audio_us END,
          audio_uk = CASE WHEN excluded.audio_uk != '' THEN excluded.audio_uk ELSE headwords.audio_uk END,
          audio_in = CASE WHEN excluded.audio_in != '' THEN excluded.audio_in ELSE headwords.audio_in END,
          difficulty = excluded.difficulty,
          cefr_level = excluded.cefr_level,
          frequency_band = excluded.frequency_band,
          etymology = CASE WHEN excluded.etymology != '' THEN excluded.etymology ELSE headwords.etymology END,
          tamil_meaning = CASE WHEN excluded.tamil_meaning != '' THEN excluded.tamil_meaning ELSE headwords.tamil_meaning END,
          tamil_simple_explanation = CASE WHEN excluded.tamil_simple_explanation != '' THEN excluded.tamil_simple_explanation ELSE headwords.tamil_simple_explanation END,
          regional_usage = CASE WHEN excluded.regional_usage != '' THEN excluded.regional_usage ELSE headwords.regional_usage END,
          source_tier = excluded.source_tier,
          provider_name = excluded.provider_name,
          license_note = excluded.license_note,
          updated_at = excluded.updated_at
      `)
      .run(
        cleanWord,
        lowerWord,
        input.phonetic || '',
        input.ipa || '',
        input.ipaUs || '',
        input.ipaUk || '',
        input.ipaIn || '',
        input.syllables || '',
        input.audioUs || '',
        input.audioUk || '',
        input.audioIn || '',
        input.difficulty || 'Intermediate',
        input.cefrLevel || 'B1',
        input.frequencyBand || 'Moderate',
        input.etymology || '',
        input.tamilMeaning || '',
        input.tamilSimpleExplanation || '',
        input.regionalUsage || '',
        input.sourceTier,
        input.providerName,
        input.licenseNote || '',
        now
      );

    const headRow = this.db
      .prepare('SELECT id FROM headwords WHERE lower_word = ?')
      .get(lowerWord) as { id: number };
    const headwordId = headRow.id;

    // Replace normalized child records atomically
    this.db.prepare('DELETE FROM senses WHERE headword_id = ?').run(headwordId);
    const insertSense = this.db.prepare(`
      INSERT INTO senses (
        headword_id, part_of_speech, sense_label, definition, tamil_meaning,
        domain_tag, usage_labels_json, regional_note, rank_order, source_tier
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    input.senses.forEach((s, idx) => {
      insertSense.run(
        headwordId,
        s.partOfSpeech || 'word',
        s.senseLabel || `${s.partOfSpeech || 'sense'} #${idx + 1}`,
        s.definition.trim(),
        s.tamilMeaning || '',
        s.domainTag || '',
        JSON.stringify(s.usageLabels || []),
        s.regionalNote || '',
        s.rankOrder ?? idx,
        s.sourceTier || input.sourceTier
      );
    });

    if (input.examples) {
      this.db.prepare('DELETE FROM examples WHERE headword_id = ?').run(headwordId);
      const insertEx = this.db.prepare(`
        INSERT INTO examples (headword_id, sentence, tamil_translation, difficulty, usage_note, source_tier)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const ex of input.examples) {
        if (ex.sentence?.trim()) {
          insertEx.run(
            headwordId,
            ex.sentence.trim(),
            ex.tamilTranslation || '',
            ex.difficulty || 'intermediate',
            ex.usageNote || '',
            ex.sourceTier || input.sourceTier
          );
        }
      }
    }

    if (input.relations) {
      this.db.prepare('DELETE FROM lexical_relations WHERE headword_id = ?').run(headwordId);
      const insertRel = this.db.prepare(`
        INSERT INTO lexical_relations (headword_id, related_word, relation_type, note, source_tier)
        VALUES (?, ?, ?, ?, ?)
      `);
      for (const rel of input.relations) {
        if (rel.relatedWord?.trim()) {
          insertRel.run(
            headwordId,
            rel.relatedWord.trim(),
            rel.relationType,
            rel.note || '',
            rel.sourceTier || input.sourceTier
          );
        }
      }
    }

    if (input.morphology) {
      this.db.prepare('DELETE FROM morphology WHERE headword_id = ?').run(headwordId);
      const insertMorph = this.db.prepare(`
        INSERT INTO morphology (headword_id, element, element_type, part_of_speech, meaning, tamil_meaning, example)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      for (const m of input.morphology) {
        if (m.element?.trim()) {
          insertMorph.run(
            headwordId,
            m.element.trim(),
            m.elementType,
            m.partOfSpeech || '',
            m.meaning || '',
            m.tamilMeaning || '',
            m.example || ''
          );
        }
      }
    }
  }

  public getHeadword(word: string): DbStoredHeadwordRecord | null {
    const clean = word.trim().toLowerCase();
    if (!clean) return null;
    const row = this.db
      .prepare('SELECT * FROM headwords WHERE lower_word = ?')
      .get(clean) as Record<string, unknown> | undefined;
    if (!row) return null;

    const headwordId = Number(row.id);
    const senseRows = this.db
      .prepare('SELECT * FROM senses WHERE headword_id = ? ORDER BY rank_order ASC, id ASC')
      .all(headwordId) as Record<string, unknown>[];
    const exampleRows = this.db
      .prepare('SELECT * FROM examples WHERE headword_id = ? ORDER BY id ASC')
      .all(headwordId) as Record<string, unknown>[];
    const relRows = this.db
      .prepare('SELECT * FROM lexical_relations WHERE headword_id = ? ORDER BY id ASC')
      .all(headwordId) as Record<string, unknown>[];
    const morphRows = this.db
      .prepare('SELECT * FROM morphology WHERE headword_id = ? ORDER BY id ASC')
      .all(headwordId) as Record<string, unknown>[];

    return {
      word: String(row.word),
      phonetic: String(row.phonetic || ''),
      ipa: String(row.ipa || ''),
      ipaVariants: {
        us: row.ipa_us ? String(row.ipa_us) : undefined,
        uk: row.ipa_uk ? String(row.ipa_uk) : undefined,
        in: row.ipa_in ? String(row.ipa_in) : undefined,
      },
      syllables: String(row.syllables || ''),
      audioUrls: {
        us: row.audio_us ? String(row.audio_us) : undefined,
        uk: row.audio_uk ? String(row.audio_uk) : undefined,
        in: row.audio_in ? String(row.audio_in) : undefined,
      },
      difficulty: (row.difficulty as DbStoredHeadwordRecord['difficulty']) || 'Intermediate',
      cefrLevel: String(row.cefr_level || 'B1'),
      frequencyBand: String(row.frequency_band || 'Moderate'),
      etymology: String(row.etymology || ''),
      tamilMeaning: String(row.tamil_meaning || ''),
      tamilSimpleExplanation: String(row.tamil_simple_explanation || ''),
      regionalUsage: String(row.regional_usage || ''),
      sourceTier: (row.source_tier as DictionarySourceTier) || 'verified_dictionary',
      providerName: String(row.provider_name || 'SIMPS AI Lexicon'),
      licenseNote: String(row.license_note || ''),
      senses: senseRows.map((s) => ({
        partOfSpeech: String(s.part_of_speech),
        senseLabel: String(s.sense_label),
        definition: String(s.definition),
        tamilMeaning: String(s.tamil_meaning || ''),
        domainTag: String(s.domain_tag || ''),
        usageLabels: JSON.parse(String(s.usage_labels_json || '[]')) as string[],
        regionalNote: String(s.regional_note || ''),
        rankOrder: Number(s.rank_order || 0),
        sourceTier: (s.source_tier as DictionarySourceTier) || 'verified_dictionary',
      })),
      examples: exampleRows.map((e) => ({
        sentence: String(e.sentence),
        tamilTranslation: String(e.tamil_translation || ''),
        difficulty: String(e.difficulty || 'intermediate'),
        usageNote: String(e.usage_note || ''),
        sourceTier: (e.source_tier as DictionarySourceTier) || 'verified_dictionary',
      })),
      relations: relRows.map((r) => ({
        relatedWord: String(r.related_word),
        relationType: r.relation_type as DbRelationInput['relationType'],
        note: String(r.note || ''),
        sourceTier: (r.source_tier as DictionarySourceTier) || 'verified_dictionary',
      })),
      morphology: morphRows.map((m) => ({
        element: String(m.element),
        elementType: m.element_type as DbMorphologyInput['elementType'],
        partOfSpeech: String(m.part_of_speech || ''),
        meaning: String(m.meaning || ''),
        tamilMeaning: String(m.tamil_meaning || ''),
        example: String(m.example || ''),
      })),
    };
  }

  public searchSuggestions(query: string, limit = 8): AutocompleteSuggestionItem[] {
    const clean = query.trim().toLowerCase();
    if (clean.length < 2) return [];
    const prefixRows = this.db
      .prepare(`
        SELECT h.word, h.ipa, h.tamil_meaning,
               (SELECT s.part_of_speech FROM senses s WHERE s.headword_id = h.id ORDER BY s.rank_order ASC LIMIT 1) AS pos,
               (SELECT s.definition FROM senses s WHERE s.headword_id = h.id ORDER BY s.rank_order ASC LIMIT 1) AS def
        FROM headwords h
        WHERE h.lower_word LIKE ?
        ORDER BY CASE WHEN h.lower_word = ? THEN 0 ELSE 1 END, length(h.word) ASC
        LIMIT ?
      `)
      .all(`${clean}%`, clean, limit) as Record<string, unknown>[];

    const out: AutocompleteSuggestionItem[] = prefixRows.map((r) => ({
      word: String(r.word),
      partOfSpeech: r.pos ? String(r.pos) : undefined,
      shortMeaning: r.def ? String(r.def).slice(0, 88) : undefined,
      tamilMeaning: r.tamil_meaning ? String(r.tamil_meaning) : undefined,
      ipa: r.ipa ? String(r.ipa) : undefined,
      matchType: 'spelling',
    }));

    if (out.length < limit) {
      const semanticRows = this.db
        .prepare(`
          SELECT DISTINCT h.word, h.ipa, h.tamil_meaning, s.part_of_speech AS pos, s.definition AS def
          FROM headwords h
          JOIN senses s ON s.headword_id = h.id
          WHERE lower(s.definition) LIKE ? OR h.tamil_meaning LIKE ?
          LIMIT ?
        `)
        .all(`%${clean}%`, `%${clean}%`, limit - out.length) as Record<string, unknown>[];

      const seen = new Set(out.map((o) => o.word.toLowerCase()));
      for (const r of semanticRows) {
        const w = String(r.word);
        if (seen.has(w.toLowerCase())) continue;
        seen.add(w.toLowerCase());
        out.push({
          word: w,
          partOfSpeech: r.pos ? String(r.pos) : undefined,
          shortMeaning: r.def ? String(r.def).slice(0, 88) : undefined,
          tamilMeaning: r.tamil_meaning ? String(r.tamil_meaning) : undefined,
          ipa: r.ipa ? String(r.ipa) : undefined,
          matchType: 'meaning',
        });
      }
    }
    return out.slice(0, limit);
  }

  public listHeadwordStrings(limit = 300): string[] {
    const rawLimit = Number(limit);
    const safeLimit = Number.isFinite(rawLimit)
      ? Math.max(1, Math.min(1000, Math.floor(rawLimit)))
      : 300;
    const rows = this.db
      .prepare('SELECT word FROM headwords ORDER BY updated_at DESC, id ASC LIMIT ?')
      .all(safeLimit) as { word: string }[];
    return rows.map((r) => String(r.word));
  }

  public getStats(): {
    headwords: number;
    senses: number;
    examples: number;
    relations: number;
    morphology: number;
    oxfordVerifiedCount: number;
  } {
    const count = (sql: string) =>
      Number((this.db.prepare(sql).get() as { c: number } | undefined)?.c || 0);
    return {
      headwords: count('SELECT COUNT(*) AS c FROM headwords'),
      senses: count('SELECT COUNT(*) AS c FROM senses'),
      examples: count('SELECT COUNT(*) AS c FROM examples'),
      relations: count('SELECT COUNT(*) AS c FROM lexical_relations'),
      morphology: count('SELECT COUNT(*) AS c FROM morphology'),
      oxfordVerifiedCount: count("SELECT COUNT(*) AS c FROM headwords WHERE source_tier = 'oxford_verified'"),
    };
  }

  public close(): void {
    this.db.close();
  }
}

let singletonDb: DictionaryDatabase | null = null;
let seeded = false;

export function getDictionaryDb(): DictionaryDatabase {
  if (!singletonDb) {
    const dbPath = path.resolve(process.cwd(), 'cache', 'simps-dictionary.sqlite');
    singletonDb = new DictionaryDatabase(dbPath);
  }
  if (!seeded) {
    seeded = true;
    seedCuratedLexiconIntoDb(singletonDb);
  }
  return singletonDb;
}

export function seedCuratedLexiconIntoDb(db: DictionaryDatabase): void {
  for (const item of CURATED_BILINGUAL_LEXICON) {
    if (db.hasHeadword(item.word)) continue;
    const senses: DbSenseInput[] = [];
    if (item.multipleMeanings && item.multipleMeanings.length > 0) {
      item.multipleMeanings.forEach((m, idx) => {
        senses.push({
          partOfSpeech: m.partOfSpeech || item.pos,
          senseLabel: m.senseLabel || `${m.partOfSpeech} #${idx + 1}`,
          definition: m.englishMeaning,
          tamilMeaning: m.tamilMeaning || item.tamil,
          rankOrder: idx,
          sourceTier: 'verified_dictionary',
        });
      });
    } else {
      senses.push({
        partOfSpeech: item.pos,
        senseLabel: `${item.pos} #1`,
        definition: item.def,
        tamilMeaning: item.tamil,
        rankOrder: 0,
        sourceTier: 'verified_dictionary',
      });
    }

    const relations: DbRelationInput[] = [
      ...(item.syns || []).map((s) => ({ relatedWord: s, relationType: 'synonym' as const })),
      ...(item.ants || []).map((a) => ({ relatedWord: a, relationType: 'antonym' as const })),
      ...(item.collocations || []).map((c) => ({ relatedWord: c, relationType: 'collocation' as const })),
    ];

    const morphology: DbMorphologyInput[] = [
      ...(item.wordRoots || []).map((r) => ({ element: r, elementType: 'root' as const })),
      ...(item.prefixes || []).map((p) => ({ element: p, elementType: 'prefix' as const })),
      ...(item.suffixes || []).map((s) => ({ element: s, elementType: 'suffix' as const })),
      ...(item.wordFamily || []).map((f) => ({
        element: f.form,
        elementType: 'family' as const,
        partOfSpeech: f.partOfSpeech,
        meaning: f.meaning,
        tamilMeaning: f.tamilMeaning,
        example: f.example,
      })),
    ];

    try {
      db.upsertHeadword({
        word: item.word,
        phonetic: item.phonetic,
        ipa: item.ipa,
        etymology: item.etymology,
        tamilMeaning: item.tamil,
        tamilSimpleExplanation: item.tamilSimpleExplanation,
        sourceTier: 'verified_dictionary',
        providerName: 'SIMPS AI Curated Bilingual Dictionary',
        senses,
        examples: item.examples.map((ex) => ({
          sentence: ex.sentence,
          tamilTranslation: ex.tamilTranslation,
          difficulty: ex.difficulty,
          usageNote: ex.usageExplanation,
        })),
        relations,
        morphology,
      });
    } catch {
      // Skip malformed entry safely without halting boot
    }
  }
}

export function persistExplorationToDictionaryDb(dossier: WordExplorationResult): void {
  try {
    if (!dossier.word || !dossier.englishMeaning) return;
    const db = getDictionaryDb();
    const senses: DbSenseInput[] = [];
    const seen = new Set<string>();

    const addSense = (s: DbSenseInput) => {
      const key = `${s.partOfSpeech}:${s.definition.trim().toLowerCase()}`;
      if (!s.definition.trim() || seen.has(key)) return;
      seen.add(key);
      senses.push({ ...s, rankOrder: senses.length });
    };

    addSense({
      partOfSpeech: dossier.partOfSpeech,
      senseLabel: 'Primary meaning',
      definition: dossier.englishMeaning,
      tamilMeaning: dossier.tamilMeaning,
      usageLabels: dossier.usageLabels,
      sourceTier: dossier.sourceTiers?.definitionTier || 'verified_dictionary',
    });

    for (const m of dossier.multipleMeanings || []) {
      addSense({
        partOfSpeech: m.partOfSpeech || dossier.partOfSpeech,
        senseLabel: m.senseLabel,
        definition: m.englishMeaning,
        tamilMeaning: m.tamilMeaning,
        sourceTier: dossier.sourceTiers?.definitionTier || 'verified_dictionary',
      });
    }

    for (const posGroup of dossier.allPartsOfSpeech || []) {
      for (const def of posGroup.definitions || []) {
        addSense({
          partOfSpeech: posGroup.partOfSpeech,
          senseLabel: `${posGroup.partOfSpeech} sense`,
          definition: def.definition,
          sourceTier: dossier.sourceTiers?.definitionTier || 'verified_dictionary',
        });
      }
    }

    const relations: DbRelationInput[] = [
      ...(dossier.synonyms || []).map((s) => ({ relatedWord: s.word, relationType: 'synonym' as const, note: s.usageDifference })),
      ...(dossier.antonyms || []).map((a) => ({ relatedWord: a.word, relationType: 'antonym' as const, note: a.differenceNote })),
      ...(dossier.collocations || []).map((c) => ({ relatedWord: c, relationType: 'collocation' as const })),
      ...(dossier.inflections || []).map((i) => ({ relatedWord: i, relationType: 'inflection' as const })),
      ...(dossier.derivedWords || []).map((d) => ({ relatedWord: d, relationType: 'derived' as const })),
      ...(dossier.relatedWords || []).map((r) => ({ relatedWord: r, relationType: 'related' as const })),
    ];

    const morphology: DbMorphologyInput[] = [
      ...(dossier.wordRoots || []).map((r) => ({ element: r, elementType: 'root' as const })),
      ...(dossier.prefixesAndSuffixes?.prefixes || []).map((p) => ({ element: p, elementType: 'prefix' as const })),
      ...(dossier.prefixesAndSuffixes?.suffixes || []).map((s) => ({ element: s, elementType: 'suffix' as const })),
      ...(dossier.wordFamily || []).map((f) => ({
        element: f.form,
        elementType: 'family' as const,
        partOfSpeech: f.partOfSpeech,
        meaning: f.meaning,
        tamilMeaning: f.tamilMeaning,
        example: f.example,
      })),
    ];

    db.upsertHeadword({
      word: dossier.word,
      phonetic: dossier.phonetic,
      ipa: dossier.ipa,
      ipaUs: dossier.ipaVariants?.us || dossier.pronunciation?.usIpa,
      ipaUk: dossier.ipaVariants?.uk || dossier.pronunciation?.ukIpa,
      ipaIn: dossier.ipaVariants?.in,
      syllables: dossier.syllables,
      audioUs: dossier.audioUrls?.us || dossier.audioUrl,
      audioUk: dossier.audioUrls?.uk,
      audioIn: dossier.audioUrls?.in,
      difficulty: dossier.difficulty,
      cefrLevel: dossier.cefrLevel,
      frequencyBand: dossier.frequencyData?.band || 'Moderate',
      etymology: dossier.etymology,
      tamilMeaning: dossier.tamilMeaning,
      tamilSimpleExplanation: dossier.tamilSimpleExplanation,
      regionalUsage: dossier.regionalVariations?.map((r) => `${r.region}: ${r.note}`).join(' | '),
      sourceTier: dossier.sourceTiers?.providerTier || 'verified_dictionary',
      providerName: dossier.verifiedSources?.join(', ') || 'SIMPS AI Verified Lookup',
      licenseNote: dossier.sourceTiers?.licenseNote,
      senses,
      examples: (dossier.examples || []).map((e) => ({
        sentence: e.sentence,
        tamilTranslation: e.tamilTranslation,
        difficulty: e.difficulty,
        usageNote: e.usageExplanation,
      })),
      relations,
      morphology,
    });
  } catch {
    // Persistence is best-effort and never blocks live responses
  }
}

export function groupPosDefinitionsFromDb(record: DbStoredHeadwordRecord): PosDefinitionGroup[] {
  const map = new Map<string, PosDefinitionGroup['definitions']>();
  for (const s of record.senses) {
    const pos = s.partOfSpeech || 'word';
    if (!map.has(pos)) map.set(pos, []);
    const bucket = map.get(pos)!;
    if (!bucket.some((d) => d.definition.toLowerCase() === s.definition.toLowerCase())) {
      bucket.push({ definition: s.definition });
    }
  }
  return Array.from(map.entries()).map(([partOfSpeech, definitions]) => ({
    partOfSpeech,
    definitions,
  }));
}
