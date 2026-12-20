import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Droplets,
  Leaf,
  Recycle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Sun,
  TrendingUp,
  Trees,
  Volume2,
  Wind,
} from 'lucide-react';
import {
  fmt,
  getLocalizedEcoIssue,
  getLocalizedEcoReadiness,
  useSiteLocale,
} from '../data/siteLocale';
import type { ChatMessage, EcoIssue, EcoSimState } from '../types/app';
import { playSuccessChime } from '../utils/soundFx';
import { speakLongText, stopSpeechPlayback } from '../utils/speechPlayer';
import { MicErrorNotice, VoiceMicButton } from './VoiceMicButton';

interface Egypt2050ViewProps {
  issues: EcoIssue[];
  completedEcoIds: string[];
  ecoSim: EcoSimState;
  onUpdateEcoSim: (next: EcoSimState) => void;
  onCompleteEco: (ecoId: string, points: number) => void;
}

type HotspotKey = 'nile' | 'solar' | 'monorail' | 'air';

interface ImageHotspot {
  key: HotspotKey;
  issueId: string;
  leftPercent: number;
  topPercent: number;
  simField: keyof EcoSimState;
}

const IMAGE_HOTSPOTS: ImageHotspot[] = [
  { key: 'solar', issueId: 'solar-power', leftPercent: 68, topPercent: 32, simField: 'solarPercent' },
  { key: 'monorail', issueId: 'green-cities', leftPercent: 74, topPercent: 66, simField: 'greeneryPercent' },
  { key: 'nile', issueId: 'nile-clean', leftPercent: 22, topPercent: 72, simField: 'recyclingPercent' },
  { key: 'air', issueId: 'water-saving', leftPercent: 22, topPercent: 34, simField: 'greeneryPercent' },
];

function stripSuggestionsLine(raw: string): string {
  const lines = raw.split('\n');
  const idx = lines.findIndex(
    (l) => l.trim().startsWith('اقتراحات:') || l.trim().startsWith('Suggestions:')
  );
  if (idx < 0) return raw.trim();
  return lines.slice(0, idx).join('\n').trim() || raw.trim();
}

function renderAdvisorInlineBold(line: string): ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-extrabold text-[#0D2B30]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedAdvisorReply({ text }: { text: string }) {
  const lines = text
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);
  return (
    <div className="space-y-1.5 text-sm leading-7 text-slate-800">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        const bulletMatch = trimmed.match(/^(?:[•\-*]|\d+\.)\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 ps-1">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
              <p className="min-w-0 flex-1">{renderAdvisorInlineBold(bulletMatch[1])}</p>
            </div>
          );
        }
        return <p key={idx}>{renderAdvisorInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}

