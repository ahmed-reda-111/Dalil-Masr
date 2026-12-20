import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Globe2, Loader2, MapPin, Search } from 'lucide-react';
import { ARAB_COUNTRIES } from '../data/content';
import { localizeCountryDisplayName } from '../data/dialectLocalizer';
import { fmt, localizeCityName, localizeCountryName, useSiteLocale } from '../data/siteLocale';
import {
  getDynamicCountryCities,
  isKnownWorldCityLocally,
  normalizePlaceText,
  registerDynamicCountryMeta,
  resolveCountryLocally,
  searchCountriesLocally,
  WORLD_COUNTRY_ATLAS,
  type WorldDish,
} from '../data/worldAtlas';

interface CountryCitySelectorProps {
  country: string;
  city: string;
  onChange: (nextCountry: string, nextCity: string) => void;
  onValidityChange?: (valid: boolean, invalidMessage?: string) => void;
  compact?: boolean;
  defaultOpenCities?: boolean;
}

export const CountryCitySelector = memo(function CountryCitySelector({
  country,
  city,
  onChange,
  onValidityChange,
  compact = false,
  defaultOpenCities = true,
}: CountryCitySelectorProps) {
  const locale = useSiteLocale();
  const t = locale.ui.onboarding;

  const [showCountryDrawer, setShowCountryDrawer] = useState(false);
  const [countryQuery, setCountryQuery] = useState('');
  const [dynamicCities, setDynamicCities] = useState<Record<string, string[]>>({});
  const [checkingCountry, setCheckingCountry] = useState(false);
  const [countryNotFound, setCountryNotFound] = useState(false);

  const [showCitySection, setShowCitySection] = useState(defaultOpenCities);
  const [showCustomCityInput, setShowCustomCityInput] = useState(false);
  const [customCityQuery, setCustomCityQuery] = useState('');
  const [checkingCity, setCheckingCity] = useState(false);
  const [cityNotFound, setCityNotFound] = useState(false);

  const countryAbortRef = useRef<AbortController | null>(null);
  const cityAbortRef = useRef<AbortController | null>(null);
  const countryDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cityDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countryInputRef = useRef<HTMLInputElement | null>(null);

  const saudiEntry = WORLD_COUNTRY_ATLAS.find((c) => c.id === 'sa') ?? WORLD_COUNTRY_ATLAS[0];
  const quickCountryIds = useMemo(() => ['sa', 'eg', 'cn', 'fr', 'us'], []);
  const quickCountries = useMemo(
    () =>
      quickCountryIds
        .map((id) => WORLD_COUNTRY_ATLAS.find((c) => c.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [quickCountryIds]
  );
  const presetArabCountries = useMemo(
    () => ARAB_COUNTRIES.filter((c) => c.id !== 'sa'),
    []
  );

  const hasCountry = country.trim().length > 0;
  const displayCountry = hasCountry ? localizeCountryName(country, locale) : '';

  const activeCountryCities = useMemo(() => {
    const localMatch = resolveCountryLocally(country);
    if (localMatch && localMatch.cities.length > 0) {
      return localMatch.cities;
    }
    const arabMatch = ARAB_COUNTRIES.find(
      (c) => normalizePlaceText(c.name) === normalizePlaceText(country)
    );
    if (arabMatch && arabMatch.cities.length > 0) {
      return arabMatch.cities;
    }
    const stateCities = dynamicCities[normalizePlaceText(country)];
    if (stateCities && stateCities.length > 0) return stateCities;
    return getDynamicCountryCities(country);
  }, [country, dynamicCities]);

  const filteredPresetCountries = useMemo(() => {
    const q = normalizePlaceText(countryQuery);
    if (!q) return presetArabCountries;
    return searchCountriesLocally(countryQuery, 14).filter((entry) => entry.id !== 'sa');
  }, [countryQuery, presetArabCountries]);

  useEffect(() => {
    return () => {
      if (countryDebounceRef.current) clearTimeout(countryDebounceRef.current);
      if (cityDebounceRef.current) clearTimeout(cityDebounceRef.current);
      countryAbortRef.current?.abort();
      cityAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (showCountryDrawer) {
      setTimeout(() => countryInputRef.current?.focus(), 40);
    }
  }, [showCountryDrawer]);

  function selectResolvedCountry(
    resolvedName: string,
    cities: string[],
    halalDishes: WorldDish[] = []
  ) {
    setCountryNotFound(false);
    setCheckingCountry(false);
    setShowCustomCityInput(false);
    setCustomCityQuery('');
    setCityNotFound(false);
    setShowCitySection(true);
    registerDynamicCountryMeta(resolvedName, cities, halalDishes);
    if (cities.length > 0) {
      setDynamicCities((prev) => ({
        ...prev,
        [normalizePlaceText(resolvedName)]: cities,
      }));
    }
    const nextCity = cities[0] ?? '';
    onChange(resolvedName, nextCity);
    onValidityChange?.(true);
  }

  function handleCountryTyping(val: string) {
    setCountryQuery(val);
    if (countryDebounceRef.current) clearTimeout(countryDebounceRef.current);
    countryAbortRef.current?.abort();

    const trimmed = val.trim();
    if (!trimmed) {
      setCountryNotFound(false);
      setCheckingCountry(false);
      onValidityChange?.(true);
      return;
    }

    const localHit = resolveCountryLocally(trimmed);
    if (localHit) {
      selectResolvedCountry(localHit.name, localHit.cities, localHit.halalDishes ?? []);
      return;
    }

    if (trimmed.length < 2) {
      setCountryNotFound(false);
      setCheckingCountry(false);
      return;
    }

    setCountryNotFound(false);
    setCheckingCountry(true);
    onValidityChange?.(false, t.checkingCountry);

    countryDebounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      countryAbortRef.current = controller;
      try {
        const resp = await fetch('/api/resolve-place', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ query: trimmed, mode: 'country' }),
        });
        const data = (await resp.json()) as {
          exists?: boolean;
          canonicalName?: string;
          cities?: string[];
          halalDishes?: WorldDish[];
        };
        if (controller.signal.aborted) return;

        if (data.exists && data.canonicalName) {
          selectResolvedCountry(data.canonicalName, data.cities ?? [], data.halalDishes ?? []);
        } else {
          setCheckingCountry(false);
          setCountryNotFound(true);
          onValidityChange?.(false, t.countryNotFound);
        }
      } catch {
        if (!controller.signal.aborted) {
          setCheckingCountry(false);
        }
      }
    }, 110);
  }

  function handleCustomCityTyping(val: string) {
    setCustomCityQuery(val);
    onChange(country, val.trim());

    if (cityDebounceRef.current) clearTimeout(cityDebounceRef.current);
    cityAbortRef.current?.abort();

    const trimmed = val.trim();
    if (!trimmed) {
      setCityNotFound(false);
      setCheckingCity(false);
      return;
    }

    const localCityMatch =
      activeCountryCities.some((c) => normalizePlaceText(c) === normalizePlaceText(trimmed)) ||
      isKnownWorldCityLocally(trimmed);

    if (localCityMatch) {
      setCityNotFound(false);
      setCheckingCity(false);
      onValidityChange?.(true);
      return;
    }

    if (trimmed.length < 2) {
      setCityNotFound(false);
      setCheckingCity(false);
      return;
    }

    setCityNotFound(false);
    setCheckingCity(true);
    onValidityChange?.(false, t.checkingCity);

    cityDebounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      cityAbortRef.current = controller;
      try {
        const resp = await fetch('/api/resolve-place', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ query: trimmed, mode: 'city', country }),
        });
        const data = (await resp.json()) as {
          exists?: boolean;
          canonicalName?: string;
        };
        if (controller.signal.aborted) return;

        if (data.exists) {
          setCheckingCity(false);
          setCityNotFound(false);
          if (data.canonicalName) {
            onChange(country, data.canonicalName);
          }
          onValidityChange?.(true);
        } else {
          setCheckingCity(false);
          setCityNotFound(true);
          onValidityChange?.(false, t.countryNotFound);
        }
      } catch {
        if (!controller.signal.aborted) {
          setCheckingCity(false);
        }
      }
    }, 150);
  }

  const isSaudiSelected = hasCountry && normalizePlaceText(country) === normalizePlaceText(saudiEntry.name);
  const isQuickSelected = hasCountry && quickCountries.some((c) => normalizePlaceText(country) === normalizePlaceText(c.name));

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-[#0D2B30]">
          <Globe2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
          <span>{t.countryQuestion}</span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {!hasCountry ? (
            quickCountries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  setCountryQuery('');
                  setShowCountryDrawer(false);
                  selectResolvedCountry(entry.name, entry.cities, entry.halalDishes ?? []);
                }}
                aria-pressed={false}
                className={`${compact ? 'min-h-[38px] px-3.5 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'} rounded-xl border border-slate-200 bg-white font-extrabold text-slate-700 transition-colors hover:border-[#0E6870]/45 hover:bg-[#F0F4F4] whitespace-nowrap`}
              >
                {localizeCountryDisplayName(entry.name, locale.key)}
              </button>
            ))
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setCountryQuery('');
                  setShowCountryDrawer(false);
                  selectResolvedCountry(saudiEntry.name, saudiEntry.cities);
                }}
                aria-pressed={isSaudiSelected}
                className={`${compact ? 'min-h-[38px] px-3.5 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'} rounded-xl border font-extrabold transition-colors whitespace-nowrap ${
                  isSaudiSelected
                    ? 'border-[#0E6870] bg-[#0E6870] text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#0E6870]/45 hover:bg-[#F0F4F4]'
                }`}
              >
                {localizeCountryDisplayName(saudiEntry.name, locale.key)}
              </button>

              {!isSaudiSelected && (
                <button
                  type="button"
                  onClick={() => {
                    setShowCountryDrawer(false);
                    setShowCitySection(true);
                  }}
                  aria-pressed="true"
                  className={`${compact ? 'min-h-[38px] px-3.5 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'} rounded-xl border border-[#0E6870] bg-[#0E6870] font-extrabold text-white shadow-xs whitespace-nowrap`}
                >
                  {displayCountry}
                </button>
              )}

              {!compact && !isQuickSelected && (
                <span className="sr-only">{displayCountry}</span>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setShowCountryDrawer((prev) => !prev)}
            aria-expanded={showCountryDrawer}
            className={`inline-flex ${compact ? 'min-h-[38px] px-3.5 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'} items-center gap-1.5 rounded-xl border font-extrabold transition-colors whitespace-nowrap ${
              showCountryDrawer
                ? 'border-[#0E6870] bg-[#F0F4F4] text-[#0D2B30]'
                : 'border-slate-200 bg-[#F7F6F2] text-slate-800 hover:border-[#0E6870]/45 hover:bg-white'
            }`}
          >
            <span>{t.otherCountryBtn}</span>
            {showCountryDrawer ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {compact && (
            <button
              type="button"
              onClick={() => setShowCitySection((prev) => !prev)}
              aria-expanded={showCitySection}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F7F6F2] px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-400 whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>
                {showCitySection
                  ? t.hideCitiesLabel
                  : fmt(t.showCitiesLabel, { city: city || '...' })}
              </span>
            </button>
          )}
        </div>

        {showCountryDrawer && (
          <div className="mt-3 space-y-3 rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-3.5 sm:p-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="world-country-search" className="sr-only">
                {t.countrySearchPlaceholder}
              </label>
              <input
                ref={countryInputRef}
                id="world-country-search"
                name="world_country_search_field"
                type="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                data-lpignore="true"
                data-1p-ignore="true"
                data-form-type="other"
                value={countryQuery}
                onChange={(e) => handleCountryTyping(e.target.value)}
                placeholder={t.countrySearchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-10 pe-9 text-sm font-medium text-[#0D2B30] placeholder:text-slate-400 focus:border-[#0E6870] focus:outline-none"
              />
              {checkingCountry && (
                <Loader2
                  className="absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 animate-spin text-amber-600"
                  aria-hidden="true"
                />
              )}
            </div>

            {countryNotFound && (
              <p className="text-xs font-extrabold text-rose-600" role="alert">
                {t.countryNotFound}
              </p>
            )}

            {filteredPresetCountries.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {filteredPresetCountries.map((item) => {
                  const selected = normalizePlaceText(country) === normalizePlaceText(item.name);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setCountryQuery('');
                        setShowCountryDrawer(false);
                        const atlasEntry = resolveCountryLocally(item.name);
                        selectResolvedCountry(
                          item.name,
                          atlasEntry?.cities ?? item.cities,
                          atlasEntry?.halalDishes ?? []
                        );
                      }}
                      aria-pressed={selected}
                      className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                        selected
                          ? 'border-[#0E6870] bg-[#0E6870] text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#0E6870]/45 hover:bg-[#F0F4F4]'
                      }`}
                    >
                      {localizeCountryDisplayName(item.name, locale.key)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {hasCountry && showCitySection && (
        <div className="border-t border-[#E6E8E5] pt-4">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-[#0D2B30]">
            <MapPin className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>{fmt(t.citiesHeading, { country: displayCountry })}</span>
          </p>

          {activeCountryCities.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {activeCountryCities.map((c) => {
                const selected = !showCustomCityInput && city === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setShowCustomCityInput(false);
                      setCityNotFound(false);
                      setCheckingCity(false);
                      onChange(country, c);
                      onValidityChange?.(true);
                    }}
                    aria-pressed={selected}
                    className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/50'
                    }`}
                  >
                    {localizeCityName(c, locale)}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setShowCustomCityInput((prev) => !prev);
                  setCityNotFound(false);
                }}
                aria-pressed={showCustomCityInput}
                className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  showCustomCityInput
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-200 bg-[#F7F6F2] text-slate-700 hover:border-emerald-400'
                }`}
              >
                {t.otherCityBtn}
              </button>
            </div>
          )}

          {(showCustomCityInput || activeCountryCities.length === 0) && (
            <div className={activeCountryCities.length > 0 ? 'mt-2.5' : ''}>
              <div className="relative">
                <label htmlFor="custom-city-live-input" className="sr-only">
                  {t.otherCityBtn}
                </label>
                <input
                  id="custom-city-live-input"
                  name="custom_city_live_field"
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-form-type="other"
                  value={showCustomCityInput ? customCityQuery : city}
                  onChange={(e) => handleCustomCityTyping(e.target.value)}
                  placeholder={fmt(t.customCityPlaceholder, { country: displayCountry })}
                  className="w-full rounded-xl border border-slate-200 bg-[#F7F6F2] py-2.5 ps-4 pe-9 text-sm text-[#0D2B30] focus:border-[#0E6870] focus:bg-white focus:outline-none"
                />
                {checkingCity && (
                  <Loader2
                    className="absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 animate-spin text-amber-600"
                    aria-hidden="true"
                  />
                )}
              </div>
              {cityNotFound && (
                <p className="mt-1.5 text-xs font-extrabold text-rose-600" role="alert">
                  {t.countryNotFound}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
});
