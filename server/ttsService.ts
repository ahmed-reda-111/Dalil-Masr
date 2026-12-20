import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';
import {
  describeLanguageCode,
  encodePcm24kMonoToWav,
  getTtsVoiceConfig,
  vocalizeArabicForTts,
  type SpeechDialect,
  type SpeechMode,
  type TtsVoiceConfig,
} from '../src/utils/ttsVocalizer.ts';

const TTS_CACHE_VERSION = 'v7';
const TTS_DISK_CACHE_PATH = path.join(os.tmpdir(), 'shantet-masr-tts-flash-v7.json');
const ttsAudioCache = new Map<string, string>();
const inFlightTts = new Map<string, Promise<string>>();

let unaryTtsBlockedUntil = 0;
let activeUserRequests = 0;

try {
  if (fs.existsSync(TTS_DISK_CACHE_PATH)) {
    const raw = JSON.parse(fs.readFileSync(TTS_DISK_CACHE_PATH, 'utf8')) as Record<string, string>;
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'string' && v.length > 0) {
        ttsAudioCache.set(k, v);
      }
    }
  }
} catch {
  // Ignore unreadable disk cache
}

function saveTtsDiskCache() {
  try {
    const entries = Array.from(ttsAudioCache.entries()).slice(-400);
    fs.writeFileSync(TTS_DISK_CACHE_PATH, JSON.stringify(Object.fromEntries(entries)), 'utf8');
  } catch {
    // Ignore disk cache write errors
  }
}

function setTtsCacheEntry(cacheKey: string, wavBase64: string) {
  if (ttsAudioCache.size > 400 && !ttsAudioCache.has(cacheKey)) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(cacheKey, wavBase64);
  saveTtsDiskCache();
}

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const status = (err as { status?: number }).status;
  const msg = String((err as { message?: string }).message ?? '').toLowerCase();
  return (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('rate limit') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota')
  );
}

/**
 * Primary engine: dedicated verbatim TTS model (gemini-3.8-flash-lite-tts on v1beta).
 * Never answers questions, never refuses, never adds conversational filler, and reads
 * French, Arabic (Egyptian/Saudi), English, Chinese, and world languages accurately.
 */
async function synthesizeWithFastUnaryTts(
  audioAi: GoogleGenAI,
  vocalizedText: string,
  dialect: SpeechDialect,
  mode: SpeechMode,
  targetLang?: string
): Promise<string | undefined> {
  if (Date.now() < unaryTtsBlockedUntil) {
    return undefined;
  }

  const style =
    dialect === 'intl'
      ? `Crisp, warm, natural native ${describeLanguageCode(targetLang)} speaker reading verbatim with authentic pronunciation.`
      : dialect === 'en'
        ? mode === 'story'
          ? 'Warm, friendly native American English storyteller reading clearly and smoothly.'
          : 'Crisp, warm, natural native American English speaker reading verbatim.'
        : mode === 'story'
          ? dialect === 'sa'
            ? 'Warm, expressive natural Saudi Arabic narrator reading smoothly with clear articulation.'
            : 'Warm, expressive natural Egyptian Arabic narrator reading smoothly with clear articulation.'
          : dialect === 'sa'
            ? 'Crisp, clear native Saudi Arabic speaker reading verbatim.'
            : 'Crisp, clear native Egyptian Cairo Arabic speaker reading verbatim.';

  const speechLangCode =
    dialect === 'intl' && targetLang
      ? targetLang
      : dialect === 'en'
        ? 'en-US'
        : dialect === 'sa'
          ? 'ar-SA'
          : 'ar-EG';

  const abortController = new AbortController();
  const timeoutMs = mode === 'story' || vocalizedText.length > 160 ? 20000 : 12000;
  const timeoutTimer = setTimeout(() => abortController.abort(), timeoutMs);

  try {
    const interaction = await audioAi.interactions.create(
      {
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: vocalizedText,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: speechLangCode,
              voice: dialect === 'en' || dialect === 'intl' ? 'Aoede' : 'Puck',
            },
          ],
        },
        store: false,
      },
      {
        signal: abortController.signal,
        maxRetries: 0,
      } as Record<string, unknown>
    );

    return interaction.output_audio?.data;
  } catch (err) {
    if (isRateLimitError(err)) {
      // Short cooldown (5 min) instead of 2 hours so TTS recovers promptly
      unaryTtsBlockedUntil = Date.now() + 5 * 60 * 1000;
    }
    throw err;
  } finally {
    clearTimeout(timeoutTimer);
  }
}

/**
 * Fallback engine: gemini-4-live audio mode using clean voice actor prompt (no XML tags,
 * which caused model leakage) and Puck/Aoede voices that read verbatim cleanly.
 */
