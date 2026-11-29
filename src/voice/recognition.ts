export interface SpeechSupportInfo {
  recognitionSupported: boolean;
  synthesisSupported: boolean;
  isChromeLike: boolean;
}

export interface RecognitionCallbacks {
  onResult: (transcript: string, isFinal: boolean, confidence: number) => void;
  onError: (reason: string) => void;
  onEnd: () => void;
  onSilenceTimeout?: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function detectSpeechSupport(): SpeechSupportInfo {
  if (typeof window === 'undefined') {
    return { recognitionSupported: false, synthesisSupported: false, isChromeLike: false };
  }
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isChromeLike = /Chrome|Chromium|Edg/i.test(ua);
  return {
    recognitionSupported: Boolean(getRecognitionCtor()),
    synthesisSupported: 'speechSynthesis' in window,
    isChromeLike,
  };
}

/**
 * Starts Web Speech API recognition with silence timer (NFR2: >8s -> "I am still here").
 * Returns a stop() function.
 */
export function startSpeechRecognition(
  lang: string,
  callbacks: RecognitionCallbacks,
  options: { continuous?: boolean; silenceMs?: number } = {}
): () => void {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    callbacks.onError('Speech recognition is not supported in this browser.');
    return () => {};
  }

  const recognition = new Ctor();
  recognition.lang = lang;
  recognition.continuous = options.continuous ?? true;
  recognition.interimResults = true;

  let silenceTimer: ReturnType<typeof setTimeout> | null = null;
  const silenceMs = options.silenceMs ?? 8000;

  const resetSilence = () => {
    if (silenceTimer) clearTimeout(silenceTimer);
    if (callbacks.onSilenceTimeout) {
      silenceTimer = setTimeout(() => {
        callbacks.onSilenceTimeout?.();
      }, silenceMs);
    }
  };

  resetSilence();

  recognition.onresult = (event) => {
    resetSilence();
    let finalChunk = '';
    let interimChunk = '';
    let confidence = 0.85;

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const alt = result[0];
      if (!alt) continue;
      if (typeof alt.confidence === 'number' && alt.confidence > 0) {
        confidence = alt.confidence;
      }
      if (result.isFinal) {
        finalChunk += alt.transcript + ' ';
      } else {
        interimChunk += alt.transcript + ' ';
      }
    }

    if (finalChunk.trim()) {
      callbacks.onResult(finalChunk.trim(), true, confidence);
    } else if (interimChunk.trim()) {
      callbacks.onResult(interimChunk.trim(), false, confidence);
    }
  };

  recognition.onerror = (ev) => {
    if (silenceTimer) clearTimeout(silenceTimer);
    const code = ev.error || 'unknown';
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      callbacks.onError('Microphone permission was denied. You can type your details below.');
    } else if (code === 'network') {
      callbacks.onError(
        'Browser speech service is blocked or offline (Brave blocks Google Speech API). Use Google Chrome for live voice, or type / pick a Sample below.'
      );
    } else if (code === 'audio-capture') {
      callbacks.onError('No microphone was found. You can type your details or use a Sample below.');
    } else if (code === 'no-speech') {
      callbacks.onError('No speech detected. Try speaking closer or type below.');
    } else {
      callbacks.onError(`Speech error (${code}). You can type your details below.`);
    }
  };

  recognition.onend = () => {
    if (silenceTimer) clearTimeout(silenceTimer);
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch (err) {
    if (silenceTimer) clearTimeout(silenceTimer);
    callbacks.onError(err instanceof Error ? err.message : 'Could not start microphone.');
  }

  return () => {
    if (silenceTimer) clearTimeout(silenceTimer);
    try {
      recognition.stop();
    } catch {
      // ignore already stopped
    }
  };
}

