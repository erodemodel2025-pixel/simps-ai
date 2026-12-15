export type SpeechAccent = 'en-US' | 'en-GB' | 'en-IN';
export type PlayedAudioSource = 'verified_dictionary' | 'synthesized_tts' | 'unavailable';

export interface SpeakOptions {
  rate?: 'slow' | 'normal' | number;
  lang?: string;
  accent?: SpeechAccent;
  voiceURI?: string;
  audioUrl?: string;
  audioUrls?: {
    us?: string;
    uk?: string;
    in?: string;
  };
  tryServerTts?: boolean;
  onLoadingChange?: (loading: boolean) => void;
  onSourceResolved?: (source: PlayedAudioSource, note?: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

let activeAudioElement: HTMLAudioElement | null = null;
let activePlaybackToken = 0;
let pendingReplayTimer: number | null = null;

export function getActivePlaybackToken(): number {
  return activePlaybackToken;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  activePlaybackToken += 1;
  if (pendingReplayTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingReplayTimer);
    pendingReplayTimer = null;
  }
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {
      // Ignore cleanup errors
    }
    activeAudioElement = null;
  }
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}

export function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  return english.length > 0 ? english : voices;
}

export function hasExactAccentVoice(accent: SpeechAccent): boolean {
  if (!isSpeechSupported()) return false;
  const voices = window.speechSynthesis.getVoices() || [];
  const low = accent.toLowerCase();
  return voices.some((v) => v.lang.toLowerCase().replace('_', '-') === low);
}

export function loadEnglishVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSupported()) return Promise.resolve([]);
  const existing = getEnglishVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let resolved = false;
    const finish = () => {
      if (resolved) return;
      resolved = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', finish);
      resolve(getEnglishVoices());
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', finish);
    window.setTimeout(finish, 600);
  });
}

function selectPreferredVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: string,
  voiceURI?: string
): { voice?: SpeechSynthesisVoice; exactMatch: boolean } {
  if (voiceURI) {
    const exactUri = voices.find((v) => v.voiceURI === voiceURI);
    if (exactUri) return { voice: exactUri, exactMatch: true };
  }
  const lowerTarget = targetLang.toLowerCase().replace('_', '-');
  const exactLocal = voices.find(
    (v) => v.lang.toLowerCase().replace('_', '-') === lowerTarget && v.localService
  );
  if (exactLocal) return { voice: exactLocal, exactMatch: true };

  const exactAny = voices.find((v) => v.lang.toLowerCase().replace('_', '-') === lowerTarget);
  if (exactAny) return { voice: exactAny, exactMatch: true };

  const fallbackEn =
    voices.find((v) => v.lang.toLowerCase().startsWith(lowerTarget.split('-')[0]) && v.localService) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en'));

  return { voice: fallbackEn, exactMatch: false };
}

function resolveDictionaryAudioForAccent(
  accent: SpeechAccent,
  audioUrl?: string,
  audioUrls?: { us?: string; uk?: string; in?: string }
): string | undefined {
  if (accent === 'en-GB') return audioUrls?.uk;
  if (accent === 'en-IN') return audioUrls?.in;
  return audioUrls?.us || audioUrl;
}

export function speakText(
  text: string,
  options: SpeakOptions = {}
): { supported: boolean; source: PlayedAudioSource; message?: string } {
  const cleanText = text.trim();
  if (!cleanText) {
    options.onEnd?.();
    return { supported: false, source: 'unavailable', message: 'No text provided for pronunciation.' };
  }

  stopSpeaking();
  const token = activePlaybackToken;

  if (!isSpeechSupported()) {
    const msg = 'Speech audio is unavailable in this browser. Check the IPA and syllable breakdown below.';
    options.onSourceResolved?.('unavailable', msg);
    options.onError?.(msg);
    options.onEnd?.();
    return { supported: false, source: 'unavailable', message: msg };
  }

  try {
    options.onLoadingChange?.(true);
    const targetLang = options.accent || options.lang || 'en-US';
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = targetLang;
    utterance.rate =
      typeof options.rate === 'number'
        ? options.rate
        : options.rate === 'slow'
          ? 0.68
          : 0.96;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const { voice, exactMatch } = selectPreferredVoice(voices, targetLang, options.voiceURI);
    if (voice) {
      utterance.voice = voice;
    }

    const accentNote =
      !exactMatch && voices.length > 0
        ? `Synthesized voice (${targetLang} voice unavailable in browser; using ${voice?.lang || 'default English'})`
        : 'Browser speech synthesis (not an official studio recording)';

    options.onSourceResolved?.('synthesized_tts', accentNote);

    let ended = false;
    const handleDone = () => {
      if (ended || token !== activePlaybackToken) return;
      ended = true;
      options.onLoadingChange?.(false);
      options.onEnd?.();
    };

    utterance.onstart = () => {
      if (token !== activePlaybackToken) return;
      options.onLoadingChange?.(false);
      options.onStart?.();
    };
    utterance.onend = handleDone;
    utterance.onerror = () => {
      if (token !== activePlaybackToken) return;
      options.onError?.('Unable to play speech voice on this device right now.');
      handleDone();
    };

    window.speechSynthesis.speak(utterance);
    window.setTimeout(() => {
      if (token === activePlaybackToken) {
        options.onLoadingChange?.(false);
      }
    }, 350);

    return { supported: true, source: 'synthesized_tts', message: accentNote };
  } catch {
    options.onLoadingChange?.(false);
    const msg = 'Unable to play pronunciation audio right now.';
    options.onSourceResolved?.('unavailable', msg);
    options.onError?.(msg);
    options.onEnd?.();
    return { supported: false, source: 'unavailable', message: msg };
  }
}