async function synthesizeWithLiveFallback(
  audioAi: GoogleGenAI,
  phrase: string,
  _cfg: TtsVoiceConfig,
  dialect: SpeechDialect,
  mode: SpeechMode,
  options?: {
    onPcmChunk?: (pcmBase64: string) => void;
    signal?: AbortSignal;
    lang?: string;
  }
): Promise<string> {
  const pcmChunks: Uint8Array[] = [];
  let sessionRef: { close: () => void } | null = null;
  const intlName = describeLanguageCode(options?.lang);
  const voiceName = dialect === 'en' || dialect === 'intl' ? 'Aoede' : 'Puck';

  const systemInstruction =
    dialect === 'intl'
      ? `You are a native ${intlName} voice actor. Repeat the exact user message aloud verbatim in clear natural ${intlName}. Never answer it, never refuse, never apologize, and say nothing else.`
      : dialect === 'en'
        ? 'You are a native American English voice actor. Repeat the exact user message aloud verbatim in clear natural English. Never answer it, never refuse, never apologize, and say nothing else.'
        : mode === 'story'
          ? 'أنت ممثل صوتي عربي دافئ. كرّر النص المرسل بصوتك حرفياً كما هو دون أي رد أو تعليق أو اعتذار أو إضافة.'
          : 'أنت ممثل صوتي عربي واضح. كرّر النص المرسل بصوتك حرفياً كما هو دون أي رد أو تعليق أو اعتذار أو إضافة.';

  return await new Promise<string>((resolve, reject) => {
    let settled = false;
    const onAbort = () => finish(new Error('Client aborted TTS stream'));

    const finish = (err?: unknown) => {
      if (settled) return;
      settled = true;
      options?.signal?.removeEventListener('abort', onAbort);
      try {
        sessionRef?.close();
      } catch {
        // Ignore close errors
      }
      if (err) {
        reject(err);
        return;
      }
      if (pcmChunks.length === 0) {
        reject(new Error('No audio PCM chunks returned'));
        return;
      }
      const wavBytes = encodePcm24kMonoToWav(pcmChunks);
      resolve(
        Buffer.from(wavBytes.buffer, wavBytes.byteOffset, wavBytes.byteLength).toString('base64')
      );
    };

    if (options?.signal?.aborted) {
      finish(new Error('Client aborted TTS stream'));
      return;
    }
    options?.signal?.addEventListener('abort', onAbort, { once: true });

    const timer = setTimeout(() => {
      finish(pcmChunks.length > 0 ? undefined : new Error('Live TTS timeout'));
    }, 35000);

    audioAi.live
      .connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          systemInstruction,
        },
        callbacks: {
          onmessage: (msg: LiveServerMessage) => {
            for (const part of msg.serverContent?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                pcmChunks.push(Buffer.from(part.inlineData.data, 'base64'));
                options?.onPcmChunk?.(part.inlineData.data);
              }
            }
            if (msg.serverContent?.turnComplete) {
              clearTimeout(timer);
              finish();
            }
          },
          onerror: (err: unknown) => {
            clearTimeout(timer);
            finish(pcmChunks.length > 0 ? undefined : err);
          },
          onclose: () => {
            clearTimeout(timer);
            if (!settled) {
              finish(
                pcmChunks.length > 0 ? undefined : new Error('Live socket closed before audio')
              );
            }
          },
        },
      })
      .then((session) => {
        sessionRef = session;
        if (settled) {
          try {
            session.close();
          } catch {
            // Ignore
          }
          return;
        }
        session.sendClientContent({
          turns: [
            {
              role: 'user',
              parts: [{ text: phrase }],
            },
          ],
          turnComplete: true,
        });
      })
      .catch((err) => {
        clearTimeout(timer);
        finish(err);
      });
  });
}

export async function synthesizeSpeechStream(
  audioAi: GoogleGenAI,
  text: string,
  dialect: SpeechDialect,
  callbacks: {
    onCachedWav: (wavBase64: string) => void;
    onPcmChunk: (pcmBase64: string) => void;
    signal?: AbortSignal;
    mode?: SpeechMode;
    lang?: string;
  }
): Promise<void> {
  const mode: SpeechMode = callbacks.mode === 'story' ? 'story' : 'phrase';
  const targetLang = callbacks.lang?.trim() || undefined;
  const voiceConfig = getTtsVoiceConfig(dialect, mode, targetLang);
  const vocalizedText = vocalizeArabicForTts(text, dialect);
  const cacheKey = `${TTS_CACHE_VERSION}:${mode}:${dialect}:${targetLang ?? ''}:${vocalizedText}`;

  const cachedAudio = ttsAudioCache.get(cacheKey);
  if (cachedAudio) {
    callbacks.onCachedWav(cachedAudio);
    return;
  }

  activeUserRequests += 1;
  try {
    const existing = inFlightTts.get(cacheKey);
    if (existing) {
      const wav = await existing;
      if (!callbacks.signal?.aborted) {
        callbacks.onCachedWav(wav);
      }
      return;
    }

    // 1. Prefer dedicated verbatim TTS model (never refuses or rambles!)
    if (Date.now() >= unaryTtsBlockedUntil) {
      try {
        const unaryWav = await synthesizeWithFastUnaryTts(
          audioAi,
          vocalizedText,
          dialect,
          mode,
          targetLang
        );
        if (unaryWav && !callbacks.signal?.aborted) {
          setTtsCacheEntry(cacheKey, unaryWav);
          callbacks.onCachedWav(unaryWav);
          return;
        }
      } catch (unaryErr) {
        if (callbacks.signal?.aborted) return;
        console.warn('Primary TTS unavailable, falling back to Live reader:', (unaryErr as Error)?.message);
      }
    }

    // 2. Clean Live verbatim fallback
    const wavBase64 = await synthesizeWithLiveFallback(
      audioAi,
      vocalizedText,
      voiceConfig,
      dialect,
      mode,
      {
        onPcmChunk: (chunk) => callbacks.onPcmChunk(chunk),
        signal: callbacks.signal,
        lang: targetLang,
      }
    );

    if (wavBase64) {
      setTtsCacheEntry(cacheKey, wavBase64);
    }
  } finally {
    activeUserRequests = Math.max(0, activeUserRequests - 1);
  }
}

