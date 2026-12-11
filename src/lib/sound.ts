let audioCtx: AudioContext | null = null;
let muted = false;

export function isSoundMuted(): boolean {
  return muted;
}

export function setSoundMuted(next: boolean): void {
  muted = next;
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined' || muted) return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, gainVal = 0.08) {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch {
    // Audio optional
  }
}

export function playSuccessSound(): void {
  playTone(523.25, 0.12, 'triangle', 0, 0.09);
  playTone(659.25, 0.16, 'triangle', 0.09, 0.09);
}

export function playWinSound(): void {
  playTone(523.25, 0.12, 'triangle', 0, 0.08);
  playTone(659.25, 0.12, 'triangle', 0.09, 0.08);
  playTone(783.99, 0.22, 'triangle', 0.18, 0.09);
}

export function playErrorSound(): void {
  playTone(220, 0.14, 'sine', 0, 0.06);
}

export function playClickSound(): void {
  playTone(440, 0.05, 'sine', 0, 0.04);
}
