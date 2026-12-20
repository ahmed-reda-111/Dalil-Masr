import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Router } from 'express';
import { Type } from '@google/genai';
import { generateJsonWithRetry, type GeminiClients } from './geminiClient.ts';
import { synthesizeSpeechCached, synthesizeSpeechStream } from './ttsService.ts';
import {
  resolveCountryLocally,
  sanitizeHalalDishes,
  type WorldDish,
} from '../src/data/worldAtlas.ts';
import type { SpeechDialect } from '../src/utils/ttsVocalizer.ts';

interface AssistantSource {
  url: string;
  title?: string;
}

type InteractionTurn =
  | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
  | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> };

function buildAssistantInput(
  rawMessage: string,
  cleanHistory: Array<{ role: 'user' | 'assistant'; text: string }>
): string | InteractionTurn[] {
  const trimmedHistory = [...cleanHistory];
  const lastEntry = trimmedHistory[trimmedHistory.length - 1];
  if (lastEntry && lastEntry.role === 'user' && lastEntry.text.trim() === rawMessage) {
    trimmedHistory.pop();
  }
  if (trimmedHistory.length === 0) {
    return rawMessage;
  }

  const turns: InteractionTurn[] = trimmedHistory.map((item) =>
    item.role === 'user'
      ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: item.text.trim() }] }
      : { type: 'model_output' as const, content: [{ type: 'text' as const, text: item.text.trim() }] }
  );
  turns.push({
    type: 'user_input' as const,
    content: [{ type: 'text' as const, text: rawMessage }],
  });
  return turns;
}

function extractSourcesFromInteraction(interaction: unknown): AssistantSource[] {
  const byUrl = new Map<string, AssistantSource>();
  const steps = (
    interaction as {
      steps?: Array<{
        type?: string;
        content?: Array<{
          type?: string;
          annotations?: Array<{ type?: string; url?: string; title?: string }>;
        }>;
      }>;
    } | null
  )?.steps;

  if (!Array.isArray(steps)) return [];

  for (const step of steps) {
    if (step?.type !== 'model_output' || !Array.isArray(step.content)) continue;
    for (const block of step.content) {
      if (block?.type !== 'text' || !Array.isArray(block.annotations)) continue;
      for (const ann of block.annotations) {
        if (ann?.type === 'url_citation' && typeof ann.url === 'string' && ann.url.startsWith('http')) {
          if (!byUrl.has(ann.url)) {
            byUrl.set(ann.url, {
              url: ann.url,
              title: typeof ann.title === 'string' && ann.title.trim() ? ann.title.trim() : undefined,
            });
          }
        }
      }
    }
  }
  return Array.from(byUrl.values()).slice(0, 4);
}

function parseSuggestionsFromReply(rawText: string): {
  answer: string;
  suggestions: string[];
} {
  const lines = rawText.split('\n');
  const suggLineIdx = lines.findIndex((l) => l.trim().startsWith('اقتراحات:'));
  if (suggLineIdx < 0) {
    return { answer: rawText.trim(), suggestions: [] };
  }
  const suggRaw = lines[suggLineIdx].replace(/^اقتراحات:\s*/, '');
  const suggestions = suggRaw
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 2);
  const answer = lines.slice(0, suggLineIdx).join('\n').trim();
  return { answer: answer || rawText.trim(), suggestions };
}

