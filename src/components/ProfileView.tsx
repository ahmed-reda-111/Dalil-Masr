import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Award,
  Camera,
  Check,
  Copy,
  Download,
  Edit3,
  Palette,
  RotateCcw,
  Sparkles,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DREAM_OPTIONS,
  ECO_ISSUES,
  EGYPTIAN_ORIGINS,
} from '../data/content';
import {
  fmt,
  getLocalizedBadges,
  getLocalizedDream,
  getLocalizedEcoReadiness,
  getLocalizedProgressLevel,
  getLocalizedWeeklyReport,
  localizeCityName,
  localizeCountryName,
  localizeOriginName,
  useSiteLocale,
} from '../data/siteLocale';
import type { SiteLocaleBundle } from '../data/siteLocaleTypes';
import type { UserProfile, UserProgress } from '../types/app';
import {
  calculateBadges,
  calculateOverallPercent,
  type ContentTotals,
} from '../utils/progressLogic';
import { isSoundFxEnabled, setSoundFxEnabled } from '../utils/soundFx';
import { CountryCitySelector } from './CountryCitySelector';
import { AVATAR_PRESETS, ProfileAvatar } from './ProfileAvatar';

interface ProfileViewProps {
  profile: UserProfile;
  progress: UserProgress;
  totals: ContentTotals;
  onUpdateProfile: (next: UserProfile) => void;
  onResetProgress: () => void;
}

