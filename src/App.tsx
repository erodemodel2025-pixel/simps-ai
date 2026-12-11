import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { Footer, type AppRoute } from './components/Footer';
import { HomePage } from './components/HomePage';
import { MascotVisibilityProvider } from './components/MascotVisibilityContext';
import { MobileBottomNav, Navbar } from './components/Navbar';
import { PersonalizationDrawer } from './components/PersonalizationDrawer';
import { PrivacyPage } from './components/PrivacyPage';
import { SplashScreen } from './components/SplashScreen';
import type { LabToolId } from './components/WordLab';
import { SimpsLoadingState } from './components/AnimeEnvironments';
import { configureSoundFeedback, playSoundCue } from './lib/soundFeedback';
import {
  applyThemeClass,
  clearAllResearchData,
  DEFAULT_LEARNING_PROFILE,
  loadPreferences,
  loadWordRecords,
  savePreferences,
  saveWordRecords,
  scheduleNextReview,
} from './lib/storage';
import type {
  AnniyanCaseRecord,
  LearningProfile,
  StudentLevel,
  UserPreferences,
} from './shared/types';

// Lazy-loaded heavy studios for fast initial homepage render
const WordExplorer = lazy(() =>
  import('./components/WordExplorer').then((m) => ({ default: m.WordExplorer }))
);
const LearningAssistant = lazy(() =>
  import('./components/LearningAssistant').then((m) => ({ default: m.LearningAssistant }))
);
const StoryWeaverStudio = lazy(() =>
  import('./components/StoryWeaverStudio').then((m) => ({ default: m.StoryWeaverStudio }))
);
const ReverseDictionary = lazy(() =>
  import('./components/ReverseDictionary').then((m) => ({ default: m.ReverseDictionary }))
);
const WordLab = lazy(() =>
  import('./components/WordLab').then((m) => ({ default: m.WordLab }))
);

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('simps_splash_seen') !== '1';
    } catch {
      return true;
    }
  });

  const [route, setRoute] = useState<AppRoute>('home');
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [explorerQuery, setExplorerQuery] = useState<string>('');
  const [storySeedWords, setStorySeedWords] = useState<string[] | undefined>(undefined);
  const [activeLabTool, setActiveLabTool] = useState<LabToolId>('curations');

  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [savedRecords, setSavedRecords] = useState<AnniyanCaseRecord[]>(() => loadWordRecords());

  const activeProfile: LearningProfile = prefs.learningProfile || DEFAULT_LEARNING_PROFILE;

  useEffect(() => {
    savePreferences(prefs);
    applyThemeClass(prefs.theme, {
      animationIntensity: prefs.animationIntensity,
      fontScale: prefs.fontScale,
      accentPreference: prefs.accentPreference,
    });
    configureSoundFeedback(Boolean(prefs.soundEnabled), prefs.soundVolume ?? 0.45);
  }, [prefs]);

  useEffect(() => {
    saveWordRecords(savedRecords);
  }, [savedRecords]);

  const handleDismissSplash = () => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('simps_splash_seen', '1');
    } catch {
      // Ignore
    }
  };

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleTheme = () => {
    setPrefs((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' || prev.theme === 'anime' ? 'light' : 'dark',
    }));
  };

  const handleUpdatePrefs = (patch: Partial<UserPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const handleExploreInput = (query: string) => {
    setExplorerQuery(query);
    navigate('explore');
  };

  const handleOpenStoryWithWords = (words: string[]) => {
    setStorySeedWords(words);
    navigate('story');
  };

  const handleOpenLabTool = (tool: LabToolId) => {
    setActiveLabTool(tool);
    navigate('wordlab');
  };

  const handleLevelChange = (level: StudentLevel) => {
    setPrefs((prev) => ({
      ...prev,
      level,
      learningProfile: {
        ...(prev.learningProfile || DEFAULT_LEARNING_PROFILE),
        level,
      },
    }));
  };

  const handleUpdateLearningProfile = (nextProfile: LearningProfile) => {
    setPrefs((prev) => ({
      ...prev,
      level: nextProfile.level,
      learningProfile: nextProfile,
    }));
  };

  const handleRecordSearch = (query: string) => {
    if (!activeProfile.trackingEnabled) return;
    const clean = query.trim();
    if (!clean) return;
    setPrefs((prev) => {
      const existing = (prev.searchHistory || []).filter(
        (h) => h.toLowerCase() !== clean.toLowerCase()
      );
      return {
        ...prev,
        searchHistory: [clean, ...existing].slice(0, 12),
      };
    });
  };

  const handleWordExplored = (word: string) => {
    if (!activeProfile.trackingEnabled) return;
    const normalized = word.trim();
    if (!normalized) return;
    setPrefs((prev) => {
      const already = prev.wordsExplored.some((w) => w.toLowerCase() === normalized.toLowerCase());
      if (already) return prev;
      return {
        ...prev,
        wordsExplored: [...prev.wordsExplored, normalized].slice(-60),
      };
    });
  };

  const handleRecordPronunciation = () => {
    if (!activeProfile.trackingEnabled) return;
    playSoundCue('complete');
    setPrefs((prev) => ({
      ...prev,
      pronunciationSessionsCompleted: (prev.pronunciationSessionsCompleted || 0) + 1,
    }));
  };

  const handleSaveReviewCard = (card: {
    word: string;
    partOfSpeech: string;
    englishMeaning: string;
    tamilMeaning: string;
    ipa: string;
  }) => {
    if (!activeProfile.trackingEnabled) return;
    setPrefs((prev) => {
      const existingList = prev.savedReviewCards || [];
      const found = existingList.find((c) => c.word.toLowerCase() === card.word.toLowerCase());
      if (found) {
        return {
          ...prev,
          savedReviewCards: existingList.filter(
            (c) => c.word.toLowerCase() !== card.word.toLowerCase()
          ),
        };
      }
      const scheduled = scheduleNextReview(
        { ...card, intervalDays: 1, reviewCount: 0 },
        'moderate',
        3
      );
      return {
        ...prev,
        savedReviewCards: [scheduled, ...existingList].slice(0, 50),
      };
    });
  };

  const handleReviewFeedback = (
    word: string,
    difficultyFeedback: 'easy' | 'moderate' | 'challenging',
    confidence: 1 | 2 | 3 | 4 | 5
  ) => {
    playSoundCue('success');
    setPrefs((prev) => {
      const existingList = prev.savedReviewCards || [];
      const updated = existingList.map((card) =>
        card.word.toLowerCase() === word.toLowerCase()
          ? scheduleNextReview(card, difficultyFeedback, confidence)
          : card
      );
      return {
        ...prev,
        savedReviewCards: updated,
      };
    });
  };

  const handleSaveRecord = (record: AnniyanCaseRecord) => {
    playSoundCue('bookmark');
    setSavedRecords((prev) =>
      [record, ...prev.filter((r) => r.word.toLowerCase() !== record.word.toLowerCase())].slice(0, 50)
    );
  };

  const handleDeleteRecord = (id: string) => {
    setSavedRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handleCompleteGrammarTopic = (topicId: string) => {
    playSoundCue('complete');
    setPrefs((prev) => {
      if (prev.grammarTopicsCompleted.includes(topicId)) return prev;
      return {
        ...prev,
        grammarTopicsCompleted: [...prev.grammarTopicsCompleted, topicId],
      };
    });
  };

  const handleReadingCompleted = () => {
    playSoundCue('complete');
    setPrefs((prev) => ({
      ...prev,
      readingCompleted: prev.readingCompleted + 1,
    }));
  };

  const handleClearAllData = () => {
    clearAllResearchData();
    setSavedRecords([]);
    setPrefs((prev) => ({
      ...loadPreferences(),
      theme: prev.theme,
    }));
  };

  const transitionDuration =
    prefs.animationIntensity === 'off'
      ? 0
      : prefs.animationIntensity === 'reduced'
        ? 0.08
        : 0.18;

  return (
    <MascotVisibilityProvider
      visibility={prefs.mascotVisibility || 'full'}
      onChangeVisibility={(v) => handleUpdatePrefs({ mascotVisibility: v })}
    >
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
        <AnimatePresence>{showSplash && <SplashScreen onComplete={handleDismissSplash} />}</AnimatePresence>

        <Navbar
          currentRoute={route}
          theme={prefs.theme}
          onToggleTheme={handleToggleTheme}
          onOpenPreferences={() => setPrefsOpen(true)}
          onNavigate={navigate}
        />

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-9">
          <Suspense
            fallback={
              <SimpsLoadingState
                headline="Entering Studio..."
                subtitle="Preparing your workspace environment."
              />
            }
          >
            <motion.div
              key={route}
              initial={{ opacity: 0, y: transitionDuration > 0 ? 6 : 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: transitionDuration, ease: 'easeOut' }}
            >
              {route === 'home' && (
                <HomePage
                  searchHistory={prefs.searchHistory}
                  onExploreInput={handleExploreInput}
                  onOpenRoute={navigate}
                  onOpenLabTool={handleOpenLabTool}
                />
              )}

              {route === 'explore' && (
                <WordExplorer
                  level={prefs.level}
                  initialQuery={explorerQuery}
                  recentSearches={prefs.searchHistory}
                  preferredAccent={activeProfile.preferredAccent}
                  isSavedForReview={(w) =>
                    (prefs.savedReviewCards || []).some((c) => c.word.toLowerCase() === w.toLowerCase())
                  }
                  onSaveForReview={handleSaveReviewCard}
                  onTeachInStory={handleOpenStoryWithWords}
                  onPracticeRecorded={handleRecordPronunciation}
                  onRecordSearch={handleRecordSearch}
                  onWordExplored={handleWordExplored}
                />
              )}

              {route === 'assistant' && (
                <LearningAssistant
                  level={prefs.level}
                  profile={activeProfile}
                  savedReviewCards={prefs.savedReviewCards || []}
                  wordsExplored={prefs.wordsExplored}
                  pronunciationSessionsCompleted={prefs.pronunciationSessionsCompleted || 0}
                  onUpdateProfile={handleUpdateLearningProfile}
                  onSaveReviewCard={handleSaveReviewCard}
                  onReviewFeedback={handleReviewFeedback}
                  onClearLocalData={handleClearAllData}
                  onExploreWord={handleExploreInput}
                  onOpenStoryWithWords={handleOpenStoryWithWords}
                  onRecordPronunciation={handleRecordPronunciation}
                />
              )}

              {route === 'story' && (
                <StoryWeaverStudio
                  level={prefs.level}
                  accent={activeProfile.preferredAccent}
                  initialWords={storySeedWords}
                  onExploreWord={handleExploreInput}
                />
              )}

              {route === 'reverse' && (
                <ReverseDictionary
                  level={prefs.level}
                  savedRecords={savedRecords}
                  onSaveRecord={handleSaveRecord}
                  onDeleteRecord={handleDeleteRecord}
                  onExploreWord={handleExploreInput}
                />
              )}

              {route === 'wordlab' && (
                <WordLab
                  activeTool={activeLabTool}
                  onSelectTool={setActiveLabTool}
                  level={prefs.level}
                  onLevelChange={handleLevelChange}
                  completedGrammarTopics={prefs.grammarTopicsCompleted}
                  onCompleteGrammarTopic={handleCompleteGrammarTopic}
                  onReadingCompleted={handleReadingCompleted}
                  onOpenWordExplorer={handleExploreInput}
                  onOpenReverse={() => navigate('reverse')}
                />
              )}

              {route === 'about' && <AboutPage onNavigate={navigate} />}

              {route === 'privacy' && <PrivacyPage onClearAllData={handleClearAllData} />}

              {route === 'contact' && <ContactPage onNavigate={navigate} />}
            </motion.div>
          </Suspense>
        </main>

        <Footer onNavigate={navigate} />
        <MobileBottomNav currentRoute={route} onNavigate={navigate} />

        <PersonalizationDrawer
          open={prefsOpen}
          prefs={prefs}
          onClose={() => setPrefsOpen(false)}
          onUpdatePrefs={handleUpdatePrefs}
        />
      </div>
    </MascotVisibilityProvider>
  );
}
