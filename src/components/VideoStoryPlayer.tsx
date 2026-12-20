import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSiteLocale } from '../data/siteLocale';
import {
  prefetchDialectPhrase,
  speakDialectPhrase,
  stopSpeechPlayback,
  unlockSpeechAudio,
  type SpeechDialect,
} from '../utils/speechPlayer';

export interface VideoScene {
  id: string;
  imageUrl: string;
  caption: string;
  narrationText: string;
  attribution?: string;
}

interface VideoStoryPlayerProps {
  title: string;
  subtitle?: string;
  scenes: VideoScene[];
  videoUrl?: string;
  onPlayStart?: () => void;
  silentMode?: boolean;
  aiVoiceNarration?: boolean;
  narrationDialect?: SpeechDialect;
  narrationLang?: string;
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.min(30, Math.floor(sec)));
  const mm = String(Math.floor(safe / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function VideoStoryPlayer({
  title,
  subtitle,
  scenes,
  videoUrl,
  onPlayStart,
  silentMode = false,
  aiVoiceNarration = false,
  narrationDialect,
  narrationLang,
}: VideoStoryPlayerProps) {
  const locale = useSiteLocale();
  const labels = locale.ui.traditions;
  const activeDialect = narrationDialect ?? locale.ttsDialect;
  const activeLang = narrationLang ?? locale.ttsLang;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [videoTimeSec, setVideoTimeSec] = useState(0);
  const [videoDurationSec, setVideoDurationSec] = useState(24);
  const timerRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playSessionRef = useRef(0);
  const prevResetKeyRef = useRef<string | null>(null);

  const isRealVideo = Boolean(videoUrl);
  const useAiVoiceOnRealVideo = isRealVideo && aiVoiceNarration && !silentMode;
  const safeScenes = scenes.length > 0 ? scenes : [];
  const currentScene = safeScenes[activeIndex] ?? safeScenes[0];
  const resetKey = `${title}::${videoUrl ?? ''}::${activeDialect}::${activeLang}::${safeScenes.map((s) => s.id).join(',')}`;

  useEffect(() => {
    if (prevResetKeyRef.current === null) {
      prevResetKeyRef.current = resetKey;
      return;
    }
    if (prevResetKeyRef.current === resetKey) return;
    prevResetKeyRef.current = resetKey;

    playSessionRef.current += 1;
    setIsPlaying(false);
    setActiveIndex(0);
    setSceneProgress(0);
    setVideoTimeSec(0);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (!silentMode && (!isRealVideo || aiVoiceNarration)) {
      stopSpeechPlayback();
    }
  }, [resetKey, silentMode, isRealVideo, aiVoiceNarration]);

  useEffect(() => {
    if (!useAiVoiceOnRealVideo) return;
    const firstNarration = safeScenes[0]?.narrationText?.trim();
    if (firstNarration) {
      prefetchDialectPhrase({
        text: firstNarration,
        dialect: activeDialect,
        lang: activeLang,
        mode: 'story',
      });
    }
  }, [useAiVoiceOnRealVideo, resetKey, safeScenes, activeDialect, activeLang]);

  useEffect(() => {
    return () => {
      playSessionRef.current += 1;
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (!silentMode && (!isRealVideo || aiVoiceNarration)) {
        stopSpeechPlayback();
      }
    };
  }, [silentMode, isRealVideo, aiVoiceNarration]);

  useEffect(() => {
    if (!useAiVoiceOnRealVideo) return;
    if (!isPlaying || safeScenes.length === 0) {
      stopSpeechPlayback();
      return;
    }

    const sessionId = ++playSessionRef.current;
    const scene = safeScenes[activeIndex] ?? safeScenes[0];
    const nextScene = safeScenes[activeIndex + 1];

    if (nextScene?.narrationText) {
      prefetchDialectPhrase({
        text: nextScene.narrationText,
        dialect: activeDialect,
        lang: activeLang,
        mode: 'story',
      });
    }

    let cancelled = false;
    let fallbackTimer: number | null = null;

    const advanceToNextOrStop = () => {
      if (cancelled || sessionId !== playSessionRef.current) return;
      if (activeIndex < safeScenes.length - 1) {
        const nextIdx = activeIndex + 1;
        if (videoRef.current) {
          const total = Math.min(30, videoRef.current.duration || videoDurationSec || 24);
          const targetTime = (nextIdx / safeScenes.length) * total + 0.05;
          if (Math.abs(videoRef.current.currentTime - targetTime) > 1.2) {
            videoRef.current.currentTime = targetTime;
            setVideoTimeSec(targetTime);
          }
          if (videoRef.current.paused) {
            void videoRef.current.play().catch(() => {});
          }
        }
        setSceneProgress(0);
        setActiveIndex(nextIdx);
      } else {
        if (videoRef.current) {
          videoRef.current.pause();
        }
        setIsPlaying(false);
        setSceneProgress(100);
        stopSpeechPlayback();
      }
    };

    if (!isMuted && scene?.narrationText) {
      fallbackTimer = window.setTimeout(advanceToNextOrStop, 10500);
      void speakDialectPhrase({
        text: scene.narrationText,
        dialect: activeDialect,
        lang: activeLang,
        mode: 'story',
      }).then((res) => {
        if (fallbackTimer) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        if (res !== 'cancelled') {
          advanceToNextOrStop();
        }
      });
    } else {
      stopSpeechPlayback();
      fallbackTimer = window.setTimeout(advanceToNextOrStop, 6500);
    }

    return () => {
      cancelled = true;
      if (fallbackTimer) {
        window.clearTimeout(fallbackTimer);
      }
    };
  }, [
    useAiVoiceOnRealVideo,
    isPlaying,
    activeIndex,
    isMuted,
    safeScenes,
    videoDurationSec,
    activeDialect,
    activeLang,
  ]);

  useEffect(() => {
    if (isRealVideo) return;
    if (!isPlaying || safeScenes.length === 0) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const sessionId = ++playSessionRef.current;
    const scene = safeScenes[activeIndex] ?? safeScenes[0];
    const nextScene = safeScenes[activeIndex + 1];
    setSceneProgress(0);

    let narrationFinished = silentMode || isMuted || !scene?.narrationText;
    if (!narrationFinished && scene?.narrationText) {
      void speakDialectPhrase({
        text: scene.narrationText,
        dialect: activeDialect,
        lang: activeLang,
        mode: 'story',
      }).then((res) => {
        if (res !== 'cancelled' && sessionId === playSessionRef.current) {
          narrationFinished = true;
        }
      });
    } else if (!silentMode) {
      stopSpeechPlayback();
    }

    if (!silentMode && nextScene?.narrationText) {
      prefetchDialectPhrase({
        text: nextScene.narrationText,
        dialect: activeDialect,
        lang: activeLang,
        mode: 'story',
      });
    }

    const minVisualMs = silentMode ? 4500 : 5500;
    const maxSceneMs = 20000;
    const tickMs = 120;
    const startedAt = Date.now();

    timerRef.current = window.setInterval(() => {
      if (sessionId !== playSessionRef.current) return;
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(
        narrationFinished ? 100 : 92,
        Math.round((elapsed / minVisualMs) * 100)
      );
      setSceneProgress(pct);

      const readyToAdvance =
        (elapsed >= minVisualMs && narrationFinished) || elapsed >= maxSceneMs;
      if (readyToAdvance) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        if (activeIndex < safeScenes.length - 1) {
          setActiveIndex((prev) => prev + 1);
        } else {
          setIsPlaying(false);
          setSceneProgress(100);
          if (!silentMode) {
            stopSpeechPlayback();
          }
        }
      }
    }, tickMs);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [
    isRealVideo,
    isPlaying,
    activeIndex,
    isMuted,
    safeScenes,
    silentMode,
    activeDialect,
    activeLang,
  ]);

  function handleTogglePlay() {
    if (!silentMode && (!isRealVideo || aiVoiceNarration)) {
      unlockSpeechAudio();
    }
    if (isRealVideo && videoRef.current) {
      const vid = videoRef.current;
      vid.muted = aiVoiceNarration ? true : isMuted;
      if (isPlaying) {
        playSessionRef.current += 1;
        vid.pause();
        setIsPlaying(false);
        if (aiVoiceNarration) stopSpeechPlayback();
      } else {
        onPlayStart?.();
        const cappedDur = Math.min(30, vid.duration || videoDurationSec || 24);
        if (
          vid.ended ||
          vid.currentTime >= cappedDur - 0.25 ||
          (activeIndex >= safeScenes.length - 1 && sceneProgress >= 95)
        ) {
          vid.currentTime = 0;
          setVideoTimeSec(0);
          setActiveIndex(0);
          setSceneProgress(0);
        }
        void vid.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }

    if (isPlaying) {
      playSessionRef.current += 1;
      setIsPlaying(false);
      if (!silentMode) stopSpeechPlayback();
      return;
    }
    onPlayStart?.();
    if (activeIndex >= safeScenes.length - 1 && sceneProgress >= 95) {
      setActiveIndex(0);
    }
    setIsPlaying(true);
  }

  function handleToggleMute() {
    if (silentMode) return;
    if (aiVoiceNarration || !isRealVideo) {
      unlockSpeechAudio();
      const nextMuted = !isMuted;
      setIsMuted(nextMuted);
      if (nextMuted) {
        stopSpeechPlayback();
      }
      if (videoRef.current) {
        videoRef.current.muted = true;
      }
      return;
    }
    if (isRealVideo && videoRef.current) {
      const nextMuted = !isMuted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  }

  function handleSelectScene(index: number) {
    if (!silentMode && (!isRealVideo || aiVoiceNarration)) {
      unlockSpeechAudio();
    }
    if (isRealVideo && videoRef.current && safeScenes.length > 0) {
      const vid = videoRef.current;
      vid.muted = aiVoiceNarration ? true : isMuted;
      const total = Math.min(30, vid.duration || videoDurationSec || 24);
      const targetTime = (index / safeScenes.length) * total + 0.05;
      vid.currentTime = targetTime;
      setVideoTimeSec(targetTime);
      setSceneProgress(0);
      setActiveIndex(index);
      onPlayStart?.();
      if (!isPlaying) {
        void vid.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }

    onPlayStart?.();
    setActiveIndex(index);
    setSceneProgress(0);
    if (!isPlaying) {
      setIsPlaying(true);
    }
  }

  if (!currentScene) return null;

  const totalSecCapped = Math.min(30, videoDurationSec || 24);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#E6D9C2] bg-[#0F172A] shadow-sm">
      <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
        {isRealVideo ? (
          <video
            ref={videoRef}
            src={videoUrl}
            poster={safeScenes[0]?.imageUrl}
            playsInline
            muted={isMuted || aiVoiceNarration}
            preload="metadata"
            onLoadedMetadata={(e) => {
              const dur = e.currentTarget.duration;
              if (Number.isFinite(dur) && dur > 0) {
                setVideoDurationSec(Math.min(30, dur));
              }
            }}
            onTimeUpdate={(e) => {
              const vid = e.currentTarget;
              const t = vid.currentTime;
              const dur = Math.min(30, vid.duration || videoDurationSec || 24);
              if (t >= 30) {
                vid.pause();
                setIsPlaying(false);
                setVideoTimeSec(30);
                if (aiVoiceNarration) stopSpeechPlayback();
                return;
              }
              setVideoTimeSec(t);
              if (safeScenes.length > 0 && dur > 0) {
                const seg = dur / safeScenes.length;
                if (aiVoiceNarration) {
                  const sceneRel = (t - activeIndex * seg) / seg;
                  setSceneProgress(Math.max(0, Math.min(96, Math.round(sceneRel * 100))));
                } else {
                  const idx = Math.min(safeScenes.length - 1, Math.floor(t / seg));
                  setActiveIndex(idx);
                  const segProgress = Math.min(100, Math.round(((t - idx * seg) / seg) * 100));
                  setSceneProgress(segProgress);
                }
              }
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => {
              if (!aiVoiceNarration) {
                setIsPlaying(false);
              }
            }}
            onEnded={() => {
              if (!aiVoiceNarration) {
                setIsPlaying(false);
                setSceneProgress(100);
              }
            }}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <img
            key={currentScene.id}
            src={currentScene.imageUrl}
            alt={currentScene.caption}
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover object-center transition-transform duration-700 ${
              isPlaying ? 'animate-video-pan' : 'scale-100'
            }`}
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/20 to-slate-950/45" />

        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-2.5 sm:p-4">
          <div className="flex max-w-[60%] items-center gap-2 rounded-xl bg-slate-950/70 px-2.5 py-1 text-white backdrop-blur-xs sm:px-3 sm:py-1.5">
            <Film className="h-3.5 w-3.5 shrink-0 text-amber-400 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="truncate font-display text-[11px] font-extrabold sm:text-xs">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {!silentMode && (
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? labels.unmuteNarrationAria : labels.muteNarrationAria}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-950/70 text-white backdrop-blur-xs transition-colors hover:bg-[#0D2B30] sm:h-9 sm:w-9"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4 text-slate-300" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
                )}
              </button>
            )}
            <span
              dir="ltr"
              className="rounded-xl bg-slate-950/70 px-2.5 py-1 text-[11px] font-extrabold text-amber-200 tabular-nums backdrop-blur-xs whitespace-nowrap"
            >
              {isRealVideo
                ? `${formatClock(videoTimeSec)} / ${formatClock(totalSecCapped)}`
                : `${labels.sceneWord} ${activeIndex + 1} / ${safeScenes.length}`}
            </span>
          </div>
        </div>

        {!isPlaying && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={`${silentMode ? labels.playShowBtn : labels.playVideoBtn}: ${title}`}
            className="absolute top-[36%] left-1/2 z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#D19729] text-[#0D2B30] shadow-lg transition-transform hover:scale-105 sm:top-[44%] sm:h-14 sm:w-14"
          >
            <Play className="h-5 w-5 fill-current sm:h-6 sm:w-6" aria-hidden="true" />
          </button>
        )}

        <div className="absolute inset-x-0 bottom-0 z-10 space-y-1.5 p-2.5 sm:space-y-2 sm:p-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0 flex-1">
              {subtitle && (
                <p className="hidden text-[11px] font-bold text-amber-300 sm:block">
                  {subtitle}
                </p>
              )}
              <p className="line-clamp-1 font-display text-xs font-extrabold text-white sm:line-clamp-2 sm:text-base">
                {currentScene.caption}
              </p>
              {currentScene.attribution && (
                <p className="mt-0.5 hidden text-[10px] text-slate-300 sm:block">
                  {labels.photoSourceLabel} {currentScene.attribution}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectScene(Math.max(0, activeIndex - 1))}
                disabled={activeIndex === 0}
                aria-label={labels.prevSceneAria}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white transition-colors hover:bg-white/25 disabled:opacity-40 sm:h-9 sm:w-9"
              >
                <ChevronRight className="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#D19729] px-3 text-xs font-extrabold text-[#0D2B30] transition-colors hover:bg-[#B67E1A] whitespace-nowrap sm:h-9"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{labels.pauseBtn}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>{silentMode ? labels.playShowBtn : labels.playVideoBtn}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  handleSelectScene(Math.min(safeScenes.length - 1, activeIndex + 1))
                }
                disabled={activeIndex >= safeScenes.length - 1}
                aria-label={labels.nextSceneAria}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white transition-colors hover:bg-white/25 disabled:opacity-40 sm:h-9 sm:w-9"
              >
                <ChevronLeft className="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${safeScenes.length}, minmax(0, 1fr))` }}
          >
            {safeScenes.map((scene, idx) => {
              const fill =
                idx < activeIndex ? 100 : idx === activeIndex ? sceneProgress : 0;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => handleSelectScene(idx)}
                  aria-label={scene.caption}
                  className="w-full py-1.5 focus:outline-none"
                >
                  <span className="block h-1.5 w-full overflow-hidden rounded-full bg-white/30">
                    <span
                      className="block h-full rounded-full bg-[#D19729] transition-[width] duration-150"
                      style={{ width: `${fill}%` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 bg-[#0D2B30] p-2.5 sm:grid-cols-3">
        {safeScenes.map((scene, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => handleSelectScene(idx)}
              aria-pressed={isCurrent}
              className={`group flex min-h-[52px] items-center gap-2.5 overflow-hidden rounded-xl border p-1.5 text-start transition-all ${
                isCurrent
                  ? 'border-[#D19729] bg-slate-800 text-white'
                  : 'border-slate-800 bg-[#0D2B30]/60 text-slate-300 hover:border-slate-600'
              }`}
            >
              <img
                src={scene.imageUrl}
                alt={scene.caption}
                referrerPolicy="no-referrer"
                className="h-10 w-14 shrink-0 rounded-lg object-cover"
              />
              <span className="line-clamp-2 text-[11px] font-bold leading-snug">
                {scene.caption}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
