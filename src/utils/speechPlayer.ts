import {
  encodePcm24kMonoToWav,
  type SpeechDialect,
  type SpeechMode,
} from './ttsVocalizer';

export type { SpeechDialect, SpeechMode };

let sharedAudioCtx: AudioContext | null = null;
const activeSourceNodes = new Set<AudioBufferSourceNode>();
let activeAudioEl: HTMLAudioElement | null = null;
let activeFetchController: AbortController | null = null;
let activePlaybackToken = 0;
let activeFetchTimestamp = 0;
let activeFetchKey: string | null = null;
let pendingUserSpeeches = 0;
let unlockListenersInstalled = false;
const stopListeners = new Set<() => void>();

const audioByteCache = new Map<string, ArrayBuffer>();
const inflightRequests = new Map<string, Promise<ArrayBuffer | null>>();

const CACHE_STORAGE_NAME = 'shantet-masr-tts-audio-v7';

export function subscribeSpeechStopped(listener: () => void): () => void {
  stopListeners.add(listener);
  return () => {
    stopListeners.delete(listener);
  };
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (sharedAudioCtx && sharedAudioCtx.state !== 'closed') {
    return sharedAudioCtx;
  }
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  try {
    sharedAudioCtx = new Ctx();
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Synchronously unlocks the shared Web Audio API context inside any user click/tap
 * so audio remains playable even after async /api/tts fetches or timed video scene advances.
 */
export function unlockSpeechAudio(): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const silentBuffer = ctx.createBuffer(1, 1, 22050);
    const silentSrc = ctx.createBufferSource();
    silentSrc.buffer = silentBuffer;
    silentSrc.connect(ctx.destination);
    silentSrc.start(0);
  } catch {
    // Ignore unlock failures on restricted environments
  }
}

function ensureGlobalUnlockListeners(): void {
  if (typeof window === 'undefined' || unlockListenersInstalled) return;
  unlockListenersInstalled = true;
  const handleUnlock = () => {
    unlockSpeechAudio();
  };
  window.addEventListener('pointerdown', handleUnlock, { capture: true, passive: true });
  window.addEventListener('touchstart', handleUnlock, { capture: true, passive: true });
  window.addEventListener('keydown', handleUnlock, { capture: true, passive: true });
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        window.speechSynthesis.getVoices();
      });
    } catch {
      // Ignore voice preload issues
    }
  }
}

if (typeof window !== 'undefined') {
  ensureGlobalUnlockListeners();
}

function buildCacheKey(
  dialect: SpeechDialect,
  text: string,
  mode: SpeechMode = 'phrase',
  lang?: string
): string {
  return `${mode}:${dialect}:${lang || ''}:${text.trim()}`;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const bytes = base64ToUint8Array(base64);
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return copy.buffer;
}

async function readFromBrowserCache(cacheKey: string): Promise<ArrayBuffer | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(CACHE_STORAGE_NAME);
    const match = await cache.match(`/_tts_cache/${encodeURIComponent(cacheKey)}`);
    if (!match) return null;
    const buffer = await match.arrayBuffer();
    if (!buffer || buffer.byteLength === 0) return null;
    return buffer;
  } catch {
    return null;
  }
}

async function writeToBrowserCache(
  cacheKey: string,
  buffer: ArrayBuffer,
  mimeType: string
): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(CACHE_STORAGE_NAME);
    await cache.put(
      `/_tts_cache/${encodeURIComponent(cacheKey)}`,
      new Response(buffer.slice(0), {
        headers: { 'Content-Type': mimeType || 'audio/wav' },
      })
    );
  } catch {
    // Ignore storage quota or Cache API restrictions
  }
}

function storeInMemoryCache(cacheKey: string, buffer: ArrayBuffer): void {
  if (audioByteCache.size >= 160 && !audioByteCache.has(cacheKey)) {
    const oldestKey = audioByteCache.keys().next().value;
    if (oldestKey) {
      audioByteCache.delete(oldestKey);
    }
  }
  audioByteCache.set(cacheKey, buffer);
}

