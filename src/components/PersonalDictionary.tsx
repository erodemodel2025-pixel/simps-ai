import React, { useMemo, useState } from 'react';
import {
  BookmarkCheck,
  BookOpen,
  Download,
  ExternalLink,
  FolderPlus,
  FolderX,
  Search,
  Tag,
  Trash2,
  Volume2,
} from 'lucide-react';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, playAudioOrSpeak } from '../lib/speech';
import { exportPersonalDictionaryCsv, exportPersonalDictionaryJson } from '../lib/storage';
import type { SpacedReviewCard, VocabularyCollection } from '../shared/types';
import { SimpsEmptyState } from './AnimeEnvironments';

interface PersonalDictionaryProps {
  cards: SpacedReviewCard[];
  collections?: VocabularyCollection[];
  searchHistory?: string[];
  onExploreWord: (word: string) => void;
  onUpdateNotes: (word: string, notes: string) => void;
  onRemoveWord: (word: string) => void;
  onReviewFeedback: (
    word: string,
    difficultyFeedback: 'easy' | 'moderate' | 'challenging',
    confidence: 1 | 2 | 3 | 4 | 5
  ) => void;
  onCreateCollection?: (name: string, description?: string) => void;
  onDeleteCollection?: (collectionId: string) => void;
  onToggleWordCollection?: (word: string, collectionId: string) => void;
}

type SortMode = 'recent' | 'alpha' | 'review_due';

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}

