import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, MapPin, Navigation, Users, Volume2 } from 'lucide-react';
import { fmt, getLocalizedDish, useSiteLocale } from '../data/siteLocale';
import type { Dish } from '../types/app';
import { playSuccessChime } from '../utils/soundFx';
import { speakDialectPhrase, stopSpeechPlayback } from '../utils/speechPlayer';
import { DishIllustration } from './DishIllustration';
import { IllustratedBanner } from './IllustratedBanner';

interface FoodViewProps {
  dishes: Dish[];
  completedDishIds: string[];
  onCompleteMission: (dishId: string, points: number) => void;
}

const SERVING_CHOICES = [2, 4, 6] as const;

export function FoodView({
  dishes,
  completedDishIds,
  onCompleteMission,
}: FoodViewProps) {
  const locale = useSiteLocale();
  const t = locale.ui.food;
  const common = locale.ui.common;

  const localizedDishes = useMemo(
    () => dishes.map((d) => getLocalizedDish(d, locale)),
    [dishes, locale]
  );

  const [selectedDishId, setSelectedDishId] = useState<string>(dishes[0]?.id ?? '');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [servings, setServings] = useState<2 | 4 | 6>(4);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const selectedDish =
    localizedDishes.find((d) => d.id === selectedDishId) ?? localizedDishes[0];
  const isCompleted = selectedDish
    ? completedDishIds.includes(selectedDish.id)
    : false;

  useEffect(() => {
    return () => {
      stopSpeechPlayback();
    };
  }, []);

  const doneStepsCount = selectedDish
    ? selectedDish.steps.filter((_, idx) => checkedSteps[`${selectedDish.id}-${idx}`]).length
    : 0;
  const stepsPercent =
    selectedDish && selectedDish.steps.length > 0
      ? Math.round((doneStepsCount / selectedDish.steps.length) * 100)
      : 0;

  function toggleStep(dishId: string, stepIndex: number) {
    const key = `${dishId}-${stepIndex}`;
    const willCheck = !checkedSteps[key];
    if (willCheck) playSuccessChime();
    setCheckedSteps((prev) => ({ ...prev, [key]: willCheck }));
  }

  function toggleIngredient(dishId: string, ingIndex: number) {
    const key = `${dishId}-ing-${ingIndex}`;
    const willCheck = !checkedIngredients[key];
    if (willCheck) playSuccessChime();
    setCheckedIngredients((prev) => ({ ...prev, [key]: willCheck }));
  }

  async function handleToggleSpeak(key: string, textToSpeak: string) {
    if (speakingKey === key) {
      stopSpeechPlayback();
      setSpeakingKey(null);
      return;
    }
    setSpeakingKey(key);
    const res = await speakDialectPhrase({
      text: textToSpeak,
      dialect: locale.ttsDialect,
      lang: locale.ttsLang,
      mode: 'story',
    });
    if (res !== 'cancelled') {
      setSpeakingKey((prev) => (prev === key ? null : prev));
    }
  }

  const isSpeakingDish = speakingKey === `dish-${selectedDish?.id}`;
  const servingNote = selectedDish
    ? fmt(
        servings === 2
          ? t.servingSmallFmt
          : servings === 4
          ? t.servingMediumFmt
          : t.servingLargeFmt,
        { n: servings, dish: selectedDish.name }
      )
    : '';

  return (
    <div className="space-y-6">
      <IllustratedBanner
        src="/src/assets/images/banner_egyptian_kitchen_1796897474967.jpg"
        alt={t.title}
        heightClass="h-44 sm:h-52"
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
      />

      {/* Egyptian Dishes Selector Grid (balanced 3×3 for 9 dishes) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
        {localizedDishes.map((dish) => {
          const isSelected = dish.id === selectedDish?.id;
          const done = completedDishIds.includes(dish.id);
          return (
            <button
              key={dish.id}
              type="button"
              onClick={() => {
                stopSpeechPlayback();
                setSpeakingKey(null);
                setSelectedDishId(dish.id);
              }}
              aria-pressed={isSelected}
              className={`group relative flex flex-col sm:flex-row items-center gap-3 rounded-2xl border bg-white p-3 sm:p-3.5 text-center sm:text-start transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                isSelected
                  ? 'border-[#D19729] ring-2 ring-[#0E6870]/25 shadow-sm -translate-y-0.5'
                  : 'border-[#E2E4E0] hover:border-[#0E6870]/25 hover:-translate-y-0.5'
              }`}
            >
              {done && (
                <span
                  aria-label={t.doneBtn}
                  className="absolute top-2.5 end-2.5 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs"
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
              )}
              <DishIllustration visualKey={dish.visualKey} alt={dish.name} sizeClass="h-16 w-16 sm:h-16 sm:w-16" />
              <div className="min-w-0 flex-1 space-y-0.5">
                <span className="block truncate font-display text-sm sm:text-base font-extrabold text-[#0D2B30]">
                  {dish.name}
                </span>
                <span className="block text-[11px] font-medium text-slate-500 tabular-nums">
                  {dish.prepTime}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Egyptian Dish Detail Panel */}
      {selectedDish && (
        <section
          aria-labelledby="selected-dish-title"
          className="rounded-3xl border border-[#E2E4E0] bg-white p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E8E5] pb-5">
            <div className="flex items-center gap-4">
              <DishIllustration visualKey={selectedDish.visualKey} alt={selectedDish.name} sizeClass="h-20 w-20" />
              <div>
                <h2
                  id="selected-dish-title"
                  className="font-display text-xl sm:text-2xl font-extrabold text-[#0D2B30]"
                >
                  {selectedDish.name}
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm font-medium text-emerald-800">
                  {selectedDish.saudiConnection}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  const speechText = `${selectedDish.name}. ${selectedDish.story} ${selectedDish.saudiConnection}`;
                  void handleToggleSpeak(`dish-${selectedDish.id}`, speechText);
                }}
                aria-pressed={isSpeakingDish}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors whitespace-nowrap ${
                  isSpeakingDish
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-[#F7F6F2] text-slate-800 hover:border-[#0E6870]/45'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isSpeakingDish ? common.stopAudio : t.listenStoryBtn}</span>
              </button>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{selectedDish.prepTime}</span>
              </span>
              <span className="text-[#0E6870] tabular-nums">
                +{selectedDish.points} {common.pointsUnit}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive Ingredients Checklist & Story */}
            <div className="space-y-5 lg:col-span-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-extrabold text-[#0D2B30]">
                    {t.ingredientsHeading}
                  </h3>
                  <span className="text-[11px] font-medium text-slate-400">
                    {t.ingredientsHint}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedDish.ingredients.map((item, idx) => {
                    const checked = Boolean(checkedIngredients[`${selectedDish.id}-ing-${idx}`]);
                    return (
                      <button
                        key={`${item}-${idx}`}
                        type="button"
                        onClick={() => toggleIngredient(selectedDish.id, idx)}
                        aria-pressed={checked}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                          checked
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-900 line-through'
                            : 'border-[#E2E4E0] bg-[#F7F6F2] text-slate-700 hover:border-[#0E6870]/25'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3 shrink-0 text-emerald-700" />}
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                    <Users className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    <span>{t.servingLabel}</span>
                  </span>
                  <div className="flex items-center gap-1">
                    {SERVING_CHOICES.map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setServings(count)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums transition-colors ${
                          servings === count
                            ? 'bg-[#0E6870] text-white'
                            : 'bg-white text-slate-600 hover:bg-[#F0F4F4]'
                        }`}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{servingNote}</p>
              </div>

              <div>
                <h3 className="font-display text-base font-extrabold text-[#0D2B30]">
                  {t.storyHeading}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {selectedDish.story}
                </p>
              </div>
            </div>

            {/* Interactive Cooking Steps */}
            <div className="lg:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-extrabold text-[#0D2B30]">
                  {t.stepsHeading}
                </h3>
                <span className="text-xs font-bold text-emerald-700 tabular-nums">
                  {doneStepsCount} / {selectedDish.steps.length}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.max(stepsPercent, 4)}%` }}
                />
              </div>
              <ul className="mt-3 space-y-2">
                {selectedDish.steps.map((step, idx) => {
                  const key = `${selectedDish.id}-${idx}`;
                  const checked = Boolean(checkedSteps[key]);
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => toggleStep(selectedDish.id, idx)}
                        className={`flex w-full items-start gap-2.5 rounded-2xl border p-3 text-start text-xs transition-colors ${
                          checked
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                            : 'border-slate-200/80 bg-[#F7F6F2] text-slate-700 hover:border-[#0E6870]/25'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                            checked
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-300 bg-white text-slate-600'
                          }`}
                        >
                          {checked ? '✓' : idx + 1}
                        </span>
                        <span className={checked ? 'line-through opacity-80' : ''}>{step}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Famous Places to Eat It */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#EFE2B8] bg-[#F2F6F6] p-5 lg:col-span-4">
              <div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#0E6870]" aria-hidden="true" />
                  <h3 className="font-display text-base font-extrabold text-[#0D2B30]">
                    {t.missionHeading}
                  </h3>
                </div>
                <ul className="mt-3 space-y-2.5">
                  {(selectedDish.famousPlaces ?? []).map((place) => {
                    const gpsUrl =
                      place.mapsUrl ||
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${place.name} ${place.city} Egypt`
                      )}`;
                    const gpsLabel =
                      locale.key === 'zh'
                        ? 'GPS 导航'
                        : locale.key === 'fr'
                          ? 'GPS'
                          : locale.key === 'en'
                            ? 'GPS'
                            : 'GPS';
                    return (
                      <li
                        key={`${selectedDish.id}-${place.name}`}
                        className="rounded-xl border border-[#E6D5B4] bg-white/95 p-3 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display text-xs sm:text-sm font-extrabold text-[#0D2B30]">
                            {place.name}
                          </p>
                          <a
                            href={gpsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${place.name} GPS`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#0E6870]/25 bg-[#0E6870] px-2.5 py-1 text-[11px] font-extrabold text-white transition-colors hover:bg-[#094F56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C98E24]"
                          >
                            <Navigation className="h-3 w-3" aria-hidden="true" />
                            <span>{gpsLabel}</span>
                          </a>
                        </div>
                        <p className="mt-0.5 text-[11px] font-bold text-[#8C5E12]">
                          {place.city}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {place.note}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!isCompleted) playSuccessChime();
                  onCompleteMission(selectedDish.id, selectedDish.points);
                }}
                className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition-colors ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0E6870] text-white hover:bg-[#094F56]'
                }`}
              >
                {isCompleted && <Check className="h-4 w-4" aria-hidden="true" />}
                <span>{isCompleted ? t.doneBtn : t.completeBtn}</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
