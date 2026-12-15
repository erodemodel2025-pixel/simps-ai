import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Mic,
  MicOff,
  Repeat,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type {
  DifficultSoundGuide,
  MouthDiagramType,
  PronunciationDossier,
} from '../shared/types';
import {
  evaluateSpokenMatch,
  hasExactAccentVoice,
  isSpeechRecognitionSupported,
  listenForPronunciationAttempt,
  playAudioOrSpeak,
  replayAudioOrSpeak,
  stopSpeaking,
  type PlayedAudioSource,
} from '../lib/speech';
import { MascotSprite } from './AnimeMascotSystem';

export const MouthArticulationSVG: React.FC<{ diagramType: MouthDiagramType }> = ({ diagramType }) => {
  return (
    <svg
      viewBox="0 0 180 110"
      fill="none"
      className="w-40 h-24 shrink-0"
      role="img"
      aria-label={`Mouth and tongue articulation guide for ${diagramType}`}
    >
      <path
        d="M20 26C48 16 112 16 146 32C158 38 160 52 146 58C154 68 150 86 132 92C102 98 56 96 24 84"
        stroke="#141933"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="#FFF5EB"
        fillOpacity="0.65"
      />
      <path d="M40 34C68 24 106 28 134 40" stroke="#6D28D9" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="130" y="39" width="8" height="12" rx="2" fill="#FFFFFF" stroke="#141933" strokeWidth="1.8" />
      <rect x="128" y="64" width="8" height="10" rx="2" fill="#FFFFFF" stroke="#141933" strokeWidth="1.8" />

      {diagramType === 'th_dental' && (
        <>
          <path
            d="M44 74C74 62 110 56 142 54C144 58 138 64 114 66C86 68 62 78 44 74Z"
            fill="#FF5A5F"
            fillOpacity="0.82"
            stroke="#141933"
            strokeWidth="2"
          />
          <path d="M148 52L168 48M148 58L170 58" stroke="#06B6D4" strokeWidth="2.2" strokeDasharray="3 3" strokeLinecap="round" />
        </>
      )}

      {diagramType === 'v_labiodental' && (
        <>
          <path d="M42 78C72 74 96 76 116 74" stroke="#FF5A5F" strokeWidth="8" strokeLinecap="round" />
          <path d="M126 70C134 55 142 54 146 66" stroke="#FF5A5F" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="134" cy="54" r="4" fill="#06B6D4" opacity="0.7" />
        </>
      )}

      {diagramType === 'w_bilabial' && (
        <>
          <path d="M44 74C68 64 90 66 112 74" stroke="#FF5A5F" strokeWidth="8" strokeLinecap="round" />
          <circle cx="148" cy="56" r="10" stroke="#06B6D4" strokeWidth="2.6" strokeDasharray="3 2" />
          <path d="M160 56H172" stroke="#06B6D4" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {diagramType === 'r_retroflex_glide' && (
        <>
          <path
            d="M42 78C74 74 98 64 108 48C112 52 108 66 86 76"
            stroke="#FF5A5F"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="110" cy="40" r="3.5" fill="#10B981" />
        </>
      )}

      {diagramType === 'sh_palatal' && (
        <>
          <path d="M42 76C72 60 104 44 120 48" stroke="#FF5A5F" strokeWidth="9" strokeLinecap="round" />
          <path d="M138 52L166 47M140 57L168 57" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {(diagramType === 'silent_letter' ||
        diagramType === 'consonant_cluster' ||
        diagramType === 'final_stop' ||
        diagramType === 'schwa_relaxed') && (
        <>
          <path d="M46 72C76 68 106 66 124 62" stroke="#FF5A5F" strokeWidth="8" strokeLinecap="round" />
          <path d="M144 54Q158 54 166 50" stroke="#6D28D9" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

interface PronunciationCoachPanelProps {
  dossier: PronunciationDossier;
  defaultAccent?: 'en-US' | 'en-GB' | 'en-IN';
  onAccentChange?: (accent: 'en-US' | 'en-GB' | 'en-IN') => void;
  onPracticeRecorded?: (word: string) => void;
  compact?: boolean;
}

export const PronunciationCoachPanel: React.FC<PronunciationCoachPanelProps> = ({
  dossier,
  defaultAccent = 'en-US',
  onAccentChange,
  onPracticeRecorded,
  compact = false,
}) => {
  const [accent, setAccent] = useState<'en-US' | 'en-GB' | 'en-IN'>(defaultAccent);
  const [speakingRate, setSpeakingRate] = useState<'idle' | 'normal' | 'slow' | 'repeat'>('idle');
  const [audioWarning, setAudioWarning] = useState<string | null>(null);
  const [audioSourceInfo, setAudioSourceInfo] = useState<{
    source: PlayedAudioSource;
    detail: string;
  } | null>(null);
  const [activeSoundIdx, setActiveSoundIdx] = useState(0);

  const [micSupported] = useState(() => isSpeechRecognitionSupported());
  const [micExpanded, setMicExpanded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micResult, setMicResult] = useState<{
    transcript: string;
    status: 'close_match' | 'partial_match' | 'needs_practice';
    feedback: string;
  } | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [stopMicFn, setStopMicFn] = useState<(() => void) | null>(null);

  useEffect(() => {
    setAccent(defaultAccent);
  }, [defaultAccent]);

  useEffect(() => {
    setMicResult(null);
    setMicError(null);
    setAudioWarning(null);
    setAudioSourceInfo(null);
    setActiveSoundIdx(0);
    setSpeakingRate('idle');
    return () => {
      stopSpeaking();
    };
  }, [dossier.word]);

  const handleAccentSwitch = (nextAccent: 'en-US' | 'en-GB' | 'en-IN') => {
    setAccent(nextAccent);
    onAccentChange?.(nextAccent);
  };

  const handlePlay = (rate: 'normal' | 'slow') => {
    stopSpeaking();
    setAudioWarning(null);
    setSpeakingRate(rate);
    void playAudioOrSpeak(dossier.word, dossier.audioUrl, {
      audioUrls: dossier.audioUrls,
      accent,
      rate,
      onSourceResolved: (source, detail) => {
        setAudioSourceInfo({ source, detail: detail || 'Playback ready' });
      },
      onEnd: () => {
        setSpeakingRate('idle');
      },
      onError: (msg) => {
        setSpeakingRate('idle');
        setAudioWarning(msg);
      },
    }).then((result) => {
      if (result.supported && result.source !== 'unavailable') {
        onPracticeRecorded?.(dossier.word);
      }
    });
  };

  const handleRepeatTwice = () => {
    stopSpeaking();
    setAudioWarning(null);
    setSpeakingRate('repeat');
    void replayAudioOrSpeak(dossier.word, dossier.audioUrl, {
      audioUrls: dossier.audioUrls,
      accent,
      onSourceResolved: (source, detail) => {
        setAudioSourceInfo({ source, detail: detail || 'Playback ready' });
      },
      onEnd: () => {
        setSpeakingRate('idle');
      },
      onError: (msg) => {
        setSpeakingRate('idle');
        setAudioWarning(msg);
      },
    }).then((result) => {
      if (result.supported && result.source !== 'unavailable') {
        onPracticeRecorded?.(dossier.word);
      }
    });
  };

  const handleStartMicCheck = () => {
    setMicError(null);
    setMicResult(null);
    setIsListening(true);
    const stopper = listenForPronunciationAttempt({
      accent,
      onResult: ({ transcript }) => {
        const evalRes = evaluateSpokenMatch(dossier.word, transcript);
        setMicResult({ transcript, ...evalRes });
        onPracticeRecorded?.(dossier.word);
      },
      onError: (msg) => {
        setMicError(msg);
      },
      onEnd: () => {
        setIsListening(false);
        setStopMicFn(null);
      },
    });
    if (stopper) {
      setStopMicFn(() => stopper);
    } else {
      setIsListening(false);
    }
  };

  const activeIpa = accent === 'en-GB' ? dossier.ukIpa || dossier.ipa : dossier.usIpa || dossier.ipa;
  const activePhonetic =
    accent === 'en-GB'
      ? dossier.ukPronunciation || dossier.simplePhoneticGuide
      : dossier.usPronunciation || dossier.simplePhoneticGuide;

  const activeDifficult: DifficultSoundGuide | undefined = dossier.difficultSounds[activeSoundIdx];
  const hasVerifiedRecording =
    (accent === 'en-US' && Boolean(dossier.audioUrls?.us || dossier.audioUrl)) ||
    (accent === 'en-GB' && Boolean(dossier.audioUrls?.uk)) ||
    (accent === 'en-IN' && Boolean(dossier.audioUrls?.in));
  const exactVoiceAvailable = hasVerifiedRecording || hasExactAccentVoice(accent);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
        <div className="flex items-start gap-4">
          {!compact && (
            <MascotSprite
              character="pronunciation_master"
              expression={speakingRate === 'idle' ? 'explaining' : 'excited'}
              pose="teaching"
              className="w-16 h-20 hidden sm:block"
            />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="theme-hero-word text-2xl sm:text-3xl text-[var(--text-primary)] tracking-tight">
                {dossier.word}
              </h3>
              <span className="font-mono text-base sm:text-lg text-[var(--accent-primary)] font-semibold">
                {activeIpa}
              </span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-[var(--text-secondary)] mt-1">
              Phonetic rhythm:{' '}
              <span className="text-[var(--text-primary)]">{activePhonetic}</span>
            </p>
            <p className="font-tamil text-sm font-medium text-[var(--accent-primary)] mt-1">
              Tamil Phonetic Contrast: {dossier.tamilApproximation}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2.5">
          <div className="theme-control inline-flex bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)]">
            {(
              [
                { id: 'en-US', label: 'US' },
                { id: 'en-GB', label: 'UK' },
                { id: 'en-IN', label: 'Indian' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAccentSwitch(opt.id)}
                className={`theme-control px-3 py-1.5 text-xs font-bold transition-colors ${
                  accent === opt.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePlay('normal')}
              className={`theme-control inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold transition-all ${
                speakingRate === 'normal'
                  ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              Play Normal
            </button>
            <button
              type="button"
              onClick={() => handlePlay('slow')}
              className={`theme-control inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold transition-all ${
                speakingRate === 'slow'
                  ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
              }`}
            >
              Slow (0.7×)
            </button>
            <button
              type="button"
              onClick={handleRepeatTwice}
              className={`theme-control inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold border border-[var(--border-subtle)] transition-all ${
                speakingRate === 'repeat'
                  ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              Replay ×2
            </button>
          </div>

          <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
            <Info className="h-3 w-3 shrink-0" />
            <span>
              {audioSourceInfo
                ? audioSourceInfo.detail
                : hasVerifiedRecording
                  ? `Verified dictionary audio ready (${accent})`
                  : exactVoiceAvailable
                    ? `Synthesized device voice ready (${accent})`
                    : `Exact ${accent} system voice unavailable on this device — using fallback voice`}
            </span>
          </div>
        </div>
      </div>

      {audioWarning && (
        <p className="theme-control text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3.5 py-2">
          {audioWarning}
        </p>
      )}

      {/* Syllable Stress Breakdown */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Syllables &amp; Primary Stress ({dossier.syllableDisplay})
          </h4>
          <span className="text-xs text-[var(--text-secondary)]">
            Highlighted beat carries the primary stress
          </span>
        </div>

        <div className="flex flex-wrap items-stretch gap-2.5">
          {dossier.syllables.map((syl, idx) => (
            <div
              key={`${syl.text}-${idx}`}
              className={`min-w-[72px] rounded-xl px-4 py-3 text-center transition-all border ${
                syl.stressed
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)]'
              }`}
            >
              <div
                className={`text-lg font-display font-bold ${
                  syl.stressed
                    ? 'text-[var(--accent-primary)] uppercase'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                {syl.stressed ? syl.text.toUpperCase() : syl.text.toLowerCase()}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5 font-mono">
                {syl.phonetic}
              </div>
              {syl.stressed && (
                <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                  Primary Stress
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed">
          {dossier.stressExplanation}
        </p>
      </div>

      {/* Sound-by-Sound Breakdown */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-2.5">
          Phoneme Breakdown
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {dossier.soundBreakdown.map((seg, i) => (
            <div
              key={`${seg.segment}-${i}`}
              className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-[var(--text-primary)]">{seg.segment}</span>
                <span className="font-mono text-xs text-[var(--accent-primary)]">
                  {seg.sound}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{seg.tip}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mouth & Tongue Position Diagrams (Dedicated to Pronunciation Studio) */}
      {dossier.difficultSounds.length > 0 && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Mouth &amp; Tongue Articulation Guide
            </h4>
            {dossier.difficultSounds.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {dossier.difficultSounds.map((ds, i) => (
                  <button
                    key={ds.soundLabel}
                    type="button"
                    onClick={() => setActiveSoundIdx(i)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      i === activeSoundIdx
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {ds.pattern}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeDifficult && (
            <div className="flex flex-col md:flex-row items-center md:items-start gap-5">
              <div className="theme-control bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)] shrink-0">
                <MouthArticulationSVG diagramType={activeDifficult.diagramType} />
              </div>

              <div className="flex-1 space-y-2 text-sm">
                <div className="font-display font-bold text-base text-[var(--text-primary)]">
                  {activeDifficult.soundLabel}
                </div>
                <p className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Mouth &amp; Lips:</strong>{' '}
                  {activeDifficult.mouthTip}
                </p>
                <p className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Tongue Placement:</strong>{' '}
                  {activeDifficult.tongueTip}
                </p>
                <p className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--accent-primary)]">Tamil Contrast:</strong>{' '}
                  {activeDifficult.tamilComparison}
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-1 pt-1 text-xs text-[var(--text-muted)]">
                  <span>
                    <strong>Watch out:</strong> {activeDifficult.commonMistake}
                  </span>
                  <span>
                    <strong>Practice pair:</strong> {activeDifficult.practicePair}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Optional Microphone Check */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[var(--border-subtle)]">
        <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-xl">
          {dossier.tamilDisclaimer}
        </p>

        {!micExpanded ? (
          <button
            type="button"
            onClick={() => setMicExpanded(true)}
            className="theme-control inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 bg-[var(--bg-subtle)] hover:border-[var(--accent-primary)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] transition-colors shrink-0"
          >
            <Mic className="w-4 h-4 text-[var(--accent-primary)]" />
            Practice with Mic (Optional)
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {isListening ? (
              <button
                type="button"
                onClick={() => {
                  stopMicFn?.();
                  setIsListening(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF5A5F] text-white text-xs font-bold animate-pulse"
              >
                <MicOff className="w-4 h-4" />
                Listening... Click to Stop
              </button>
            ) : (
              <button
                type="button"
                disabled={!micSupported}
                onClick={handleStartMicCheck}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:opacity-90 disabled:opacity-50 text-white text-xs font-bold transition-colors"
              >
                <Mic className="w-4 h-4" />
                {micSupported ? `Speak "${dossier.word}" Now` : 'Mic Speech Check Unsupported'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopMicFn?.();
                setMicExpanded(false);
                setMicResult(null);
                setMicError(null);
              }}
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              title="Close mic coach"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {micExpanded && (
        <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5 text-xs space-y-2">
          <p className="text-[var(--text-muted)]">
            Privacy first: microphone speech matching runs only when you press Speak and never stores audio.
          </p>
          {micError && <p className="text-[#B45309] dark:text-[#FCD34D] font-medium">{micError}</p>}
          {micResult && (
            <div className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
              {micResult.status === 'close_match' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              )}
              <span className="font-semibold">{micResult.feedback}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
