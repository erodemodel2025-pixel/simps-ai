import React from 'react';
import type {
  PronunciationHistoryItem,
  QuizResultSummary,
  SpacedReviewCard,
  StudentLevel,
  VocabularyCollection,
} from '../shared/types';
import { playSoundCue } from '../lib/soundFeedback';
import { CreativeWritingStudio } from './CreativeWritingStudio';
import { GrammarIntelligence } from './GrammarIntelligence';
import { PersonalDictionary } from './PersonalDictionary';
import { PronunciationTrainer } from './PronunciationTrainer';
import { QuizEngine } from './QuizEngine';
import { ReadingStudio } from './ReadingStudio';
import { SentenceBuilder } from './SentenceBuilder';
import { SVODecoder } from './SVODecoder';
import { VocabularyTrainer } from './VocabularyTrainer';
import { WordCompareLab } from './WordCompareLab';
import { WordConnectionMap } from './WordConnectionMap';
import { WordassicPark } from './WordassicPark';

export type LabToolId =
  | 'curations'
  | 'compare'
  | 'connections'
  | 'dictionary'
  | 'svo'
  | 'grammar'
  | 'builder'
  | 'quiz'
  | 'reading'
  | 'writing'
  | 'trainer'
  | 'pronunciation';

type LabGroupId = 'discovery' | 'grammar' | 'reading';

interface WordLabProps {
  activeTool: LabToolId;
  onSelectTool: (tool: LabToolId) => void;
  level: StudentLevel;
  onLevelChange: (level: StudentLevel) => void;
  completedGrammarTopics: string[];
  onCompleteGrammarTopic: (topicId: string) => void;
  onReadingCompleted: () => void;
  onOpenWordExplorer: (word: string) => void;
  onOpenReverse?: () => void;
  savedReviewCards: SpacedReviewCard[];
  onSaveToDictionary: (card: {
    word: string;
    partOfSpeech: string;
    englishMeaning: string;
    tamilMeaning: string;
    ipa: string;
    exampleSentence?: string;
    category?: string;
  }) => void;
  onUpdateDictionaryNote: (word: string, notes: string) => void;
  onRemoveDictionaryWord: (word: string) => void;
  onReviewFeedback: (
    word: string,
    difficultyFeedback: 'easy' | 'moderate' | 'challenging',
    confidence: 1 | 2 | 3 | 4 | 5
  ) => void;
  preferredAccent: 'en-US' | 'en-GB' | 'en-IN';
  onAccentChange: (accent: 'en-US' | 'en-GB' | 'en-IN') => void;
  personalPronunciationWords: string[];
  pronunciationHistory: PronunciationHistoryItem[];
  onTogglePersonalPronunciationWord: (word: string) => void;
  onLogPronunciationPractice: (word: string, accent: 'en-US' | 'en-GB' | 'en-IN') => void;
  grammarMistakeAreas: Record<string, number>;
  quizHistory: QuizResultSummary[];
  onRecordGrammarMistake: (topicLabel: string) => void;
  onCompleteQuiz: (summary: QuizResultSummary) => void;
  vocabularyCollections?: VocabularyCollection[];
  searchHistory?: string[];
  onCreateCollection?: (name: string, description?: string) => void;
  onDeleteCollection?: (collectionId: string) => void;
  onToggleWordCollection?: (word: string, collectionId: string) => void;
}

const LAB_GROUPS: {
  id: LabGroupId;
  label: string;
  accentColor: string;
  tools: { id: LabToolId; label: string }[];
}[] = [
  {
    id: 'discovery',
    label: 'Discovery & Word Maps',
    accentColor: '#FF5A5F',
    tools: [
      { id: 'curations', label: 'Curations & Moods' },
      { id: 'compare', label: 'Compare & Word DNA' },
      { id: 'connections', label: 'Connections Map' },
      { id: 'dictionary', label: 'Personal Dictionary' },
    ],
  },
  {
    id: 'grammar',
    label: 'Grammar & Sentences',
    accentColor: '#6D28D9',
    tools: [
      { id: 'svo', label: 'SVO Decoder' },
      { id: 'grammar', label: 'Grammar Guide' },
      { id: 'builder', label: 'Sentence Builder' },
      { id: 'quiz', label: 'Interactive Quiz' },
    ],
  },
  {
    id: 'reading',
    label: 'Reading, Speaking & Writing',
    accentColor: '#DB2777',
    tools: [
      { id: 'reading', label: 'Reading Studio' },
      { id: 'writing', label: 'Writing Studio' },
      { id: 'trainer', label: 'Word Trainer' },
      { id: 'pronunciation', label: 'Pronunciation Trainer' },
    ],
  },
];

