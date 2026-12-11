import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mic, MicOff, Repeat, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import type {
  DifficultSoundGuide,
  MouthDiagramType,
  PronunciationDossier,
} from '../shared/types';
import {
  evaluateSpokenMatch,
  isSpeechRecognitionSupported,
  listenForPronunciationAttempt,
  playAudioOrSpeak,
  speakText,
  stopSpeaking,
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
      {/* Clean outer jawline silhouette */}
      <path
        d="M20 26C48 16 112 16 146 32C158 38 160 52 146 58C154 68 150 86 132 92C102 98 56 96 24 84"
        stroke="#141933"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="#FFF5EB"
        fillOpacity="0.65"
      />
      {/* Palate arch */}
      <path d="M40 34C68 24 106 28 134 40" stroke="#6D28D9" strokeWidth="2.4" strokeLinecap="round" />
      {/* Upper front teeth */}
      <rect x="130" y="39" width="8" height="12" rx="2" fill="#FFFFFF" stroke="#141933" strokeWidth="1.8" />
      {/* Lower front teeth */}
      <rect x="128" y="64" width="8" height="10" rx="2" fill="#FFFFFF" stroke="#141933" strokeWidth="1.8" />

      {diagramType === 'th_dental' && (
        <>
          {/* Tongue extending gently between upper and lower teeth */}
          <path
            d="M44 74C74 62 110 56 142 54C144 58 138 64 114 66C86 68 62 78 44 74Z"
            fill="#FF5A5F"
            fillOpacity="0.82"
            stroke="#141933"
            strokeWidth="2"
          />
          {/* Airflow lines */}
          <path d="M148 52L168 48M148 58L170 58" stroke="#06B6D4" strokeWidth="2.2" strokeDasharray="3 3" strokeLinecap="round" />
        </>
      )}

      {diagramType === 'v_labiodental' && (
        <>
          {/* Relaxed low tongue + lower lip raised toward upper teeth */}
          <path d="M42 78C72 74 96 76 116 74" stroke="#FF5A5F" strokeWidth="8" strokeLinecap="round" />
          <path d="M126 70C134 55 142 54 146 66" stroke="#FF5A5F" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="134" cy="54" r="4" fill="#06B6D4" opacity="0.7" />
        </>
      )}

      {diagramType === 'w_bilabial' && (
        <>
          {/* Rounded pursed lips circle */}
          <path d="M44 74C68 64 90 66 112 74" stroke="#FF5A5F" strokeWidth="8" strokeLinecap="round" />
          <circle cx="148" cy="56" r="10" stroke="#06B6D4" strokeWidth="2.6" strokeDasharray="3 2" />
          <path d="M160 56H172" stroke="#06B6D4" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {diagramType === 'r_retroflex_glide' && (
        <>
          {/* Tongue curled smoothly up without touching palate */}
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
          {/* Tongue raised broadly near alveolar ridge */}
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
  defaultAccent?: 'en-US' | 'en-GB';
  onAccentChange?: (accent: 'en-US' | 'en-GB') => void;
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
  const [accent, setAccent] = useState<'en-US' | 'en-GB'>(defaultAccent);
  const [speakingRate, setSpeakingRate] = useState<'idle' | 'normal' | 'slow' | 'repeat'>('idle');
  const [audioWarning, setAudioWarning] = useState<string | null>(null);
  const [activeSoundIdx, setActiveSoundIdx] = useState(0);

  // Optional user-triggered microphone pronunciation check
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
    setActiveSoundIdx(0);
    return () => {
      stopSpeaking();
    };
  }, [dossier.word]);

  const handleAccentSwitch = (nextAccent: 'en-US' | 'en-GB') => {
    setAccent(nextAccent);
    onAccentChange?.(nextAccent);
  };

  const handlePlay = (rate: 'normal' | 'slow') => {
    setAudioWarning(null);
    setSpeakingRate(rate);
    if (rate === 'normal' && accent === 'en-US' && dossier.audioUrl) {
      playAudioOrSpeak(dossier.word, dossier.audioUrl, { accent, rate });
      window.setTimeout(() => setSpeakingRate('idle'), 1100);
      onPracticeRecorded?.(dossier.word);
      return;
    }

    const res = speakText(dossier.word, {
      rate,
      accent,
      onEnd: () => setSpeakingRate('idle'),
    });
    if (!res.supported) {
      setSpeakingRate('idle');
      setAudioWarning(res.message || 'Audio playback is unavailable in this browser.');
    } else {
      onPracticeRecorded?.(dossier.word);
    }
  };

  const handleRepeatTwice = () => {
    setAudioWarning(null);
    setSpeakingRate('repeat');
    const res = speakText(`${dossier.word}. ${dossier.word}.`, {
      rate: 'slow',
      accent,
      onEnd: () => setSpeakingRate('idle'),
    });
    if (!res.supported) {
      setSpeakingRate('idle');
      setAudioWarning(res.message || 'Audio playback is unavailable in this browser.');
    } else {
      onPracticeRecorded?.(dossier.word);
    }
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

  return (
    <div className="space-y-6">
      {/* Header & Accent / Audio Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
        <div className="flex items-start gap-4">
          {!compact && (
            <MascotSprite
              character="pronunciation_master"
              expression={speakingRate === 'idle' ? 'explaining' : 'excited'}
              pose="teaching"
              className="w-20 h-24 hidden sm:block"
            />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                {dossier.word}
              </h3>
              <span className="font-mono text-base sm:text-lg text-[#06B6D4] font-semibold">
                {activeIpa}
              </span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-[var(--text-secondary)] mt-1">
              Say it like:{' '}
              <span className="text-[var(--text-primary)]">{activePhonetic}</span>
            </p>
            <p className="font-tamil text-sm sm:text-base font-medium text-[#6D28D9] dark:text-[#C4B5FD] mt-1">
              Tamil Guide: {dossier.tamilApproximation}
            </p>
          </div>
        </div>

        {/* UK / US Accent Toggle & Playback Controls */}
        <div className="flex flex-col sm:items-end gap-2.5">
          <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => handleAccentSwitch('en-US')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                accent === 'en-US'
                  ? 'bg-[#6D28D9] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              US English
            </button>
            <button
              type="button"
              onClick={() => handleAccentSwitch('en-GB')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                accent === 'en-GB'
                  ? 'bg-[#6D28D9] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              UK English
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePlay('normal')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                speakingRate === 'normal'
                  ? 'bg-[#06B6D4] text-white shadow-sm'
                  : 'bg-[#06B6D4]/12 text-[#0E7490] dark:text-[#67E8F9] hover:bg-[#06B6D4]/20'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              Play Normal
            </button>
            <button
              type="button"
              onClick={() => handlePlay('slow')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                speakingRate === 'slow'
                  ? 'bg-[#6D28D9] text-white shadow-sm'
                  : 'bg-[#6D28D9]/12 text-[#6D28D9] dark:text-[#C4B5FD] hover:bg-[#6D28D9]/20'
              }`}
            >
              Slow (0.68×)
            </button>
            <button
              type="button"
              onClick={handleRepeatTwice}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-[var(--border-subtle)] transition-all ${
                speakingRate === 'repeat'
                  ? 'bg-[#FFB703] text-[#141933]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              Repeat ×2
            </button>
          </div>
        </div>
      </div>

      {audioWarning && (
        <p className="text-xs font-medium text-[#B45309] dark:text-[#FCD34D] bg-[#FEF3C7] dark:bg-[#451A03]/40 px-3.5 py-2 rounded-xl">
          {audioWarning}
        </p>
      )}

      {/* Interactive Syllable Stress Tiles */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Syllables & Primary Stress ({dossier.syllableDisplay})
          </h4>
          <span className="text-xs text-[var(--text-secondary)]">
            Highlighted beat carries the main stress
          </span>
        </div>

        <div className="flex flex-wrap items-stretch gap-2.5">
          {dossier.syllables.map((syl, idx) => (
            <div
              key={`${syl.text}-${idx}`}
              className={`min-w-[72px] rounded-2xl px-4 py-3 text-center transition-all border ${
                syl.stressed
                  ? 'bg-[#6D28D9]/10 dark:bg-[#6D28D9]/25 border-[#6D28D9] shadow-sm'
                  : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)]'
              }`}
            >
              <div
                className={`text-lg font-display font-bold ${
                  syl.stressed
                    ? 'text-[#6D28D9] dark:text-[#DDD6FE] uppercase'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                {syl.stressed ? syl.text.toUpperCase() : syl.text.toLowerCase()}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5 font-mono">
                {syl.phonetic}
              </div>
              {syl.stressed && (
                <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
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
          Sound-by-Sound Breakdown
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {dossier.soundBreakdown.map((seg, i) => (
            <div
              key={`${seg.segment}-${i}`}
              className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-[var(--text-primary)]">{seg.segment}</span>
                <span className="font-mono text-xs text-[#0E7490] dark:text-[#67E8F9]">
                  {seg.sound}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{seg.tip}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Difficult Sound & Mouth Position Diagrams */}
      {dossier.difficultSounds.length > 0 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Mouth & Tongue Guide for Tricky Sounds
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
                        ? 'bg-[#6D28D9] text-white'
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
              <div className="rounded-xl bg-white dark:bg-[#1E2440] p-3 border border-[var(--border-subtle)] shrink-0">
                <MouthArticulationSVG diagramType={activeDifficult.diagramType} />
              </div>

              <div className="flex-1 space-y-2 text-sm">
                <div className="font-display font-bold text-base text-[var(--text-primary)]">
                  {activeDifficult.soundLabel}
                </div>
                <p className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Mouth & Lips:</strong>{' '}
                  {activeDifficult.mouthTip}
                </p>
                <p className="text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Tongue Placement:</strong>{' '}
                  {activeDifficult.tongueTip}
                </p>
                <p className="text-[var(--text-secondary)]">
                  <strong className="text-[#6D28D9] dark:text-[#C4B5FD]">Tamil Contrast:</strong>{' '}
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

      {/* Honest Tamil Approximation Notice + Optional Microphone Coach */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[var(--border-subtle)]">
        <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-xl">
          {dossier.tamilDisclaimer}
        </p>

        {!micExpanded ? (
          <button
            type="button"
            onClick={() => setMicExpanded(true)}
            className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-[#6D28D9]/12 border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] transition-colors shrink-0"
          >
            <Mic className="w-4 h-4 text-[#6D28D9]" />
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
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-50 text-white text-xs font-bold transition-colors"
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
            Privacy first: microphone speech matching runs only when you press Speak, uses your browser’s speech engine as an approximate helper, and never records or stores audio.
          </p>
          {micError && <p className="text-[#B45309] dark:text-[#FCD34D] font-medium">{micError}</p>}
          {micResult && (
            <div className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
              {micResult.status === 'close_match' ? (
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#FFB703] shrink-0 mt-0.5" />
              )}
              <div>
                <span className="font-semibold">{micResult.feedback}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