async function fetchTtsArrayBuffer(
  cleanText: string,
  dialect: SpeechDialect,
  mode: SpeechMode = 'phrase',
  lang?: string
): Promise<ArrayBuffer | null> {
  const cacheKey = buildCacheKey(dialect, cleanText, mode, lang);

  const memHit = audioByteCache.get(cacheKey);
  if (memHit) return memHit;

  const browserCached = await readFromBrowserCache(cacheKey);
  if (browserCached) {
    storeInMemoryCache(cacheKey, browserCached);
    return browserCached;
  }

  const inflight = inflightRequests.get(cacheKey);
  if (inflight) {
    return inflight;
  }

  const task = (async (): Promise<ArrayBuffer | null> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ text: cleanText, dialect, mode, ...(lang ? { lang } : {}) }),
      });
      clearTimeout(timer);

      if (!response.ok) return null;
      const data = (await response.json()) as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (!data.audioBase64) return null;

      const mime = data.mimeType || 'audio/wav';
      const buffer = base64ToArrayBuffer(data.audioBase64);
      storeInMemoryCache(cacheKey, buffer);
      void writeToBrowserCache(cacheKey, buffer, mime);
      return buffer;
    } catch {
      clearTimeout(timer);
      return null;
    } finally {
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, task);
  return task;
}

/**
 * Immediately cancels ALL active speech playback, aborts in-flight TTS streams/fetches,
 * stops all scheduled AudioBufferSourceNodes, and bumps the monotonic token so delayed
 * responses from previous clicks or tabs can NEVER play later.
 */
export function stopSpeechPlayback(): void {
  activePlaybackToken += 1;
  activeFetchKey = null;
  activeFetchTimestamp = 0;

  if (activeFetchController) {
    try {
      activeFetchController.abort();
    } catch {
      // Ignore abort errors
    }
    activeFetchController = null;
  }

  for (const node of Array.from(activeSourceNodes)) {
    try {
      node.onended = null;
      node.stop();
      node.disconnect();
    } catch {
      // Ignore stop errors
    }
  }
  activeSourceNodes.clear();

  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.src = '';
    } catch {
      // Ignore audio element cleanup errors
    }
    activeAudioEl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }

  for (const listener of Array.from(stopListeners)) {
    try {
      listener();
    } catch {
      // Ignore listener errors
    }
  }
}

async function playWithWebAudio(buffer: ArrayBuffer, token: number): Promise<boolean> {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return false;

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (token !== activePlaybackToken) return true;

    const decoded = await ctx.decodeAudioData(buffer.slice(0));
    if (token !== activePlaybackToken) return true;

    return await new Promise<boolean>((resolve) => {
      try {
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.connect(ctx.destination);
        activeSourceNodes.add(source);

        source.onended = () => {
          activeSourceNodes.delete(source);
          source.onended = null;
          try {
            source.disconnect();
          } catch {
            // Ignore
          }
          resolve(true);
        };
        source.start(0);
      } catch {
        resolve(false);
      }
    });
  } catch {
    return false;
  }
}

async function playWithHtmlAudio(buffer: ArrayBuffer, token: number): Promise<boolean> {
  if (token !== activePlaybackToken) return true;
  const blob = new Blob([buffer], { type: 'audio/wav' });
  const objectUrl = URL.createObjectURL(blob);

  return await new Promise<boolean>((resolve) => {
    if (token !== activePlaybackToken) {
      URL.revokeObjectURL(objectUrl);
      resolve(true);
      return;
    }

    const audio = new Audio(objectUrl);
    activeAudioEl = audio;

    const cleanup = (succeeded: boolean) => {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
      }
      audio.onended = null;
      audio.onerror = null;
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // Ignore revoke errors
      }
      resolve(succeeded);
    };

    audio.onended = () => cleanup(true);
    audio.onerror = () => cleanup(false);
    audio.play().catch(() => cleanup(false));
  });
}

async function playCachedBuffer(buffer: ArrayBuffer, token: number): Promise<boolean> {
  let played = await playWithWebAudio(buffer, token);
  if (!played && token === activePlaybackToken) {
    played = await playWithHtmlAudio(buffer, token);
  }
  return played;
}

/**
 * Streams 24kHz mono 16-bit PCM chunks from /api/tts-stream through a 450ms jitter buffer
 * and schedules large contiguous blocks onto the Web Audio API AudioContext with zero clicks.
 */