export const WordLab: React.FC<WordLabProps> = ({
  activeTool,
  onSelectTool,
  level,
  onLevelChange,
  completedGrammarTopics,
  onCompleteGrammarTopic,
  onReadingCompleted,
  onOpenWordExplorer,
  onOpenReverse,
  savedReviewCards,
  onSaveToDictionary,
  onUpdateDictionaryNote,
  onRemoveDictionaryWord,
  onReviewFeedback,
  preferredAccent,
  onAccentChange,
  personalPronunciationWords,
  pronunciationHistory,
  onTogglePersonalPronunciationWord,
  onLogPronunciationPractice,
  grammarMistakeAreas,
  quizHistory,
  onRecordGrammarMistake,
  onCompleteQuiz,
  vocabularyCollections = [],
  searchHistory = [],
  onCreateCollection,
  onDeleteCollection,
  onToggleWordCollection,
}) => {
  const activeGroup =
    LAB_GROUPS.find((g) => g.tools.some((t) => t.id === activeTool)) || LAB_GROUPS[0];

  const handleSelect = (tool: LabToolId) => {
    playSoundCue('tap');
    onSelectTool(tool);
  };

  return (
    <div className="space-y-6">
      <div className="theme-surface-card p-4 sm:p-5 space-y-4">
        {/* Top Row: 3 Category-Coded Studio Groups + Level Selector */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-[var(--border-subtle)] pb-4">
          <div
            role="tablist"
            aria-label="Word Lab workspaces"
            className="theme-control flex flex-wrap gap-1.5 p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
          >
            {LAB_GROUPS.map((group) => {
              const selected = group.id === activeGroup.id;
              return (
                <button
                  key={group.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => handleSelect(group.tools[0].id)}
                  style={selected ? { backgroundColor: group.accentColor } : undefined}
                  className={`theme-control px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0 px-1">
            <label
              htmlFor="lab-level-select"
              className="text-xs font-semibold text-[var(--text-muted)]"
            >
              Level:
            </label>
            <select
              id="lab-level-select"
              value={level}
              onChange={(e) => onLevelChange(e.target.value as StudentLevel)}
              className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
            >
              <option value="beginner">Beginner</option>
              <option value="elementary">Elementary</option>
              <option value="intermediate">Intermediate</option>
              <option value="upper-intermediate">Upper-Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Sub-tool Switcher inside Active Workspace */}
        <div className="flex flex-wrap items-center gap-2">
          {activeGroup.tools.map((tool) => {
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => handleSelect(tool.id)}
                className={`theme-control px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tool.label}
              </button>
            );
          })}
          {activeGroup.id === 'discovery' && onOpenReverse && (
            <button
              type="button"
              onClick={() => {
                playSoundCue('navigate');
                onOpenReverse();
              }}
              className="theme-control px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-soft)] transition-colors whitespace-nowrap shrink-0"
            >
              Reverse Dictionary →
            </button>
          )}
        </div>
      </div>

      {activeTool === 'curations' && <WordassicPark onExploreWord={onOpenWordExplorer} />}
      {activeTool === 'compare' && (
        <WordCompareLab level={level} onOpenWordExplorer={onOpenWordExplorer} />
      )}
      {activeTool === 'connections' && (
        <WordConnectionMap initialWord="Happy" onExploreFullWord={onOpenWordExplorer} />
      )}
      {activeTool === 'dictionary' && (
        <PersonalDictionary
          cards={savedReviewCards}
          collections={vocabularyCollections}
          searchHistory={searchHistory}
          onExploreWord={onOpenWordExplorer}
          onUpdateNotes={onUpdateDictionaryNote}
          onRemoveWord={onRemoveDictionaryWord}
          onReviewFeedback={onReviewFeedback}
          onCreateCollection={onCreateCollection}
          onDeleteCollection={onDeleteCollection}
          onToggleWordCollection={onToggleWordCollection}
        />
      )}
      {activeTool === 'svo' && <SVODecoder level={level} />}
      {activeTool === 'grammar' && (
        <GrammarIntelligence
          level={level}
          completedTopics={completedGrammarTopics}
          onCompleteTopic={onCompleteGrammarTopic}
          onRecordMistake={onRecordGrammarMistake}
        />
      )}
      {activeTool === 'builder' && <SentenceBuilder level={level} />}
      {activeTool === 'quiz' && (
        <QuizEngine
          savedCards={savedReviewCards}
          grammarMistakeAreas={grammarMistakeAreas}
          quizHistory={quizHistory}
          onRecordMistake={onRecordGrammarMistake}
          onCompleteQuiz={onCompleteQuiz}
        />
      )}
      {activeTool === 'reading' && (
        <ReadingStudio
          level={level}
          onReadingCompleted={onReadingCompleted}
          onOpenWordExplorer={onOpenWordExplorer}
        />
      )}
      {activeTool === 'writing' && <CreativeWritingStudio level={level} />}
      {activeTool === 'trainer' && (
        <VocabularyTrainer
          level={level}
          onOpenWordExplorer={onOpenWordExplorer}
          isSavedInDictionary={(w) =>
            savedReviewCards.some((c) => c.word.toLowerCase() === w.toLowerCase())
          }
          onSaveToDictionary={onSaveToDictionary}
        />
      )}
      {activeTool === 'pronunciation' && (
        <PronunciationTrainer
          defaultAccent={preferredAccent}
          onAccentChange={onAccentChange}
          personalPronunciationWords={personalPronunciationWords}
          pronunciationHistory={pronunciationHistory}
          onTogglePersonalWord={onTogglePersonalPronunciationWord}
          onLogPractice={onLogPronunciationPractice}
          onOpenWordExplorer={onOpenWordExplorer}
        />
      )}
    </div>
  );
};

