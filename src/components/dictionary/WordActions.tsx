import React from 'react';
import { BookmarkCheck, BookmarkPlus, Check, Copy, Mic } from 'lucide-react';
import type { PlayedAudioSource, SpeechAccent } from '../../lib/speech';
import { AudioPlayer } from './AudioPlayer';

interface WordActionsProps {
  word: string;
  partOfSpeech: string;
  englishMeaning: string;
  tamilMeaning: string;
  ipa: string;
  audioUrl?: string;
  audioUrls?: {
    us?: string;
    uk?: string;
    in?: string;
  };
  audioPulse: boolean;
  audioLoading?: boolean;
  audioError?: string;
  audioSource?: PlayedAudioSource | null;
  audioSourceNote?: string;
  accent?: SpeechAccent;
  rate?: 'slow' | 'normal';
  voiceURI?: string;
  copiedWord: boolean;
  isSaved: boolean;
  canSave: boolean;
  canOpenPronunciationStudio?: boolean;
  onSpeak: (overrideRate?: 'slow' | 'normal') => void;
  onRepeat?: () => void;
  onAccentChange?: (accent: SpeechAccent) => void;
  onRateChange?: (rate: 'slow' | 'normal') => void;
  onVoiceChange?: (voiceURI: string) => void;
  onCopy: () => void;
  onSave: () => void;
  onOpenPronunciationStudio?: () => void;
}

export const WordActions: React.FC<WordActionsProps> = ({
  word,
  audioUrl,
  audioUrls,
  audioPulse,
  audioLoading,
  audioError,
  audioSource,
  audioSourceNote,
  accent,
  rate,
  voiceURI,
  copiedWord,
  isSaved,
  canSave,
  canOpenPronunciationStudio,
  onSpeak,
  onRepeat,
  onAccentChange,
  onRateChange,
  onVoiceChange,
  onCopy,
  onSave,
  onOpenPronunciationStudio,
}) => {
  return (
    <div className="space-y-3">
      <AudioPlayer
        word={word}
        audioUrl={audioUrl}
        audioUrls={audioUrls}
        playing={audioPulse}
        loading={audioLoading}
        audioError={audioError}
        audioSource={audioSource}
        audioSourceNote={audioSourceNote}
        accent={accent}
        rate={rate}
        voiceURI={voiceURI}
        onPlay={onSpeak}
        onRepeat={onRepeat}
        onAccentChange={onAccentChange}
        onRateChange={onRateChange}
        onVoiceChange={onVoiceChange}
      />

      <div className="flex flex-wrap items-center gap-2">
        {canSave && (
          <button
            type="button"
            onClick={onSave}
            className="theme-control inline-flex items-center gap-1.5 h-9 px-3 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" />
                <span>Save to Vocabulary</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${word}`}
          className="theme-control inline-flex items-center gap-1.5 h-9 px-3 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0"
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

        {canOpenPronunciationStudio && onOpenPronunciationStudio && (
          <button
            type="button"
            onClick={onOpenPronunciationStudio}
            className="theme-control inline-flex items-center gap-1.5 h-9 px-3 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold text-[#0891B2] hover:border-[#0891B2] transition-colors whitespace-nowrap shrink-0"
          >
            <Mic className="h-3.5 w-3.5 shrink-0" />
            <span>Pronunciation Studio</span>
          </button>
        )}

      </div>
    </div>
  );
};
