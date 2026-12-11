import React from 'react';
import { Volume2 } from 'lucide-react';
import { isSpeechSupported } from '../../lib/speech';

interface AudioPlayerProps {
  word: string;
  audioUrl?: string;
  playing: boolean;
  onPlay: () => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  word,
  audioUrl,
  playing,
  onPlay,
}) => {
  const disabled = !isSpeechSupported() && !audioUrl;

  return (
    <button
      type="button"
      onClick={onPlay}
      disabled={disabled}
      aria-label={`Pronounce ${word}`}
      className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-bold transition-all disabled:opacity-40 whitespace-nowrap shrink-0 ${
        playing
          ? 'bg-[var(--accent-primary)] text-white shadow-sm'
          : 'bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white'
      }`}
    >
      <Volume2 className="h-4 w-4 shrink-0" />
      <span>Listen</span>
      {playing && (
        <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
          <span className="w-0.5 h-3 bg-current simps-wave-bar" />
          <span className="w-0.5 h-2 bg-current simps-wave-bar" style={{ animationDelay: '120ms' }} />
          <span className="w-0.5 h-3 bg-current simps-wave-bar" style={{ animationDelay: '220ms' }} />
        </span>
      )}
    </button>
  );
};