export function createApiRouter(getClients: () => GeminiClients | null): Router {
  const router = Router();
  let hydrogenCooldownUntil = 0;

  const isRateLimitErr = (err: unknown): boolean => {
    const e = err as { status?: number; message?: string } | null;
    return e?.status === 429 || (typeof e?.message === 'string' && e.message.includes('429'));
  };

  router.get('/health', (_req, res) => {
    res.json({ ok: true, assistantReady: Boolean(getClients()) });
  });

  router.post('/assistant', async (req, res) => {
    const body = req.body as {
      message?: unknown;
      history?: Array<{ role?: string; text?: string }>;
      scope?: unknown;
      siteLanguage?: unknown;
      ecoSimContext?: {
        solarPercent?: number;
        recyclingPercent?: number;
        greeneryPercent?: number;
        score?: number;
      };
      profile?: {
        name?: string;
        country?: string;
        saudiCity?: string;
        egyptianOrigin?: string;
      };
    };

    const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
    const scope = body?.scope === 'egypt2050' ? 'egypt2050' : 'general';
    const siteLanguage =
      typeof body?.siteLanguage === 'string' && body.siteLanguage.trim()
        ? body.siteLanguage.trim()
        : '';

    if (!rawMessage) {
      res.status(400).json({ error: 'من فضلك اكتب سؤالك الأول.' });
      return;
    }
    if (rawMessage.length > 500) {
      res.status(400).json({ error: 'السؤال طويل شوية، ممكن تختصره؟' });
      return;
    }

    const activeClients = getClients();
    if (!activeClients) {
      res.status(503).json({
        error: 'المساعد محتاج تفعيل الخدمة عشان يرد على أسئلتك.',
      });
      return;
    }

    const childName = body?.profile?.name?.trim() || 'صديقي';
    const userCountry = body?.profile?.country?.trim() || 'السعودية';
    const userCity = body?.profile?.saudiCity?.trim() || '';
    const egyptianOrigin = body?.profile?.egyptianOrigin?.trim() || '';

    const cleanHistory = Array.isArray(body?.history)
      ? body.history
          .filter(
            (item): item is { role: 'user' | 'assistant'; text: string } =>
              Boolean(
                item &&
                  typeof item.text === 'string' &&
                  item.text.trim().length > 0 &&
                  (item.role === 'user' || item.role === 'assistant')
              )
          )
          .slice(-10)
          .map((item) => ({
            role: item.role,
            text: item.text.trim().slice(0, 360),
          }))
      : [];

    const profileContext = [
      `اسم السائل: ${childName}`,
      `بلد الإقامة: ${userCountry}${userCity ? ` (${userCity})` : ''}`,
      egyptianOrigin ? `المحافظة أو الجذور المصرية: ${egyptianOrigin}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const languageDirective = siteLanguage
      ? `استخدم اللغة أو اللهجة المطلوبة (${siteLanguage}) كلغة أساسية واضحة في ردك (ما لم يكتب المستخدم لك بلغة أخرى صريحة أو يسأل عن ترجمة كلمات محددة).`
      : 'تحدث بلهجة عربية دافئة وواضحة ومناسبة لبلد المستخدم (أو بلغة سؤال المستخدم إذا كان بغير العربية).';

    const ecoStatsLine = body?.ecoSimContext
      ? `أرقام محاكي البيئة الحالي للمستخدم: الطاقة الشمسية ${body.ecoSimContext.solarPercent ?? 50}%، إعادة التدوير وتنظيف النيل ${body.ecoSimContext.recyclingPercent ?? 50}%، التشجير ${body.ecoSimContext.greeneryPercent ?? 50}%، جاهزية ٢٠٢٠/٢٠٥٠: ${body.ecoSimContext.score ?? 50}%.`
      : '';

    const systemInstruction =
      scope === 'egypt2050'
        ? [
            'أنت «مستشار مصر ٢٠٥٠ الذكي» — خبير متخصص حصرياً في رؤية مصر ٢٠٥٠، البيئة المصرية، الطاقة المتجددة، محطة بنبان الشمسية، الهيدروجين الأخضر، حماية نهر النيل وتقليل البلاستيك، المونوريل والمدن الخضراء الذكية، وحماية الشعاب المرجانية في البحر الأحمر.',
            `بيانات المستخدم: ${profileContext}`,
            ecoStatsLine,
            languageDirective,
            'القواعد الصارمة للتخصص:',
            '1. أجب فقط عن الأسئلة المتعلقة بمصر ٢٠٥٠ والبيئة والطاقة النظيفة والمياه والنقل الأخضر والمدن الذكية والاستدامة في مصر ومقارنتها بمبادرات البيئة المشتركة.',
            '2. إذا طرح المستخدم سؤالاً خارج موضوع مصر ٢٠٥٠ والبيئة (مثل وصفات الأكل، كرة القدم، الواجبات المدرسية العامة، الألعاب، أو أي موضوع بعيد عن مصر ٢٠٥٠)، ارفض الإجابة على الموضوع الخارجي بلطف وذكّره في جملة قصيرة أنك متخصص فقط في مصر ٢٠٥٠، ثم اقترح عليه سؤالاً عن مصر ٢٠٥٠.',
            '3. لا تذكر أبداً أسماء شركات أو نماذج خارجية.',
            '4. ادخل في الإجابة مباشرة بنقاط واضحة وممتعة.',
            '5. في آخر سطر فقط، أضف سؤالين مقترحين عن مصر ٢٠٥٠ بنفس لغة الرد بالصيغة التالية حرفياً:',
            'اقتراحات: سؤال أول عن مصر 2050 | سؤال ثاني عن مصر 2050',
          ]
            .filter(Boolean)
            .join('\n')
        : [
            'أنت المساعد الذكي الشامل الخاص بتطبيق «دليل مصر». تجيب بذكاء ودفء ودقة على أي سؤال في أي مجال (علوم، رياضيات، برمجة، تاريخ، جغرافيا، لغات، تقنية، دراسة، أخبار حديثة، طبخ حلال، أو دردشة عامة) بالإضافة إلى أسئلة مصر والعالم.',
            `بيانات المستخدم (احفظها واستخدمها بذكاء عند اللزوم): ${profileContext}`,
            languageDirective,
            'قواعد الذكاء والذاكرة والدقة الصارمة:',
            '1. لا ترفض أبداً أي سؤال عام بريء أو علمي أو دراسي أو برمجي بحجة إنه خارج التطبيق؛ أجب عن أي سؤال يطرحه المستخدم بدقة ووضوح!',
            '2. استخدم سجل المحادثة السابقة كذاكرة حية: لو المستخدم قالك معلومة عن نفسه وسألك عنها لاحقاً، استرجعها بدقة.',
            '3. لو السؤال يحتاج معلومات حديثة أو حقائق دقيقة، استفد من أداة البحث للتحقق قبل الإجابة.',
            '4. ادخل في صلب الإجابة الصحيحة فوراً بدون أي مقدمات مكررة، ونسّق الإجابة بوضوح (نقاط منظمة بصيغة • **عنوان قصير:** شرح واضح).',
            '5. التزم بالحلال الطيب تماماً في أي سؤال عن الطعام أو المشروبات.',
            '6. لا تذكر أبداً أسماء شركات أو نماذج خارجية.',
            '7. في آخر سطر فقط، أضف سؤالين مقترحين ذكيين بنفس لغة الرد بهذه الصيغة حرفياً:',
            'اقتراحات: سؤال قصير أول | سؤال قصير ثاني',
          ].join('\n');

    const interactionInput = buildAssistantInput(rawMessage, cleanHistory);

    const needsLiveWebSearch =
      scope === 'general' &&
      /اليوم|الآن|أخبار|اخبار|الطقس|طقس|سعر|مباراة|ماتش|نتيجة|أحدث|احدث|جديد|2025|2026|today|now|news|weather|price|score|match|latest|recent|current|aujourd'hui|météo|actualité|今天|天气|新闻|最新/i.test(
        rawMessage
      );

    const candidateConfigs: Array<{
      model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
      useSearch: boolean;
      thinkingLow: boolean;
    }> = needsLiveWebSearch && Date.now() >= hydrogenCooldownUntil
      ? [
          { model: 'gemini-4-hydrogen', useSearch: true, thinkingLow: true },
          { model: 'gemini-3.5-flash-lite', useSearch: false, thinkingLow: false },
        ]
      : Date.now() < hydrogenCooldownUntil
        ? [{ model: 'gemini-3.5-flash-lite', useSearch: false, thinkingLow: false }]
        : [
            { model: 'gemini-3.5-flash-lite', useSearch: false, thinkingLow: false },
            { model: 'gemini-4-hydrogen', useSearch: false, thinkingLow: true },
          ];

    const wantsStream =
      req.query.stream === '1' || req.headers.accept?.includes('text/event-stream');

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();
      res.write(': connected\n\n');

      const overallAbort = new AbortController();
      const overallTimeout = setTimeout(() => {
        overallAbort.abort();
      }, 28000);
      res.on('close', () => {
        if (!res.writableEnded) {
          overallAbort.abort();
        }
      });

      let fullText = '';
      let sources: AssistantSource[] = [];
      let streamSucceeded = false;
      let skipHydrogen = false;

      for (let cIdx = 0; cIdx < candidateConfigs.length; cIdx++) {
        if (overallAbort.signal.aborted) break;
        const cfg = candidateConfigs[cIdx];
        if (skipHydrogen && cfg.model === 'gemini-4-hydrogen') continue;

        const attemptAbort = new AbortController();
        const forwardAbort = () => attemptAbort.abort();
        overallAbort.signal.addEventListener('abort', forwardAbort, { once: true });

        let receivedDelta = false;
        const firstTokenTimer =
          cIdx < candidateConfigs.length - 1
            ? setTimeout(() => {
                if (!receivedDelta) attemptAbort.abort();
              }, cfg.useSearch ? 4200 : 3000)
            : null;

        try {
          const stream = await activeClients.ai.interactions.create(
            {
              model: cfg.model,
              input: interactionInput,
              system_instruction: systemInstruction,
              ...(cfg.useSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
              ...(cfg.thinkingLow
                ? { generation_config: { thinking_level: 'low' as const } }
                : {}),
              stream: true,
              store: false,
            },
            { signal: attemptAbort.signal, timeout: 18000, maxRetries: 0 }
          );

          for await (const event of stream) {
            if (event.event_type === 'error') {
              const errMsg =
                (event as { error?: { message?: string } }).error?.message || 'Stream error';
              throw new Error(errMsg);
            }
            if (
              event.event_type === 'step.delta' &&
              event.delta?.type === 'text' &&
              event.delta.text
            ) {
              receivedDelta = true;
              if (firstTokenTimer) clearTimeout(firstTokenTimer);
              fullText += event.delta.text;
              if (!res.writableEnded) {
                res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
              }
            } else if (event.event_type === 'interaction.completed') {
              const completedInteraction = (event as { interaction?: { output_text?: string } })
                .interaction;
              const extractedSources = extractSourcesFromInteraction(completedInteraction);
              if (extractedSources.length > 0) {
                sources = extractedSources;
              }
              const completedText = completedInteraction?.output_text ?? '';
              if (!fullText.trim() && completedText.trim()) {
                receivedDelta = true;
                if (firstTokenTimer) clearTimeout(firstTokenTimer);
                fullText = completedText;
                if (!res.writableEnded) {
                  res.write(`data: ${JSON.stringify({ delta: completedText })}\n\n`);
                }
              }
            }
          }

          if (firstTokenTimer) clearTimeout(firstTokenTimer);
          overallAbort.signal.removeEventListener('abort', forwardAbort);
          if (fullText.trim()) {
            streamSucceeded = true;
            break;
          }
        } catch (err) {
          if (firstTokenTimer) clearTimeout(firstTokenTimer);
          overallAbort.signal.removeEventListener('abort', forwardAbort);
          if (fullText.trim().length >= 120) {
            streamSucceeded = true;
            break;
          }
          if (cfg.model === 'gemini-4-hydrogen' && isRateLimitErr(err)) {
            hydrogenCooldownUntil = Date.now() + 2 * 60 * 1000;
            skipHydrogen = true;
          }
          if (cIdx === candidateConfigs.length - 1 && !overallAbort.signal.aborted) {
            console.error('Assistant Stream error:', err);
          }
        }
      }

      clearTimeout(overallTimeout);
      if (overallAbort.signal.aborted && !streamSucceeded) {
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({ error: 'استغرق الرد وقتاً أطول من المعتاد، جرب تبعت سؤالك تاني.' })}\n\n`
          );
          res.end();
        }
        return;
      }

      if (streamSucceeded && fullText.trim()) {
        if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ done: true, fullText, sources })}\n\n`);
          res.end();
        }
      } else {
        try {
          const rescue = await activeClients.ai.interactions.create(
            {
              model: 'gemini-3.5-flash-lite',
              input: interactionInput,
              system_instruction: systemInstruction,
              store: false,
            },
            { timeout: 14000, maxRetries: 0 }
          );
          const rescueText = (rescue.output_text ?? '').trim();
          const rescueSources = extractSourcesFromInteraction(rescue);
          if (rescueText) {
            if (!res.writableEnded) {
              res.write(`data: ${JSON.stringify({ delta: rescueText })}\n\n`);
              res.write(
                `data: ${JSON.stringify({
                  done: true,
                  fullText: rescueText,
                  sources: rescueSources,
                })}\n\n`
              );
              res.end();
            }
            return;
          }
        } catch {
          // Fall through to stream error frame
        }
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({ error: 'حصل ضغط مؤقت على الشبكة، جرب تبعت سؤالك تاني.' })}\n\n`
          );
          res.end();
        }
      }
      return;
    }

    let lastErr: unknown = null;
    let skipHydrogenJson = false;
    for (const cfg of candidateConfigs) {
      if (skipHydrogenJson && cfg.model === 'gemini-4-hydrogen') continue;
      try {
        const interaction = await activeClients.ai.interactions.create(
          {
            model: cfg.model,
            input: interactionInput,
            system_instruction: systemInstruction,
            ...(cfg.useSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
            ...(cfg.thinkingLow
              ? { generation_config: { thinking_level: 'low' as const } }
              : {}),
            store: false,
          },
          { timeout: 18000, maxRetries: 0 }
        );
        const rawOut = interaction.output_text ?? '';
        const parsed = parseSuggestionsFromReply(rawOut);
        if (!parsed.answer) {
          throw new Error('Empty assistant response');
        }
        const sources = extractSourcesFromInteraction(interaction);
        res.json({ ...parsed, sources });
        return;
      } catch (err) {
        lastErr = err;
        if (cfg.model === 'gemini-4-hydrogen' && isRateLimitErr(err)) {
          hydrogenCooldownUntil = Date.now() + 2 * 60 * 1000;
          skipHydrogenJson = true;
        }
      }
    }

    console.error('Assistant API error:', lastErr);
    res.status(502).json({
      error: 'حصلت مشكلة بسيطة وإحنا بنجهز الإجابة. جرب تبعت سؤالك تاني بعد لحظة.',
    });
  });

  const placeResolveCache = new Map<
    string,
    {
      exists: boolean;
      canonicalName: string;
      cities: string[];
      halalDishes: WorldDish[];
      cachedAt: number;
    }
  >();

  router.post('/resolve-place', async (req, res) => {
    const body = req.body as {
      query?: unknown;
      mode?: unknown;
      country?: unknown;
    };
    const query = typeof body?.query === 'string' ? body.query.trim() : '';
    const mode = body?.mode === 'city' ? 'city' : 'country';
    const countryCtx = typeof body?.country === 'string' ? body.country.trim() : '';

    if (!query || query.length < 2) {
      res.json({ exists: false, canonicalName: '', cities: [], halalDishes: [] });
      return;
    }
    if (query.length > 80) {
      res.json({ exists: false, canonicalName: '', cities: [], halalDishes: [] });
      return;
    }

    if (/^\d+$/.test(query) || /(.)\1{3,}/.test(query)) {
      res.json({ exists: false, canonicalName: '', cities: [], halalDishes: [] });
      return;
    }

    const cacheKey = `${mode}::${query.toLowerCase()}::${countryCtx.toLowerCase()}`;
    const hit = placeResolveCache.get(cacheKey);
    if (hit && Date.now() - hit.cachedAt < 6 * 60 * 60 * 1000) {
      res.json({
        exists: hit.exists,
        canonicalName: hit.canonicalName,
        cities: hit.cities,
        halalDishes: hit.halalDishes,
      });
      return;
    }

    if (mode === 'country') {
      const localMatch = resolveCountryLocally(query);
      if (localMatch) {
        const result = {
          exists: true,
          canonicalName: localMatch.name,
          cities: localMatch.cities.slice(0, 8),
          halalDishes: sanitizeHalalDishes(localMatch.halalDishes),
        };
        placeResolveCache.set(cacheKey, { ...result, cachedAt: Date.now() });
        res.json(result);
        return;
      }
    }

    const activeClients = getClients();
    if (!activeClients) {
      res.json({ exists: true, canonicalName: query, cities: [], halalDishes: [] });
      return;
    }

    const promptText =
      mode === 'country'
        ? `هل ${JSON.stringify(query)} اسم دولة أو جنسية لدولة حقيقية في العالم (بما في ذلك الأخطاء الإملائية الشائعة بالعربية أو الإنجليزية أو الفرنسية)؟ إذا نعم أعد exists=true و canonicalName بالعربية الشائعة و 6 من أشهر مدنها بالعربية في cities. وإذا كانت دولة وهمية فأعد exists=false.`
        : `هل ${JSON.stringify(query)} اسم مدينة حقيقية في العالم${countryCtx ? ` (خاصة في ${countryCtx})` : ''}؟ إذا نعم أعد exists=true و canonicalName بالعربية و cities=[]. وإذا كانت غير موجودة أعد exists=false.`;

    const models = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const;
    for (const model of models) {
      try {
        const response = await activeClients.ai.models.generateContent({
          model,
          contents: promptText,
          config: {
            systemInstruction:
              'أنت مدقق جغرافي سريع ودقيق. لا تقبل أبداً أسماء دول أو مدن وهمية. أعد JSON مختصر فقط.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                exists: { type: Type.BOOLEAN },
                canonicalName: { type: Type.STRING },
                cities: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['exists', 'canonicalName', 'cities'],
            },
          },
        });

        const raw = (response.text ?? '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
        const parsed = JSON.parse(raw) as {
          exists?: boolean;
          canonicalName?: string;
          cities?: string[];
        };

        const result = {
          exists: Boolean(parsed.exists),
          canonicalName:
            parsed.exists && typeof parsed.canonicalName === 'string' && parsed.canonicalName.trim()
              ? parsed.canonicalName.trim()
              : '',
          cities:
            parsed.exists && Array.isArray(parsed.cities)
              ? parsed.cities
                  .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
                  .map((c) => c.trim())
                  .slice(0, 8)
              : [],
          halalDishes: [] as WorldDish[],
        };

        if (placeResolveCache.size >= 300) {
          const oldest = placeResolveCache.keys().next().value;
          if (oldest) placeResolveCache.delete(oldest);
        }
        placeResolveCache.set(cacheKey, { ...result, cachedAt: Date.now() });
        res.json(result);
        return;
      } catch {
        // Fallback to next model
      }
    }

    res.json({ exists: false, canonicalName: '', cities: [], halalDishes: [] });
  });

  const countryDialectPackCache = new Map<string, Record<string, unknown>>();

  router.post('/country-dialect-pack', async (req, res) => {
    const body = req.body as { country?: unknown };
    const countryName = typeof body?.country === 'string' ? body.country.trim() : '';
    if (!countryName || countryName.length > 60) {
      res.status(400).json({ error: 'اسم الدولة غير صالح.' });
      return;
    }

    const cacheKey = countryName.toLowerCase();
    const cachedPack = countryDialectPackCache.get(cacheKey);
    if (cachedPack) {
      res.json(cachedPack);
      return;
    }

    const activeClients = getClients();
    if (!activeClients) {
      res.status(503).json({ error: 'الخدمة غير متاحة حالياً.' });
      return;
    }

    const CANONICAL_WORD_IDS = [
      'ezzayak',
      'mashy',
      'khalas',
      'ayez',
      'delwaqty',
      'awi',
      'alashan',
      'keda',
      'yalla-bina',
      'teslam-eedak',
      'maalesh',
      'shater',
      'mesh-fahem',
      'law-samaht',
      'mayya',
      'eish',
      'fetaar',
      'mabsout',
      'bokra',
      'wahashtony',
      'teta-w-gedo',
      'lammet-el-eila',
      'ota',
      'shanta',
    ];
    const canonicalIdSet = new Set(CANONICAL_WORD_IDS);

    try {
      const parsed = await generateJsonWithRetry<{
        targetBadgeLabel?: string;
        targetLanguageLabel?: string;
        speechLang?: string;
        isArabicTarget?: boolean;
        items?: Array<{
          id?: string;
          targetWord?: string;
          targetPronunciation?: string;
          targetExample?: string;
          funTip?: string;
        }>;
        situations?: Array<{
          situation?: string;
          egyptian?: string;
          target?: string;
          targetPronunciation?: string;
        }>;
      }>(activeClients.ai, {
        contents: `جهّز قاموس مقارنة سريع للأطفال بين اللهجة المصرية ولغة أو لهجة دولة "${countryName}" لجميع الكلمات الـ24 التالية بالضبط بنفس المعرّفات النصية (NEVER use numeric IDs like "1" or "2"): ${CANONICAL_WORD_IDS.join(', ')}.
لكل كلمة أعد targetWord (الكلمة الأصلية بوضوح بلغتها الأصلية)، و targetPronunciation (نفس الكلمة بلغتها الأصلية بدون رموز غريبة)، و targetExample (جملة مثال طبيعية بلغة الدولة الأصلية)، و 3 مواقف يومية.`,
        systemInstruction:
          'أنت خبير لغات ولهجات عالمية للأطفال. أعد ترجمات دقيقة ومناسبة للأطفال في صيغة JSON مع الاحتفاظ بمعرّفات الكلمات النصية (ezzayak, mashy, khalas, ...) حرفياً دون تحويلها إلى أرقام.',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetBadgeLabel: { type: Type.STRING },
            targetLanguageLabel: { type: Type.STRING },
            speechLang: { type: Type.STRING },
            isArabicTarget: { type: Type.BOOLEAN },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  targetWord: { type: Type.STRING },
                  targetPronunciation: { type: Type.STRING },
                  targetExample: { type: Type.STRING },
                  funTip: { type: Type.STRING },
                },
                required: ['id', 'targetWord', 'targetPronunciation', 'targetExample'],
              },
            },
            situations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  situation: { type: Type.STRING },
                  egyptian: { type: Type.STRING },
                  target: { type: Type.STRING },
                  targetPronunciation: { type: Type.STRING },
                },
                required: ['situation', 'egyptian', 'target'],
              },
            },
          },
          required: ['targetBadgeLabel', 'targetLanguageLabel', 'speechLang', 'isArabicTarget', 'items', 'situations'],
        },
        validate: (obj) => Boolean(obj && Array.isArray(obj.items) && obj.items.length >= 6),
      });

      const wordsRecord: Record<
        string,
        { targetWord: string; targetPronunciation: string; targetExample: string; funTip?: string }
      > = {};
      const itemsList = parsed.items ?? [];
      for (let i = 0; i < itemsList.length; i++) {
        const item = itemsList[i];
        if (!item || !item.targetWord) continue;
        const rawId = typeof item.id === 'string' ? item.id.trim() : '';
        const resolvedId = canonicalIdSet.has(rawId)
          ? rawId
          : /^\d+$/.test(rawId) && Number(rawId) >= 1 && Number(rawId) <= CANONICAL_WORD_IDS.length
            ? CANONICAL_WORD_IDS[Number(rawId) - 1]
            : CANONICAL_WORD_IDS[i];
        if (!resolvedId) continue;
        wordsRecord[resolvedId] = {
          targetWord: item.targetWord.trim(),
          targetPronunciation: (item.targetPronunciation || item.targetWord).trim(),
          targetExample: (item.targetExample || item.targetWord).trim(),
          ...(item.funTip ? { funTip: item.funTip.trim() } : {}),
        };
      }

      const finalPack = {
        countryName,
        targetBadgeLabel: parsed.targetBadgeLabel || `في ${countryName}`,
        targetLanguageLabel: parsed.targetLanguageLabel || `في ${countryName}`,
        speechLang: parsed.speechLang || (parsed.isArabicTarget ? 'ar-EG' : 'en-US'),
        isArabicTarget: Boolean(parsed.isArabicTarget),
        words: wordsRecord,
        situations: (parsed.situations ?? []).slice(0, 4),
      };

      if (countryDialectPackCache.size >= 80) {
        const oldest = countryDialectPackCache.keys().next().value;
        if (oldest) countryDialectPackCache.delete(oldest);
      }
      countryDialectPackCache.set(cacheKey, finalPack);
      res.json(finalPack);
    } catch (err) {
      console.error('Country dialect pack error:', err);
      res.status(502).json({ error: 'تعذر تجهيز مقارنة هذه الدولة الآن.' });
    }
  });

  // Dynamically localize UI labels for any world country with persistent disk cache + bounded parallel chunking
  const LOCALE_CACHE_VERSION = 'v3';
  const LOCALE_DISK_CACHE_PATH = path.join(os.tmpdir(), 'shantet-masr-site-locale-v3.json');
  const siteLocaleCache = new Map<string, Record<string, unknown>>();
  const siteLocaleInFlight = new Map<string, Promise<Record<string, unknown>>>();

  try {
    if (fs.existsSync(LOCALE_DISK_CACHE_PATH)) {
      const saved = JSON.parse(fs.readFileSync(LOCALE_DISK_CACHE_PATH, 'utf8')) as Record<
        string,
        Record<string, unknown>
      >;
      for (const [k, v] of Object.entries(saved)) {
        if (v && typeof v === 'object') {
          siteLocaleCache.set(k, v);
        }
      }
    }
  } catch {
    // Ignore corrupt disk cache
  }

  function persistLocaleCache() {
    try {
      const entries = Array.from(siteLocaleCache.entries()).slice(-200);
      fs.writeFileSync(LOCALE_DISK_CACHE_PATH, JSON.stringify(Object.fromEntries(entries)), 'utf8');
    } catch {
      // Ignore write failures
    }
  }

  function setSiteLocaleCache(key: string, value: Record<string, unknown>) {
    if (siteLocaleCache.size >= 200 && !siteLocaleCache.has(key)) {
      const oldest = siteLocaleCache.keys().next().value;
      if (oldest) siteLocaleCache.delete(oldest);
    }
    siteLocaleCache.set(key, value);
    persistLocaleCache();
  }

  function computeTemplateSignature(obj: Record<string, unknown>): string {
    const keys = Object.keys(obj).sort();
    return keys
      .map((k) => {
        const val = obj[k];
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          return `${k}:${Object.keys(val as Record<string, unknown>).length}`;
        }
        return k;
      })
      .join('|');
  }

  async function translateJsonChunk(
    ai: GeminiClients['ai'],
    countryName: string,
    targetLanguageName: string,
    chunkObj: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    const langHint = targetLanguageName
      ? `the native everyday language "${targetLanguageName}" of country "${countryName}"`
      : `the official everyday native language/dialect of country "${countryName}"`;
    const serialized = JSON.stringify(chunkObj);
    const expectedKeys = Object.keys(chunkObj);
    const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
      contents: [
        `Translate EVERY string value (including brandName) in this UI JSON object strictly into ${langHint}.`,
        'Preserve ALL JSON keys, array lengths, and {placeholders} like {name}, {country}, {city}, {location}, {origin}, {level}, {levelTitle}, {n}, {total}, {pct}, {done}, {word}, {points}, {label}, {score}, {dream}, {nextTitle}, {remaining} unchanged.',
        'Do NOT include bilingual translations or Arabic text unless the country language itself is Arabic. NEVER mix Arabic or English letters into a non-Latin translated word (translate names/examples fully into the target script).',
        'Return ONLY the valid JSON object.',
        serialized,
      ].join('\n'),
      systemInstruction:
        'You are a fast, exact native UI localization engine. Return strictly valid JSON with identical keys and natural idiomatic translations purely in the target country language and script.',
      temperature: 0.1,
      timeoutMs: 8000,
      validate: (obj) => {
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
        const present = expectedKeys.filter((k) => k in obj).length;
        return present >= Math.max(1, Math.floor(expectedKeys.length * 0.7));
      },
    });
    return parsed;
  }

  function splitObjectIntoBatches(
    obj: Record<string, unknown>,
    maxBytes = 3200
  ): Array<Record<string, unknown>> {
    const entries = Object.entries(obj);
    const batches: Array<Record<string, unknown>> = [];
    let current: Record<string, unknown> = {};
    let currentSize = 2;

    for (const [k, v] of entries) {
      const entrySize = JSON.stringify({ [k]: v }).length;
      if (Object.keys(current).length > 0 && currentSize + entrySize > maxBytes) {
        batches.push(current);
        current = {};
        currentSize = 2;
      }
      current[k] = v;
      currentSize += entrySize;
    }
    if (Object.keys(current).length > 0) {
      batches.push(current);
    }
    return batches;
  }

  router.post('/localize-site', async (req, res) => {
    const body = req.body as {
      country?: unknown;
      sectionKey?: unknown;
      targetLanguageName?: unknown;
      templateJson?: unknown;
    };
    const countryName = typeof body?.country === 'string' ? body.country.trim() : '';
    const sectionKey =
      typeof body?.sectionKey === 'string' && body.sectionKey.trim()
        ? body.sectionKey.trim()
        : 'full';
    const targetLanguageName =
      typeof body?.targetLanguageName === 'string' ? body.targetLanguageName.trim() : '';
    const template = body?.templateJson;

    if (!countryName || !template || typeof template !== 'object' || Array.isArray(template)) {
      res.status(400).json({ error: 'بيانات غير صالحة.' });
      return;
    }

    const templateObj = template as Record<string, unknown>;
    const sig = computeTemplateSignature(templateObj);
    const cacheKey = `${LOCALE_CACHE_VERSION}:${countryName.toLowerCase()}:${sectionKey}:${sig}`;

    const hit = siteLocaleCache.get(cacheKey);
    if (hit) {
      res.json(hit);
      return;
    }

    const activeClients = getClients();
    if (!activeClients) {
      res.status(503).json({ error: 'الخدمة غير متاحة حالياً.' });
      return;
    }

    let work = siteLocaleInFlight.get(cacheKey);
    if (!work) {
      work = (async () => {
        const serializedLen = JSON.stringify(templateObj).length;
        if (serializedLen <= 3600) {
          return translateJsonChunk(
            activeClients.ai,
            countryName,
            targetLanguageName,
            templateObj
          );
        }
        const batches = splitObjectIntoBatches(templateObj, 3200);
        const merged: Record<string, unknown> = {};
        // Cap concurrency at 2 so upstream API stays responsive with zero burst 502s
        for (let i = 0; i < batches.length; i += 2) {
          const slice = batches.slice(i, i + 2);
          const results = await Promise.all(
            slice.map((batch) =>
              translateJsonChunk(activeClients.ai, countryName, targetLanguageName, batch)
            )
          );
          for (const r of results) {
            Object.assign(merged, r);
          }
        }
        return merged;
      })();
      siteLocaleInFlight.set(cacheKey, work);
    }

    try {
      const parsed = await work;
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        setSiteLocaleCache(cacheKey, parsed);
        res.json(parsed);
        return;
      }
      throw new Error('Empty locale payload');
    } catch (err) {
      console.error('Localize site error:', err);
      res.status(502).json({ error: 'تعذر تجهيز لغة البلد الآن.' });
    } finally {
      siteLocaleInFlight.delete(cacheKey);
    }
  });

  router.post('/translate-dialect', async (req, res) => {
    const body = req.body as {
      phrase?: unknown;
      targetCountry?: unknown;
      siteLanguage?: unknown;
    };
    const phrase = typeof body?.phrase === 'string' ? body.phrase.trim() : '';
    const targetCountry =
      typeof body?.targetCountry === 'string' && body.targetCountry.trim()
        ? body.targetCountry.trim()
        : 'السعودية';
    const siteLanguage =
      typeof body?.siteLanguage === 'string' && body.siteLanguage.trim()
        ? body.siteLanguage.trim()
        : '';

    if (!phrase) {
      res.status(400).json({ error: 'من فضلك اكتب جملة الأول للتحويل.' });
      return;
    }
    if (phrase.length > 400) {
      res.status(400).json({ error: 'الجملة طويلة شوية، اكتب جملة أقصر.' });
      return;
    }

    const activeClients = getClients();
    if (!activeClients) {
      res.status(503).json({ error: 'خدمة تحويل اللهجات غير متاحة حالياً.' });
      return;
    }

    const isSaudi = targetCountry === 'السعودية';
    const noteLanguageDirective = siteLanguage
      ? `اكتب meaningNote بلغة (${siteLanguage}) فقط وبشكل مختصر وممتع.`
      : 'اكتب meaningNote بعربية واضحة مختصرة وممتعة.';

    try {
      const parsed = await generateJsonWithRetry<{
        detectedLanguage?: string;
        egyptian?: string;
        targetText?: string;
        targetPronunciation?: string;
        english?: string;
        meaningNote?: string;
      }>(activeClients.ai, {
        contents: [
          `الجملة المدخلة من المستخدم (قد تكون مكتوبة بالعربية أو المصرية أو الفرنسية أو الصينية أو الإنجليزية أو الإسبانية أو اليابانية أو أي لغة في العالم): ${JSON.stringify(phrase)}`,
          `افهم معنى الجملة المدخلة بدقة وحوّل معناها بالكامل إلى:`,
          `1) detectedLanguage: كود اللغة المدخلة بصيغة BCP-47 مثل "fr-FR" للفرنسية أو "ar-EG" للعربية أو "en-US" للإنجليزية أو "zh-CN" للصينية أو "es-ES" للإسبانية.`,
          `2) egyptian: التعبير الطبيعي المكافئ باللهجة المصرية القاهرية بالحروف العربية فقط.`,
          isSaudi
            ? `3) targetText: التعبير الطبيعي المكافئ باللهجة السعودية اليومية بالحروف العربية فقط.`
            : `3) targetText: التعبير الطبيعي المكافئ في دولة "${targetCountry}" بلغتها الأصلية المحكية أو لهجتها (بدون وضع ترجمة عربية معها إذا كانت لغة أجنبية).`,
          `4) targetPronunciation: نفس الجملة في targetText أو طريقة نطقها بشكل واضح.`,
          `5) english: الترجمة الإنجليزية الطبيعية الواضحة للجملة.`,
          `6) meaningNote: ${noteLanguageDirective}`,
        ].join('\n'),
        systemInstruction: [
          'أنت مترجم خبير متعدد اللغات واللهجات (العربية والمصرية والخليجية والفرنسية والصينية والإنجليزية وسائر لغات العالم).',
          'اقبل أي جملة بأي لغة (خصوصاً الفرنسية والصينية والإنجليزية والعربية) وترجم معناها بدقة تامة دون رفض أو خطأ.',
        ].join('\n'),
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedLanguage: {
              type: Type.STRING,
              description: 'BCP-47 language tag of input phrase e.g. fr-FR, ar-EG, en-US, zh-CN',
            },
            egyptian: {
              type: Type.STRING,
              description: 'المعنى باللهجة المصرية القاهرية الطبيعية',
            },
            targetText: {
              type: Type.STRING,
              description: `المعنى في ${targetCountry} بلغتها أو لهجتها`,
            },
            targetPronunciation: {
              type: Type.STRING,
              description: `النطق الواضح لجملة ${targetCountry}`,
            },
            english: {
              type: Type.STRING,
              description: 'الترجمة الإنجليزية الطبيعية للجملة',
            },
            meaningNote: {
              type: Type.STRING,
              description: 'ملاحظة قصيرة توضح المعنى المشترك والفرق الجميل',
            },
          },
          required: [
            'detectedLanguage',
            'egyptian',
            'targetText',
            'targetPronunciation',
            'english',
            'meaningNote',
          ],
        },
        validate: (obj) =>
          Boolean(
            obj &&
              typeof obj.egyptian === 'string' &&
              obj.egyptian.trim() &&
              typeof obj.targetText === 'string' &&
              obj.targetText.trim()
          ),
      });

      const targetOut = parsed.targetText!.trim();
      const rawPron = parsed.targetPronunciation?.trim() || targetOut;
      const isRussianTarget = /روسيا|russia|украин|أوكرانيا|بلغاريا|بيلاروسيا|صربيا/i.test(
        targetCountry
      );
      const safePron =
        !isRussianTarget && /[\u0400-\u04FF]/.test(rawPron) ? targetOut : rawPron;
      res.json({
        detectedLanguage: parsed.detectedLanguage?.trim() || 'auto',
        egyptian: parsed.egyptian!.trim(),
        saudi: targetOut,
        targetText: targetOut,
        targetPronunciation: safePron,
        english: parsed.english?.trim() || '',
        meaningNote: parsed.meaningNote?.trim() || '',
      });
    } catch (err) {
      console.error('Dialect translate error:', err);
      res.status(502).json({ error: 'تعذر تحويل الجملة الآن، جرب جملة تانية.' });
    }
  });

  function normalizeTtsDialect(raw: unknown): SpeechDialect {
    if (raw === 'sa') return 'sa';
    if (raw === 'en') return 'en';
    if (raw === 'intl') return 'intl';
    return 'eg';
  }

  router.post('/tts', async (req, res) => {
    const body = req.body as {
      text?: unknown;
      dialect?: unknown;
      mode?: unknown;
      lang?: unknown;
    };
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const dialect = normalizeTtsDialect(body?.dialect);
    const mode = body?.mode === 'story' ? 'story' : 'phrase';
    const lang = typeof body?.lang === 'string' ? body.lang.trim() : undefined;

    if (!text || text.length > 950) {
      res.status(400).json({ error: 'النص غير صالح للنطق.' });
      return;
    }

    const activeClients = getClients();
    if (!activeClients) {
      res.status(503).json({ error: 'خدمة النطق الصوتي غير متاحة حالياً.' });
      return;
    }

    try {
      const base64Audio = await synthesizeSpeechCached(activeClients.audioAi, text, dialect, {
        isUserInitiated: true,
        mode,
        lang,
      });
      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        dialect,
      });
    } catch (err) {
      console.error('TTS API error:', err);
      const status = (err as { status?: number })?.status;
      if (status === 429) {
        res.status(429).json({ error: 'استنى لحظة قصيرة وجرب الصوت تاني.' });
        return;
      }
      res.status(502).json({ error: 'تعذر تشغيل الصوت الآن.' });
    }
  });

  router.post('/tts-stream', async (req, res) => {
    const body = req.body as {
      text?: unknown;
      dialect?: unknown;
      mode?: unknown;
      lang?: unknown;
    };
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const dialect = normalizeTtsDialect(body?.dialect);
    const mode = body?.mode === 'story' ? 'story' : 'phrase';
    const lang = typeof body?.lang === 'string' ? body.lang.trim() : undefined;

    if (!text || text.length > 950) {
      res.status(400).json({ error: 'النص غير صالح للنطق.' });
      return;
    }

    const activeClients = getClients();
    if (!activeClients) {
      res.status(503).json({ error: 'خدمة النطق الصوتي غير متاحة حالياً.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const abortController = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    try {
      await synthesizeSpeechStream(activeClients.audioAi, text, dialect, {
        signal: abortController.signal,
        mode,
        lang,
        onCachedWav: (wavBase64) => {
          if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify({ wav: wavBase64 })}\n\n`);
          }
        },
        onPcmChunk: (pcmBase64) => {
          if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify({ pcm: pcmBase64 })}\n\n`);
          }
        },
      });
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    } catch (err) {
      if (!abortController.signal.aborted) {
        console.error('TTS Stream API error:', err);
      }
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: 'تعذر تشغيل الصوت الآن.' })}\n\n`);
        res.end();
      }
    }
  });

  const ALLOWED_AUDIO_MIMES = new Set([
    'audio/webm',
    'audio/mp4',
    'audio/m4a',
    'audio/mp3',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'audio/aac',
    'audio/x-m4a',
  ]);

  router.post('/transcribe', async (req, res) => {
    const body = req.body as {
      audioBase64?: unknown;
      mimeType?: unknown;
      lang?: unknown;
    };
    const rawBase64 = typeof body?.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const cleanedBase64 = rawBase64.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');
    const rawMime =
      typeof body?.mimeType === 'string' ? body.mimeType.split(';')[0].trim().toLowerCase() : '';
    const mimeType = ALLOWED_AUDIO_MIMES.has(rawMime) ? rawMime : 'audio/webm';
    const langHint =
      typeof body?.lang === 'string' && body.lang.trim() ? body.lang.trim().slice(0, 24) : '';

    if (!cleanedBase64 || cleanedBase64.length < 100) {
      res.status(400).json({ error: 'لم يتم تسجيل صوت واضح، جرب تتكلم تاني.' });
      return;
    }
    if (cleanedBase64.length > 5_000_000) {
      res.status(413).json({ error: 'التسجيل الصوتي طويل جداً، جرب تسجل جملة أقصر.' });
      return;
    }

    const activeClients = getClients();
    if (!activeClients) {
      res.status(503).json({ error: 'خدمة تحويل الصوت لنص غير متاحة حالياً.' });
      return;
    }

    try {
      const prompt = langHint
        ? `Transcribe this spoken audio accurately in the exact language spoken (likely ${langHint}). Return ONLY the spoken transcription text with no quotes or extra commentary. If there is no clear speech, return an empty string.`
        : 'Transcribe this spoken audio accurately in the exact language spoken. Return ONLY the spoken transcription text with no quotes or extra commentary. If there is no clear speech, return an empty string.';

      const interaction = await activeClients.audioAi.interactions.create(
        {
          model: 'gemini-3.5-transcribe',
          input: [
            {
              type: 'audio',
              data: cleanedBase64,
              mime_type: mimeType,
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
          store: false,
        },
        { timeout: 18000, maxRetries: 0 }
      );

      const transcript = (interaction.output_text ?? '')
        .trim()
        .replace(/^["«»'“”]+|["«»'“”]+$/g, '')
        .trim();

      if (!transcript) {
        res.json({ text: '' });
        return;
      }

      res.json({ text: transcript });
    } catch (err) {
      console.error('Audio transcription error:', err);
      res.status(502).json({ error: 'تعذر تحويل الصوت إلى نص الآن، جرب الكتابة أو حاول تاني.' });
    }
  });

  return router;
}
