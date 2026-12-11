import type {
  AnniyanCaseRecord,
  LearningProfile,
  SpacedReviewCard,
  StudentLevel,
  ThemeMode,
  UserPreferences,
} from '../shared/types';

const PREFS_KEY = 'simps_ai_preferences_v1';
const WORD_RECORDS_KEY = 'simps_ai_word_records_v1';
const LEGACY_PREFS_KEY = 'verbix_preferences_v2';
const LEGACY_CASES_KEY = 'verbix_anniyan_cases_v1';

export const DEFAULT_LEARNING_PROFILE: LearningProfile = {
  level: 'intermediate',
  preferredLanguage: 'bilingual',
  preferredAccent: 'en-US',
  complexity: 'detailed',
  goals: ['Expand expressive vocabulary', 'Improve natural pronunciation'],
  interests: ['Storytelling', 'Daily conversation'],
  trackingEnabled: true,
};

const DEFAULT_PREFERENCES: UserPreferences = {
  level: 'intermediate',
  theme: 'light',
  wordsExplored: [],
  grammarTopicsCompleted: [],
  readingCompleted: 0,
  searchHistory: [],
  learningProfile: DEFAULT_LEARNING_PROFILE,
  savedReviewCards: [],
  pronunciationSessionsCompleted: 0,
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY) || localStorage.getItem(LEGACY_PREFS_KEY);
    if (!raw) {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      return { ...DEFAULT_PREFERENCES, theme: prefersDark ? 'dark' : 'light' };
    }
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const normalizedProfile: LearningProfile = {
      ...DEFAULT_LEARNING_PROFILE,
      ...(parsed.learningProfile || {}),
      level: parsed.level || parsed.learningProfile?.level || DEFAULT_LEARNING_PROFILE.level,
      goals: Array.isArray(parsed.learningProfile?.goals)
        ? parsed.learningProfile!.goals
        : DEFAULT_LEARNING_PROFILE.goals,
      interests: Array.isArray(parsed.learningProfile?.interests)
        ? parsed.learningProfile!.interests
        : DEFAULT_LEARNING_PROFILE.interests,
      trackingEnabled:
        typeof parsed.learningProfile?.trackingEnabled === 'boolean'
          ? parsed.learningProfile.trackingEnabled
          : true,
    };
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      wordsExplored: Array.isArray(parsed.wordsExplored) ? parsed.wordsExplored : [],
      grammarTopicsCompleted: Array.isArray(parsed.grammarTopicsCompleted)
        ? parsed.grammarTopicsCompleted
        : [],
      searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
      learningProfile: normalizedProfile,
      savedReviewCards: Array.isArray(parsed.savedReviewCards) ? parsed.savedReviewCards : [],
      pronunciationSessionsCompleted:
        typeof parsed.pronunciationSessionsCompleted === 'number'
          ? parsed.pronunciationSessionsCompleted
          : 0,
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function applyThemeClass(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function clearAllResearchData(): void {
  try {
    localStorage.removeItem(PREFS_KEY);
    localStorage.removeItem(WORD_RECORDS_KEY);
    localStorage.removeItem(LEGACY_PREFS_KEY);
    localStorage.removeItem(LEGACY_CASES_KEY);
    localStorage.removeItem('verbix_ai_progress_v1');
    localStorage.removeItem('verbix_ai_wordbook_v1');
  } catch {
    // Ignore
  }
}

export const SPACED_INTERVALS_DAYS = [1, 3, 7, 14, 30] as const;

export function scheduleNextReview(
  existing: Pick<SpacedReviewCard, 'word' | 'partOfSpeech' | 'englishMeaning' | 'tamilMeaning' | 'ipa' | 'intervalDays' | 'reviewCount'>,
  difficultyFeedback: 'easy' | 'moderate' | 'challenging',
  confidence: 1 | 2 | 3 | 4 | 5,
  now = new Date()
): SpacedReviewCard {
  const currentIdx = SPACED_INTERVALS_DAYS.findIndex((d) => d >= (existing.intervalDays || 1));
  const safeIdx = currentIdx === -1 ? SPACED_INTERVALS_DAYS.length - 1 : currentIdx;

  let nextIdx = safeIdx;
  if (difficultyFeedback === 'challenging' || confidence <= 2) {
    nextIdx = 0; // 1 day reinforcement
  } else if (difficultyFeedback === 'moderate' || confidence === 3) {
    nextIdx = Math.min(safeIdx + 1, 2); // Up to 7 days
  } else {
    nextIdx = Math.min(safeIdx + 1, SPACED_INTERVALS_DAYS.length - 1); // Progress toward 14d / 30d
  }

  const nextDays = SPACED_INTERVALS_DAYS[nextIdx];
  const nextDate = new Date(now.getTime() + nextDays * 24 * 60 * 60 * 1000);

  return {
    word: existing.word,
    partOfSpeech: existing.partOfSpeech,
    englishMeaning: existing.englishMeaning,
    tamilMeaning: existing.tamilMeaning,
    ipa: existing.ipa,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextDate.toISOString(),
    intervalDays: nextDays,
    difficultyFeedback,
    confidence,
    reviewCount: (existing.reviewCount || 0) + 1,
  };
}

export function loadWordRecords(): AnniyanCaseRecord[] {
  try {
    const raw = localStorage.getItem(WORD_RECORDS_KEY) || localStorage.getItem(LEGACY_CASES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWordRecords(records: AnniyanCaseRecord[]): void {
  try {
    localStorage.setItem(WORD_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore
  }
}

// Keep alias exports for backwards compatibility
export const loadAnniyanCases = loadWordRecords;
export const saveAnniyanCases = saveWordRecords;

export function formatLevelLabel(level: StudentLevel): string {
  const labels: Record<StudentLevel, string> = {
    beginner: 'Beginner',
    elementary: 'Elementary',
    intermediate: 'Intermediate',
    'upper-intermediate': 'Upper-Intermediate',
    advanced: 'Advanced',
  };
  return labels[level];
}

