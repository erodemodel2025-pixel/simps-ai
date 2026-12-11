// Lightweight Web Audio API chimes for optional SIMPS AI interaction feedback.
// Respects quiet mode and requires user interaction (never autoplays).

export type SoundCueType = 'tap' | 'navigate' | 'success' | 'error' | 'complete' | 'bookmark';

let audioCtx: AudioContext | null = null;
let soundEnabledState = false;
let soundVolumeState = 0.45;

export function configureSoundFeedback(enabled: boolean, volume = 0.45): void {
  soundEnabledState = enabled;
  soundVolumeState = Math.max(0, Math.min(1, volume));
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, durationSec: number, delaySec = 0, type: OscillatorType = 'sine'): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const peak = Math.max(0.005, soundVolumeState * 0.09);

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playSoundCue(cue: SoundCueType): void {
  if (!soundEnabledState || soundVolumeState <= 0) return;
  try {
    switch (cue) {
      case 'tap':
        playTone(540, 0.07, 0, 'sine');
        break;
      case 'navigate':
        playTone(460, 0.08, 0, 'triangle');
        playTone(620, 0.09, 0.05, 'sine');
        break;
      case 'bookmark':
        playTone(587.33, 0.11, 0, 'sine');
        playTone(880, 0.14, 0.07, 'sine');
        break;
      case 'success':
        playTone(523.25, 0.11, 0, 'sine');
        playTone(659.25, 0.13, 0.08, 'sine');
        playTone(783.99, 0.18, 0.16, 'sine');
        break;
      case 'complete':
        playTone(523.25, 0.1, 0, 'triangle');
        playTone(659.25, 0.1, 0.08, 'triangle');
        playTone(783.99, 0.12, 0.16, 'triangle');
        playTone(1046.5, 0.24, 0.24, 'sine');
        break;
      case 'error':
        playTone(320, 0.13, 0, 'triangle');
        playTone(255, 0.16, 0.09, 'triangle');
        break;
    }
  } catch {
    // Gracefully ignore blocked audio contexts
  }
}
