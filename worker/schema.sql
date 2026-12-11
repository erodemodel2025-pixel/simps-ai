-- VERBIX — Cloudflare D1 Database Schema
-- Stores student wordbook entries and learning progress without sensitive PII.

CREATE TABLE IF NOT EXISTS wordbook (
  student_id TEXT NOT NULL,
  word TEXT NOT NULL,
  part_of_speech TEXT NOT NULL,
  phonetic TEXT DEFAULT '',
  english_meaning TEXT NOT NULL,
  tamil_meaning TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'learning',
  date_added TEXT NOT NULL,
  PRIMARY KEY (student_id, word)
);

CREATE TABLE IF NOT EXISTS learning_progress (
  student_id TEXT PRIMARY KEY,
  level TEXT NOT NULL DEFAULT 'intermediate',
  words_explored_count INTEGER NOT NULL DEFAULT 0,
  reading_completed_count INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 1,
  last_active_date TEXT NOT NULL
);
