import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export interface GeminiClients {
  ai: GoogleGenAI;
  audioAi: GoogleGenAI;
}

export function createGeminiClients(): GeminiClients | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const audioAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  return { ai, audioAi };
}

function parseJsonObject<T>(rawText: string): T {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

let jsonHydrogenCooldownUntil = 0;

export async function generateJsonWithRetry<T>(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction: string;
    responseSchema?: Record<string, unknown>;
    temperature?: number;
    timeoutMs?: number;
    validate: (parsed: T) => boolean;
  }
): Promise<T> {
  const models: Array<'gemini-3.5-flash-lite' | 'gemini-4-hydrogen'> =
    Date.now() < jsonHydrogenCooldownUntil
      ? ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite']
      : ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
  const requestTimeout = params.timeoutMs ?? 8500;
  let lastError: unknown = null;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), requestTimeout);
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: 'application/json',
          ...(params.responseSchema ? { responseSchema: params.responseSchema } : {}),
          ...(typeof params.temperature === 'number' ? { temperature: params.temperature } : {}),
          abortSignal: controller.signal,
          ...(model === 'gemini-4-hydrogen'
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });
      clearTimeout(timer);
      const parsed = parseJsonObject<T>(response.text ?? '');
      if (!params.validate(parsed)) {
        throw new Error(`Incomplete JSON response from ${model}`);
      }
      return parsed;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      const msg = String((err as { message?: string })?.message ?? '');
      const status = (err as { status?: number })?.status;
      if (model === 'gemini-4-hydrogen' && (status === 429 || msg.includes('429'))) {
        jsonHydrogenCooldownUntil = Date.now() + 2 * 60 * 1000;
      }
      if (i < models.length - 1) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }
  }

  throw lastError;
}
