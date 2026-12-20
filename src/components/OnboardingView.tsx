import { useCallback, useState, type FormEvent } from 'react';
import { Compass, Leaf, Utensils } from 'lucide-react';
import { EGYPTIAN_ORIGINS } from '../data/content';
import { fmt, localizeOriginName, useSiteLocale } from '../data/siteLocale';
import { validateProfileInput } from '../utils/progressLogic';
import { CountryCitySelector } from './CountryCitySelector';
import { SectionCornerGeometry, ShantetBrandMark } from './CulturalShapes';

interface OnboardingViewProps {
  initialCountry?: string;
  onPreviewCountry?: (country: string) => void;
  onComplete: (data: {
    name: string;
    country: string;
    saudiCity: string;
    egyptianOrigin: string;
  }) => void;
}

export function OnboardingView({
  initialCountry = '',
  onPreviewCountry,
  onComplete,
}: OnboardingViewProps) {
  const locale = useSiteLocale();
  const t = locale.ui.onboarding;

  const [name, setName] = useState('');
  const [country, setCountry] = useState(initialCountry);
  const [city, setCity] = useState('');
  const [placeValid, setPlaceValid] = useState(true);
  const [placeErrorMsg, setPlaceErrorMsg] = useState<string | undefined>(undefined);

  const [egyptianOrigin, setEgyptianOrigin] = useState('');
  const [customOrigin, setCustomOrigin] = useState('');
  const [showCustomOrigin, setShowCustomOrigin] = useState(false);

  const [errors, setErrors] = useState<
    Partial<Record<'name' | 'country' | 'saudiCity' | 'egyptianOrigin', string>>
  >({});

  const effectiveOrigin = showCustomOrigin ? customOrigin.trim() : egyptianOrigin;

  const handlePlaceChange = useCallback(
    (nextCountry: string, nextCity: string) => {
      setCountry(nextCountry);
      setCity(nextCity);
      onPreviewCountry?.(nextCountry);
      setErrors((prev) =>
        prev.country || prev.saudiCity
          ? { ...prev, country: undefined, saudiCity: undefined }
          : prev
      );
    },
    [onPreviewCountry]
  );

  const handlePlaceValidityChange = useCallback((valid: boolean, msg?: string) => {
    setPlaceValid(valid);
    setPlaceErrorMsg(msg);
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validation = validateProfileInput({
      name,
      saudiCity: city,
      egyptianOrigin: effectiveOrigin,
    });
    const nextErrors: Partial<
      Record<'name' | 'country' | 'saudiCity' | 'egyptianOrigin', string>
    > = {};

    if (validation.errors.name) {
      nextErrors.name = t.nameError;
    }

    if (!placeValid) {
      nextErrors.country = placeErrorMsg || t.countryNotFound;
    } else if (!country.trim()) {
      nextErrors.country = t.countryQuestion;
    }

    if (country.trim() && validation.errors.saudiCity) {
      nextErrors.saudiCity = fmt(t.customCityPlaceholder, { country: country.trim() });
    }

    if (validation.errors.egyptianOrigin) {
      nextErrors.egyptianOrigin = t.originError;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onComplete({
      name: name.trim(),
      country: country.trim(),
      saudiCity: city.trim(),
      egyptianOrigin: effectiveOrigin,
    });
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F6F2] px-4 py-8 sm:px-6 sm:py-12">
      <SectionCornerGeometry
        variant="pyramids"
        className="fixed -bottom-6 -start-6 h-56 w-72 text-[#0E6870]/8"
      />
      <SectionCornerGeometry
        variant="sun"
        className="fixed -top-8 -end-8 h-52 w-64 text-[#0E6870]/8"
      />

      <section
        aria-labelledby="onboarding-title"
        className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#E2E4E0] bg-white shadow-sm lg:grid-cols-12 lg:items-stretch"
      >
        <div className="relative flex min-h-[240px] flex-col justify-between overflow-hidden bg-[#0E6870] p-6 text-white sm:p-8 lg:col-span-5">
          <img
            src="/src/assets/images/hero_masr_saudi_bridge_1796897474335.jpg"
            alt={locale.ui.brandName}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#082E33]/94 via-[#0B464D]/68 to-[#082E33]/48" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-13 w-13 items-center justify-center overflow-hidden rounded-2xl border border-[#E6D5B4] bg-[#F8F1E3] p-1.5 shadow-sm">
              <ShantetBrandMark className="h-full w-full" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                {locale.ui.brandName}
              </span>
              <p className="text-[11px] font-medium text-[#F2D99B]">{t.eyebrow}</p>
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-5">
            <div>
              <h1
                id="onboarding-title"
                className="font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl"
              >
                {t.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{t.subtitle}</p>
            </div>

            <div className="hidden space-y-2.5 border-t border-white/15 pt-4 text-xs text-slate-100 lg:block">
              <div className="flex items-center gap-2.5">
                <Utensils className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                <span>{t.feature1}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Compass className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                <span>{t.feature2}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Leaf className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>{t.feature3}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            data-lpignore="true"
            data-1p-ignore="true"
            data-form-type="other"
            className="space-y-6"
            noValidate
          >
            <div>
              <label
                htmlFor="child-name"
                className="mb-2 block text-sm font-extrabold text-[#0D2B30]"
              >
                {t.nameLabel}
              </label>
              <input
                id="child-name"
                name="explorer_display_field"
                type="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                data-lpignore="true"
                data-1p-ignore="true"
                data-form-type="other"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder={t.namePlaceholder}
                className="w-full rounded-xl border border-[#DCE1DE] bg-[#F7F6F2] px-4 py-3 text-base font-medium text-[#0D2B30] placeholder:text-slate-400 transition-colors focus:border-[#0E6870] focus:bg-white focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="border-t border-[#E6E8E5] pt-5">
              <CountryCitySelector
                country={country}
                city={city}
                onChange={handlePlaceChange}
                onValidityChange={handlePlaceValidityChange}
              />
              {(errors.country || errors.saudiCity) && (
                <p className="mt-1.5 text-xs font-bold text-rose-600" role="alert">
                  {errors.country || errors.saudiCity}
                </p>
              )}
            </div>

            <div className="border-t border-[#E6E8E5] pt-5">
              <p className="mb-2.5 text-sm font-extrabold text-[#0D2B30]">{t.originQuestion}</p>
              <div className="flex flex-wrap gap-2">
                {EGYPTIAN_ORIGINS.map((origin) => {
                  const selected = !showCustomOrigin && egyptianOrigin === origin;
                  return (
                    <button
                      key={origin}
                      type="button"
                      onClick={() => {
                        setShowCustomOrigin(false);
                        setEgyptianOrigin(origin);
                        if (errors.egyptianOrigin) {
                          setErrors((prev) => ({ ...prev, egyptianOrigin: undefined }));
                        }
                      }}
                      aria-pressed={selected}
                      className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                        selected
                          ? 'border-[#0E6870] bg-[#0E6870] text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#0E6870]/45 hover:bg-[#F0F4F4]'
                      }`}
                    >
                      {localizeOriginName(origin, locale)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setShowCustomOrigin(true);
                    setEgyptianOrigin('');
                  }}
                  aria-pressed={showCustomOrigin}
                  className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    showCustomOrigin
                      ? 'border-[#0E6870] bg-[#0E6870] text-white'
                      : 'border-slate-200 bg-[#F7F6F2] text-slate-700 hover:border-[#0E6870]/45'
                  }`}
                >
                  {t.otherOriginBtn}
                </button>
              </div>
              {showCustomOrigin && (
                <div className="mt-2.5">
                  <label htmlFor="custom-egyptian-origin" className="sr-only">
                    {t.originPlaceholder}
                  </label>
                  <input
                    id="custom-egyptian-origin"
                    name="egypt_origin_field"
                    type="text"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    data-lpignore="true"
                    data-1p-ignore="true"
                    data-form-type="other"
                    value={customOrigin}
                    onChange={(e) => {
                      setCustomOrigin(e.target.value);
                      if (errors.egyptianOrigin) {
                        setErrors((prev) => ({ ...prev, egyptianOrigin: undefined }));
                      }
                    }}
                    placeholder={t.originPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#0D2B30] focus:border-[#0E6870] focus:bg-white focus:outline-none"
                  />
                </div>
              )}
              {errors.egyptianOrigin && (
                <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                  {errors.egyptianOrigin}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-[#0E6870] px-6 py-3.5 font-display text-base font-extrabold text-white shadow-xs transition-colors hover:bg-[#094F56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6870]"
            >
              {t.submitBtn}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