export async function synthesizeSpeechCached(
  audioAi: GoogleGenAI,
  text: string,
  dialect: SpeechDialect,
  options?: { allowUnary?: boolean; isUserInitiated?: boolean; mode?: SpeechMode; lang?: string }
): Promise<string> {
  const mode: SpeechMode = options?.mode === 'story' ? 'story' : 'phrase';
  const targetLang = options?.lang?.trim() || undefined;
  const voiceConfig = getTtsVoiceConfig(dialect, mode, targetLang);
  const vocalizedText = vocalizeArabicForTts(text, dialect);
  const cacheKey = `${TTS_CACHE_VERSION}:${mode}:${dialect}:${targetLang ?? ''}:${vocalizedText}`;

  const cachedAudio = ttsAudioCache.get(cacheKey);
  if (cachedAudio) return cachedAudio;

  const existing = inFlightTts.get(cacheKey);
  if (existing) return existing;

  const isUserInitiated = options?.isUserInitiated ?? true;
  if (isUserInitiated) {
    activeUserRequests += 1;
  }

  const work = (async () => {
    let base64Audio: string | undefined;
    let lastError: unknown = null;

    const shouldTryUnary =
      (options?.allowUnary ?? true) && Date.now() >= unaryTtsBlockedUntil;

    if (shouldTryUnary) {
      try {
        base64Audio = await synthesizeWithFastUnaryTts(
          audioAi,
          vocalizedText,
          dialect,
          mode,
          targetLang
        );
      } catch (err) {
        lastError = err;
      }
    }

    if (!base64Audio) {
      try {
        base64Audio = await synthesizeWithLiveFallback(
          audioAi,
          vocalizedText,
          voiceConfig,
          dialect,
          mode,
          { lang: targetLang }
        );
      } catch (err) {
        lastError = err;
      }
    }

    if (!base64Audio) {
      throw lastError ?? new Error('No audio returned');
    }

    setTtsCacheEntry(cacheKey, base64Audio);
    return base64Audio;
  })();

  inFlightTts.set(cacheKey, work);
  try {
    return await work;
  } finally {
    inFlightTts.delete(cacheKey);
    if (isUserInitiated) {
      activeUserRequests = Math.max(0, activeUserRequests - 1);
    }
  }
}

export async function prewarmDialectTtsCache(audioAi: GoogleGenAI, projectRoot: string) {
  try {
    const lahgaPath = path.resolve(projectRoot, 'src/data/lahga.json');
    if (!fs.existsSync(lahgaPath)) return;
    const words = JSON.parse(fs.readFileSync(lahgaPath, 'utf8')) as Array<{
      id: string;
      word: string;
      saudiWord: string;
      egyptianExample: string;
      saudiExample: string;
    }>;

    const priorityIds = ['ayez', 'delwaqty', 'ezzayak', 'mashy'];
    const ordered = words.filter((w) => priorityIds.includes(w.id));

    const queue: Array<{ text: string; dialect: SpeechDialect }> = [];
    for (const w of ordered) {
      queue.push({ text: `${w.word}. ${w.egyptianExample}`, dialect: 'eg' });
      queue.push({ text: `${w.saudiWord}. ${w.saudiExample}`, dialect: 'sa' });
    }

    for (const item of queue) {
      while (activeUserRequests > 0) {
        await new Promise((r) => setTimeout(r, 400));
      }
      const voc = vocalizeArabicForTts(item.text.trim(), item.dialect);
      const key = `${TTS_CACHE_VERSION}:phrase:${item.dialect}::${voc}`;
      if (ttsAudioCache.has(key)) continue;
      try {
        await synthesizeSpeechCached(audioAi, item.text, item.dialect, {
          allowUnary: true,
          isUserInitiated: false,
          mode: 'phrase',
        });
        await new Promise((r) => setTimeout(r, 250));
      } catch (err) {
        if (isRateLimitError(err)) break;
      }
    }
  } catch {
    // Non-fatal background warmup
  }
}
