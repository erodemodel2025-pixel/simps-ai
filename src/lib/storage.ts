import type {
  AccentPreference,
  AnimationIntensity,
  AnniyanCaseRecord,
  FontScale,
  LearningProfile,
  MascotVisibility,
  SpacedReviewCard,
  StudentLevel,
  ThemeMode,
  UserPreferences,
  VocabularyCollection,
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

export const DEFAULT_COLLECTIONS: VocabularyCollection[] = [
  {
    id: 'col_academic',
    name: 'Academic & Exams',
    description: 'High-impact essays, IELTS/TOEFL & analytical vocabulary',
    color: '#6D28D9',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'col_daily',
    name: 'Daily Conversation',
    description: 'Natural phrases & everyday English–Tamil pairs',
    color: '#0891B2',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

const DEFAULT_PREFERENCES: UserPreferences = {
  level: 'intermediate',
  theme: 'oxford',
  mascotVisibility: 'compact',
  animationIntensity: 'rich',
  fontScale: 'standard',
  accentPreference: 'violet',
  soundEnabled: false,
  soundVolume: 0.45,
  wordsExplored: [],
  grammarTopicsCompleted: [],
  readingCompleted: 0,
  searchHistory: [],
  searchCounts: {},
  grammarMistakeAreas: {},
  quizHistory: [],
  pronunciationHistory: [],
  personalPronunciationWords: [],
  learningProfile: DEFAULT_LEARNING_PROFILE,
  savedReviewCards: [],
  vocabularyCollections: DEFAULT_COLLECTIONS,
  pronunciationSessionsCompleted: 0,
};

const VALID_MASCOT: MascotVisibility[] = ['full', 'compact', 'hidden'];
const VALID_ANIMATION: AnimationIntensity[] = ['rich', 'reduced', 'off'];
const VALID_FONTS: FontScale[] = ['compact', 'standard', 'large'];
const VALID_ACCENTS: AccentPreference[] = ['violet', 'coral', 'cyan', 'pink'];

/**
 * Safely migrates any legacy theme mode ('light', 'dark', 'anime', 'minimal')
 * to the 3 cohesive design systems ('oxford', 'neon', 'swiss').
 */
export function normalizeThemeMode(rawTheme: unknown): ThemeMode {
  if (rawTheme === 'oxford' || rawTheme === 'neon' || rawTheme === 'swiss') {
    return rawTheme;
  }
  if (rawTheme === 'dark' || rawTheme === 'anime') return 'neon';
  if (rawTheme === 'minimal') return 'swiss';
  return 'oxford';
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY) || localStorage.getItem(LEGACY_PREFS_KEY);
    if (!raw) {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      return { ...DEFAULT_PREFERENCES, theme: prefersDark ? 'neon' : 'oxford' };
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
      theme: normalizeThemeMode(parsed.theme),
      mascotVisibility: VALID_MASCOT.includes(parsed.mascotVisibility as MascotVisibility)
        ? (parsed.mascotVisibility as MascotVisibility)
        : 'compact',
      animationIntensity: VALID_ANIMATION.includes(parsed.animationIntensity as AnimationIntensity)
        ? (parsed.animationIntensity as AnimationIntensity)
        : 'rich',
      fontScale: VALID_FONTS.includes(parsed.fontScale as FontScale)
        ? (parsed.fontScale as FontScale)
        : 'standard',
      accentPreference: VALID_ACCENTS.includes(parsed.accentPreference as AccentPreference)
        ? (parsed.accentPreference as AccentPreference)
        : 'violet',
      soundEnabled: Boolean(parsed.soundEnabled),
      soundVolume:
        typeof parsed.soundVolume === 'number' && parsed.soundVolume >= 0 && parsed.soundVolume <= 1
          ? parsed.soundVolume
          : 0.45,
      wordsExplored: Array.isArray(parsed.wordsExplored) ? parsed.wordsExplored : [],
      grammarTopicsCompleted: Array.isArray(parsed.grammarTopicsCompleted)
        ? parsed.grammarTopicsCompleted
        : [],
      searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
      searchCounts:
        parsed.searchCounts && typeof parsed.searchCounts === 'object' ? parsed.searchCounts : {},
      grammarMistakeAreas:
        parsed.grammarMistakeAreas && typeof parsed.grammarMistakeAreas === 'object'
          ? parsed.grammarMistakeAreas
          : {},
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      pronunciationHistory: Array.isArray(parsed.pronunciationHistory)
        ? parsed.pronunciationHistory
        : [],
      personalPronunciationWords: Array.isArray(parsed.personalPronunciationWords)
        ? parsed.personalPronunciationWords
        : [],
      learningProfile: normalizedProfile,
      savedReviewCards: Array.isArray(parsed.savedReviewCards) ? parsed.savedReviewCards : [],
      vocabularyCollections:
        Array.isArray(parsed.vocabularyCollections) && parsed.vocabularyCollections.length > 0
          ? parsed.vocabularyCollections
          : DEFAULT_COLLECTIONS,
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

const ACCENT_HEX_MAP: Record<
  ThemeMode,
  Record<AccentPreference, { primary: string; soft: string }>
> = {
  oxford: {
    violet: { primary: '#5B21B6', soft: '#EDE9FE' },
    coral: { primary: '#B91C1C', soft: '#FEE2E2' },
    cyan: { primary: '#0F766E', soft: '#CCFBF1' },
    pink: { primary: '#9D174D', soft: '#FCE7F3' },
  },
  neon: {
    violet: { primary: '#8B5CF6', soft: 'rgba(139, 92, 246, 0.22)' },
    coral: { primary: '#F43F5E', soft: 'rgba(244, 63, 94, 0.22)' },
    cyan: { primary: '#22D3EE', soft: 'rgba(34, 211, 238, 0.2)' },
    pink: { primary: '#EC4899', soft: 'rgba(236, 72, 153, 0.22)' },
  },
  swiss: {
    violet: { primary: '#4F46E5', soft: '#EEF2FF' },
    coral: { primary: '#DC2626', soft: '#FEF2F2' },
    cyan: { primary: '#0284C7', soft: '#E0F2FE' },
    pink: { primary: '#BE185D', soft: '#FDF2F8' },
  },
};

export function applyThemeClass(
  theme: ThemeMode,
  options?: {
    animationIntensity?: AnimationIntensity;
    fontScale?: FontScale;
    accentPreference?: AccentPreference;
  }
): void {
  if (typeof document === 'undefined') return;
  const resolvedTheme = normalizeThemeMode(theme);
  const root = document.documentElement;
  root.classList.remove(
    'dark',
    'theme-oxford',
    'theme-neon',
    'theme-swiss',
    'theme-anime',
    'theme-minimal',
    'motion-reduced',
    'motion-off',
    'font-scale-compact',
    'font-scale-large'
  );

  root.setAttribute('data-theme', resolvedTheme);
  root.classList.add(`theme-${resolvedTheme}`);
  if (resolvedTheme === 'neon') {
    root.classList.add('dark');
  }

  if (options?.animationIntensity === 'reduced') {
    root.classList.add('motion-reduced');
  } else if (options?.animationIntensity === 'off') {
    root.classList.add('motion-off');
  }

  if (options?.fontScale === 'compact') {
    root.classList.add('font-scale-compact');
  } else if (options?.fontScale === 'large') {
    root.classList.add('font-scale-large');
  }

  const accentKey = options?.accentPreference || 'violet';
  const accent = ACCENT_HEX_MAP[resolvedTheme][accentKey] || ACCENT_HEX_MAP[resolvedTheme].violet;
  root.style.setProperty('--accent-primary', accent.primary);
  root.style.setProperty('--accent-soft', accent.soft);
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
  existing: Pick<
    SpacedReviewCard,
    'word' | 'partOfSpeech' | 'englishMeaning' | 'tamilMeaning' | 'ipa' | 'intervalDays' | 'reviewCount' | 'collectionIds' | 'personalNotes' | 'exampleSentence' | 'category' | 'dateSaved' | 'pronunciation'
  >,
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
    exampleSentence: existing.exampleSentence,
    pronunciation: existing.pronunciation,
    category: existing.category,
    collectionIds: existing.collectionIds,
    dateSaved: existing.dateSaved,
    personalNotes: existing.personalNotes,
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

export function exportPersonalDictionaryJson(cards: SpacedReviewCard[]): string {
  return JSON.stringify(cards, null, 2);
}

export function exportPersonalDictionaryCsv(cards: SpacedReviewCard[]): string {
  const header = [
    'Word',
    'Part of Speech',
    'Pronunciation / IPA',
    'English Meaning',
    'Tamil Meaning',
    'Example Sentence',
    'Category',
    'Collections',
    'Date Saved',
    'Personal Notes',
  ];
  const escapeCsv = (val: string | undefined): string => {
    const clean = (val || '').replace(/\r?\n/g, ' ').replace(/"/g, '""');
    return `"${clean}"`;
  };
  const rows = cards.map((card) =>
    [
      escapeCsv(card.word),
      escapeCsv(card.partOfSpeech),
      escapeCsv(card.pronunciation || card.ipa),
      escapeCsv(card.englishMeaning),
      escapeCsv(card.tamilMeaning),
      escapeCsv(card.exampleSentence),
      escapeCsv(card.category),
      escapeCsv((card.collectionIds || []).join('; ')),
      escapeCsv(card.dateSaved || card.lastReviewedAt),
      escapeCsv(card.personalNotes),
    ].join(',')
  );
  return [header.join(','), ...rows].join('\n');
}
