import { memo, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Loader2, Mic, MicOff, RotateCcw, Square } from 'lucide-react';
import { useSiteLocale } from '../data/siteLocale';
import {
  formatRecordingTime,
  getVoiceMicLabels,
  normalizeRecordedMimeType,
} from '../utils/voiceLabels';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      if (!base64) {
        reject(new Error('Empty audio payload'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read audio'));
    reader.readAsDataURL(blob);
  });
}

interface VoiceMicButtonProps {
  disabled?: boolean;
  onInterimText?: (text: string) => void;
  onFinalText: (text: string) => void;
  onError?: (message: string | null) => void;
  onPermissionDeniedChange?: (denied: boolean) => void;
  retryRef?: MutableRefObject<(() => void) | null>;
  compact?: boolean;
}

type MicPhase = 'idle' | 'listening' | 'transcribing';

export const MicErrorNotice = memo(function MicErrorNotice({
  error,
  isPermissionDenied,
  onRetry,
}: {
  error: string | null;
  isPermissionDenied: boolean;
  onRetry?: () => void;
}) {
  const locale = useSiteLocale();
  const labels = getVoiceMicLabels(locale.key);

  if (!error) return null;

  if (!isPermissionDenied) {
    return (
      <p className="px-1 text-xs font-bold text-rose-600" role="alert">
        {error}
      </p>
    );
  }

  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50/90 p-3 text-xs leading-relaxed text-rose-950"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <MicOff className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <div className="min-w-0 space-y-1">
            <p className="font-extrabold text-rose-900">{labels.permissionResetTitle}</p>
            <p className="text-rose-800">{labels.permissionResetNote}</p>
            <ol className="list-decimal space-y-0.5 ps-4 font-semibold text-rose-900">
              <li>{labels.permissionResetSteps[0]}</li>
              <li>{labels.permissionResetSteps[1]}</li>
            </ol>
          </div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3 py-2 text-xs font-extrabold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6870] sm:w-auto sm:py-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{labels.tryAgainLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
});

