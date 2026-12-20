import { memo, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from 'lucide-react';
import { fmt, useSiteLocale } from '../data/siteLocale';
import type { AssistantSource, ChatMessage, UserProfile } from '../types/app';
import {
  speakEnglishPhrase,
  speakLongText,
  stopSpeechPlayback,
} from '../utils/speechPlayer';
import { IllustratedBanner } from './IllustratedBanner';
import { MicErrorNotice, VoiceMicButton } from './VoiceMicButton';

interface AssistantViewProps {
  profile: UserProfile;
}

function extractAnswerAndSuggestions(rawText: string): {
  answer: string;
  suggestions: string[];
} {
  const lines = rawText.split('\n');
  const idx = lines.findIndex(
    (l) => l.trim().startsWith('اقتراحات:') || l.trim().startsWith('Suggestions:')
  );
  if (idx < 0) {
    return { answer: rawText.trim(), suggestions: [] };
  }
  const suggRaw = lines[idx].replace(/^(?:اقتراحات|Suggestions):\s*/, '');
  const suggestions = suggRaw
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 2);
  const answer = lines.slice(0, idx).join('\n').trim();
  return { answer: answer || rawText.trim(), suggestions };
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^[•\-*]\s+/gm, '')
    .replace(/\n+/g, '. ')
    .trim();
}

function renderInlineBold(line: string): ReactNode[] {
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

const FormattedAssistantText = memo(function FormattedAssistantText({
  text,
}: {
  text: string;
}) {
  const lines = text
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  return (
    <div className="space-y-2 text-sm leading-7 text-slate-800">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        const bulletMatch = trimmed.match(/^(?:[•\-*]|\d+\.)\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5 ps-1">
              <span
                className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0E6870]"
                aria-hidden="true"
              />
              <p className="min-w-0 flex-1">{renderInlineBold(bulletMatch[1])}</p>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
});

const ChatComposer = memo(function ChatComposer({
  placeholder,
  askBtn,
  stopBtn,
  isLoading,
  onSend,
  onStop,
}: {
  placeholder: string;
  askBtn: string;
  stopBtn: string;
  isLoading: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [draft, setDraft] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const [micPermissionDenied, setMicPermissionDenied] = useState(false);
  const micRetryRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || isLoading) return;
    setMicError(null);
    setMicPermissionDenied(false);
    setDraft('');
    onSend(clean);
  }

  return (
    <div className="space-y-1.5">
      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        data-lpignore="true"
        data-1p-ignore="true"
        data-form-type="other"
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <label htmlFor="assistant-question" className="sr-only">
          {placeholder}
        </label>
        <input
          ref={inputRef}
          id="assistant-question"
          name="assistant_prompt_field"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-lpignore="true"
          data-1p-ignore="true"
          data-form-type="other"
          maxLength={500}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (micError) setMicError(null);
          }}
          placeholder={placeholder}
          className="w-full min-w-0 rounded-2xl border border-[#DCE1DE] bg-[#F7F6F2] px-4 py-3 text-sm text-[#0D2B30] placeholder:text-slate-400 focus:border-[#0E6870] focus:bg-white focus:outline-none sm:flex-1"
        />
        <div className="flex shrink-0 items-center gap-2">
          <VoiceMicButton
            disabled={isLoading}
            onInterimText={(text) => setDraft(text)}
            onFinalText={(text) => {
              setDraft(text);
              setMicError(null);
              setMicPermissionDenied(false);
              inputRef.current?.focus();
            }}
            onError={setMicError}
            onPermissionDeniedChange={setMicPermissionDenied}
            retryRef={micRetryRef}
          />
          {isLoading ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 transition-colors hover:bg-rose-100 sm:flex-none"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{stopBtn}</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0E6870] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#094F56] disabled:opacity-45 sm:flex-none"
            >
              <span>{askBtn}</span>
              <Send className="h-4 w-4 ltr:rotate-0 rtl:rotate-180" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>
      <MicErrorNotice
        error={micError}
        isPermissionDenied={micPermissionDenied}
        onRetry={() => micRetryRef.current?.()}
      />
    </div>
  );
});

const ASSISTANT_STORAGE_KEY = 'shantet_masr_assistant_messages_v1';
const MAX_SAVED_MESSAGES = 24;

