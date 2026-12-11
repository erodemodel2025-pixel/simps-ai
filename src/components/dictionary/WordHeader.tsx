import React from 'react';
import { WordActions } from './WordActions';

interface WordHeaderProps {
  word: string;
  partOfSpeech: string;
  ipa?: string;
  phonetic?: string;
  tamilApproximation?: string;
  cefrLevel?: string;
  difficulty?: string;
  relevanceLabel?: string;
  audioUrl?: string;
  audioPulse: boolean;
  copiedWord: boolean;
  isSaved: boolean;
  canSave: boolean;
  hasPronunciationCoach: boolean;
  pronunciationOpen: boolean;
  canTeachInStory: boolean;
  englishMeaning: string;
  tamilMeaning: string;
  onSpeak: () => void;
  onCopy: () => void;
  onSave: () => void;
  onTogglePronunciation: () => void;
  onTeachInStory: () => void;
}

export const WordHeader: React.FC<WordHeaderProps> = ({
  word,
  partOfSpeech,
  ipa,
  phonetic,
  tamilApproximation,
  cefrLevel,
  difficulty,
  relevanceLabel,
  audioUrl,
  audioPulse,
  copiedWord,
  isSaved,
  canSave,
  hasPronunciationCoach,
  pronunciationOpen,
  canTeachInStory,
  englishMeaning,
  tamilMeaning,
  onSpeak,
  onCopy,
  onSave,
  onTogglePronunciation,
  onTeachInStory,
}) => {
  const phoneticText = ipa || phonetic;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--text-muted)]">
        <div className="flex flex-wrap items-center gap-2">
          {relevanceLabel && (
            <span className="font-bold text-[var(--accent-primary)]">{relevanceLabel}</span>
          )}
          {partOfSpeech && (
            <>
              {relevanceLabel && <span aria-hidden="true">·</span>}
              <span className="capitalize font-semibold text-[var(--text-primary)]">{partOfSpeech}</span>
            </>
          )}
          {cefrLevel && (
            <>
              <span aria-hidden="true">·</span>
              <span>CEFR {cefrLevel}</span>
            </>
          )}
          {difficulty && (
            <>
              <span aria-hidden="true">·</span>
              <span>{difficulty}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <h2 className="font-editorial text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] break-words leading-[1.08]">
            {word}
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text-secondary)]">
            {phoneticText && (
              <span className="font-mono text-xs sm:text-sm text-[var(--text-muted)]">
                {phoneticText}
              </span>
            )}
            {tamilApproximation && (
              <>
                {phoneticText && <span aria-hidden="true">·</span>}
                <span className="font-tamil text-xs sm:text-sm font-semibold text-[var(--accent-primary)]">
                  {tamilApproximation}
                </span>
              </>
            )}
          </div>
        </div>

        <WordActions
          word={word}
          partOfSpeech={partOfSpeech}
          englishMeaning={englishMeaning}
          tamilMeaning={tamilMeaning}
          ipa={phoneticText || ''}
          audioUrl={audioUrl}
          audioPulse={audioPulse}
          copiedWord={copiedWord}
          isSaved={isSaved}
          canSave={canSave}
          hasPronunciationCoach={hasPronunciationCoach}
          pronunciationOpen={pronunciationOpen}
          canTeachInStory={canTeachInStory}
          onSpeak={onSpeak}
          onCopy={onCopy}
          onSave={onSave}
          onTogglePronunciation={onTogglePronunciation}
          onTeachInStory={onTeachInStory}
        />
      </div>
    </div>
  );
};