export const VoiceMicButton = memo(function VoiceMicButton({
  disabled = false,
  onInterimText,
  onFinalText,
  onError,
  onPermissionDeniedChange,
  retryRef,
  compact = false,
}: VoiceMicButtonProps) {
  const locale = useSiteLocale();
  const labels = getVoiceMicLabels(locale.key);

  const [phase, setPhase] = useState<MicPhase>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speechHadFinalRef = useRef(false);
  const userStoppedRef = useRef(false);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onErrorRef = useRef(onError);
  const onPermissionDeniedRef = useRef(onPermissionDeniedChange);
  onErrorRef.current = onError;
  onPermissionDeniedRef.current = onPermissionDeniedChange;

  function clearTimers() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  }

  function releaseMediaStream() {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  }

  function cleanupAll() {
    clearTimers();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore cleanup errors
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore cleanup errors
      }
    }
    mediaRecorderRef.current = null;
    releaseMediaStream();
  }

  useEffect(() => {
    let active = true;
    let permStatus: PermissionStatus | null = null;
    const handlePermChange = () => {
      if (!active || !permStatus) return;
      if (permStatus.state === 'granted' || permStatus.state === 'prompt') {
        onPermissionDeniedRef.current?.(false);
        onErrorRef.current?.(null);
      }
    };

    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          if (!active) return;
          permStatus = status;
          status.addEventListener?.('change', handlePermChange);
        })
        .catch(() => {
          // Permissions API may be unavailable or restricted in some browsers/iframes
        });
    }

    return () => {
      active = false;
      permStatus?.removeEventListener?.('change', handlePermChange);
      userStoppedRef.current = true;
      cleanupAll();
    };
  }, []);

  async function transcribeWithServer(blob: Blob, mimeType: string) {
    setPhase('transcribing');
    try {
      const audioBase64 = await blobToBase64(blob);
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType,
          lang: locale.lang,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        text?: string;
        error?: string;
      };
      if (!response.ok) {
        onError?.(data.error || labels.failed);
        return;
      }
      const clean = (data.text ?? '').trim();
      if (!clean) {
        onError?.(labels.noSpeech);
        return;
      }
      onError?.(null);
      onFinalText(clean);
    } catch {
      onError?.(labels.failed);
    } finally {
      setPhase('idle');
      setElapsedSec(0);
    }
  }

  async function startMediaRecorderFallback() {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setPhase('idle');
      onError?.(labels.unsupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const supportedType = preferredTypes.find((t) =>
        typeof MediaRecorder.isTypeSupported === 'function'
          ? MediaRecorder.isTypeSupported(t)
          : false
      );

      const recorder = supportedType
        ? new MediaRecorder(stream, { mimeType: supportedType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        clearTimers();
        releaseMediaStream();
        const mimeType = normalizeRecordedMimeType(recorder.mimeType || supportedType);
        const recordedBlob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        mediaRecorderRef.current = null;
        if (recordedBlob.size < 400) {
          setPhase('idle');
          setElapsedSec(0);
          onError?.(labels.noSpeech);
          return;
        }
        void transcribeWithServer(recordedBlob, mimeType);
      };

      recorder.onerror = () => {
        clearTimers();
        releaseMediaStream();
        mediaRecorderRef.current = null;
        setPhase('idle');
        setElapsedSec(0);
        onError?.(labels.failed);
      };

      onError?.(null);
      setElapsedSec(0);
      setPhase('listening');
      recorder.start();

      timerRef.current = setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);

      // Cap single voice note at 30 seconds to keep transcription instant and small
      autoStopTimerRef.current = setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 30000);
    } catch (err) {
      releaseMediaStream();
      setPhase('idle');
      setElapsedSec(0);
      const errName = (err as { name?: string })?.name ?? '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        onPermissionDeniedChange?.(true);
        onError?.(labels.permissionDenied);
      } else {
        onPermissionDeniedChange?.(false);
        onError?.(labels.failed);
      }
    }
  }

  function startListening() {
    if (disabled || phase !== 'idle') return;
    onError?.(null);
    onPermissionDeniedChange?.(false);
    userStoppedRef.current = false;
    speechHadFinalRef.current = false;

    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      void startMediaRecorderFallback();
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = locale.lang || 'ar-EG';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognitionRef.current = recognition;

      let latestCombined = '';

      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalText += text + ' ';
          } else {
            interim += text;
          }
        }
        latestCombined = `${finalText}${interim}`.trim();
        if (finalText.trim()) {
          speechHadFinalRef.current = true;
        }
        if (latestCombined) {
          onInterimText?.(latestCombined);
        }
      };

      recognition.onerror = (event) => {
        clearTimers();
        recognitionRef.current = null;
        if (userStoppedRef.current) {
          setPhase('idle');
          setElapsedSec(0);
          return;
        }
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          setPhase('idle');
          setElapsedSec(0);
          if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
            navigator.permissions
              .query({ name: 'microphone' as PermissionName })
              .then((status) => {
                if (status.state === 'prompt' || status.state === 'granted') {
                  void startMediaRecorderFallback();
                } else {
                  onPermissionDeniedChange?.(true);
                  onError?.(labels.permissionDenied);
                }
              })
              .catch(() => {
                onPermissionDeniedChange?.(true);
                onError?.(labels.permissionDenied);
              });
          } else {
            onPermissionDeniedChange?.(true);
            onError?.(labels.permissionDenied);
          }
          return;
        }
        if (event.error === 'no-speech') {
          setPhase('idle');
          setElapsedSec(0);
          onPermissionDeniedChange?.(false);
          onError?.(labels.noSpeech);
          return;
        }
        // Any browser/network/service hiccup in SpeechRecognition falls back to MediaRecorder + Gemini transcription
        void startMediaRecorderFallback();
      };

      recognition.onend = () => {
        clearTimers();
        recognitionRef.current = null;
        setPhase('idle');
        setElapsedSec(0);
        if (latestCombined.trim()) {
          onFinalText(latestCombined.trim());
        } else if (!userStoppedRef.current && !speechHadFinalRef.current) {
          // Silent no-op if ended cleanly without transcript
        }
      };

      setElapsedSec(0);
      setPhase('listening');
      timerRef.current = setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);
      recognition.start();
    } catch {
      recognitionRef.current = null;
      clearTimers();
      void startMediaRecorderFallback();
    }
  }

  function stopListening() {
    userStoppedRef.current = true;
    clearTimers();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        setPhase('idle');
        setElapsedSec(0);
      }
      return;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        releaseMediaStream();
        setPhase('idle');
        setElapsedSec(0);
      }
      return;
    }
    setPhase('idle');
    setElapsedSec(0);
  }

  if (retryRef) {
    retryRef.current = () => {
      if (disabled || phase !== 'idle') return;
      onError?.(null);
      onPermissionDeniedChange?.(false);
      userStoppedRef.current = false;
      speechHadFinalRef.current = false;
      void startMediaRecorderFallback();
    };
  }

  const isListening = phase === 'listening';
  const isTranscribing = phase === 'transcribing';

  const buttonTitle = isTranscribing
    ? labels.transcribingLabel
    : isListening
      ? labels.stopLabel
      : labels.startLabel;

  return (
    <button
      type="button"
      disabled={disabled || isTranscribing}
      onClick={isListening ? stopListening : startListening}
      aria-label={buttonTitle}
      aria-pressed={isListening}
      title={buttonTitle}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6870] disabled:opacity-45 ${
        compact ? 'px-3 py-2.5 text-xs' : 'px-3.5 py-3 text-xs'
      } ${
        isListening
          ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
          : isTranscribing
            ? 'border-[#0E6870]/30 bg-[#F0F4F4] text-[#0E6870]'
            : 'border-[#DCE1DE] bg-[#F7F6F2] text-[#0E6870] hover:border-[#0E6870]/45 hover:bg-[#F0F4F4]'
      }`}
    >
      {isTranscribing ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span className="hidden sm:inline">{labels.transcribingLabel}</span>
        </>
      ) : isListening ? (
        <>
          <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
          </span>
          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span className="tabular-nums">{formatRecordingTime(elapsedSec)}</span>
        </>
      ) : (
        <Mic className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
});
