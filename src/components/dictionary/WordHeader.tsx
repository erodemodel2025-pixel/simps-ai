import React from 'react';
import { Volume2 } from 'lucide-react';
import type { DictionarySourceTier } from '../../shared/types';
import type { PlayedAudioSource, SpeechAccent } from '../../lib/speech';
import { WordActions } from './WordActions';

interface WordHeaderProps {
  word: string;
  partOfSpeech: string;
  ipa?: string;
  ipaVariants?: {
    us?: string;
    uk?: string;
    in?: string;
  };
  phonetic?: string;
  syllables?: string;
  cefrLevel?: string;
  difficulty?: string;
  usageLabels?: string[];
  inflections?: string[];
  sourceTiers?: {
    providerTier: DictionarySourceTier;
    providerId: string;
    attributionText: string;
  };
  contextualMatchReason?: string;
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
  englishMeaning: string;
  tamilMeaning: string;
  onSpeak: (overrideRate?: 'slow' | 'normal') => void;
  onRepeat?: () => void;
  onAccentChange?: (accent: SpeechAccent) => void;
  onRateChange?: (rate: 'slow' | 'normal') => void;
  onVoiceChange?: (voiceURI: string) => void;
  onCopy: () => void;
  onSave: () => void;
  onOpenPronunciationStudio?: () => void;
}

export const WordHeader: React.FC<WordHeaderProps> = ({
  word,
  partOfSpeech,
  ipa,
  ipaVariants,
  phonetic,
  syllables,
  cefrLevel,
  difficulty,
  usageLabels,
  inflections,
  sourceTiers,
  contextualMatchReason,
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
  englishMeaning,
  tamilMeaning,
  onSpeak,
  onRepeat,
  onAccentChange,
  onRateChange,
  onVoiceChange,
  onCopy,
  onSave,
  onOpenPronunciationStudio,
}) => {
  const phoneticText = ipa || phonetic;

  const sourceLabel =
    sourceTiers?.providerTier === 'oxford_verified'
      ? 'Oxford Verified Data'
      : sourceTiers?.providerTier === 'simps_ai'
        ? 'SIMPS AI Explanation'
        : 'Verified Dictionary Data';

  const sourceClass =
    sourceTiers?.providerTier === 'oxford_verified'
      ? 'text-emerald-700 dark:text-emerald-400'
      : sourceTiers?.providerTier === 'simps_ai'
        ? 'text-[var(--accent-primary)]'
        : 'text-[var(--text-muted)]';

  return (
    <div className="space-y-4">
      {/* 1. Hero Word Heading + Permanent Quick Speaker beside word + Provenance */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            title={sourceTiers?.attributionText || sourceLabel}
            className={`font-bold uppercase tracking-[0.12em] ${sourceClass}`}
          >
            {sourceLabel}
          </span>
          {(cefrLevel || difficulty) && (
            <span className="text-[var(--text-muted)] font-medium">
              {[cefrLevel ? `CEFR ${cefrLevel}` : '', difficulty || ''].filter(Boolean).join(' · ')}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3.5">
          <h1 className="theme-hero-word text-4xl sm:text-5xl lg:text-6xl text-[var(--text-primary)] break-words leading-[1.06]">
            {word}
          </h1>

          <button
            type="button"
            onClick={() => onSpeak()}
            aria-label={`Play pronunciation of ${word}`}
            title="Play word pronunciation"
            className={`theme-audio-btn inline-flex h-11 w-11 items-center justify-center border transition-all shrink-0 ${
              audioPulse
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]'
            }`}
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 2. IPA Pronunciation & Syllable Breakdown */}
      {(phoneticText || ipaVariants?.uk || ipaVariants?.us || (syllables && syllables.includes('–'))) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text-secondary)]">
          {ipaVariants?.uk || ipaVariants?.us ? (
            <>
              {ipaVariants.uk && (
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  UK {ipaVariants.uk}
                </span>
              )}
              {ipaVariants.us && (
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  US {ipaVariants.us}
                </span>
              )}
              {ipaVariants.in && (
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  IN {ipaVariants.in}
                </span>
              )}
            </>
          ) : (
            phoneticText && (
              <span className="font-mono text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                {phoneticText}
              </span>
            )
          )}
          {syllables && syllables.includes('–') && (
            <>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <span className="text-xs font-semibold tracking-wide text-[var(--text-muted)]">
                Syllables: {syllables}
              </span>
            </>
          )}
        </div>
      )}

      {/* 3. Audio Pronunciation Controls (Accent, Speed, Replay, Honest Source) */}
      <WordActions
        word={word}
        partOfSpeech={partOfSpeech}
        englishMeaning={englishMeaning}
        tamilMeaning={tamilMeaning}
        ipa={phoneticText || ''}
        audioUrl={audioUrl}
        audioUrls={audioUrls}
        audioPulse={audioPulse}
        audioLoading={audioLoading}
        audioError={audioError}
        audioSource={audioSource}
        audioSourceNote={audioSourceNote}
        accent={accent}
        rate={rate}
        voiceURI={voiceURI}
        copiedWord={copiedWord}
        isSaved={isSaved}
        canSave={canSave}
        canOpenPronunciationStudio={canOpenPronunciationStudio}
        onSpeak={onSpeak}
        onRepeat={onRepeat}
        onAccentChange={onAccentChange}
        onRateChange={onRateChange}
        onVoiceChange={onVoiceChange}
        onCopy={onCopy}
        onSave={onSave}
        onOpenPronunciationStudio={onOpenPronunciationStudio}
      />

      {/* 4. Part of Speech + Inflections + Usage Labels + Contextual Meaning Banner */}
      <div className="space-y-1.5 pt-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
          {partOfSpeech && (
            <span className="font-bold italic text-[var(--accent-primary)] lowercase">
              {partOfSpeech}
            </span>
          )}
          {usageLabels && usageLabels.length > 0 && (
            <>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {usageLabels.slice(0, 4).join(', ')}
              </span>
            </>
          )}
          {inflections && inflections.length > 0 && (
            <>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <span className="text-xs text-[var(--text-muted)]">
                Forms: <span className="text-[var(--text-secondary)] font-medium">{inflections.slice(0, 4).join(', ')}</span>
              </span>
            </>
          )}
        </div>

        {contextualMatchReason && (
          <p className="text-xs font-medium text-[var(--accent-primary)]">
            Context match: {contextualMatchReason}
          </p>
        )}
      </div>
    </div>
  );
};