async function streamAndPlayPcm(
  cleanText: string,
  dialect: SpeechDialect,
  mode: SpeechMode,
  token: number,
  signal: AbortSignal,
  lang?: string
): Promise<'played' | 'cancelled' | 'failed'> {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return 'failed';

  const cacheKey = buildCacheKey(dialect, cleanText, mode, lang);
  const response = await fetch('/api/tts-stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    signal,
    body: JSON.stringify({ text: cleanText, dialect, mode, ...(lang ? { lang } : {}) }),
  });

  if (token !== activePlaybackToken || signal.aborted) return 'cancelled';
  if (!response.ok || !response.body) return 'failed';

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Continue cleanly
    }
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let sseBuffer = '';
  const allPcmChunks: Uint8Array[] = [];
  let pendingQueue: Uint8Array[] = [];
  let pendingBytes = 0;
  let leftoverByte: number | null = null;
  let nextStartTime = 0;
  let lastEndPromise: Promise<void> = Promise.resolve();
  let scheduledAnyAudio = false;
  let cachedWavPlayed = false;

  // Low initial pre-buffer (~200ms @ 24kHz 16-bit mono) so short French/Arabic phrases start crisply without clipping
  const INITIAL_JITTER_BYTES = 9600;
  const STEADY_FLUSH_BYTES = 19200; // ~400ms per WebAudio buffer block for silky storytelling

  const mergePendingAndFlush = (force: boolean) => {
    if (token !== activePlaybackToken || signal.aborted) return;
    const threshold = scheduledAnyAudio ? STEADY_FLUSH_BYTES : INITIAL_JITTER_BYTES;
    if (!force && pendingBytes < threshold) return;
    if (pendingBytes < 2) return;

    const usableBytes = pendingBytes - (pendingBytes % 2);
    const merged = new Uint8Array(usableBytes);
    let offset = 0;
    const remainder: Uint8Array[] = [];
    let remBytes = 0;

    for (const chunk of pendingQueue) {
      if (offset >= usableBytes) {
        remainder.push(chunk);
        remBytes += chunk.byteLength;
      } else if (offset + chunk.byteLength <= usableBytes) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      } else {
        const take = usableBytes - offset;
        merged.set(chunk.subarray(0, take), offset);
        offset += take;
        const tail = chunk.subarray(take);
        remainder.push(tail);
        remBytes += tail.byteLength;
      }
    }

    pendingQueue = remainder;
    pendingBytes = remBytes;

    const sampleCount = Math.floor(merged.byteLength / 2);
    if (sampleCount <= 0) return;

    const audioBuffer = ctx.createBuffer(1, sampleCount, 24000);
    const channel = audioBuffer.getChannelData(0);
    const view = new DataView(merged.buffer, merged.byteOffset, merged.byteLength);
    for (let i = 0; i < sampleCount; i++) {
      channel[i] = Math.max(-1, Math.min(1, view.getInt16(i * 2, true) / 32768));
    }

    // Apply tiny 2ms edge fade only at stream start or after an underrun gap so zero clicks occur
    const isFreshStart = !scheduledAnyAudio || ctx.currentTime + 0.015 > nextStartTime;
    const startTime = isFreshStart ? ctx.currentTime + 0.05 : nextStartTime;
    if (isFreshStart) {
      const fadeSamples = Math.min(48, Math.floor(sampleCount / 4));
      for (let i = 0; i < fadeSamples; i++) {
        channel[i] *= i / fadeSamples;
      }
    }
    if (force) {
      const fadeOutSamples = Math.min(72, Math.floor(sampleCount / 4));
      for (let i = 0; i < fadeOutSamples; i++) {
        channel[sampleCount - 1 - i] *= i / fadeOutSamples;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    activeSourceNodes.add(source);

    nextStartTime = startTime + audioBuffer.duration;
    scheduledAnyAudio = true;

    lastEndPromise = new Promise<void>((resolve) => {
      source.onended = () => {
        activeSourceNodes.delete(source);
        source.onended = null;
        try {
          source.disconnect();
        } catch {
          // Ignore
        }
        resolve();
      };
    });

    source.start(startTime);
  };

  const pushPcmBytes = (rawBytes: Uint8Array) => {
    if (rawBytes.byteLength === 0) return;
    let aligned = rawBytes;
    if (leftoverByte !== null) {
      aligned = new Uint8Array(1 + rawBytes.byteLength);
      aligned[0] = leftoverByte;
      aligned.set(rawBytes, 1);
      leftoverByte = null;
    }
    if (aligned.byteLength % 2 === 1) {
      leftoverByte = aligned[aligned.byteLength - 1];
      aligned = aligned.subarray(0, aligned.byteLength - 1);
    }
    if (aligned.byteLength === 0) return;

    allPcmChunks.push(aligned);
    pendingQueue.push(aligned);
    pendingBytes += aligned.byteLength;
    mergePendingAndFlush(false);
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (token !== activePlaybackToken || signal.aborted) return 'cancelled';

      sseBuffer += decoder.decode(value, { stream: true });
      const frames = sseBuffer.split('\n\n');
      sseBuffer = frames.pop() ?? '';

      for (const frame of frames) {
        const line = frame.split('\n').find((l) => l.startsWith('data:'));
        if (!line) continue;
        let payload: { wav?: string; pcm?: string; done?: boolean; error?: string };
        try {
          payload = JSON.parse(line.slice(5).trim()) as typeof payload;
        } catch {
          continue;
        }

        if (payload.error) {
          mergePendingAndFlush(true);
          if (!scheduledAnyAudio) return 'failed';
          break;
        }

        if (payload.wav) {
          const wavBuf = base64ToArrayBuffer(payload.wav);
          storeInMemoryCache(cacheKey, wavBuf);
          void writeToBrowserCache(cacheKey, wavBuf, 'audio/wav');
          const ok = await playCachedBuffer(wavBuf, token);
          cachedWavPlayed = ok;
          return token !== activePlaybackToken ? 'cancelled' : ok ? 'played' : 'failed';
        }

        if (payload.pcm) {
          const bytes = base64ToUint8Array(payload.pcm);
          pushPcmBytes(bytes);
        }

        if (payload.done) {
          mergePendingAndFlush(true);
        }
      }
    }
  } catch {
    if (token !== activePlaybackToken || signal.aborted) return 'cancelled';
    mergePendingAndFlush(true);
    if (!scheduledAnyAudio && !cachedWavPlayed) return 'failed';
  }

  if (token !== activePlaybackToken || signal.aborted) return 'cancelled';

  mergePendingAndFlush(true);

  if (allPcmChunks.length > 0) {
    const fullWavBytes = encodePcm24kMonoToWav(allPcmChunks);
    const wavCopy = new Uint8Array(fullWavBytes.length);
    wavCopy.set(fullWavBytes);
    storeInMemoryCache(cacheKey, wavCopy.buffer);
    void writeToBrowserCache(cacheKey, wavCopy.buffer, 'audio/wav');
  }

  if (scheduledAnyAudio) {
    await lastEndPromise;
    return token === activePlaybackToken ? 'played' : 'cancelled';
  }

  return cachedWavPlayed ? 'played' : 'failed';
}