export async function playAudioOrSpeak(
  text: string,
  audioUrl?: string,
  options: SpeakOptions = {}
): Promise<{ supported: boolean; source: PlayedAudioSource; message?: string }> {
  const cleanText = text.trim();
  if (!cleanText) {
    options.onEnd?.();
    return { supported: false, source: 'unavailable', message: 'No word selected to pronounce.' };
  }

  stopSpeaking();
  const token = activePlaybackToken;

  const accent = options.accent || 'en-US';
  const matchedRecordingUrl = !options.voiceURI
    ? resolveDictionaryAudioForAccent(accent, audioUrl, options.audioUrls)
    : undefined;

  if (matchedRecordingUrl && typeof Audio !== 'undefined') {
    try {
      options.onLoadingChange?.(true);
      const audio = new Audio(matchedRecordingUrl);
      audio.playbackRate = options.rate === 'slow' ? 0.72 : typeof options.rate === 'number' ? options.rate : 1;
      activeAudioElement = audio;
      audio.onended = () => {
        if (token !== activePlaybackToken) return;
        activeAudioElement = null;
        options.onLoadingChange?.(false);
        options.onEnd?.();
      };
      audio.onerror = () => {
        if (token !== activePlaybackToken) return;
        activeAudioElement = null;
        void speakText(cleanText, options);
      };
      await audio.play();
      if (token === activePlaybackToken) {
        options.onSourceResolved?.('verified_dictionary', `Verified dictionary audio (${accent})`);
        options.onLoadingChange?.(false);
        options.onStart?.();
      }
      return {
        supported: true,
        source: 'verified_dictionary',
        message: `Verified dictionary audio (${accent})`,
      };
    } catch {
      if (token === activePlaybackToken) {
        activeAudioElement = null;
      }
    }
  }

  if (options.tryServerTts && cleanText.length <= 120) {
    try {
      options.onLoadingChange?.(true);
      const res = await fetch('/api/pronunciation/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, accent }),
      });
      if (res.ok && token === activePlaybackToken) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64 && typeof Audio !== 'undefined') {
          const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
          audio.playbackRate = options.rate === 'slow' ? 0.72 : 1;
          activeAudioElement = audio;
          audio.onended = () => {
            if (token !== activePlaybackToken) return;
            activeAudioElement = null;
            options.onLoadingChange?.(false);
            options.onEnd?.();
          };
          await audio.play();
          const note = `AI synthesized voice (${accent} — not a dictionary recording)`;
          options.onSourceResolved?.('synthesized_tts', note);
          options.onLoadingChange?.(false);
          options.onStart?.();
          return { supported: true, source: 'synthesized_tts', message: note };
        }
      }
    } catch {
      // Smoothly fall back to browser speech synthesis below
    }
  }

  if (token !== activePlaybackToken) {
    return { supported: true, source: 'synthesized_tts' };
  }
  return speakText(cleanText, options);
}

/**
 * Plays slow pass followed by normal speed pass with strict token cancellation
 * so rapid clicks or word changes never overlap mid-pause.
 */
export async function replayAudioOrSpeak(
  text: string,
  audioUrl?: string,
  options: Omit<SpeakOptions, 'rate'> = {}
): Promise<{ supported: boolean; source: PlayedAudioSource; message?: string }> {
  const cleanText = text.trim();
  if (!cleanText) {
    options.onEnd?.();
    return { supported: false, source: 'unavailable', message: 'No word selected to pronounce.' };
  }

  const firstResult = await playAudioOrSpeak(cleanText, audioUrl, {
    ...options,
    rate: 'slow',
    onEnd: () => {
      const capturedToken = activePlaybackToken;
      if (typeof window === 'undefined') {
        options.onEnd?.();
        return;
      }
      pendingReplayTimer = window.setTimeout(() => {
        pendingReplayTimer = null;
        if (capturedToken !== activePlaybackToken) return;
        void playAudioOrSpeak(cleanText, audioUrl, {
          ...options,
          rate: 'normal',
        });
      }, 280);
    },
  });

  return firstResult;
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
  accent?: SpeechAccent;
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
  const spokenWords = cleanSpoken.split(/\s+/);
  if (cleanSpoken === cleanExpected || spokenWords.includes(cleanExpected)) {
    return {
      status: 'close_match',
      feedback: `Good match! Your microphone heard "${spokenTranscript}", which closely aligns with "${expectedWord}".`,
    };
  }

  const expectedParts = cleanExpected.split(/\s+/);
  const matchedWords = expectedParts.filter((w) => spokenWords.includes(w));
  if (expectedParts.length > 1 && matchedWords.length >= Math.ceil(expectedParts.length * 0.6)) {
    const missing = expectedParts.filter((w) => !spokenWords.includes(w));
    return {
      status: 'partial_match',
      feedback: `Heard "${spokenTranscript}". Pay closer attention to: ${missing.join(', ')}.`,
    };
  }

  let matches = 0;
  const maxLen = Math.max(cleanExpected.length, cleanSpoken.length);
  for (let i = 0; i < Math.min(cleanExpected.length, cleanSpoken.length); i++) {
    if (cleanExpected[i] === cleanSpoken[i]) matches++;
  }
  const ratio = maxLen > 0 ? matches / maxLen : 0;
  if (ratio >= 0.55 || cleanSpoken.slice(0, 3) === cleanExpected.slice(0, 3)) {
    return {
      status: 'partial_match',
      feedback: `Close attempt ("${spokenTranscript}"). Notice the difference with "${expectedWord}" and try the slow audio once.`,
    };
  }
  return {
    status: 'needs_practice',
    feedback: `Heard "${spokenTranscript}" instead of "${expectedWord}". Listen slowly to each syllable and try again.`,
  };
}
