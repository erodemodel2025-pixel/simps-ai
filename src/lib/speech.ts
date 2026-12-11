export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakText(
  text: string,
  options: { rate?: 'slow' | 'normal'; lang?: string; accent?: 'en-US' | 'en-GB'; onEnd?: () => void } = {}
): { supported: boolean; message?: string } {
  if (!isSpeechSupported()) {
    return {
      supported: false,
      message: 'Audio pronunciation is not supported in this browser.',
    };
  }

  try {
    window.speechSynthesis.cancel();
    const targetLang = options.accent || options.lang || 'en-US';
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLang;
    utterance.rate = options.rate === 'slow' ? 0.68 : 0.96;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase() && v.localService) ||
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang.startsWith('en') && v.localService) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) {
      utterance.voice = preferred;
    }

    if (options.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
    return { supported: true };
  } catch {
    return {
      supported: false,
      message: 'Unable to play pronunciation audio right now.',
    };
  }
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function playAudioOrSpeak(
  text: string,
  audioUrl?: string,
  options?: { accent?: 'en-US' | 'en-GB'; rate?: 'slow' | 'normal' }
): void {
  if (audioUrl && (!options?.rate || options.rate === 'normal') && options?.accent !== 'en-GB' && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(audioUrl);
      void audio.play().catch(() => {
        speakText(text, { rate: options?.rate || 'normal', accent: options?.accent });
      });
      return;
    } catch {
      // Fall back to speech synthesis
    }
  }
  speakText(text, { rate: options?.rate || 'normal', accent: options?.accent });
}

export interface BrowserSpeechRecognitionResult {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function listenForPronunciationAttempt(options: {
  accent?: 'en-US' | 'en-GB';
  onResult: (res: BrowserSpeechRecognitionResult) => void;
  onError: (message: string) => void;
  onEnd?: () => void;
}): (() => void) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Ctor) {
    options.onError('Speech recognition is unavailable in this browser. Try Chrome or Edge on desktop/Android.');
    return null;
  }

  try {
    const rec = new Ctor();
    rec.lang = options.accent || 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.onresult = (event) => {
      const first = event.results?.[0]?.[0];
      if (first?.transcript) {
        options.onResult({
          transcript: first.transcript.trim(),
          confidence: typeof first.confidence === 'number' ? first.confidence : 0.75,
        });
      }
    };
    rec.onerror = (ev) => {
      const reason =
        ev.error === 'not-allowed'
          ? 'Microphone permission was not granted. You can still practice with the audio buttons above.'
          : ev.error === 'no-speech'
            ? 'No speech was detected. Speak clearly near the microphone and try again.'
            : 'Could not hear cleanly — please try speaking once more.';
      options.onError(reason);
    };
    rec.onend = () => {
      options.onEnd?.();
    };
    rec.start();
    return () => {
      try {
        rec.stop();
      } catch {
        // Ignore stop errors
      }
    };
  } catch {
    options.onError('Could not start speech check on this device.');
    return null;
  }
}

export function evaluateSpokenMatch(expectedWord: string, spokenTranscript: string): {
  status: 'close_match' | 'partial_match' | 'needs_practice';
  feedback: string;
} {
  const cleanExpected = expectedWord.toLowerCase().replace(/[^a-z\s]/g, '').trim();
  const cleanSpoken = spokenTranscript.toLowerCase().replace(/[^a-z\s]/g, '').trim();

  if (!cleanSpoken) {
    return { status: 'needs_practice', feedback: 'Try saying the word clearly at a steady pace.' };
  }
  if (cleanSpoken === cleanExpected || cleanSpoken.split(/\s+/).includes(cleanExpected)) {
    return {
      status: 'close_match',
      feedback: `Great job! Your browser recognized "${spokenTranscript}", which closely matches "${expectedWord}".`,
    };
  }
  // Rough prefix/similarity comparison
  let matches = 0;
  const maxLen = Math.max(cleanExpected.length, cleanSpoken.length);
  for (let i = 0; i < Math.min(cleanExpected.length, cleanSpoken.length); i++) {
    if (cleanExpected[i] === cleanSpoken[i]) matches++;
  }
  const ratio = maxLen > 0 ? matches / maxLen : 0;
  if (ratio >= 0.55 || cleanSpoken.slice(0, 3) === cleanExpected.slice(0, 3)) {
    return {
      status: 'partial_match',
      feedback: `Close attempt ("${spokenTranscript}"). Focus on the stressed syllable in "${expectedWord}" and try the slow audio once.`,
    };
  }
  return {
    status: 'needs_practice',
    feedback: `Heard "${spokenTranscript}". Listen to the slow syllable breakdown for "${expectedWord}" and try again gently.`,
  };
}