function pickFallbackVoice(dialect: SpeechDialect, lang?: string): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    if (dialect === 'intl') {
      const normalized = (lang || '').trim().toLowerCase();
      if (!normalized) return null;
      const base = normalized.split('-')[0];
      return (
        voices.find((v) => v.lang.toLowerCase() === normalized) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(base)) ||
        null
      );
    }

    if (dialect === 'en') {
      const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
      if (!enVoices.length) return null;
      return (
        enVoices.find((v) => v.lang.toLowerCase() === 'en-us') ||
        enVoices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
        enVoices[0]
      );
    }

    const arVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ar'));
    if (!arVoices.length) return null;

    const preferredMaleNames = ['hamed', 'naayf', 'shakir', 'maged', 'tarik', 'male'];
    const targetPrefix = dialect === 'sa' ? 'ar-sa' : 'ar-eg';

    return (
      arVoices.find(
        (v) =>
          v.lang.toLowerCase().startsWith(targetPrefix) &&
          preferredMaleNames.some((n) => v.name.toLowerCase().includes(n))
      ) ||
      arVoices.find((v) =>
        preferredMaleNames.some((n) => v.name.toLowerCase().includes(n))
      ) ||
      arVoices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix)) ||
      arVoices[0]
    );
  } catch {
    return null;
  }
}

export function prefetchDialectPhrase(params: {
  text: string;
  dialect: SpeechDialect;
  mode?: SpeechMode;
  lang?: string;
}): void {
  if (typeof window === 'undefined' || pendingUserSpeeches > 0) return;
  const cleanText = params.text.trim().slice(0, 480);
  const mode: SpeechMode = params.mode === 'story' ? 'story' : 'phrase';
  if (!cleanText) return;
  const cacheKey = buildCacheKey(params.dialect, cleanText, mode, params.lang);
  if (audioByteCache.has(cacheKey) || inflightRequests.has(cacheKey)) return;
  void fetchTtsArrayBuffer(cleanText, params.dialect, mode, params.lang);
}