const CERTIFICATE_BG_SRC = '/src/assets/images/certificate_frame_bg_1796938985301.jpg';

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function generateCertificateImageUrl(params: {
  locale: SiteLocaleBundle;
  profile: UserProfile;
  progress: UserProgress;
  level: number;
  levelTitle: string;
  dreamTitle: string;
  unlockedBadgesCount: number;
  totalBadgesCount: number;
  overallPercent: number;
  ecoReadinessScore: number;
}): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const { locale } = params;
  const t = locale.ui.profile;
  const bgImg = await loadImageElement(CERTIFICATE_BG_SRC);

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#FCF9F0';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.72)';
    ctx.beginPath();
    ctx.roundRect(110, 74, canvas.width - 220, canvas.height - 148, 28);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#C2881E';
    ctx.lineWidth = 10;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
    ctx.strokeStyle = '#D19729';
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, canvas.width - 92, canvas.height - 92);
  }

  ctx.strokeStyle = '#C98A12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(110, 74, canvas.width - 220, canvas.height - 148, 28);
  ctx.stroke();

  ctx.fillStyle = '#0E6870';
  ctx.beginPath();
  ctx.roundRect(canvas.width / 2 - 260, 96, 520, 50, 25);
  ctx.fill();

  ctx.direction = locale.dir;
  ctx.textAlign = 'center';

  ctx.fillStyle = '#FCD34D';
  ctx.font = 'bold 20px Cairo, Tajawal, sans-serif';
  ctx.fillText(t.certificateBanner, canvas.width / 2, 128);

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 42px Cairo, Tajawal, sans-serif';
  ctx.fillText(t.certificateTitle, canvas.width / 2, 200);

  ctx.strokeStyle = '#C2881E';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 170, 222);
  ctx.lineTo(canvas.width / 2 + 170, 222);
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = '700 22px Cairo, Tajawal, sans-serif';
  ctx.fillText(t.certificateAwardedTo, canvas.width / 2, 266);

  ctx.fillStyle = '#8C5E12';
  ctx.font = '800 58px Cairo, Tajawal, sans-serif';
  ctx.fillText(params.profile.name, canvas.width / 2, 338);

  const displayCountry = localizeCountryName(params.profile.country || '', locale);
  const displayCity = localizeCityName(params.profile.saudiCity, locale);
  const displayOrigin = localizeOriginName(params.profile.egyptianOrigin, locale);
  const countryPart = displayCountry ? ` (${displayCountry})` : '';
  ctx.fillStyle = '#334155';
  ctx.font = '700 22px Cairo, Tajawal, sans-serif';
  ctx.fillText(
    `${displayCity}${countryPart}  ·  ${displayOrigin}`,
    canvas.width / 2,
    384
  );

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.strokeStyle = '#E5D8B8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(185, 412, canvas.width - 370, 146, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0E6870';
  ctx.font = '800 25px Cairo, Tajawal, sans-serif';
  ctx.fillText(
    `${fmt(t.levelLabelFmt, { level: params.level, title: params.levelTitle })}  ·  ${params.progress.points} ${locale.ui.common.pointsUnit}`,
    canvas.width / 2,
    454
  );

  const ecoSolvedCount = params.progress.completedEcoIds?.length ?? 0;
  ctx.fillStyle = '#475569';
  ctx.font = '700 18px Cairo, Tajawal, sans-serif';
  ctx.fillText(
    `${t.statWords}: ${params.progress.learnedWordIds.length}  •  ${t.statDishes}: ${params.progress.completedDishIds.length}  •  ${t.statTraditions}: ${params.progress.completedTraditionIds.length}  •  ${t.statEco}: ${ecoSolvedCount}`,
    canvas.width / 2,
    494
  );

  ctx.fillStyle = '#047857';
  ctx.font = '700 18px Cairo, Tajawal, sans-serif';
  ctx.fillText(
    `${params.unlockedBadgesCount}/${params.totalBadgesCount}  |  2050: ${params.ecoReadinessScore}%  |  ${params.overallPercent}%`,
    canvas.width / 2,
    532
  );

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 22px Cairo, Tajawal, sans-serif';
  ctx.fillText(params.dreamTitle, canvas.width / 2, 602);

  if (params.profile.dreamNote) {
    ctx.fillStyle = '#64748B';
    ctx.font = '600 18px Cairo, Tajawal, sans-serif';
    ctx.fillText(`«${params.profile.dreamNote.slice(0, 64)}»`, canvas.width / 2, 634);
  }

  ctx.save();
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#C98A12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(204, 594, 49, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#C2881E';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(204, 594, 41, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#8C5E12';
  ctx.font = '800 13px Cairo, Tajawal, sans-serif';
  ctx.fillText(locale.ui.brandName, 204, 598);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#E6F3F4';
  ctx.strokeStyle = '#0E6870';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(canvas.width - 204, 594, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0E6870';
  ctx.font = '800 14px Cairo, Tajawal, sans-serif';
  ctx.fillText(locale.ui.nav.egypt2050, canvas.width - 204, 598);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

export function ProfileView({
  profile,
  progress,
  totals,
  onUpdateProfile,
  onResetProgress,
}: ProfileViewProps) {
  const locale = useSiteLocale();
  const t = locale.ui.profile;
  const common = locale.ui.common;

  const levelInfo = getLocalizedProgressLevel(progress.points, locale);
  const rawBadges = calculateBadges(progress, totals);
  const localizedBadgeText = getLocalizedBadges(progress, totals, locale);
  const badges = rawBadges.map((b, idx) => ({
    ...b,
    title: localizedBadgeText[idx]?.title ?? b.title,
    description: localizedBadgeText[idx]?.desc ?? b.description,
    unlocked: localizedBadgeText[idx]?.unlocked ?? b.unlocked,
  }));

  const overallPercent = calculateOverallPercent(progress, totals);
  const ecoReadiness = getLocalizedEcoReadiness(progress.ecoSim, locale);

  const localizedDreams = useMemo(
    () => DREAM_OPTIONS.map((d) => getLocalizedDream(d, locale)),
    [locale]
  );
  const currentDream =
    localizedDreams.find((d) => d.id === profile.dreamId) ?? localizedDreams[0];

  const [editing, setEditing] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [editName, setEditName] = useState(profile.name);
  const [editCountry, setEditCountry] = useState(profile.country || 'السعودية');
  const [editSaudiCity, setEditSaudiCity] = useState(profile.saudiCity);
  const [editOrigin, setEditOrigin] = useState(profile.egyptianOrigin);
  const [editPlaceValid, setEditPlaceValid] = useState(true);
  const [editError, setEditError] = useState<string | null>(null);

  const [dreamId, setDreamId] = useState(profile.dreamId);
  const [dreamNote, setDreamNote] = useState(profile.dreamNote);
  const [dreamSaved, setDreamSaved] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [certificateSaved, setCertificateSaved] = useState(false);
  const [certificateImageUrl, setCertificateImageUrl] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [fxOn, setFxOn] = useState<boolean>(() => isSoundFxEnabled());

  const completedEcoIds = progress.completedEcoIds ?? [];
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  useEffect(() => {
    let cancelled = false;
    void generateCertificateImageUrl({
      locale,
      profile,
      progress,
      level: levelInfo.level,
      levelTitle: levelInfo.title,
      dreamTitle: currentDream.title,
      unlockedBadgesCount,
      totalBadgesCount: badges.length,
      overallPercent,
      ecoReadinessScore: ecoReadiness.score,
    }).then((url) => {
      if (!cancelled && url) {
        setCertificateImageUrl(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    locale,
    profile,
    progress,
    levelInfo.level,
    levelInfo.title,
    currentDream.title,
    unlockedBadgesCount,
    badges.length,
    overallPercent,
    ecoReadiness.score,
  ]);

  const weeklyReport = getLocalizedWeeklyReport(
    profile,
    progress,
    currentDream.title,
    locale
  );

  const ecoTotal = totals.ecoIssues ?? ECO_ISSUES.length;
  const pillars = [
    {
      label: t.pillars[0],
      done: progress.learnedWordIds.length,
      total: totals.words,
      barClass: 'bg-emerald-500',
    },
    {
      label: t.pillars[1],
      done: progress.completedDishIds.length,
      total: totals.dishes,
      barClass: 'bg-rose-500',
    },
    {
      label: t.pillars[2],
      done: progress.completedTraditionIds.length,
      total: totals.traditions,
      barClass: 'bg-sky-500',
    },
    {
      label: t.pillars[3],
      done: progress.dreamTripPlaceIds.length,
      total: totals.landmarks,
      barClass: 'bg-slate-800',
    },
    {
      label: t.pillars[4],
      done: completedEcoIds.length,
      total: ecoTotal,
      barClass: 'bg-teal-600',
    },
  ];

  function handleSelectAvatarPreset(presetId: string) {
    setAvatarError(null);
    onUpdateProfile({
      ...profile,
      avatarId: presetId,
    });
  }

  function handleAvatarFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError(common.tryAgain);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setAvatarError(common.tryAgain);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const compressed = canvas.toDataURL('image/jpeg', 0.88);
        setAvatarError(null);
        onUpdateProfile({
          ...profile,
          avatarId: 'custom-photo',
          avatarImage: compressed,
        });
      };
      img.onerror = () => setAvatarError(common.tryAgain);
      img.src = result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!editPlaceValid) {
      setEditError(locale.ui.onboarding.countryNotFound);
      return;
    }
    if (!editName.trim() || !editSaudiCity.trim() || !editOrigin.trim()) {
      setEditError(locale.ui.onboarding.nameError);
      return;
    }
    setEditError(null);
    onUpdateProfile({
      ...profile,
      name: editName.trim(),
      country: editCountry.trim() || 'السعودية',
      saudiCity: editSaudiCity.trim(),
      egyptianOrigin: editOrigin.trim(),
    });
    setEditing(false);
  }

  function handleSaveDream(e: FormEvent) {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      dreamId,
      dreamNote: dreamNote.trim(),
    });
    setDreamSaved(true);
    setTimeout(() => setDreamSaved(false), 2500);
  }

  async function handleCopyReport() {
    try {
      await navigator.clipboard.writeText(weeklyReport);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2500);
    } catch {
      setCopiedReport(false);
    }
  }

  async function handleDownloadCertificate() {
    const url =
      certificateImageUrl ||
      (await generateCertificateImageUrl({
        locale,
        profile,
        progress,
        level: levelInfo.level,
        levelTitle: levelInfo.title,
        dreamTitle: currentDream.title,
        unlockedBadgesCount,
        totalBadgesCount: badges.length,
        overallPercent,
        ecoReadinessScore: ecoReadiness.score,
      }));
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `dalil-masr-certificate-${profile.name}.png`;
    a.click();
    setCertificateSaved(true);
    setTimeout(() => setCertificateSaved(false), 2600);
  }

  const displayCountry = localizeCountryName(profile.country || '', locale);
  const displayCity = localizeCityName(profile.saudiCity, locale);
  const displayOrigin = localizeOriginName(profile.egyptianOrigin, locale);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <aside className="rounded-3xl border border-[#E2E4E0] bg-white p-6 text-center lg:col-span-4">
        <div className="relative mx-auto w-fit">
          <ProfileAvatar
            name={profile.name}
            avatarId={profile.avatarId}
            avatarImage={profile.avatarImage}
            sizeClass="h-24 w-24"
            iconSizeClass="h-11 w-11"
            textSizeClass="text-4xl"
          />
          <button
            type="button"
            onClick={() => setShowAvatarPicker((prev) => !prev)}
            aria-label={t.changeAvatarAria}
            className="absolute -bottom-1 -end-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#D19729] text-[#0D2B30] shadow-sm transition-transform hover:scale-105"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h1 className="mt-4 font-display text-2xl font-extrabold text-[#0D2B30]">
          {profile.name}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {displayCity}
          {displayCountry ? ` (${displayCountry})` : ''} · {displayOrigin}
        </p>

        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAvatarPicker((prev) => !prev)}
            aria-expanded={showAvatarPicker}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              showAvatarPicker
                ? 'border-[#0E6870] bg-[#0E6870] text-white'
                : 'border-[#0E6870]/25 bg-[#F0F4F4] text-[#0E6870] hover:bg-[#E1ECEC]'
            }`}
          >
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showAvatarPicker ? t.closeAvatarBtn : t.changeAvatarBtn}</span>
          </button>
        </div>

        {showAvatarPicker && (
          <div className="mt-4 rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4 text-start">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[#0D2B30]">{t.chooseAvatarPrompt}</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-xl bg-[#0E6870] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#094F56]"
              >
                <Upload className="h-3 w-3" aria-hidden="true" />
                <span>{t.uploadPhotoBtn}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="hidden"
              />
            </div>

            {avatarError && (
              <p className="mt-2 text-[11px] font-bold text-rose-600" role="alert">
                {avatarError}
              </p>
            )}

            <div className="mt-3 grid grid-cols-4 gap-2">
              {AVATAR_PRESETS.map((preset) => {
                const selected = profile.avatarId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectAvatarPreset(preset.id)}
                    title={preset.label}
                    aria-pressed={selected}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2 transition-all ${
                      selected
                        ? 'border-[#0E6870] bg-white ring-2 ring-[#0E6870]/25'
                        : 'border-slate-200 bg-white/80 hover:border-[#0E6870]/45'
                    }`}
                  >
                    <ProfileAvatar
                      name={profile.name}
                      avatarId={preset.id}
                      sizeClass="h-10 w-10"
                      iconSizeClass="h-5 w-5"
                      textSizeClass="text-sm"
                    />
                    <span className="line-clamp-1 text-[10px] font-bold text-slate-700">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {profile.avatarImage && (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#0E6870]/20 bg-white px-3 py-2">
                <button
                  type="button"
                  onClick={() => handleSelectAvatarPreset('custom-photo')}
                  className="flex items-center gap-2 text-xs font-bold text-slate-800"
                >
                  <ProfileAvatar
                    name={profile.name}
                    avatarId="custom-photo"
                    avatarImage={profile.avatarImage}
                    sizeClass="h-8 w-8"
                  />
                  <span>{t.useUploadedBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProfile({
                      ...profile,
                      avatarId: 'pharaoh-explorer',
                      avatarImage: undefined,
                    })
                  }
                  className="text-[11px] font-bold text-rose-600 hover:underline"
                >
                  {t.removePhotoBtn}
                </button>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 rounded-2xl border border-[#0E6870]/15 bg-[#F0F4F4] p-4 text-start">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#0D2B30]">
            <span>{fmt(t.levelLabelFmt, { level: levelInfo.level, title: levelInfo.title })}</span>
            <span className="tabular-nums text-[#0E6870]">
              {progress.points} {common.pointsUnit}
            </span>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-[#0E6870] transition-all duration-500"
              style={{ width: `${Math.max(10, levelInfo.progressPercent)}%` }}
            />
          </div>
          {levelInfo.nextTitle && (
            <p className="mt-2 text-[11px] font-medium text-slate-600 tabular-nums">
              {fmt(t.remainingPtsFmt, {
                pts: levelInfo.remainingPoints,
                next: levelInfo.nextTitle,
              })}
            </p>
          )}
        </div>

        <div className="mt-5 space-y-2.5 text-start">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>{t.pillarsHeading}</span>
            <span className="tabular-nums text-[#0E6870]">{overallPercent}%</span>
          </div>
          {pillars.map((pillar) => {
            const pct =
              pillar.total > 0
                ? Math.min(100, Math.round((pillar.done / pillar.total) * 100))
                : 0;
            return (
              <div key={pillar.label} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{pillar.label}</span>
                  <span className="tabular-nums font-bold text-slate-700">
                    {pillar.done}/{pillar.total}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${pillar.barClass}`}
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {!editing ? (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditName(profile.name);
                setEditCountry(profile.country || 'السعودية');
                setEditSaudiCity(profile.saudiCity);
                setEditOrigin(profile.egyptianOrigin);
                setEditing(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#0E6870]/45"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.editBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !fxOn;
                setSoundFxEnabled(next);
                setFxOn(next);
              }}
              aria-label={fxOn ? t.fxOnBtn : t.fxOffBtn}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-[#0E6870]/45"
            >
              {fxOn ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              <span>{fxOn ? t.fxOnBtn : t.fxOffBtn}</span>
            </button>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-500 hover:border-rose-300 hover:text-rose-600"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.resetBtn}</span>
              </button>
            ) : (
              <div className="mt-2 w-full rounded-2xl border border-rose-200 bg-rose-50 p-3 text-center">
                <p className="text-xs font-bold text-rose-800">{t.resetConfirmText}</p>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetProgress();
                    }}
                    className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-700"
                  >
                    {t.resetConfirmYes}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700"
                  >
                    {common.cancel}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleSaveProfile}
            autoComplete="off"
            data-lpignore="true"
            data-1p-ignore="true"
            data-form-type="other"
            className="mt-5 space-y-3 text-start"
          >
            <div>
              <label htmlFor="edit-name" className="text-xs font-bold text-slate-700">
                {t.nameField}
              </label>
              <input
                id="edit-name"
                name="profile_display_field"
                type="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                data-lpignore="true"
                data-1p-ignore="true"
                data-form-type="other"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F7F6F2] px-3 py-2 text-sm"
              />
            </div>
            <CountryCitySelector
              compact
              country={editCountry}
              city={editSaudiCity}
              onChange={(nextCountry, nextCity) => {
                setEditCountry(nextCountry);
                setEditSaudiCity(nextCity);
                setEditError(null);
              }}
              onValidityChange={(valid) => setEditPlaceValid(valid)}
            />
            {editError && (
              <p className="text-xs font-bold text-rose-600" role="alert">
                {editError}
              </p>
            )}
            <div>
              <label htmlFor="edit-origin" className="text-xs font-bold text-slate-700">
                {t.originField}
              </label>
              <select
                id="edit-origin"
                value={EGYPTIAN_ORIGINS.includes(editOrigin) ? editOrigin : ''}
                onChange={(e) => setEditOrigin(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F7F6F2] px-3 py-2 text-sm"
              >
                {!EGYPTIAN_ORIGINS.includes(editOrigin) && (
                  <option value="">{editOrigin}</option>
                )}
                {EGYPTIAN_ORIGINS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#0E6870] py-2 text-xs font-bold text-white"
              >
                {common.save}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600"
              >
                {common.cancel}
              </button>
            </div>
          </form>
        )}
      </aside>

      <div className="space-y-5 lg:col-span-8">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-5">
          {[
            { value: progress.learnedWordIds.length, label: t.statWords },
            { value: progress.completedDishIds.length, label: t.statDishes },
            { value: progress.completedTraditionIds.length, label: t.statTraditions },
            { value: completedEcoIds.length, label: t.statEco },
            { value: progress.streakDays, label: t.statStreak },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border border-[#E2E4E0] bg-white p-4 text-center"
            >
              <p className="font-display text-3xl font-extrabold text-[#0D2B30] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>

        <section
          aria-label={t.certificateHeading}
          className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {badges.map((badge) => {
            const toneStyle =
              badge.tone === 'amber'
                ? 'bg-[#F0F4F4] text-[#0E6870]'
                : badge.tone === 'emerald'
                ? 'bg-emerald-50 text-emerald-700'
                : badge.tone === 'sky'
                ? 'bg-sky-50 text-sky-700'
                : 'bg-slate-100 text-slate-600';

            return (
              <div
                key={badge.id}
                className={`rounded-3xl border bg-white p-4 text-center transition-opacity ${
                  badge.unlocked ? 'border-[#E2E4E0]' : 'border-slate-200/70 opacity-75'
                }`}
              >
                <div
                  className={`mx-auto flex h-10 w-10 items-center justify-center rounded-2xl font-display text-sm font-extrabold tabular-nums ${toneStyle}`}
                >
                  {badge.unlocked ? (
                    <Award className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <span>
                      {badge.current}/{badge.target}
                    </span>
                  )}
                </div>
                <p className="mt-2.5 font-display text-xs font-extrabold text-[#0D2B30] sm:text-sm">
                  {badge.title}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">
                  {badge.description}
                </p>
              </div>
            );
          })}
        </section>

        <section
          aria-labelledby="certificate-title"
          className="rounded-3xl border border-[#E2E4E0] bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0F4F4] text-[#0E6870]">
                <Trophy className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="certificate-title"
                  className="font-display text-lg font-extrabold text-[#0D2B30]"
                >
                  {t.certificateHeading}
                </h2>
                <p className="text-xs text-slate-500">{t.certificateSub}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleDownloadCertificate()}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0E6870] px-4 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#094F56]"
            >
              {certificateSaved ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>{t.certificateSavedBtn}</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span>{t.certificateSaveBtn}</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-[#E5D8B8] bg-[#FCF9F0] shadow-sm">
            {certificateImageUrl ? (
              <button
                type="button"
                onClick={() => void handleDownloadCertificate()}
                className="block w-full cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                title={t.certificateSaveBtn}
              >
                <img
                  src={certificateImageUrl}
                  alt={t.certificateTitle}
                  className="block h-auto w-full object-contain"
                />
              </button>
            ) : (
              <div className="flex aspect-video w-full items-center justify-center bg-[#FCF9F0] text-xs font-bold text-[#0E6870]">
                {t.certificateLoading}
              </div>
            )}
          </div>
        </section>

        <section
          aria-labelledby="future-dream-title"
          className="rounded-3xl border border-[#E2E4E0] bg-white p-6"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <h2
              id="future-dream-title"
              className="font-display text-lg font-extrabold text-[#0D2B30]"
            >
              {t.dreamHeading}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">{t.dreamSub}</p>

          <form
            onSubmit={handleSaveDream}
            autoComplete="off"
            data-lpignore="true"
            data-1p-ignore="true"
            data-form-type="other"
            className="mt-4 space-y-4"
          >
            <div className="flex flex-wrap gap-2">
              {localizedDreams.map((opt) => {
                const selected = dreamId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDreamId(opt.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                      selected
                        ? 'bg-[#0E6870] text-white'
                        : 'border border-slate-200 bg-[#F7F6F2] text-slate-700 hover:border-[#0E6870]/45'
                    }`}
                  >
                    {opt.title}
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="dream-note" className="block text-xs font-bold text-slate-700">
                {t.dreamNoteLabel}
              </label>
              <input
                id="dream-note"
                name="dream_note_field"
                type="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                data-lpignore="true"
                data-1p-ignore="true"
                data-form-type="other"
                value={dreamNote}
                onChange={(e) => setDreamNote(e.target.value)}
                placeholder={currentDream?.roleDescription}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#0D2B30] focus:border-[#0E6870] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="rounded-xl bg-[#0E6870] px-5 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#094F56]"
              >
                {t.saveDreamBtn}
              </button>
              {dreamSaved && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.savedMsg}</span>
                </span>
              )}
            </div>
          </form>
        </section>

        <section
          aria-labelledby="parent-report-title"
          className="rounded-3xl border border-[#E2E4E0] bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="parent-report-title"
              className="font-display text-lg font-extrabold text-[#0D2B30]"
            >
              {t.reportHeading}
            </h2>
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F7F6F2] px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#0E6870]/45"
            >
              {copiedReport ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span className="text-emerald-700">{t.copiedReportBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.copyReportBtn}</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-3 whitespace-pre-line rounded-2xl bg-[#F7F6F2] p-4 text-xs leading-relaxed text-slate-600">
            {weeklyReport}
          </p>
        </section>
      </div>
    </div>
  );
}
