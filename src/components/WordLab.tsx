import React from 'react';
import type { StudentLevel } from '../shared/types';
import { CreativeWritingStudio } from './CreativeWritingStudio';
import { GrammarIntelligence } from './GrammarIntelligence';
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
  | 'svo'
  | 'grammar'
  | 'reading'
  | 'builder'
  | 'writing'
  | 'trainer';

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
}

const LAB_GROUPS: {
  id: LabGroupId;
  label: string;
  tools: { id: LabToolId; label: string }[];
}[] = [
  {
    id: 'discovery',
    label: 'Discovery & Word Maps',
    tools: [
      { id: 'curations', label: 'Curations & Moods' },
      { id: 'compare', label: 'Compare & Word DNA' },
      { id: 'connections', label: 'Connections Map' },
    ],
  },
  {
    id: 'grammar',
    label: 'Grammar & Sentences',
    tools: [
      { id: 'svo', label: 'SVO Decoder' },
      { id: 'grammar', label: 'Grammar Guide' },
      { id: 'builder', label: 'Sentence Builder' },
    ],
  },
  {
    id: 'reading',
    label: 'Reading & Writing',
    tools: [
      { id: 'reading', label: 'Reading Studio' },
      { id: 'writing', label: 'Writing Studio' },
      { id: 'trainer', label: 'Word Trainer' },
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
}) => {
  const activeGroup =
    LAB_GROUPS.find((g) => g.tools.some((t) => t.id === activeTool)) || LAB_GROUPS[0];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-4 sm:p-5 space-y-4">
        {/* Top Row: 3 High-Level Studio Groups + Level Selector */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-[#EAE4D7] dark:border-[#242B47] pb-4">
          <div
            role="tablist"
            aria-label="Word Lab workspaces"
            className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-[#FFFDF7] dark:bg-[#0F1221] border border-[#EAE4D7] dark:border-[#242B47]"
          >
            {LAB_GROUPS.map((group) => {
              const selected = group.id === activeGroup.id;
              return (
                <button
                  key={group.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => onSelectTool(group.tools[0].id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#6D28D9] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#141933] dark:hover:text-white'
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
              className="text-xs font-semibold text-slate-500 dark:text-slate-400"
            >
              Level:
            </label>
            <select
              id="lab-level-select"
              value={level}
              onChange={(e) => onLevelChange(e.target.value as StudentLevel)}
              className="rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] px-3 py-1.5 text-xs font-semibold text-[#141933] dark:text-slate-100"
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
                onClick={() => onSelectTool(tool.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#EDE9FE] dark:bg-violet-950/70 text-[#6D28D9] dark:text-[#C4B5FD]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#141933] dark:hover:text-white'
                }`}
              >
                {tool.label}
              </button>
            );
          })}
          {activeGroup.id === 'discovery' && onOpenReverse && (
            <button
              type="button"
              onClick={onOpenReverse}
              className="rounded-xl px-3.5 py-1.5 text-xs font-semibold text-[#FF5A5F] hover:bg-[#FF5A5F]/10 transition-colors whitespace-nowrap shrink-0"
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
      {activeTool === 'svo' && <SVODecoder level={level} />}
      {activeTool === 'grammar' && (
        <GrammarIntelligence
          level={level}
          completedTopics={completedGrammarTopics}
          onCompleteTopic={onCompleteGrammarTopic}
        />
      )}
      {activeTool === 'reading' && (
        <ReadingStudio level={level} onReadingCompleted={onReadingCompleted} />
      )}
      {activeTool === 'builder' && <SentenceBuilder level={level} />}
      {activeTool === 'writing' && <CreativeWritingStudio level={level} />}
      {activeTool === 'trainer' && (
        <VocabularyTrainer level={level} onOpenWordExplorer={onOpenWordExplorer} />
      )}
    </div>
  );
};
