import React, { useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  CalendarClock,
  Loader2,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  AssistantDepth,
  LearningAssistantResponse,
  LearningProfile,
  SpacedReviewCard,
  StudentLevel,
} from '../shared/types';
import { askAssistantApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { AnimeEnvironmentLayer, SimpsLoadingState } from './AnimeEnvironments';
import { MascotTeachingPanel } from './AnimeMascotSystem';
import { PronunciationCoachPanel } from './PronunciationCoachPanel';

interface LearningAssistantProps {
  level: StudentLevel;
  profile: LearningProfile;
  savedReviewCards: SpacedReviewCard[];
  wordsExplored: string[];
  pronunciationSessionsCompleted: number;
  onUpdateProfile: (next: LearningProfile) => void;
  onSaveReviewCard: (card: {
    word: string;
    partOfSpeech: string;
    englishMeaning: string;
    tamilMeaning: string;
    ipa: string;
  }) => void;
  onReviewFeedback: (
    word: string,
    difficultyFeedback: 'easy' | 'moderate' | 'challenging',
    confidence: 1 | 2 | 3 | 4 | 5
  ) => void;
  onClearLocalData: () => void;
  onExploreWord: (word: string) => void;
  onOpenStoryWithWords: (words: string[]) => void;
  onRecordPronunciation: (word: string) => void;
}

const STARTER_PROMPTS = [
  'What does meticulous mean with Tamil and pronunciation?',
  'How do you pronounce conscientious?',
  'What is the difference between affect and effect?',
  'I am very happy — suggest better expressive words',
  'Fix this sentence: She did not went to school yesterday',
  'Teach me petrichor, ephemeral, and serene in a story',
];

export const LearningAssistant: React.FC<LearningAssistantProps> = ({
  level,
  profile,
  savedReviewCards,
  wordsExplored,
  pronunciationSessionsCompleted,
  onUpdateProfile,
  onSaveReviewCard,
  onReviewFeedback,
  onClearLocalData,
  onExploreWord,
  onOpenStoryWithWords,
  onRecordPronunciation,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<LearningAssistantResponse | null>(null);
  const [recentQuestions, setRecentQuestions] = useState<string[]>([]);
  const [showProfilePanel, setShowProfilePanel] = useState(false);

  const runQuery = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    setQuery(clean);

    try {
      const res = await askAssistantApi({
        query: clean,
        level,
        profile,
        recentWords: wordsExplored.slice(0, 8),
        recentQuestions,
      });
      setResponse(res);
      playSoundCue('success');
      if (profile.trackingEnabled) {
        setRecentQuestions((prev) => [clean, ...prev.filter((q) => q !== clean)].slice(0, 6));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach SIMPS AI assistant right now.');
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runQuery(query);
  };

  const nowMs = Date.now();
  const dueCards = savedReviewCards.filter((c) => new Date(c.nextReviewAt).getTime() <= nowMs);

  const isVocabSaved = (word?: string) =>
    Boolean(word && savedReviewCards.some((c) => c.word.toLowerCase() === word.toLowerCase()));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header + Opt-in Profile Toggle */}
      <section className="relative overflow-hidden rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 sm:p-7">
        <AnimeEnvironmentLayer environment="speaking" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--cat-speaking)]">
              SIMPS AI · Companion Studio
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight mt-1">
              Ask anything about English &amp; Tamil
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-1 max-w-2xl">
              Just ask naturally — SIMPS AI routes word meanings, pronunciation coaching, grammar checks, writing upgrades, and stories automatically.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playSoundCue('tap');
              setShowProfilePanel((v) => !v);
            }}
            className="inline-flex items-center gap-2 self-start px-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] text-xs font-bold text-[var(--text-primary)] transition-colors shrink-0 whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4 text-[var(--accent-primary)]" />
            Learning Profile &amp; Review
            {dueCards.length > 0 && profile.trackingEnabled && (
              <span className="ml-1 px-1.5 py-0.5 rounded-md bg-[#FFB703] text-[#141933] text-[10px] font-extrabold tabular-nums">
                {dueCards.length} due
              </span>
            )}
          </button>
        </div>
      </section>

      {/* Collapsible Adaptive Learning Profile & Non-Competitive Spaced Review */}
      {showProfilePanel && (
        <section className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Personal Learning Preferences (Stored Locally Only)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Zero accounts, zero XP pressure — turn tracking off or clear saved data anytime.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.trackingEnabled}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, trackingEnabled: e.target.checked })
                  }
                  className="accent-[#6D28D9] w-4 h-4"
                />
                Save recent study progress
              </label>
              <button
                type="button"
                onClick={onClearLocalData}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF5A5F]/10 text-[#FF5A5F] text-xs font-bold hover:bg-[#FF5A5F]/20"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Saved Data
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Explanation Language
              </label>
              <select
                value={profile.preferredLanguage}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    preferredLanguage: e.target.value as LearningProfile['preferredLanguage'],
                  })
                }
                className="w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="bilingual">English + Tamil (Bilingual)</option>
                <option value="english">English Primary</option>
                <option value="tamil">Strong Tamil Focus</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Explanation Depth
              </label>
              <select
                value={profile.complexity}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    complexity: e.target.value as AssistantDepth,
                  })
                }
                className="w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="simple">Simple & Clear</option>
                <option value="detailed">Balanced Detailed</option>
                <option value="advanced">Deep Academic & Nuance</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Voice & IPA Accent
              </label>
              <select
                value={profile.preferredAccent}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    preferredAccent: e.target.value as 'en-US' | 'en-GB',
                  })
                }
                className="w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="en-US">US English (en-US)</option>
                <option value="en-GB">UK English (en-GB)</option>
              </select>
            </div>
          </div>

          {/* Gentle Non-Competitive Insights */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-center">
              <div className="font-display text-lg font-bold text-[var(--text-primary)]">
                {wordsExplored.length}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Words Explored</div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-center">
              <div className="font-display text-lg font-bold text-[var(--text-primary)]">
                {pronunciationSessionsCompleted}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Pronunciation Practices</div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-center">
              <div className="font-display text-lg font-bold text-[var(--text-primary)]">
                {savedReviewCards.length}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Spaced Review Words</div>
            </div>
          </div>

          {/* Spaced Review Queue */}
          {savedReviewCards.length > 0 && (
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <CalendarClock className="w-4 h-4 text-[#6D28D9]" />
                Gentle Spaced Review Schedule (1d · 3d · 7d · 14d · 30d)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {savedReviewCards.slice(0, 6).map((card) => {
                  const nextDate = new Date(card.nextReviewAt);
                  const isDue = nextDate.getTime() <= nowMs;
                  return (
                    <div
                      key={card.word}
                      className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onExploreWord(card.word)}
                          className="font-display font-bold text-base text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                        >
                          {card.word}
                        </button>
                        <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                          {isDue
                            ? 'Ready for gentle review'
                            : `Every ${card.intervalDays}d · next ${nextDate.toLocaleDateString()}`}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                        {card.englishMeaning}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] text-[var(--text-muted)] mr-1">Recall:</span>
                        <button
                          type="button"
                          onClick={() => onReviewFeedback(card.word, 'easy', 5)}
                          className="text-[11px] font-bold px-2 py-1 rounded-md bg-[#10B981]/15 text-[#065F46] dark:text-[#6EE7B7]"
                        >
                          Easy
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewFeedback(card.word, 'moderate', 3)}
                          className="text-[11px] font-bold px-2 py-1 rounded-md bg-[#FFB703]/20 text-[#92400E] dark:text-[#FCD34D]"
                        >
                          Moderate
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewFeedback(card.word, 'challenging', 2)}
                          className="text-[11px] font-bold px-2 py-1 rounded-md bg-[#FF5A5F]/15 text-[#991B1B] dark:text-[#FCA5A5]"
                        >
                          Need Practice
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Single Unified Conversational Input */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-[var(--bg-elevated)] border-2 border-[var(--border-subtle)] focus-within:border-[#6D28D9] p-2 shadow-sm flex items-center gap-2 transition-colors"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask SIMPS Sensei anything — word meaning, pronunciation, grammar check, Tamil meaning, or story..."
          className="flex-1 bg-transparent px-3.5 py-2.5 text-sm sm:text-base text-[var(--text-primary)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-bold transition-colors shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span className="hidden sm:inline">{loading ? 'Thinking...' : 'Ask'}</span>
        </button>
      </form>

      {error && (
        <p className="text-sm font-medium text-[#FF5A5F] bg-[#FF5A5F]/10 px-4 py-2.5 rounded-xl">
          {error}
        </p>
      )}

      {loading && (
        <SimpsLoadingState
          mascot="simps_sensei"
          accentHex="#0891B2"
          headline="SIMPS Sensei is preparing your lesson..."
          subtitle="Checking verified English meaning, pronunciation coaching, grammar insight, and Tamil nuance."
        />
      )}

      {/* Starter Prompt Bar (before first query) */}
      {!response && !loading && (
        <div className="space-y-6">
          <MascotTeachingPanel
            character="simps_sensei"
            expression="happy"
            pose="teaching"
            animationState="wave"
            headline="Welcome! How would you like to learn today?"
            message="Type a word, ask how to pronounce tricky letters like 'th' or 'conscientious', paste a sentence to check grammar, or ask for a mini-story with your study words."
            tamilNote="ஆங்கிலச் சொற்களின் பொருள், உச்சரிப்பு, இலக்கணம் மற்றும் கதை வழி கற்றல் அனைத்தையும் எளிமையாகக் கேட்டுப் பழகலாம்."
          />

          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Try asking:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STARTER_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => void runQuery(sample)}
                  className="text-left px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[#6D28D9] text-sm font-medium text-[var(--text-primary)] flex items-center justify-between gap-2 transition-colors"
                >
                  <span>{sample}</span>
                  <ArrowRight className="w-4 h-4 text-[#6D28D9] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Structured Companion Teaching Stage */}
      {response && (
        <div className="space-y-7">
          <MascotTeachingPanel
            character={response.leadMascot}
            expression={response.leadExpression}
            pose={response.leadPose}
            headline={response.mascotHeadline}
            message={response.directAnswer}
            tamilNote={response.tamilSummary}
          />

          {/* 1. Pronunciation Sub-Card */}
          {response.pronunciationCard && (
            <section className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-7 shadow-sm">
              <PronunciationCoachPanel
                dossier={response.pronunciationCard}
                defaultAccent={profile.preferredAccent}
                onAccentChange={(accent) =>
                  onUpdateProfile({ ...profile, preferredAccent: accent })
                }
                onPracticeRecorded={onRecordPronunciation}
              />
            </section>
          )}

          {/* 2. Vocabulary Card Snapshot */}
          {response.vocabularyCard && !response.comparisonCard && (
            <section className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-7 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
                    {response.vocabularyCard.partOfSpeech} · {response.vocabularyCard.cefrLevel}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {response.vocabularyCard.word}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {profile.trackingEnabled && (
                    <button
                      type="button"
                      onClick={() =>
                        onSaveReviewCard({
                          word: response.vocabularyCard!.word,
                          partOfSpeech: response.vocabularyCard!.partOfSpeech,
                          englishMeaning: response.vocabularyCard!.englishMeaning,
                          tamilMeaning: response.vocabularyCard!.tamilMeaning,
                          ipa: response.vocabularyCard!.ipa,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[#6D28D9] text-xs font-bold text-[var(--text-primary)]"
                    >
                      {isVocabSaved(response.vocabularyCard.word) ? (
                        <>
                          <BookmarkCheck className="w-4 h-4 text-[#10B981]" />
                          In Spaced Review
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-4 h-4 text-[#6D28D9]" />
                          Save for Review
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenStoryWithWords([response.vocabularyCard!.word])}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFB703]/20 text-[#92400E] dark:text-[#FCD34D] text-xs font-bold"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Teach in a Story
                  </button>

                  <button
                    type="button"
                    onClick={() => onExploreWord(response.vocabularyCard!.word)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-bold"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Open Full Explorer
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {response.vocabularyCard.examples.slice(0, 3).map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[var(--bg-subtle)] p-3.5 border border-[var(--border-subtle)] space-y-1.5"
                  >
                    <p className="text-sm text-[var(--text-primary)] leading-relaxed">{ex.sentence}</p>
                    <p className="font-tamil text-xs text-[var(--text-secondary)]">
                      {ex.tamilTranslation}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. Comparison Table */}
          {response.comparisonCard && (
            <section className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-7 shadow-sm space-y-4">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Side-by-Side Usage Nuance
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {response.comparisonCard.comparisonTable.map((row) => (
                  <div
                    key={row.word}
                    className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onExploreWord(row.word)}
                        className="font-display text-xl font-bold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                      >
                        {row.word}
                      </button>
                      <span className="text-xs font-mono text-[var(--text-muted)]">
                        {row.phonetic}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-primary)]">{row.bestContext}</p>
                    <p className="font-tamil text-xs text-[var(--text-secondary)]">
                      {row.tamilMeaning}
                    </p>
                    <p className="text-xs italic text-[var(--text-muted)]">“{row.example}”</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. Grammar Correction Card */}
          {response.grammarCard && (
            <section className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-7 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#FF5A5F]/10 border border-[#FF5A5F]/25 p-4">
                  <div className="text-[11px] font-bold uppercase text-[#FF5A5F] mb-1">Original</div>
                  <p className="text-sm text-[var(--text-primary)]">{response.grammarCard.original}</p>
                </div>
                <div className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 p-4">
                  <div className="text-[11px] font-bold uppercase text-[#10B981] mb-1">Natural & Corrected</div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {response.grammarCard.corrected}
                  </p>
                </div>
              </div>

              {response.grammarCard.errors.length > 0 && (
                <div className="space-y-2">
                  {response.grammarCard.errors.map((errItem, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[var(--bg-subtle)] p-3.5 border border-[var(--border-subtle)] text-sm space-y-1"
                    >
                      <div className="font-bold text-[#6D28D9] dark:text-[#C4B5FD] text-xs uppercase">
                        {errItem.category} · {errItem.rule}
                      </div>
                      <p className="text-[var(--text-primary)]">{errItem.englishExplanation}</p>
                      <p className="font-tamil text-xs text-[var(--text-secondary)]">
                        {errItem.tamilExplanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 5. Sentence Blueprint (SVO) */}
          {response.sentenceAnalysisCard && (
            <section className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-7 shadow-sm space-y-4">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Color-Coded Sentence Breakdown
              </h3>
              <div className="flex flex-wrap gap-2">
                {response.sentenceAnalysisCard.tokens.map((tok, i) => (
                  <div
                    key={`${tok.text}-${i}`}
                    className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3.5 py-2 text-center"
                  >
                    <div className="font-bold text-sm text-[var(--text-primary)]">{tok.text}</div>
                    <div className="text-[11px] font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                      {tok.label}
                    </div>
                    <div className="font-tamil text-[10px] text-[var(--text-muted)]">
                      {tok.tamilLabel}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 6. Writing Upgrade Alternatives */}
          {response.writingUpgradeCard && (
            <section className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-7 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Word Nuance & Upgrade Options
                </h3>
                <span className="text-xs text-[var(--text-muted)]">
                  Original: “{response.writingUpgradeCard.original}”
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {response.writingUpgradeCard.alternatives.map((alt) => (
                  <div
                    key={alt.wordOrPhrase}
                    className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => onExploreWord(alt.wordOrPhrase)}
                      className="font-display text-lg font-bold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                    >
                      {alt.wordOrPhrase}
                    </button>
                    <p className="text-xs text-[var(--text-primary)]">{alt.nuance}</p>
                    <p className="font-tamil text-xs text-[var(--text-secondary)]">
                      {alt.tamilMeaning}
                    </p>
                    <p className="text-xs italic text-[var(--text-muted)]">“{alt.example}”</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                {response.writingUpgradeCard.grammarNote}
              </p>
            </section>
          )}

          {/* 7. Inline Story Preview */}
          {response.storyCard && (
            <section className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-7 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
                    {response.storyCard.format} story · {response.storyCard.scenes.length} scenes
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {response.storyCard.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenStoryWithWords(response.storyCard!.targetWords)}
                  className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-bold"
                >
                  Open Full Story Lab
                </button>
              </div>
              <div className="space-y-3">
                {response.storyCard.scenes.map((sc) => (
                  <div
                    key={sc.sceneNumber}
                    className="rounded-2xl bg-[var(--bg-subtle)] p-4 border border-[var(--border-subtle)] space-y-1.5"
                  >
                    <div className="text-xs font-bold text-[#6D28D9] dark:text-[#C4B5FD]">
                      {sc.title}
                    </div>
                    <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                      {sc.narration}
                    </p>
                    {sc.dialogueLine && (
                      <p className="text-sm italic text-[var(--text-secondary)]">
                        {sc.dialogueSpeaker}: {sc.dialogueLine}
                      </p>
                    )}
                    <p className="font-tamil text-xs text-[var(--text-muted)] pt-1">
                      {sc.tamilTranslation}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Adaptive Recommendations + Follow-Up Questions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {response.recommendations.length > 0 && (
              <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-5 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Suggested Next Practice
                </h4>
                <div className="space-y-2">
                  {response.recommendations.map((rec) => (
                    <button
                      key={rec.title}
                      type="button"
                      onClick={() => void runQuery(rec.actionQuery)}
                      className="w-full text-left rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[#6D28D9] p-3 transition-colors"
                    >
                      <div className="text-sm font-bold text-[var(--text-primary)]">{rec.title}</div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">{rec.reason}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Continue Exploring
              </h4>
              <div className="space-y-2">
                {response.followUpPrompts.map((promptItem) => (
                  <button
                    key={promptItem}
                    type="button"
                    onClick={() => void runQuery(promptItem)}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[#06B6D4] text-xs font-semibold text-[var(--text-primary)] flex items-center justify-between gap-2"
                  >
                    <span>{promptItem}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#06B6D4] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