export function Egypt2050View({
  issues,
  completedEcoIds,
  ecoSim,
  onUpdateEcoSim,
  onCompleteEco,
}: Egypt2050ViewProps) {
  const locale = useSiteLocale();
  const t = locale.ui.egypt2050;
  const common = locale.ui.common;

  const localizedIssues = useMemo(
    () => issues.map((item) => getLocalizedEcoIssue(item, locale)),
    [issues, locale]
  );

  const [selectedId, setSelectedId] = useState<string>(issues[0]?.id ?? 'nile-clean');
  const [activeHotspotKey, setActiveHotspotKey] = useState<HotspotKey>('solar');
  const [quizSelection, setQuizSelection] = useState<Record<string, number>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Egypt 2050 Dedicated AI Specialist state
  const [advisorMessages, setAdvisorMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'eco-welcome',
      role: 'assistant',
      text: t.advisorWelcome,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [advisorInput, setAdvisorInput] = useState('');
  const [advisorMicError, setAdvisorMicError] = useState<string | null>(null);
  const [advisorMicPermissionDenied, setAdvisorMicPermissionDenied] = useState(false);
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const advisorMicRetryRef = useRef<(() => void) | null>(null);
  const advisorAbortRef = useRef<AbortController | null>(null);
  const advisorRafRef = useRef<number | null>(null);
  const advisorInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setAdvisorMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'eco-welcome') {
        return [{ ...prev[0], text: t.advisorWelcome }];
      }
      return prev;
    });
  }, [t.advisorWelcome]);

  const activeIssue =
    localizedIssues.find((item) => item.id === selectedId) ?? localizedIssues[0];
  const isCompleted = activeIssue ? completedEcoIds.includes(activeIssue.id) : false;
  const readiness = getLocalizedEcoReadiness(ecoSim, locale);
  const activeHotspot =
    IMAGE_HOTSPOTS.find((h) => h.key === activeHotspotKey) ?? IMAGE_HOTSPOTS[0];

  const selectedQuizAnswer = activeIssue ? quizSelection[activeIssue.id] : undefined;
  const quizAnsweredCorrectly =
    activeIssue && selectedQuizAnswer === activeIssue.correctOptionIndex;

  const pollutionLevel = Math.max(0, (100 - readiness.score) / 100);
  const imageSaturation = (0.58 + (readiness.score / 100) * 0.56).toFixed(2);
  const imageBrightness = (0.86 + (readiness.score / 100) * 0.16).toFixed(2);
  const hazeOpacity = Math.min(0.42, pollutionLevel * 0.45).toFixed(2);
  const sunBloomOpacity = ((ecoSim.solarPercent / 100) * 0.35).toFixed(2);
  const waterWasteCount = Math.max(0, Math.round(((100 - ecoSim.recyclingPercent) / 100) * 6));

  function handleSelectHotspot(spot: ImageHotspot) {
    setActiveHotspotKey(spot.key);
    setSelectedId(spot.issueId);
  }

  function handleBoostFromImage(spot: ImageHotspot) {
    playSuccessChime();
    const targetVal =
      spot.simField === 'solarPercent' ? 95 : spot.simField === 'recyclingPercent' ? 90 : 92;
    onUpdateEcoSim({
      ...ecoSim,
      [spot.simField]: targetVal,
    });
    setSelectedId(spot.issueId);
  }

  function handleSelectQuizOption(idx: number) {
    if (!activeIssue) return;
    setQuizSelection((prev) => ({ ...prev, [activeIssue.id]: idx }));
    if (idx === activeIssue.correctOptionIndex && !isCompleted) {
      playSuccessChime();
      onCompleteEco(activeIssue.id, activeIssue.points);
    }
  }

  function handleCompleteClick() {
    if (!activeIssue) return;
    if (!isCompleted) {
      playSuccessChime();
    }
    onCompleteEco(activeIssue.id, activeIssue.points);
  }

  useEffect(() => {
    return () => {
      advisorAbortRef.current?.abort();
      if (advisorRafRef.current !== null) {
        cancelAnimationFrame(advisorRafRef.current);
      }
      stopSpeechPlayback();
    };
  }, []);

  async function speakText(key: string, rawText: string) {
    if (speakingId === key) {
      stopSpeechPlayback();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(key);
    const res = await speakLongText({
      text: rawText,
      dialect: locale.ttsDialect,
      lang: locale.ttsLang,
      mode: 'story',
    });
    if (res !== 'cancelled') {
      setSpeakingId((prev) => (prev === key ? null : prev));
    }
  }

  function handleStopAdvisor() {
    advisorAbortRef.current?.abort();
    advisorAbortRef.current = null;
    setAdvisorLoading(false);
  }

  function handleResetAdvisor() {
    handleStopAdvisor();
    stopSpeechPlayback();
    setSpeakingId(null);
    setAdvisorMessages([
      {
        id: 'eco-welcome',
        role: 'assistant',
        text: t.advisorWelcome,
        timestamp: new Date().toISOString(),
      },
    ]);
  }

  async function askEcoAdvisor(questionText: string) {
    const clean = questionText.trim();
    if (!clean || advisorLoading) return;

    stopSpeechPlayback();
    setSpeakingId(null);

    const userMsg: ChatMessage = {
      id: `eco-user-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toISOString(),
    };
    const botId = `eco-bot-${Date.now()}`;
    const nextHistory = [...advisorMessages, userMsg];

    setAdvisorMessages([
      ...nextHistory,
      { id: botId, role: 'assistant', text: '', timestamp: new Date().toISOString() },
    ]);
    setAdvisorInput('');
    setAdvisorLoading(true);

    const controller = new AbortController();
    advisorAbortRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 32000);

    try {
      const response = await fetch('/api/assistant?stream=1', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        signal: controller.signal,
        body: JSON.stringify({
          message: clean,
          scope: 'egypt2050',
          siteLanguage: locale.aiLanguageName,
          ecoSimContext: {
            solarPercent: ecoSim.solarPercent,
            recyclingPercent: ecoSim.recyclingPercent,
            greeneryPercent: ecoSim.greeneryPercent,
            score: readiness.score,
          },
          history: nextHistory
            .filter((m) => !m.isError && m.id !== 'eco-welcome' && m.text.trim().length > 0)
            .slice(-10)
            .map((m) => ({ role: m.role, text: m.text.slice(0, 360) })),
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok && !contentType.includes('text/event-stream')) {
        const errData = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || common.tryAgain);
      }

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let accumulated = '';
        let streamError: string | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const evt of events) {
            const dataLine = evt.split('\n').find((line) => line.startsWith('data:'));
            if (!dataLine) continue;
            try {
              const payload = JSON.parse(dataLine.slice(5).trim()) as {
                delta?: string;
                done?: boolean;
                fullText?: string;
                error?: string;
              };
              if (payload.error) {
                streamError = payload.error;
                break;
              }
              if (payload.delta) {
                accumulated += payload.delta;
                if (advisorRafRef.current === null) {
                  advisorRafRef.current = requestAnimationFrame(() => {
                    advisorRafRef.current = null;
                    const cleanAnswer = stripSuggestionsLine(accumulated);
                    setAdvisorMessages((prev) =>
                      prev.map((m) => (m.id === botId ? { ...m, text: cleanAnswer } : m))
                    );
                  });
                }
              }
              if (payload.done) {
                if (advisorRafRef.current !== null) {
                  cancelAnimationFrame(advisorRafRef.current);
                  advisorRafRef.current = null;
                }
                const finalRaw = payload.fullText || accumulated;
                if (finalRaw.trim()) accumulated = finalRaw;
                const cleanAnswer = stripSuggestionsLine(finalRaw);
                setAdvisorMessages((prev) =>
                  prev.map((m) => (m.id === botId ? { ...m, text: cleanAnswer } : m))
                );
              }
            } catch {
              // Ignore malformed partial frame
            }
          }
          if (streamError) break;
        }
        clearTimeout(timeoutId);
        if (streamError) throw new Error(streamError);
        if (!accumulated.trim()) throw new Error(common.tryAgain);
      } else {
        const data = (await response.json()) as { answer?: string; error?: string };
        clearTimeout(timeoutId);
        if (!response.ok || !data.answer) {
          throw new Error(data.error || common.tryAgain);
        }
        setAdvisorMessages((prev) =>
          prev.map((m) => (m.id === botId ? { ...m, text: data.answer! } : m))
        );
      }
    } catch (err) {
      clearTimeout(timeoutId);
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      if (!(isAbort && advisorAbortRef.current === null)) {
        const errorMessage = err instanceof Error ? err.message : common.tryAgain;
        setAdvisorMessages((prev) =>
          prev.map((m) =>
            m.id === botId ? { ...m, text: errorMessage, isError: true } : m
          )
        );
      }
    } finally {
      if (advisorRafRef.current !== null) {
        cancelAnimationFrame(advisorRafRef.current);
        advisorRafRef.current = null;
      }
      advisorAbortRef.current = null;
      setAdvisorLoading(false);
    }
  }

  function handleAdvisorSubmit(e: FormEvent) {
    e.preventDefault();
    void askEcoAdvisor(advisorInput);
  }

  const presets: Array<{ label: string; sim: EcoSimState }> = [
    { label: t.presetStart, sim: { solarPercent: 25, recyclingPercent: 20, greeneryPercent: 30 } },
    { label: t.preset2035, sim: { solarPercent: 65, recyclingPercent: 60, greeneryPercent: 65 } },
    { label: t.preset2050, sim: { solarPercent: 95, recyclingPercent: 90, greeneryPercent: 92 } },
  ];

  const wasteChips = [
    { left: '14%', top: '78%' },
    { left: '26%', top: '84%' },
    { left: '34%', top: '76%' },
    { left: '18%', top: '87%' },
    { left: '41%', top: '82%' },
    { left: '10%', top: '72%' },
  ];

  const hotspotMeta = t.hotspots[activeHotspot.key];

  return (
    <div className="space-y-6">
      {/* Interactive Simulator Showcase */}
      <section
        aria-labelledby="eco-sim-heading"
        className="rounded-3xl border border-[#E2E4E0] bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold text-emerald-700">
              {fmt(t.eyebrowFmt, {
                done: completedEcoIds.length,
                total: localizedIssues.length,
              })}
            </p>
            <h1
              id="eco-sim-heading"
              className="mt-1 font-display text-2xl font-extrabold text-[#0D2B30] sm:text-3xl"
            >
              {t.title}
            </h1>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const section = document.getElementById('egypt2050-ai-section');
                section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setTimeout(() => {
                  const inputEl = document.getElementById('egypt2050-ai-input');
                  if (inputEl instanceof HTMLInputElement) inputEl.focus();
                }, 380);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-emerald-800"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.advisorTitle}</span>
            </button>
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onUpdateEcoSim(preset.sim)}
                className="whitespace-nowrap rounded-xl border border-slate-200 bg-[#F7F6F2] px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-900"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#E2E4E0] bg-slate-50 shadow-2xs">
              <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-50">
                {!heroImgFailed && (
                  <img
                    src="/src/assets/images/egypt_2050_vision_1796939647691.jpg"
                    alt={t.title}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    style={{
                      filter: `saturate(${imageSaturation}) brightness(${imageBrightness})`,
                    }}
                    className="h-full w-full object-cover object-center transition-all duration-500"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-amber-900/60 via-stone-600/35 to-transparent transition-opacity duration-500"
                  style={{ opacity: Number(hazeOpacity) }}
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_28%,rgba(253,224,71,0.55),transparent_52%)] transition-opacity duration-500"
                  style={{ opacity: Number(sunBloomOpacity) }}
                />

                {waterWasteCount > 0 &&
                  wasteChips.slice(0, waterWasteCount).map((pos, idx) => (
                    <span
                      key={idx}
                      aria-hidden="true"
                      style={{ left: pos.left, top: pos.top }}
                      className="pointer-events-none absolute h-2 w-3.5 rotate-12 rounded-sm border border-slate-500/70 bg-slate-100/90 shadow-xs"
                    />
                  ))}

                {IMAGE_HOTSPOTS.map((spot) => {
                  const isSpotActive = spot.key === activeHotspotKey;
                  const spotVal = ecoSim[spot.simField];
                  const label = t.hotspots[spot.key].label;
                  return (
                    <button
                      key={spot.key}
                      type="button"
                      onClick={() => handleSelectHotspot(spot)}
                      style={{ left: `${spot.leftPercent}%`, top: `${spot.topPercent}%` }}
                      className={`group absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold shadow-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6870] ${
                        isSpotActive
                          ? 'z-20 scale-105 border-white bg-[#0E6870] text-white'
                          : 'z-10 border-white/90 bg-white/92 text-[#0D2B30] hover:scale-105 hover:bg-emerald-600 hover:text-white'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          spotVal >= 75
                            ? 'bg-emerald-400'
                            : spotVal >= 50
                            ? 'bg-amber-400'
                            : 'bg-rose-500'
                        }`}
                      />
                      <span className="whitespace-nowrap">{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E4E0] bg-[#F7F6F2] px-4 py-2.5">
                <p className="text-xs font-bold text-slate-800">
                  <span className="text-emerald-700">{hotspotMeta.label}: </span>
                  {ecoSim[activeHotspot.simField]}%
                </p>
                <button
                  type="button"
                  onClick={() => handleBoostFromImage(activeHotspot)}
                  className="whitespace-nowrap rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white transition-colors hover:bg-emerald-700"
                >
                  {hotspotMeta.boost}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E4E0] bg-white px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-extrabold">
                  {readiness.score >= 80 ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  ) : readiness.score >= 55 ? (
                    <TrendingUp className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                  )}
                  <span className="text-[#0D2B30]">{readiness.statusLabel}</span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-bold tabular-nums text-slate-600">
                  <span>
                    {t.telemetryReady}{' '}
                    <strong className="text-emerald-700">{readiness.score}%</strong>
                  </span>
                  <span>
                    {t.telemetryWater}{' '}
                    <strong className="text-sky-700">{readiness.nileClarity}</strong>
                  </span>
                  <span>
                    {t.telemetryCo2}{' '}
                    <strong className="text-[#0E6870]">{readiness.co2ReductionPercent}%</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3.5 lg:col-span-5">
            <div className="rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="solar-slider"
                  className="flex items-center gap-2 text-sm font-extrabold text-[#0D2B30]"
                >
                  <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  <span>{t.solarLabel}</span>
                </label>
                <span className="font-display text-base font-extrabold text-[#0E6870] tabular-nums">
                  {ecoSim.solarPercent}%
                </span>
              </div>
              <input
                id="solar-slider"
                type="range"
                min={0}
                max={100}
                value={ecoSim.solarPercent}
                onChange={(e) =>
                  onUpdateEcoSim({ ...ecoSim, solarPercent: Number(e.target.value) })
                }
                className="mt-2.5 w-full accent-amber-500"
              />
              <p className="mt-1 text-[11px] text-slate-500">{t.solarDesc}</p>
            </div>

            <div className="rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="recycling-slider"
                  className="flex items-center gap-2 text-sm font-extrabold text-[#0D2B30]"
                >
                  <Recycle className="h-4 w-4 text-sky-600" aria-hidden="true" />
                  <span>{t.recyclingLabel}</span>
                </label>
                <span className="font-display text-base font-extrabold text-sky-700 tabular-nums">
                  {ecoSim.recyclingPercent}%
                </span>
              </div>
              <input
                id="recycling-slider"
                type="range"
                min={0}
                max={100}
                value={ecoSim.recyclingPercent}
                onChange={(e) =>
                  onUpdateEcoSim({ ...ecoSim, recyclingPercent: Number(e.target.value) })
                }
                className="mt-2.5 w-full accent-sky-600"
              />
              <p className="mt-1 text-[11px] text-slate-500">{t.recyclingDesc}</p>
            </div>

            <div className="rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="greenery-slider"
                  className="flex items-center gap-2 text-sm font-extrabold text-[#0D2B30]"
                >
                  <Trees className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{t.greeneryLabel}</span>
                </label>
                <span className="font-display text-base font-extrabold text-emerald-700 tabular-nums">
                  {ecoSim.greeneryPercent}%
                </span>
              </div>
              <input
                id="greenery-slider"
                type="range"
                min={0}
                max={100}
                value={ecoSim.greeneryPercent}
                onChange={(e) =>
                  onUpdateEcoSim({ ...ecoSim, greeneryPercent: Number(e.target.value) })
                }
                className="mt-2.5 w-full accent-emerald-600"
              />
              <p className="mt-1 text-[11px] text-slate-500">{t.greeneryDesc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Egypt 2050 AI Specialist Panel (Strictly Egypt 2050 Scope) */}
      <section
        id="egypt2050-ai-section"
        aria-labelledby="egypt2050-ai-title"
        className="scroll-mt-24 rounded-3xl border-2 border-emerald-200/80 bg-gradient-to-br from-[#F2FBF6] via-white to-[#F6FAFE] p-5 sm:p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-xs">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="inline-block rounded-lg bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                {t.advisorScopeBadge}
              </span>
              <h2
                id="egypt2050-ai-title"
                className="mt-1 font-display text-xl font-extrabold text-[#0D2B30]"
              >
                {t.advisorTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">{t.advisorSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAdvisor}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.advisorResetBtn}</span>
          </button>
        </div>

        {/* Starter Prompts */}
        <div className="mt-3.5 flex flex-wrap gap-2">
          {t.advisorStarters.map((starter) => (
            <button
              key={starter}
              type="button"
              disabled={advisorLoading}
              onClick={() => void askEcoAdvisor(starter)}
              className="rounded-xl border border-emerald-200/80 bg-white px-3 py-1.5 text-start text-xs font-bold text-slate-800 transition-colors hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50"
            >
              {starter}
            </button>
          ))}
        </div>

        {/* Conversation Thread */}
        <div className="mt-4 max-h-[340px] space-y-3 overflow-y-auto rounded-2xl border border-[#E2E4E0] bg-white/90 p-4">
          {advisorMessages.map((msg, idx) => {
            const isStreamingThis =
              advisorLoading && msg.role === 'assistant' && idx === advisorMessages.length - 1;
            const voiceKey = `advisor-${msg.id}`;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-start' : 'items-end'
                }`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-4 py-3 sm:max-w-[85%] ${
                    msg.role === 'user'
                      ? 'bg-[#0E6870] text-sm font-medium text-white'
                      : msg.isError
                      ? 'border border-rose-200 bg-rose-50 text-sm text-rose-800'
                      : 'border border-emerald-100 bg-[#F7FCF9] text-slate-800'
                  }`}
                >
                  {msg.role === 'user' || msg.isError ? (
                    <p className="leading-7">{msg.text}</p>
                  ) : msg.text ? (
                    <FormattedAdvisorReply text={msg.text} />
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                      <span className="h-2 w-2 animate-ping rounded-full bg-emerald-600" />
                      <span>{common.loading}</span>
                    </div>
                  )}

                  {msg.role === 'assistant' && !msg.isError && msg.text && !isStreamingThis && (
                    <div className="mt-2.5 flex items-center gap-2 border-t border-emerald-100 pt-2">
                      <button
                        type="button"
                        onClick={() => void speakText(voiceKey, msg.text)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-2xs hover:bg-emerald-50"
                      >
                        <Volume2 className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {speakingId === voiceKey ? common.stopAudio : common.listenAiVoice}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 space-y-1.5">
          <form
            onSubmit={handleAdvisorSubmit}
            autoComplete="off"
            data-lpignore="true"
            data-1p-ignore="true"
            data-form-type="other"
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <label htmlFor="egypt2050-ai-input" className="sr-only">
              {t.advisorPlaceholder}
            </label>
            <input
              ref={advisorInputRef}
              id="egypt2050-ai-input"
              name="egypt2050_advisor_field"
              type="text"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              maxLength={400}
              value={advisorInput}
              onChange={(e) => {
                setAdvisorInput(e.target.value);
                if (advisorMicError) setAdvisorMicError(null);
              }}
              placeholder={t.advisorPlaceholder}
              className="w-full min-w-0 rounded-2xl border border-emerald-200 bg-white px-4 py-2.5 text-sm text-[#0D2B30] placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none sm:flex-1"
            />
            <div className="flex shrink-0 items-center gap-2">
              <VoiceMicButton
                compact
                disabled={advisorLoading}
                onInterimText={(text) => setAdvisorInput(text)}
                onFinalText={(text) => {
                  setAdvisorInput(text);
                  setAdvisorMicError(null);
                  setAdvisorMicPermissionDenied(false);
                  advisorInputRef.current?.focus();
                }}
                onError={setAdvisorMicError}
                onPermissionDeniedChange={setAdvisorMicPermissionDenied}
                retryRef={advisorMicRetryRef}
              />
              {advisorLoading ? (
                <button
                  type="button"
                  onClick={handleStopAdvisor}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 sm:flex-none"
                >
                  <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{t.advisorStopBtn}</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!advisorInput.trim()}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-45 sm:flex-none"
                >
                  <span>{t.advisorAskBtn}</span>
                  <Send className="h-3.5 w-3.5 ltr:rotate-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>
          <MicErrorNotice
            error={advisorMicError}
            isPermissionDenied={advisorMicPermissionDenied}
            onRetry={() => advisorMicRetryRef.current?.()}
          />
        </div>
      </section>

      {/* Environmental Files & Challenges */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <aside aria-label={t.filesHeading} className="space-y-2.5 lg:col-span-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-base font-extrabold text-[#0D2B30]">
              {t.filesHeading}
            </h2>
            <span className="text-xs font-bold text-emerald-700 tabular-nums">
              {fmt(t.filesCountFmt, {
                done: completedEcoIds.length,
                total: localizedIssues.length,
              })}
            </span>
          </div>

          {localizedIssues.map((issue) => {
            const selected = issue.id === activeIssue?.id;
            const solved = completedEcoIds.includes(issue.id);
            const Icon =
              issue.id === 'solar-power'
                ? Wind
                : issue.id === 'nile-clean' || issue.id === 'water-saving'
                ? Droplets
                : issue.id === 'red-sea-coral'
                ? Sparkles
                : Leaf;

            return (
              <button
                key={issue.id}
                type="button"
                onClick={() => setSelectedId(issue.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-start transition-all ${
                  selected
                    ? 'border-emerald-600 bg-emerald-50/70 shadow-xs'
                    : 'border-[#E2E4E0] bg-white hover:border-[#0E6870]/25'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    solved
                      ? 'bg-emerald-600 text-white'
                      : selected
                      ? 'bg-[#0D2B30] text-white'
                      : 'bg-[#F7F6F2] text-slate-700'
                  }`}
                >
                  {solved ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-slate-500">
                    {issue.category} · +{issue.points} {common.pointsUnit}
                  </p>
                  <p className="mt-0.5 truncate font-display text-sm font-extrabold text-[#0D2B30]">
                    {issue.title}
                  </p>
                </div>
              </button>
            );
          })}
        </aside>

        {activeIssue && (
          <section
            aria-labelledby="eco-issue-title"
            className="space-y-5 rounded-3xl border border-[#E2E4E0] bg-white p-6 lg:col-span-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-emerald-700">{activeIssue.category}</p>
                <h2
                  id="eco-issue-title"
                  className="mt-1 font-display text-2xl font-extrabold text-[#0D2B30]"
                >
                  {activeIssue.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  void speakText(
                    `issue-${activeIssue.id}`,
                    `${activeIssue.title}. ${activeIssue.problem}. ${activeIssue.solutions[0]}`
                  )
                }
                aria-pressed={speakingId === `issue-${activeIssue.id}`}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                  speakingId === `issue-${activeIssue.id}`
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-[#F7F6F2] text-slate-800 hover:border-emerald-400'
                }`}
              >
                <Volume2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>
                  {speakingId === `issue-${activeIssue.id}`
                    ? common.stopAudio
                    : t.listenSummaryBtn}
                </span>
              </button>
            </div>

            <div className="rounded-2xl bg-rose-50/75 p-4">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-rose-800">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>{t.problemHeading}</span>
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {activeIssue.problem}
              </p>
              <p className="mt-2 text-xs font-bold text-rose-700">
                {t.impactPrefix} {activeIssue.impactStat}
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50/75 p-4">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{t.solutionsHeading}</span>
              </p>
              <ol className="mt-2.5 space-y-2 text-sm text-slate-800">
                {activeIssue.solutions.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-extrabold text-white tabular-nums">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200/70 bg-[#F7F6F2] p-4">
                <p className="text-xs font-extrabold text-emerald-800">
                  {t.egyptProjectLabel}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {activeIssue.egyptAction}
                </p>
              </div>
              <div className="rounded-2xl border border-[#0E6870]/20 bg-[#F0F4F4] p-4">
                <p className="text-xs font-extrabold text-[#0E6870]">
                  {t.partnerProjectLabel}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {activeIssue.saudiAction}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
              <p className="text-xs font-extrabold text-sky-900">{t.outcomeLabel}</p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {activeIssue.future2050Outcome}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4">
              <p className="text-xs font-extrabold text-[#0D2B30]">{t.quizHeading}</p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {activeIssue.quizQuestion}
              </p>

              <div className="mt-3 space-y-2">
                {activeIssue.quizOptions.map((option, idx) => {
                  const chosen = selectedQuizAnswer === idx;
                  const isCorrectOpt = idx === activeIssue.correctOptionIndex;

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleSelectQuizOption(idx)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-start text-xs font-bold transition-colors ${
                        chosen && isCorrectOpt
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : chosen && !isCorrectOpt
                          ? 'border-rose-400 bg-rose-50 text-rose-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#0E6870]/45'
                      }`}
                    >
                      <span>{option}</span>
                      {chosen && isCorrectOpt && <Check className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              {selectedQuizAnswer !== undefined && !quizAnsweredCorrectly && (
                <p className="mt-2 text-xs font-bold text-rose-700">{t.quizWrong}</p>
              )}
              {quizAnsweredCorrectly && (
                <p className="mt-2 text-xs font-extrabold text-emerald-700">{t.quizCorrect}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">{t.commitHint}</p>
              <button
                type="button"
                onClick={handleCompleteClick}
                className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-extrabold transition-colors ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0E6870] text-white shadow-xs hover:bg-[#094F56]'
                }`}
              >
                {isCompleted ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {fmt(t.completedBadgeFmt, {
                        points: activeIssue.points,
                        unit: common.pointsUnit,
                      })}
                    </span>
                  </>
                ) : (
                  <>
                    <Leaf className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {fmt(t.commitBtnFmt, {
                        points: activeIssue.points,
                        unit: common.pointsUnit,
                      })}
                    </span>
                  </>
                )}
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
