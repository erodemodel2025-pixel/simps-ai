import React from 'react';
import { BookmarkCheck, BookmarkPlus, Check, Copy, Mic, Sparkles } from 'lucide-react';
import { AudioPlayer } from './AudioPlayer';

interface WordActionsProps {
  word: string;
  partOfSpeech: string;
  englishMeaning: string;
  tamilMeaning: string;
  ipa: string;
  audioUrl?: string;
  audioPulse: boolean;
  copiedWord: boolean;
  isSaved: boolean;
  canSave: boolean;
  hasPronunciationCoach: boolean;
  pronunciationOpen: boolean;
  canTeachInStory: boolean;
  onSpeak: () => void;
  onCopy: () => void;
  onSave: () => void;
  onTogglePronunciation: () => void;
  onTeachInStory: () => void;
}

export const WordActions: React.FC<WordActionsProps> = ({
  word,
  audioUrl,
  audioPulse,
  copiedWord,
  isSaved,
  canSave,
  hasPronunciationCoach,
  pronunciationOpen,
  canTeachInStory,
  onSpeak,
  onCopy,
  onSave,
  onTogglePronunciation,
  onTeachInStory,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <AudioPlayer word={word} audioUrl={audioUrl} playing={audioPulse} onPlay={onSpeak} />

      {canSave && (
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0"
        >
          {isSaved ? (
            <>
              <BookmarkCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>Saved</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" />
              <span>Save</span>
            </>
          )}
        </button>
      )}

      <button
        type="button"
        onClick={onCopy}
        aria-label={`Copy ${word}`}
        className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0"
      >
        {copiedWord ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 shrink-0" />
            <span>Copy</span>
          </>
        )}
      </button>

      {hasPronunciationCoach && (
        <button
          type="button"
          onClick={onTogglePronunciation}
          aria-expanded={pronunciationOpen}
          className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
            pronunciationOpen
              ? 'bg-[#0891B2] text-white'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[#0891B2] hover:border-[#0891B2]'
          }`}
        >
          <Mic className="h-3.5 w-3.5 shrink-0" />
          <span>Speak &amp; Coach</span>
        </button>
      )}

      {canTeachInStory && (
        <button
          type="button"
          onClick={onTeachInStory}
          className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-[#FFB703]/20 text-[#92400E] dark:text-[#FCD34D] text-xs font-bold hover:bg-[#FFB703]/30 transition-colors whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>Story Mode</span>
        </button>
      )}
    </div>
  );
};
