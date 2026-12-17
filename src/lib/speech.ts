export type SpeechAccent = 'en-US' | 'en-GB' | 'en-IN';
export type PlayedAudioSource =
  | 'verified_dictionary'
  | 'server_ai_tts'
  | 'synthesized_tts'
  | 'unavailable';

export interface SpeakResult {
  supported: boolean;
  source: PlayedAudioSource;
  message?: string;
}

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
  /** Defaults to true when exact accent browser voice is absent and text <= 580 chars */
  tryServerTts?: boolean;
  onLoadingChange?: (loading: boolean) => void;
  onPauseChange?: (paused: boolean) => void;
  onSourceResolved?: (source: PlayedAudioSource, note?: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

let activeAudioElement: HTMLAudioElement | null = null;
let activePlaybackToken = 0;
let pendingReplayTimer: number | null = null;
let chromeResumeTimer: number | null = null;
let pausedState = false;
let activePauseHandler: ((paused: boolean) => void) | undefined;

export function getActivePlaybackToken(): number {
  return activePlaybackToken;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechPaused(): boolean {
  return pausedState;
}

function clearTimers(): void {
  if (typeof window === 'undefined') return;
  if (pendingReplayTimer !== null) {
    window.clearTimeout(pendingReplayTimer);
    pendingReplayTimer = null;
  }
  if (chromeResumeTimer !== null) {
    window.clearInterval(chromeResumeTimer);
    chromeResumeTimer = null;
  }
}

export function stopSpeaking(): void {
  activePlaybackToken += 1;
  pausedState = false;
  clearTimers();
  activePauseHandler?.(false);
  activePauseHandler = undefined;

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

export function pauseSpeaking(): boolean {
  if (pausedState) return true;
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      pausedState = true;
      activePauseHandler?.(true);
      return true;
    } catch {
      return false;
    }
  }
  if (isSpeechSupported() && window.speechSynthesis.speaking) {
    try {
      window.speechSynthesis.pause();
      pausedState = true;
      activePauseHandler?.(true);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function resumeSpeaking(): boolean {
  if (!pausedState) return false;
  if (activeAudioElement) {
    try {
      void activeAudioElement.play();
      pausedState = false;
      activePauseHandler?.(false);
      return true;
    } catch {
      return false;
    }
  }
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.resume();
      pausedState = false;
      activePauseHandler?.(false);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function splitTextIntoSpeechChunks(text: string, maxLen = 170): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentenceParts = clean
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = '';

  const pushLongSegment = (segment: string) => {
    const clauses = segment.split(/(?<=[,;:])\s+/);
    let inner = '';
    for (const clause of clauses) {
      if ((inner + ' ' + clause).trim().length <= maxLen) {
        inner = inner ? `${inner} ${clause}` : clause;
      } else {
        if (inner) chunks.push(inner);
        if (clause.length <= maxLen) {
          inner = clause;
        } else {
          const words = clause.split(/\s+/);
          let wordBuf = '';
          for (const w of words) {
            if ((wordBuf + ' ' + w).trim().length <= maxLen) {
              wordBuf = wordBuf ? `${wordBuf} ${w}` : w;
            } else {
              if (wordBuf) chunks.push(wordBuf);
              wordBuf = w;
            }
          }
          inner = wordBuf;
        }
      }
    }
    if (inner) chunks.push(inner);
  };

  for (const sentence of sentenceParts) {
    if (sentence.length > maxLen) {
      if (buffer) {
        chunks.push(buffer);
        buffer = '';
      }
      pushLongSegment(sentence);
      continue;
    }
    if ((buffer + ' ' + sentence).trim().length <= maxLen) {
      buffer = buffer ? `${buffer} ${sentence}` : sentence;
    } else {
      if (buffer) chunks.push(buffer);
      buffer = sentence;
    }
  }
  if (buffer) chunks.push(buffer);

  return chunks.length > 0 ? chunks : [clean];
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
    window.setTimeout(finish, 700);
  });
}

function accentVoiceHints(targetLang: string): RegExp | null {
  const low = targetLang.toLowerCase();
  if (low === 'en-gb') return /\b(uk|british|england|daniel|serena|martha|kate|libby|ryan|sonia)\b/i;
  if (low === 'en-in') return /\b(india|indian|rishi|neerja|prabhat|aditi|raveena|heera)\b/i;
  if (low === 'en-us') return /\b(us|american|samantha|alex|aria|guy|jenny|matthew|ava)\b/i;
  if (low === 'en-au') return /\b(australia|australian|karen|lee|natasha|william)\b/i;
  return null;
}

export function selectPreferredVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: string,
  voiceURI?: string
): { voice?: SpeechSynthesisVoice; exactMatch: boolean } {
  if (voiceURI) {
    const exactUri = voices.find((v) => v.voiceURI === voiceURI);
    if (exactUri) return { voice: exactUri, exactMatch: true };
  }
  const lowerTarget = targetLang.toLowerCase().replace('_', '-');
  const nameHint = accentVoiceHints(lowerTarget);

  const exactNatural = voices.find(
    (v) =>
      v.lang.toLowerCase().replace('_', '-') === lowerTarget &&
      /natural|neural|google|enhanced|premium/i.test(v.name)
  );
  if (exactNatural) return { voice: exactNatural, exactMatch: true };

  const exactLocal = voices.find(
    (v) => v.lang.toLowerCase().replace('_', '-') === lowerTarget && v.localService
  );
  if (exactLocal) return { voice: exactLocal, exactMatch: true };

  const exactAny = voices.find((v) => v.lang.toLowerCase().replace('_', '-') === lowerTarget);
  if (exactAny) return { voice: exactAny, exactMatch: true };

  const hintedEn = nameHint
    ? voices.find((v) => v.lang.toLowerCase().startsWith('en') && nameHint.test(v.name))
    : undefined;
  if (hintedEn) return { voice: hintedEn, exactMatch: true };

  const fallbackEn =
    voices.find((v) => v.lang.toLowerCase().startsWith('en') && v.localService) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en'));

  return { voice: fallbackEn, exactMatch: false };
}

export function resolveDictionaryAudioForAccent(
  accent: SpeechAccent,
  audioUrl?: string,
  audioUrls?: { us?: string; uk?: string; in?: string }
): string | undefined {
  if (accent === 'en-GB') {
    if (audioUrls?.uk) return audioUrls.uk;
    if (audioUrl && /-uk\.mp3|-gb\.mp3/i.test(audioUrl)) return audioUrl;
    return undefined;
  }
  if (accent === 'en-IN') {
    if (audioUrls?.in) return audioUrls.in;
    if (audioUrl && /-in\.mp3/i.test(audioUrl)) return audioUrl;
    return undefined;
  }
  if (audioUrls?.us) return audioUrls.us;
  if (audioUrl && !/-uk\.mp3|-gb\.mp3|-au\.mp3|-in\.mp3/i.test(audioUrl)) return audioUrl;
  return undefined;
}

function speakChunkSequence(
  chunks: string[],
  targetLang: string,
  rateNum: number,
  voice: SpeechSynthesisVoice | undefined,
  token: number,
  options: SpeakOptions
): void {
  let index = 0;
  let startedAny = false;

  const finishAll = () => {
    if (token !== activePlaybackToken) return;
    clearTimers();
    pausedState = false;
    activePauseHandler?.(false);
    options.onLoadingChange?.(false);
    options.onEnd?.();
  };

  if (typeof window !== 'undefined' && chunks.length > 1) {
    chromeResumeTimer = window.setInterval(() => {
      if (token !== activePlaybackToken) {
        clearTimers();
        return;
      }
      if (!pausedState && window.speechSynthesis.speaking) {
        try {
          window.speechSynthesis.resume();
        } catch {
          // Ignore keep-alive errors
        }
      }
    }, 7500);
  }

  const speakNext = () => {
    if (token !== activePlaybackToken) return;
    if (index >= chunks.length) {
      finishAll();
      return;
    }

    const chunk = chunks[index];
    index += 1;

    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = voice?.lang || targetLang;
    utterance.rate = rateNum;
    utterance.pitch = 1;
    if (voice) {
      utterance.voice = voice;
    }

    let chunkStarted = false;
    const watchdog =
      typeof window !== 'undefined'
        ? window.setTimeout(() => {
            if (!chunkStarted && token === activePlaybackToken && !pausedState) {
              // Ensure loading clears even if browser suppresses speech event
              options.onLoadingChange?.(false);
            }
          }, 1800)
        : null;

    utterance.onstart = () => {
      if (watchdog !== null && typeof window !== 'undefined') window.clearTimeout(watchdog);
      if (token !== activePlaybackToken) return;
      chunkStarted = true;
      if (!startedAny) {
        startedAny = true;
        options.onLoadingChange?.(false);
        options.onStart?.();
      }
    };

    utterance.onend = () => {
      if (watchdog !== null && typeof window !== 'undefined') window.clearTimeout(watchdog);
      if (token !== activePlaybackToken) return;
      speakNext();
    };

    utterance.onerror = () => {
      if (watchdog !== null && typeof window !== 'undefined') window.clearTimeout(watchdog);
      if (token !== activePlaybackToken) return;
      options.onError?.('Unable to play speech voice on this device right now.');
      finishAll();
    };

    window.speechSynthesis.speak(utterance);
  };

  speakNext();
}

export async function speakText(
  text: string,
  options: SpeakOptions = {}
): Promise<SpeakResult> {
  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) {
    options.onEnd?.();
    return { supported: false, source: 'unavailable', message: 'No text provided for pronunciation.' };
  }

  stopSpeaking();
  const token = activePlaybackToken;
  activePauseHandler = options.onPauseChange;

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
    const rateNum =
      typeof options.rate === 'number'
        ? options.rate
        : options.rate === 'slow'
          ? 0.68
          : 0.96;

    // Crucial fix: always await voiceschanged before selecting accent voice!
    const voices = await loadEnglishVoices();
    if (token !== activePlaybackToken) {
      return { supported: true, source: 'synthesized_tts' };
    }

    const { voice, exactMatch } = selectPreferredVoice(voices, targetLang, options.voiceURI);
    const chunks = splitTextIntoSpeechChunks(cleanText, 170);

    const accentNote =
      !exactMatch && voices.length > 0
        ? `Synthesized voice (${targetLang} accent unavailable in browser; using ${voice?.lang || 'default English'})`
        : `Browser speech synthesis (${voice?.name ? voice.name.replace(/Google |Microsoft |Apple /g, '') : targetLang} — not a studio recording)`;

    options.onSourceResolved?.('synthesized_tts', accentNote);

    speakChunkSequence(chunks, targetLang, rateNum, voice, token, options);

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

async function tryPlayAudioUrl(
  url: string,
  rate: 'slow' | 'normal' | number | undefined,
  token: number,
  onEnded: () => void,
  onStart: () => void,
  onFallback: () => void
): Promise<boolean> {
  if (typeof Audio === 'undefined') return false;
  try {
    const audio = new Audio(url);
    audio.playbackRate = rate === 'slow' ? 0.72 : typeof rate === 'number' ? rate : 1;
    activeAudioElement = audio;
    audio.onended = () => {
      if (token !== activePlaybackToken) return;
      activeAudioElement = null;
      pausedState = false;
      activePauseHandler?.(false);
      onEnded();
    };
    audio.onerror = () => {
      if (token !== activePlaybackToken) return;
      activeAudioElement = null;
      pausedState = false;
      onFallback();
    };
    await audio.play();
    if (token === activePlaybackToken) {
      onStart();
    }
    return true;
  } catch {
    if (token === activePlaybackToken) {
      activeAudioElement = null;
    }
    return false;
  }
}

export async function playAudioOrSpeak(
  text: string,
  audioUrl?: string,
  options: SpeakOptions = {}
): Promise<SpeakResult> {
  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) {
    options.onEnd?.();
    return { supported: false, source: 'unavailable', message: 'No word selected to pronounce.' };
  }

  stopSpeaking();
  const token = activePlaybackToken;
  activePauseHandler = options.onPauseChange;

  const accent = options.accent || 'en-US';
  const matchedRecordingUrl = !options.voiceURI
    ? resolveDictionaryAudioForAccent(accent, audioUrl, options.audioUrls)
    : undefined;

  if (matchedRecordingUrl) {
    options.onLoadingChange?.(true);
    const ok = await tryPlayAudioUrl(
      matchedRecordingUrl,
      options.rate,
      token,
      () => {
        options.onLoadingChange?.(false);
        options.onEnd?.();
      },
      () => {
        options.onSourceResolved?.('verified_dictionary', `Verified dictionary audio (${accent})`);
        options.onLoadingChange?.(false);
        options.onStart?.();
      },
      () => {
        void speakText(cleanText, options);
      }
    );
    if (ok) {
      return {
        supported: true,
        source: 'verified_dictionary',
        message: `Verified dictionary audio (${accent})`,
      };
    }
  }

  // Wait for voices first so we know whether an exact accent voice exists locally
  const voices = await loadEnglishVoices();
  if (token !== activePlaybackToken) {
    return { supported: true, source: 'synthesized_tts' };
  }
  const { exactMatch } = selectPreferredVoice(voices, accent, options.voiceURI);

  // Use server Gemini TTS when requested or when the requested accent has no exact local voice
  const shouldTryServer =
    cleanText.length <= 580 &&
    !options.voiceURI &&
    (options.tryServerTts === true || (options.tryServerTts !== false && !exactMatch));

  if (shouldTryServer) {
    try {
      options.onLoadingChange?.(true);
      const res = await fetch('/api/pronunciation/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, accent }),
      });
      if (res.ok && token === activePlaybackToken) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const ok = await tryPlayAudioUrl(
            `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`,
            options.rate,
            token,
            () => {
              options.onLoadingChange?.(false);
              options.onEnd?.();
            },
            () => {
              const note = `AI synthesized voice (${accent} — not a dictionary recording)`;
              options.onSourceResolved?.('server_ai_tts', note);
              options.onLoadingChange?.(false);
              options.onStart?.();
            },
            () => {
              void speakText(cleanText, options);
            }
          );
          if (ok) {
            const note = `AI synthesized voice (${accent} — not a dictionary recording)`;
            return { supported: true, source: 'server_ai_tts', message: note };
          }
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
): Promise<SpeakResult> {
  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) {
    options.onEnd?.();
    return { supported: false, source: 'unavailable', message: 'No word selected to pronounce.' };
  }

  return playAudioOrSpeak(cleanText, audioUrl, {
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