export const PersonalDictionary: React.FC<PersonalDictionaryProps> = ({
  cards,
  collections = [],
  searchHistory = [],
  onExploreWord,
  onUpdateNotes,
  onRemoveWord,
  onReviewFeedback,
  onCreateCollection,
  onDeleteCollection,
  onToggleWordCollection,
}) => {
  const [filterText, setFilterText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortMode>('recent');
  const [editingWord, setEditingWord] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [creatingCollection, setCreatingCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const c of cards) {
      if (c.category) set.add(c.category);
    }
    return ['all', ...Array.from(set)];
  }, [cards]);

  const nowMs = Date.now();

  const filteredCards = useMemo(() => {
    const needle = filterText.trim().toLowerCase();
    const list = cards.filter((c) => {
      if (categoryFilter !== 'all' && (c.category || '') !== categoryFilter) {
        return false;
      }
      if (collectionFilter === 'due') {
        if (new Date(c.nextReviewAt).getTime() > nowMs) return false;
      } else if (collectionFilter !== 'all') {
        if (!(c.collectionIds || []).includes(collectionFilter)) return false;
      }
      if (!needle) return true;
      return (
        c.word.toLowerCase().includes(needle) ||
        c.englishMeaning.toLowerCase().includes(needle) ||
        c.tamilMeaning.toLowerCase().includes(needle) ||
        (c.personalNotes || '').toLowerCase().includes(needle)
      );
    });

    const sorted = [...list];
    if (sortBy === 'alpha') {
      sorted.sort((a, b) => a.word.localeCompare(b.word));
    } else if (sortBy === 'review_due') {
      sorted.sort(
        (a, b) => new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime()
      );
    }
    return sorted;
  }, [cards, filterText, categoryFilter, collectionFilter, sortBy, nowMs]);

  const dueCount = cards.filter((c) => new Date(c.nextReviewAt).getTime() <= nowMs).length;
  const masteredCount = cards.filter(
    (c) => (c.reviewCount || 0) >= 3 || (c.intervalDays || 0) >= 7
  ).length;

  const handleAddCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCollectionName.trim();
    if (!clean || !onCreateCollection) return;
    playSoundCue('success');
    onCreateCollection(clean);
    setNewCollectionName('');
    setCreatingCollection(false);
  };

  return (
    <div className="space-y-6">
      <section className="theme-surface-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
              <BookOpen className="h-4 w-4" />
              <span>Personal Vocabulary &amp; Collections</span>
            </div>
            <h1 className="mt-1 theme-hero-word text-2xl sm:text-3xl text-[var(--text-primary)]">
              Personal Dictionary &amp; Study Folders
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Organize saved words into custom collections, write personal Tamil notes, track spaced revision progress, and export JSON or CSV.
            </p>
          </div>

          {cards.length > 0 && (
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playSoundCue('tap');
                  triggerDownload(
                    'simps-personal-dictionary.json',
                    exportPersonalDictionaryJson(cards),
                    'application/json'
                  );
                }}
                className="theme-control inline-flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoundCue('tap');
                  triggerDownload(
                    'simps-personal-dictionary.csv',
                    exportPersonalDictionaryCsv(cards),
                    'text/csv;charset=utf-8'
                  );
                }}
                className="theme-control inline-flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          )}
        </div>

        {/* Revision Progress Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Saved Words
            </p>
            <p className="text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
              {cards.length}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Due for Review
            </p>
            <p className="text-xl font-extrabold text-amber-600 dark:text-amber-300 tabular-nums">
              {dueCount}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Mastered
            </p>
            <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {masteredCount}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Collections
            </p>
            <p className="text-xl font-extrabold text-[var(--accent-primary)] tabular-nums">
              {collections.length}
            </p>
          </div>
        </div>

        {/* Vocabulary Collections / Folders Bar */}
        <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Vocabulary Collections
            </span>
            {onCreateCollection && (
              <button
                type="button"
                onClick={() => setCreatingCollection((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                <span>New Collection</span>
              </button>
            )}
          </div>

          {creatingCollection && (
            <form onSubmit={handleAddCollection} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="Collection name (e.g. IELTS Speaking, Literature)..."
                className="flex-1 min-w-[200px] rounded-lg border border-[var(--accent-primary)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white"
              >
                Create Folder
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCollectionFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                collectionFilter === 'all'
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              All Words ({cards.length})
            </button>
            <button
              type="button"
              onClick={() => setCollectionFilter('due')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                collectionFilter === 'due'
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              Due Today ({dueCount})
            </button>
            {collections.map((col) => {
              const count = cards.filter((c) => (c.collectionIds || []).includes(col.id)).length;
              const isCustom = !col.id.startsWith('col_');
              const active = collectionFilter === col.id;
              return (
                <div key={col.id} className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCollectionFilter(col.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    {col.name} ({count})
                  </button>
                  {isCustom && onDeleteCollection && (
                    <button
                      type="button"
                      onClick={() => {
                        if (collectionFilter === col.id) setCollectionFilter('all');
                        onDeleteCollection(col.id);
                      }}
                      aria-label={`Delete collection ${col.name}`}
                      className="p-1 text-[var(--text-muted)] hover:text-rose-500"
                    >
                      <FolderX className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Search, Sort & Category Controls */}
        <div className="grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search saved words, meanings, Tamil, or notes..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              aria-label="Sort saved dictionary"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
            >
              <option value="recent">Recently Added</option>
              <option value="alpha">Alphabetical (A–Z)</option>
              <option value="review_due">Review Due ({dueCount})</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Parts of Speech' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {filteredCards.length === 0 ? (
        <SimpsEmptyState
          variant="bookshelf"
          title={
            cards.length === 0
              ? 'Your Personal Dictionary is empty'
              : 'No saved words match this folder or filter'
          }
          description={
            cards.length === 0
              ? 'Click "Save" on any word in Word Explorer or Vocabulary Trainer to build your study collection.'
              : 'Switch collections or clear the search box to see your other saved words.'
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredCards.map((card) => {
            const nextDate = new Date(card.nextReviewAt);
            const isDue = nextDate.getTime() <= nowMs;
            const isEditing = editingWord === card.word;

            return (
              <article
                key={card.word}
                className="theme-surface-card p-5 sm:p-6 space-y-3.5 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="theme-hero-word text-2xl text-[var(--text-primary)]">
                          {card.word}
                        </h2>
                        <span className="text-xs font-medium text-[var(--text-muted)]">
                          {card.partOfSpeech}
                        </span>
                        {(card.pronunciation || card.ipa) && (
                          <span className="font-mono text-xs text-[var(--accent-primary)]">
                            {card.pronunciation || card.ipa}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-[var(--text-muted)]">
                        <span>
                          Saved {(card.dateSaved || card.lastReviewedAt).slice(0, 10)}
                        </span>
                        {card.category && <span>· {card.category}</span>}
                        <span
                          className={`font-semibold ${
                            isDue
                              ? 'text-[#D97706] dark:text-[#FCD34D]'
                              : 'text-[#047857] dark:text-[#6EE7B7]'
                          }`}
                        >
                          · {isDue ? 'Review Due' : `Next review ${nextDate.toLocaleDateString()}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          void playAudioOrSpeak(card.word, undefined, { rate: 'normal' })
                        }
                        disabled={!isSpeechSupported()}
                        aria-label={`Hear pronunciation for ${card.word}`}
                        className="theme-control inline-flex items-center gap-1 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--cat-speaking)] hover:border-[var(--accent-primary)] disabled:opacity-50"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Hear</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveWord(card.word)}
                        aria-label={`Remove ${card.word} from Personal Dictionary`}
                        className="theme-control border border-[var(--border-subtle)] p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    {card.englishMeaning}
                  </p>
                  <p className="font-tamil text-sm font-semibold text-[var(--accent-primary)]">
                    {card.tamilMeaning}
                  </p>

                  {card.exampleSentence && (
                    <p className="text-xs italic text-[var(--text-secondary)] bg-[var(--bg-subtle)] rounded-lg p-3 border border-[var(--border-subtle)]">
                      &ldquo;{card.exampleSentence}&rdquo;
                    </p>
                  )}

                  {/* Assign to Vocabulary Collections */}
                  {collections.length > 0 && onToggleWordCollection && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <Tag className="h-3 w-3 text-[var(--text-muted)] shrink-0" />
                      {collections.map((col) => {
                        const inFolder = (card.collectionIds || []).includes(col.id);
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => onToggleWordCollection(card.word, col.id)}
                            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold border transition-colors ${
                              inFolder
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                                : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {inFolder ? `✓ ${col.name}` : `+ ${col.name}`}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Personal Notes Editor */}
                  <div className="pt-1">
                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Write your memory trick, context note, or Tamil reminder..."
                          className="w-full rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-subtle)] p-2.5 text-xs text-[var(--text-primary)]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              playSoundCue('success');
                              onUpdateNotes(card.word, noteDraft);
                              setEditingWord(null);
                            }}
                            className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Save Note
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingWord(null)}
                            className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2 text-xs text-[var(--text-secondary)]">
                        <span>
                          <strong className="text-[var(--text-primary)]">Note: </strong>
                          {card.personalNotes ? card.personalNotes : 'No personal note added yet.'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingWord(card.word);
                            setNoteDraft(card.personalNotes || '');
                          }}
                          className="font-semibold text-[var(--accent-primary)] hover:underline shrink-0"
                        >
                          {card.personalNotes ? 'Edit Note' : 'Add Note'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Spaced Recall Feedback & Explorer Link */}
                <div className="border-t border-[var(--border-subtle)] pt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-[var(--text-muted)] mr-0.5">
                      Recall:
                    </span>
                    <button
                      type="button"
                      onClick={() => onReviewFeedback(card.word, 'easy', 5)}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-1 text-[11px] font-bold text-[#047857] dark:text-[#6EE7B7]"
                    >
                      <BookmarkCheck className="h-3 w-3" />
                      Easy
                    </button>
                    <button
                      type="button"
                      onClick={() => onReviewFeedback(card.word, 'moderate', 3)}
                      className="rounded-md bg-amber-500/20 px-2 py-1 text-[11px] font-bold text-[#92400E] dark:text-[#FCD34D]"
                    >
                      Moderate
                    </button>
                    <button
                      type="button"
                      onClick={() => onReviewFeedback(card.word, 'challenging', 2)}
                      className="rounded-md bg-rose-500/15 px-2 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-200"
                    >
                      Practice
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onExploreWord(card.word)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    <span>Open in Word Explorer</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {searchHistory.length > 0 && (
        <section className="theme-surface-card p-5 space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Recent Search History
          </h2>
          <div className="flex flex-wrap gap-2">
            {searchHistory.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onExploreWord(term)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                {term}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