export async function prefetchDialectBatch(
  items: Array<{ text: string; dialect: SpeechDialect; mode?: SpeechMode; lang?: string }>,
  concurrency = 1
): Promise<void> {
  if (typeof window === 'undefined') return;
  const queue = items
    .map((item) => ({
      text: item.text.trim().slice(0, 480),
      dialect: item.dialect,
      mode: (item.mode === 'story' ? 'story' : 'phrase') as SpeechMode,
      lang: item.lang,
    }))
    .filter((item) => {
      if (!item.text) return false;
      const key = buildCacheKey(item.dialect, item.text, item.mode, item.lang);
      return !audioByteCache.has(key) && !inflightRequests.has(key);
    })
    .slice(0, 4);

  let cursor = 0;
  async function worker() {
    while (cursor < queue.length) {
      while (pendingUserSpeeches > 0) {
        await new Promise((r) => setTimeout(r, 300));
      }
      const current = queue[cursor++];
      if (!current) break;
      await fetchTtsArrayBuffer(current.text, current.dialect, current.mode, current.lang);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, () => worker());
  await Promise.all(workers);
}

export async function speakDialectPhrase(params: {
  text: string;
  dialect: SpeechDialect;
  mode?: SpeechMode;
  lang?: string;
  onFallbackNote?: (note: string) => void;
}): Promise<'api' | 'speech' | 'fallback' | 'cancelled'> {
  ensureGlobalUnlockListeners();
  unlockSpeechAudio();

  const { text, dialect, lang, onFallbackNote } = params;
  const mode: SpeechMode = params.mode === 'story' ? 'story' : 'phrase';
  const cleanText = text.trim().slice(0, 900);
  if (!cleanText) return 'fallback';

  const clickKey = buildCacheKey(dialect, cleanText, mode, lang);
  const now = Date.now();

  // Guard only rapid double-clicks within 300ms; allow intentional replays smoothly
  if (activeFetchKey === clickKey && now - activeFetchTimestamp < 300) {
    return 'cancelled';
  }

  stopSpeechPlayback();

  const myToken = activePlaybackToken;
  const controller = new AbortController();
  activeFetchController = controller;
  activeFetchKey = clickKey;
  activeFetchTimestamp = now;
  pendingUserSpeeches += 1;

  try {
    // 1. Instant local RAM / Browser Cache hit (~5ms)
    const memHit = audioByteCache.get(clickKey);
    if (memHit) {
      const ok = await playCachedBuffer(memHit, myToken);
      if (myToken !== activePlaybackToken) return 'cancelled';
      if (ok) return 'api';
    }

    const browserCached = await readFromBrowserCache(clickKey);
    if (myToken !== activePlaybackToken || controller.signal.aborted) return 'cancelled';
    if (browserCached) {
      storeInMemoryCache(clickKey, browserCached);
      const ok = await playCachedBuffer(browserCached, myToken);
      if (myToken !== activePlaybackToken) return 'cancelled';
      if (ok) return 'api';
    }

    // 2. Real-time streaming PCM TTS via /api/tts-stream
    const streamOutcome = await streamAndPlayPcm(
      cleanText,
      dialect,
      mode,
      myToken,
      controller.signal,
      lang
    );
    if (streamOutcome === 'cancelled' || myToken !== activePlaybackToken) return 'cancelled';
    if (streamOutcome === 'played') return 'api';

    // 3. Fallback to unary /api/tts if streaming fails
    const unaryBuf = await fetchTtsArrayBuffer(cleanText, dialect, mode, lang);
    if (myToken !== activePlaybackToken || controller.signal.aborted) return 'cancelled';
    if (unaryBuf) {
      const ok = await playCachedBuffer(unaryBuf, myToken);
      if (myToken !== activePlaybackToken) return 'cancelled';
      if (ok) return 'api';
    }
  } finally {
    pendingUserSpeeches = Math.max(0, pendingUserSpeeches - 1);
    if (activeFetchController === controller) {
      activeFetchController = null;
    }
    if (activeFetchKey === clickKey) {
      activeFetchKey = null;
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const voices = window.speechSynthesis.getVoices();
    const fallbackVoice = pickFallbackVoice(dialect, lang);
    const targetPrefix =
      dialect === 'intl'
        ? (lang || '').split('-')[0].toLowerCase()
        : dialect === 'en'
          ? 'en'
          : 'ar';
    if (
      voices.length > 0 &&
      targetPrefix &&
      (fallbackVoice || voices.some((v) => v.lang.toLowerCase().startsWith(targetPrefix)))
    ) {
      if (myToken !== activePlaybackToken) return 'cancelled';
      await new Promise<void>((resolve) => {
        try {
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang =
            dialect === 'intl'
              ? lang || 'en-US'
              : dialect === 'en'
                ? 'en-US'
                : dialect === 'sa'
                  ? 'ar-SA'
                  : 'ar-EG';
          if (fallbackVoice) {
            utterance.voice = fallbackVoice;
          }
          utterance.pitch = 0.98;
          utterance.rate =
            dialect === 'intl' ? 0.92 : dialect === 'en' ? 0.95 : dialect === 'sa' ? 0.94 : 0.92;
          utterance.onend = () => resolve();
          utterance.onerror = () => resolve();
          if (myToken !== activePlaybackToken) {
            resolve();
            return;
          }
          window.speechSynthesis.speak(utterance);
        } catch {
          resolve();
        }
      });
      return myToken === activePlaybackToken ? 'speech' : 'cancelled';
    }
  }

  onFallbackNote?.(cleanText);
  return 'fallback';
}

export function cleanEnglishTextForSpeech(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const parenLatinMatches = Array.from(
    trimmed.matchAll(/\(([A-Za-z0-9\s,'".!?/-]+)\)/g)
  ).map((m) => m[1].trim());
  if (parenLatinMatches.length > 0) {
    return parenLatinMatches.join(' ').trim();
  }
  const latinRuns = trimmed.match(/[A-Za-z][A-Za-z0-9\s,'".!?/-]*/g);
  if (latinRuns && latinRuns.length > 0) {
    return latinRuns.join(' ').replace(/\s+/g, ' ').trim();
  }
  return trimmed;
}

export async function speakEnglishPhrase(
  rawText: string,
  onFallbackNote?: (note: string) => void
): Promise<'api' | 'speech' | 'fallback' | 'cancelled'> {
  const cleanEn = cleanEnglishTextForSpeech(rawText) || rawText.trim();
  return speakDialectPhrase({
    text: cleanEn,
    dialect: 'en',
    onFallbackNote,
  });
}

export function sanitizeSpeechChunk(raw: string): string {
  return raw
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^[•\-*]\s+/gm, '')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function splitTextForSpeech(raw: string, maxChunkLen = 280): string[] {
  const clean = sanitizeSpeechChunk(raw);
  if (!clean) return [];
  if (clean.length <= maxChunkLen) return [clean];

  const sentences = clean
    .split(/(?<=[.!?؟。！；;])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!current) {
      if (sentence.length <= maxChunkLen) {
        current = sentence;
      } else {
        // Hard wrap overly long sentence on spaces
        let rest = sentence;
        while (rest.length > maxChunkLen) {
          const cut = rest.lastIndexOf(' ', maxChunkLen);
          const idx = cut > 80 ? cut : maxChunkLen;
          chunks.push(rest.slice(0, idx).trim());
          rest = rest.slice(idx).trim();
        }
        current = rest;
      }
      continue;
    }

    if (current.length + 1 + sentence.length <= maxChunkLen) {
      current = `${current} ${sentence}`;
    } else {
      chunks.push(current);
      current = sentence.length <= maxChunkLen ? sentence : '';
      if (!current) {
        let rest = sentence;
        while (rest.length > maxChunkLen) {
          const cut = rest.lastIndexOf(' ', maxChunkLen);
          const idx = cut > 80 ? cut : maxChunkLen;
          chunks.push(rest.slice(0, idx).trim());
          rest = rest.slice(idx).trim();
        }
        current = rest;
      }
    }
  }

  if (current) chunks.push(current);
  return chunks.slice(0, 6);
}

export async function speakLongText(params: {
  text: string;
  dialect: SpeechDialect;
  mode?: SpeechMode;
  lang?: string;
  onFallbackNote?: (note: string) => void;
}): Promise<'api' | 'speech' | 'fallback' | 'cancelled'> {
  const chunks = splitTextForSpeech(params.text, 280);
  if (chunks.length === 0) return 'fallback';
  if (chunks.length === 1) {
    return speakDialectPhrase({
      text: chunks[0],
      dialect: params.dialect,
      mode: params.mode,
      lang: params.lang,
      onFallbackNote: params.onFallbackNote,
    });
  }

  let lastResult: 'api' | 'speech' | 'fallback' | 'cancelled' = 'api';
  for (let i = 0; i < chunks.length; i++) {
    const res = await speakDialectPhrase({
      text: chunks[i],
      dialect: params.dialect,
      mode: params.mode,
      lang: params.lang,
      onFallbackNote: i === 0 ? params.onFallbackNote : undefined,
    });
    if (res === 'cancelled') return 'cancelled';
    lastResult = res;
  }
  return lastResult;
}

export function extractNativeScriptPhrase(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // If formatted like "كومون سا فا؟ (Comment ça va ?)" or "أوغينكي ديس كا؟ (お元気ですか)",
  // prefer the non-Arabic parenthetical phrase so native TTS pronounces French/Japanese/Chinese/etc. cleanly.
  const parenMatches = Array.from(trimmed.matchAll(/\(([^)]+)\)/g)).map((m) => m[1].trim());
  const nonArabicParen = parenMatches.filter((p) => p && !/[\u0600-\u06FF]/.test(p));
  if (nonArabicParen.length > 0) {
    return nonArabicParen.join(' ').trim();
  }
  // If the string already contains mostly Latin / CJK / Greek / Hangul / Kana script, keep it intact (including apostrophes!)
  const strippedArabic = trimmed
    .replace(/[\u0600-\u06FF]+/g, ' ')
    .replace(/[()؟،]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (strippedArabic.length >= 2) {
    return strippedArabic;
  }
  return trimmed;
}

export async function speakWorldTargetPhrase(params: {
  nativeText: string;
  arabicPronunciation: string;
  speechLang: string;
  onFallbackNote?: (note: string) => void;
}): Promise<'api' | 'speech' | 'fallback' | 'cancelled'> {
  ensureGlobalUnlockListeners();
  unlockSpeechAudio();

  const lang = params.speechLang || 'ar-EG';
  if (lang.toLowerCase().startsWith('ar')) {
    return speakDialectPhrase({
      text: params.arabicPronunciation || params.nativeText,
      dialect: lang.toLowerCase().includes('sa') ? 'sa' : 'eg',
      onFallbackNote: params.onFallbackNote,
    });
  }

  if (lang.toLowerCase().startsWith('en')) {
    const cleanEn = cleanEnglishTextForSpeech(params.nativeText);
    if (cleanEn && /[A-Za-z]/.test(cleanEn)) {
      return speakDialectPhrase({
        text: cleanEn,
        dialect: 'en',
        onFallbackNote: params.onFallbackNote,
      });
    }
  }

  const nativePhrase = extractNativeScriptPhrase(params.nativeText);
  if (nativePhrase) {
    const neuralRes = await speakDialectPhrase({
      text: nativePhrase,
      dialect: 'intl',
      lang,
      onFallbackNote: params.onFallbackNote,
    });
    if (neuralRes === 'api' || neuralRes === 'speech' || neuralRes === 'cancelled') {
      return neuralRes;
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window && (nativePhrase || params.nativeText.trim())) {
    const langPrefix = lang.split('-')[0].toLowerCase();
    const voices = window.speechSynthesis.getVoices();
    const nativeVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (nativeVoice) {
      stopSpeechPlayback();
      const myToken = activePlaybackToken;
      await new Promise<void>((resolve) => {
        try {
          const utterance = new SpeechSynthesisUtterance(nativePhrase || params.nativeText.trim());
          utterance.lang = lang;
          utterance.voice = nativeVoice;
          utterance.rate = 0.92;
          utterance.onend = () => resolve();
          utterance.onerror = () => resolve();
          if (myToken !== activePlaybackToken) {
            resolve();
            return;
          }
          window.speechSynthesis.speak(utterance);
        } catch {
          resolve();
        }
      });
      return myToken === activePlaybackToken ? 'speech' : 'cancelled';
    }
  }

  params.onFallbackNote?.(nativePhrase || params.nativeText.trim());
  return 'fallback';
}