export function AssistantView({ profile }: AssistantViewProps) {
  const locale = useSiteLocale();
  const t = locale.ui.assistant;
  const common = locale.ui.common;

  function buildWelcomeMessage(): ChatMessage {
    return {
      id: 'welcome-msg',
      role: 'assistant',
      text: fmt(t.welcomeFmt, { name: profile.name }),
      suggestions: t.defaultSuggestions,
      timestamp: new Date().toISOString(),
    };
  }

  function loadInitialMessages(): ChatMessage[] {
    if (typeof window === 'undefined') return [buildWelcomeMessage()];
    try {
      const raw = window.localStorage.getItem(ASSISTANT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(-MAX_SAVED_MESSAGES);
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return [buildWelcomeMessage()];
  }

  const [topicIndex, setTopicIndex] = useState<number>(0);
  const [speakingMsgKey, setSpeakingMsgKey] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadInitialMessages());
  const [isLoading, setIsLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const activeAbortRef = useRef<AbortController | null>(null);
  const rafRef = useRef<number | null>(null);

  const userCountry = profile.country?.trim() || 'السعودية';

  // Keep welcome message synchronized with active country language
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-msg') {
        return [
          {
            ...prev[0],
            text: fmt(t.welcomeFmt, { name: profile.name }),
            suggestions: t.defaultSuggestions,
          },
        ];
      }
      return prev;
    });
  }, [locale.key, profile.name, t.welcomeFmt, t.defaultSuggestions]);

  const visiblePrompts =
    topicIndex === 0
      ? t.starters.slice(0, 6)
      : t.starters.filter((p) => p.topicIndex === topicIndex);

  useEffect(() => {
    return () => {
      activeAbortRef.current?.abort();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      stopSpeechPlayback();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isLoading]);

  useEffect(() => {
    if (typeof window === 'undefined' || isLoading) return;
    try {
      const toSave = messages
        .filter((m) => !m.isError && m.text.trim().length > 0 && !m.imageUrl)
        .slice(-MAX_SAVED_MESSAGES);
      if (toSave.length > 0) {
        window.localStorage.setItem(ASSISTANT_STORAGE_KEY, JSON.stringify(toSave));
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, isLoading]);

  function handleStopGeneration() {
    activeAbortRef.current?.abort();
    activeAbortRef.current = null;
    setIsLoading(false);
  }

  function handleResetConversation() {
    handleStopGeneration();
    stopSpeechPlayback();
    setSpeakingMsgKey(null);
    const fresh = [buildWelcomeMessage()];
    setMessages(fresh);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(ASSISTANT_STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // Ignore storage errors
      }
    }
  }

  async function handleCopyReply(msgId: string, text: string) {
    try {
      const clean = text.replace(/\*\*(.*?)\*\*/g, '$1');
      await navigator.clipboard.writeText(clean);
      setCopiedMsgId(msgId);
      setTimeout(() => {
        setCopiedMsgId((prev) => (prev === msgId ? null : prev));
      }, 1600);
    } catch {
      // Ignore clipboard permission denials
    }
  }

  async function handleSpeakReply(
    msgId: string,
    text: string,
    mode: 'local' | 'eg' | 'en'
  ) {
    const key = `${msgId}-${mode}`;
    if (speakingMsgKey === key) {
      stopSpeechPlayback();
      setSpeakingMsgKey(null);
      return;
    }
    setSpeakingMsgKey(key);

    let res: 'api' | 'speech' | 'fallback' | 'cancelled' = 'fallback';
    const cleaned = cleanTextForSpeech(text);
    if (mode === 'local') {
      res = await speakLongText({
        text: cleaned,
        dialect: locale.ttsDialect,
        lang: locale.ttsLang,
      });
    } else if (mode === 'eg') {
      res = await speakLongText({
        text: cleaned,
        dialect: 'eg',
      });
    } else {
      res = await speakEnglishPhrase(cleaned.slice(0, 480));
    }
    if (res !== 'cancelled') {
      setSpeakingMsgKey((prev) => (prev === key ? null : prev));
    }
  }

  async function askQuestion(questionText: string) {
    const clean = questionText.trim();
    if (!clean || isLoading) return;

    stopSpeechPlayback();
    setSpeakingMsgKey(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toISOString(),
    };

    const botMsgId = `bot-${Date.now()}`;
    const nextHistory = [...messages, userMsg];
    setMessages([
      ...nextHistory,
      {
        id: botMsgId,
        role: 'assistant',
        text: '',
        timestamp: new Date().toISOString(),
      },
    ]);
    setIsLoading(true);

    const controller = new AbortController();
    activeAbortRef.current = controller;
    let userCancelled = false;
    const timeoutId = setTimeout(() => controller.abort(), 30000);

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
          scope: 'general',
          siteLanguage: locale.aiLanguageName,
          history: nextHistory
            .filter((m) => !m.isError && m.id !== 'welcome-msg' && m.text.trim().length > 0)
            .slice(-10)
            .map((m) => ({ role: m.role, text: m.text.slice(0, 360) })),
          profile: {
            name: profile.name,
            country: userCountry,
            saudiCity: profile.saudiCity,
            egyptianOrigin: profile.egyptianOrigin,
          },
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
        let receivedSources: AssistantSource[] = [];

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
                sources?: AssistantSource[];
                error?: string;
              };
              if (payload.error) {
                streamError = payload.error;
                break;
              }
              if (payload.delta) {
                accumulated += payload.delta;
                if (rafRef.current === null) {
                  rafRef.current = requestAnimationFrame(() => {
                    rafRef.current = null;
                    const { answer } = extractAnswerAndSuggestions(accumulated);
                    setMessages((prev) =>
                      prev.map((m) => (m.id === botMsgId ? { ...m, text: answer } : m))
                    );
                  });
                }
              }
              if (payload.done) {
                if (rafRef.current !== null) {
                  cancelAnimationFrame(rafRef.current);
                  rafRef.current = null;
                }
                const finalRaw = payload.fullText || accumulated;
                if (finalRaw.trim()) accumulated = finalRaw;
                if (Array.isArray(payload.sources)) {
                  receivedSources = payload.sources;
                }
                const { answer, suggestions } = extractAnswerAndSuggestions(finalRaw);
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === botMsgId
                      ? { ...m, text: answer, suggestions, sources: receivedSources }
                      : m
                  )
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
        const data = (await response.json()) as {
          answer?: string;
          suggestions?: string[];
          sources?: AssistantSource[];
          error?: string;
        };
        clearTimeout(timeoutId);
        if (!response.ok || !data.answer) {
          throw new Error(data.error || common.tryAgain);
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMsgId
              ? { ...m, text: data.answer!, suggestions: data.suggestions, sources: data.sources }
              : m
          )
        );
      }
    } catch (err) {
      clearTimeout(timeoutId);
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      if (isAbort && activeAbortRef.current === null) {
        userCancelled = true;
      }
      if (!userCancelled) {
        const errorMessage = err instanceof Error ? err.message : common.tryAgain;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMsgId
              ? m.text.trim().length > 10
                ? m
                : { ...m, text: errorMessage, isError: true }
              : m
          )
        );
      }
    } finally {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      activeAbortRef.current = null;
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <IllustratedBanner
        src="/src/assets/images/banner_assistant_observatory_1797590990388.jpg"
        alt={t.title}
        heightClass="h-44 sm:h-52"
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
        action={
          <button
            type="button"
            onClick={handleResetConversation}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-white/25 bg-white/95 px-4 py-2 text-xs font-extrabold text-[#0D2B30] shadow-xs transition-colors hover:bg-[#F0F4F4]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.newChatBtn}</span>
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-label={t.title}
          className="flex min-h-[480px] flex-col justify-between rounded-3xl border border-[#E2E4E0] bg-white p-4 sm:p-6 lg:col-span-8"
        >
          <div className="max-h-[470px] space-y-4 overflow-y-auto pb-4 pe-1">
            {messages.map((msg, idx) => {
              const isStreamingThis =
                isLoading && msg.role === 'assistant' && idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-start' : 'items-end'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-4 py-3.5 sm:max-w-[86%] ${
                      msg.role === 'user'
                        ? 'bg-[#0E6870] text-sm font-medium text-white'
                        : msg.isError
                        ? 'border border-rose-200 bg-rose-50 text-sm text-rose-800'
                        : 'border border-[#E2E4E0] bg-[#F7F6F2] text-slate-800'
                    }`}
                  >
                    {msg.role === 'user' || msg.isError ? (
                      <p className="leading-7">{msg.text}</p>
                    ) : msg.text ? (
                      <FormattedAssistantText text={msg.text} />
                    ) : (
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                        <span className="inline-flex gap-1" aria-hidden="true">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-[#0E6870] [animation-delay:-0.2s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-[#0E6870] [animation-delay:-0.1s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-[#0E6870]" />
                        </span>
                        <span>{t.thinkingText}</span>
                      </div>
                    )}

                    {isStreamingThis && msg.text && (
                      <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-[#0E6870]">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0E6870]" />
                        <span>{t.streamingText}</span>
                      </div>
                    )}

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 border-t border-[#E2E4E0]/80 pt-2.5">
                        <p className="mb-1.5 text-[11px] font-extrabold text-slate-500">
                          {t.sourcesLabel}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.map((src) => {
                            let label = src.title || t.sourcesLabel;
                            if (!src.title) {
                              try {
                                label = new URL(src.url).hostname.replace(/^www\./, '');
                              } catch {
                                label = t.sourcesLabel;
                              }
                            }
                            return (
                              <a
                                key={src.url}
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex max-w-[210px] items-center gap-1 truncate rounded-lg border border-[#E2E4E0] bg-white px-2.5 py-1 text-[11px] font-bold text-sky-800 transition-colors hover:border-sky-300 hover:bg-sky-50"
                              >
                                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span className="truncate">{label}</span>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {msg.role === 'assistant' && !msg.isError && msg.text && !isStreamingThis && (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E2E4E0]/70 pt-2.5">
                        <button
                          type="button"
                          onClick={() => void handleSpeakReply(msg.id, msg.text, 'local')}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 transition-colors hover:bg-emerald-50"
                        >
                          <Volume2 className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {speakingMsgKey === `${msg.id}-local`
                              ? common.stopAudio
                              : common.listenAiVoice}
                          </span>
                        </button>
                        {locale.ttsDialect !== 'eg' && (
                          <button
                            type="button"
                            onClick={() => void handleSpeakReply(msg.id, msg.text, 'eg')}
                            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#0E6870] transition-colors hover:bg-[#F0F4F4]"
                          >
                            <Volume2 className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {speakingMsgKey === `${msg.id}-eg`
                                ? common.stopAudio
                                : common.listenEgyptian}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleCopyReply(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 transition-colors hover:bg-slate-100"
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                              <span className="text-emerald-700">{common.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>{common.copy}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {msg.isError && (
                      <button
                        type="button"
                        onClick={() => {
                          const lastUser = [...messages]
                            .reverse()
                            .find((m) => m.role === 'user');
                          if (lastUser) void askQuestion(lastUser.text);
                        }}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 underline"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{common.tryAgain}</span>
                      </button>
                    )}
                  </div>

                  {msg.suggestions && msg.suggestions.length > 0 && !isStreamingThis && (
                    <div className="mt-2.5 flex flex-wrap justify-end gap-2">
                      {msg.suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void askQuestion(suggestion)}
                          className="rounded-xl border border-[#0E6870]/15 bg-[#F0F4F4] px-3.5 py-1.5 text-xs font-bold text-[#0D2B30] transition-colors hover:bg-[#E1ECEC] disabled:opacity-50"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-slate-100 pt-4">
            <ChatComposer
              placeholder={t.placeholder}
              askBtn={t.askBtn}
              stopBtn={t.stopBtn}
              isLoading={isLoading}
              onSend={(q) => void askQuestion(q)}
              onStop={handleStopGeneration}
            />
          </div>
        </section>

        <aside
          aria-label={t.sidebarTitle}
          className="space-y-4 rounded-3xl border border-[#E2E4E0] bg-white p-5 lg:col-span-4"
        >
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#0D2B30]">
              {t.sidebarTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{t.sidebarSub}</p>
          </div>

          <div role="tablist" aria-label={t.sidebarTitle} className="flex flex-wrap gap-1.5">
            {t.topics.map((topicLabel, idx) => {
              const active = topicIndex === idx;
              return (
                <button
                  key={topicLabel}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTopicIndex(idx)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0E6870] text-white'
                      : 'border border-[#E2E4E0] bg-[#F7F6F2] text-slate-700 hover:border-[#0E6870]/45'
                  }`}
                >
                  {topicLabel}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            {visiblePrompts.map((prompt) => (
              <button
                key={prompt.text}
                type="button"
                disabled={isLoading}
                onClick={() => void askQuestion(prompt.text)}
                className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] px-3.5 py-3 text-start text-xs font-bold leading-relaxed text-slate-800 transition-colors hover:border-[#0E6870]/40 hover:bg-[#F0F4F4] disabled:opacity-50"
              >
                <span>{prompt.text}</span>
                <span className="shrink-0 text-[11px] font-extrabold text-[#0E6870]">
                  {t.askPillLabel}
                </span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <p className="text-xs font-extrabold text-emerald-900">{t.liveBadgeTitle}</p>
            <p className="mt-1 text-xs leading-6 text-emerald-800">{t.liveBadgeBody}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
