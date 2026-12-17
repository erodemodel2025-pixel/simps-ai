import React, { useEffect, useState } from 'react';
import { Loader2, RotateCcw, Square, Volume2 } from 'lucide-react';
import {
  isSpeechSupported,
  loadEnglishVoices,
  stopSpeaking,
  type PlayedAudioSource,
  type SpeechAccent,
} from '../../lib/speech';

interface AudioPlayerProps {
  word: string;
  audioUrl?: string;
  audioUrls?: {
    us?: string;
    uk?: string;
    in?: string;
  };
  playing: boolean;
  loading?: boolean;
  accent?: SpeechAccent;
  rate?: 'slow' | 'normal';
  voiceURI?: string;
  compact?: boolean;
  audioError?: string;
  audioSource?: PlayedAudioSource | null;
  audioSourceNote?: string;
  onPlay: (overrideRate?: 'slow' | 'normal') => void;
  onRepeat?: () => void;
  onAccentChange?: (accent: SpeechAccent) => void;
  onRateChange?: (rate: 'slow' | 'normal') => void;
  onVoiceChange?: (voiceURI: string) => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  word,
  audioUrl,
  audioUrls,
  playing,
  loading = false,
  accent = 'en-US',
  rate = 'normal',
  voiceURI = '',
  compact = false,
  audioError = '',
  audioSource,
  audioSourceNote,
  onPlay,
  onRepeat,
  onAccentChange,
  onRateChange,
  onVoiceChange,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const speechAvailable = isSpeechSupported();

  const hasVerifiedRecordingForAccent = Boolean(
    (accent === 'en-GB' && audioUrls?.uk) ||
      (accent === 'en-IN' && audioUrls?.in) ||
      (accent === 'en-US' && (audioUrls?.us || audioUrl))
  );
  const disabled = !speechAvailable && !hasVerifiedRecordingForAccent && !audioUrl;

  useEffect(() => {
    if (!speechAvailable || compact || !onVoiceChange) return;
    let active = true;
    void loadEnglishVoices().then((list) => {
      if (active) setVoices(list.slice(0, 12));
    });
    return () => {
      active = false;
    };
  }, [speechAvailable, compact, onVoiceChange]);

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => (playing ? stopSpeaking() : onPlay())}
          disabled={disabled}
          data-active={playing ? 'true' : 'false'}
          aria-label={playing ? `Stop pronunciation of ${word}` : `Hear pronunciation of ${word}`}
          className={`theme-audio-btn inline-flex items-center gap-2 h-10 px-4 text-xs font-bold transition-all disabled:opacity-45 whitespace-nowrap shrink-0 ${
            playing
              ? 'bg-[var(--accent-primary)] text-white'
              : 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] border border-[var(--accent-primary)]/35 hover:bg-[var(--accent-primary)] hover:text-white'
          }`}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          ) : playing ? (
            <Square className="h-3.5 w-3.5 fill-current shrink-0" />
          ) : (
            <Volume2 className="h-4 w-4 shrink-0" />
          )}
          <span>{loading ? 'Preparing...' : playing ? 'Stop' : compact ? 'Listen' : 'Pronounce'}</span>
          {playing && !loading && (
            <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
              <span className="w-0.5 h-3 bg-current simps-wave-bar" />
              <span className="w-0.5 h-2 bg-current simps-wave-bar" style={{ animationDelay: '120ms' }} />
              <span className="w-0.5 h-3 bg-current simps-wave-bar" style={{ animationDelay: '220ms' }} />
            </span>
          )}
        </button>

        {!compact && (
          <div className="flex flex-wrap items-center gap-1.5">
            {onAccentChange && (
              <div
                className="theme-control inline-flex border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
                role="group"
                aria-label="Pronunciation accent"
              >
                {(
                  [
                    { id: 'en-US', label: 'US' },
                    { id: 'en-GB', label: 'UK' },
                    { id: 'en-IN', label: 'IN' },
                  ] as const
                ).map((acc) => {
                  const hasRec =
                    (acc.id === 'en-GB' && Boolean(audioUrls?.uk)) ||
                    (acc.id === 'en-IN' && Boolean(audioUrls?.in)) ||
                    (acc.id === 'en-US' && Boolean(audioUrls?.us || audioUrl));
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => onAccentChange(acc.id)}
                      title={
                        hasRec
                          ? `${acc.label} English (verified audio available)`
                          : `${acc.label} English (AI / synthesized voice)`
                      }
                      aria-label={`Select ${acc.label} English pronunciation`}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                        accent === acc.id
                          ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {acc.label}
                    </button>
                  );
                })}
              </div>
            )}

            {onRateChange && (
              <div
                className="theme-control inline-flex border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
                role="group"
                aria-label="Playback speed"
              >
                {(['normal', 'slow'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      onRateChange(r);
                      onPlay(r);
                    }}
                    aria-label={`${r === 'slow' ? 'Slow' : 'Normal'} pronunciation speed`}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                      rate === r
                        ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {r === 'slow' ? 'Slow' : 'Normal'}
                  </button>
                ))}
              </div>
            )}

            {onRepeat && (
              <button
                type="button"
                onClick={onRepeat}
                disabled={disabled}
                aria-label={`Replay pronunciation of ${word}`}
                title="Replay slowly then at normal pace"
                className="theme-control inline-flex items-center gap-1 h-8 px-2.5 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45"
              >
                <RotateCcw className="h-3 w-3 shrink-0" />
                <span>Replay</span>
              </button>
            )}

            {onVoiceChange && voices.length > 0 && (
              <select
                aria-label="Select speech voice"
                value={voiceURI}
                onChange={(e) => onVoiceChange(e.target.value)}
                className="theme-control h-8 max-w-[140px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-[11px] font-medium text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)]"
              >
                <option value="">Auto Voice</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name.replace(/Google |Microsoft |Apple /g, '')} ({v.lang})
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>

      {/* Honest Audio Provenance Line — never mislabels synthesized speech as official dictionary audio */}
      {!compact && (
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {audioSource === 'verified_dictionary' ? (
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {audioSourceNote || `Verified dictionary recording (${accent})`}
            </span>
          ) : audioSource === 'server_ai_tts' ? (
            <span className="font-semibold text-[var(--accent-primary)]">
              {audioSourceNote || `AI synthesized voice (${accent} — not a dictionary recording)`}
            </span>
          ) : audioSource === 'synthesized_tts' ? (
            <span className="text-[var(--text-muted)]">
              {audioSourceNote || `Browser speech synthesis (${accent})`}
            </span>
          ) : (
            <span className="text-[var(--text-muted)]">
              {hasVerifiedRecordingForAccent
                ? `Dictionary audio ready (${accent})`
                : `Voice preview via AI / speech synthesis (${accent})`}
            </span>
          )}

          {(disabled || audioError) && (
            <span className="font-medium text-amber-700 dark:text-amber-300">
              · {audioError || 'Audio playback unavailable in this browser.'}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
