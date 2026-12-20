import { useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Check,
  Download,
  Globe,
  Layers,
  MapPin,
  Plane,
  Plus,
  Search,
  Trash2,
  ZoomIn,
} from 'lucide-react';
import { fmt, getLocalizedLandmark, useSiteLocale } from '../data/siteLocale';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import type { Landmark, UserProfile } from '../types/app';
import {
  LANDMARK_COORDS,
  SAUDI_EGYPT_ORIGINS,
  type GeoPoint,
} from '../utils/navigationLogic';
import { IllustratedBanner } from './IllustratedBanner';
import { PlaceMediaPanel, type CustomPlaceMedia } from './PlaceMediaPanel';

interface MapViewProps {
  landmarks: Landmark[];
  selectedPlaceId: string;
  dreamTripPlaceIds: string[];
  profile: UserProfile;
  onSelectPlace: (id: string) => void;
  onToggleDreamPlace: (id: string) => void;
}

interface CustomPlaceTarget {
  id: string;
  name: string;
  subtitle: string;
  coords: GeoPoint;
  media?: CustomPlaceMedia;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const EGYPT_OVERVIEW_CENTER: GeoPoint = { lat: 26.8206, lng: 30.8025 };

function serializePoint(pt: GeoPoint): string {
  return `${pt.lat.toFixed(5)},${pt.lng.toFixed(5)}`;
}

function toLatLngLiteral(
  loc: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined
): GeoPoint | null {
  if (!loc) return null;
  const lat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
  const lng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;
  return { lat, lng };
}

interface PlaceSearchBoxProps {
  biasOrigin: GeoPoint;
  onSelectCustomPlace: (place: CustomPlaceTarget) => void;
}

function PlaceSearchBox({ biasOrigin, onSelectCustomPlace }: PlaceSearchBoxProps) {
  const locale = useSiteLocale();
  const t = locale.ui.map;
  const common = locale.ui.common;
  const placesLib = useMapsLibrary('places');
  const map = useMap();
  const [query, setQuery] = useState('');
  const { suggestions, isLoading, error, retry, resetSession } =
    useAutocompleteSuggestions(query, {
      language: locale.mapsLang,
      includedRegionCodes: ['eg', 'sa', 'ye', 'iq', 'ae', 'jo', 'kw', 'qa'],
      origin: biasOrigin,
    });

  async function handlePickSuggestion(suggestion: google.maps.places.AutocompleteSuggestion) {
    if (!placesLib || !suggestion.placePrediction) return;
    const place = suggestion.placePrediction.toPlace();
    try {
      await place.fetchFields({
        fields: [
          'displayName',
          'formattedAddress',
          'location',
          'viewport',
          'photos',
          'editorialSummary',
        ],
      });
      const loc = toLatLngLiteral(place.location);
      if (loc) {
        if (map) {
          if (place.viewport) {
            map.fitBounds(place.viewport);
          } else {
            map.panTo(loc);
            map.setZoom(14);
          }
        }
        const extractedPhotos = (place.photos ?? []).slice(0, 4).map((photo) => ({
          url: photo.getURI({ maxWidth: 900, maxHeight: 600 }),
          attribution: photo.authorAttributions?.[0]?.displayName ?? undefined,
        }));
        const displayName = place.displayName || suggestion.placePrediction.text.text;
        const formattedAddress = place.formattedAddress || t.customPlaceBadge;
        onSelectCustomPlace({
          id: place.id || `custom-${Date.now()}`,
          name: displayName,
          subtitle: formattedAddress,
          coords: loc,
          media: {
            title: displayName,
            address: formattedAddress,
            editorialSummary:
              typeof place.editorialSummary === 'string'
                ? place.editorialSummary
                : undefined,
            photos: extractedPhotos,
          },
        });
      }
      setQuery('');
      resetSession();
    } catch (err) {
      console.error('Place detail fetch error:', err);
    }
  }

  return (
    <div className="relative">
      <label htmlFor="place-search-input" className="block text-xs font-bold text-slate-700">
        {t.searchLabel}
      </label>
      <div className="relative mt-1">
        <Search
          className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="place-search-input"
          name="place_search_field"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-lpignore="true"
          data-1p-ignore="true"
          data-form-type="other"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full rounded-xl border border-slate-200 bg-[#F7F6F2] py-2.5 ps-9 pe-3 text-sm text-[#0D2B30] placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
        />
      </div>

      {isLoading && (
        <p className="mt-1 text-[11px] font-bold text-sky-700">{t.searchingText}</p>
      )}
      {error && (
        <div className="mt-1 flex items-center gap-2 text-xs text-rose-700" role="alert">
          <span>{common.tryAgain}</span>
          <button type="button" onClick={retry} className="font-bold underline">
            {common.tryAgain}
          </button>
        </div>
      )}

      {suggestions.length > 0 && (
        <ul
          aria-label={t.searchLabel}
          className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg"
        >
          {suggestions.map((s) => {
            const pred = s.placePrediction;
            if (!pred) return null;
            return (
              <li key={pred.placeId || pred.text.text}>
                <button
                  type="button"
                  onClick={() => void handlePickSuggestion(s)}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-start text-xs font-bold text-slate-800 hover:bg-sky-50"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-600" aria-hidden="true" />
                  <span className="truncate">{pred.text.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

interface LiveCameraFocusProps {
  centerPoint: GeoPoint;
  zoom: number;
}

function LiveCameraFocus({ centerPoint, zoom }: LiveCameraFocusProps) {
  const map = useMap();
  const centerKey = `${serializePoint(centerPoint)}@${zoom}`;

  useEffect(() => {
    if (!map) return;
    map.panTo(centerPoint);
    map.setZoom(zoom);
  }, [map, centerKey, centerPoint, zoom]);

  return null;
}

export function MapView({
  landmarks,
  selectedPlaceId,
  dreamTripPlaceIds,
  profile,
  onSelectPlace,
  onToggleDreamPlace,
}: MapViewProps) {
  const locale = useSiteLocale();
  const t = locale.ui.map;
  const common = locale.ui.common;

  const localizedLandmarks = useMemo(
    () => landmarks.map((l) => getLocalizedLandmark(l, locale)),
    [landmarks, locale]
  );

  const [ticketSaved, setTicketSaved] = useState(false);
  const [customTarget, setCustomTarget] = useState<CustomPlaceTarget | null>(null);
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('hybrid');
  const [overviewMode, setOverviewMode] = useState(false);

  const selectedLandmark =
    localizedLandmarks.find((l) => l.id === selectedPlaceId) ?? localizedLandmarks[0];
  const isInTrip = selectedLandmark
    ? dreamTripPlaceIds.includes(selectedLandmark.id)
    : false;

  const searchBiasPoint = useMemo(() => {
    const matchedOrigin = SAUDI_EGYPT_ORIGINS.find((o) =>
      o.label.includes(profile.saudiCity)
    );
    return matchedOrigin?.coords ?? { lat: 30.0444, lng: 31.2357 };
  }, [profile.saudiCity]);

  const activeCoords: GeoPoint = useMemo(() => {
    if (customTarget) return customTarget.coords;
    return (
      LANDMARK_COORDS[selectedLandmark?.id ?? 'pyramids'] ?? {
        lat: 29.9792,
        lng: 31.1342,
      }
    );
  }, [customTarget, selectedLandmark?.id]);

  const cameraTarget = overviewMode ? EGYPT_OVERVIEW_CENTER : activeCoords;
  const cameraZoom = overviewMode ? 6 : customTarget ? 14 : 13;

  const activeTitle = customTarget
    ? customTarget.name
    : selectedLandmark?.name ?? '';
  const activeRegion = customTarget
    ? customTarget.subtitle
    : selectedLandmark?.region ?? '';

  const dreamPlaces = localizedLandmarks.filter((l) =>
    dreamTripPlaceIds.includes(l.id)
  );
  const totalDays = dreamPlaces.reduce((sum, p) => sum + p.daysRecommended, 0);
  const orderedStops = dreamTripPlaceIds
    .map((id) => localizedLandmarks.find((l) => l.id === id))
    .filter((l): l is Landmark => Boolean(l));

  function handleSelectLandmark(placeId: string) {
    setCustomTarget(null);
    setOverviewMode(false);
    onSelectPlace(placeId);
  }

  function handleDownloadBoardingPass() {
    if (orderedStops.length === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = 780;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isRtl = locale.dir === 'rtl';
    ctx.direction = locale.dir;

    ctx.fillStyle = '#F8F1E3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0E6870';
    ctx.fillRect(0, 0, canvas.width, 90);

    ctx.fillStyle = '#D19729';
    ctx.font = 'bold 26px Cairo, sans-serif';
    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.fillText(t.passBannerTitle, isRtl ? 740 : 40, 54);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '18px Tajawal, sans-serif';
    ctx.textAlign = isRtl ? 'left' : 'right';
    ctx.fillText(`${profile.saudiCity} ✈ ${locale.ui.dialect.egCardLabel}`, isRtl ? 40 : 740, 54);

    ctx.fillStyle = '#0F172A';
    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.font = 'bold 22px Cairo, sans-serif';
    ctx.fillText(
      fmt(t.passTravelerLabel, { name: profile.name, origin: profile.egyptianOrigin }),
      isRtl ? 740 : 40,
      140
    );

    ctx.fillStyle = '#475569';
    ctx.font = '18px Tajawal, sans-serif';
    ctx.fillText(
      `${orderedStops.length} ${t.stopsLabel} · ${totalDays} ${t.daysSuggestedLabel}`,
      isRtl ? 740 : 40,
      175
    );

    orderedStops.slice(0, 5).forEach((stop, i) => {
      const y = 225 + i * 34;
      ctx.fillStyle = '#0D9488';
      ctx.font = 'bold 18px Cairo, sans-serif';
      ctx.fillText(`${i + 1}. ${stop.name} (${stop.region})`, isRtl ? 740 : 40, y);
    });

    const link = document.createElement('a');
    link.download = `dream-trip-${profile.name}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setTicketSaved(true);
    setTimeout(() => setTicketSaved(false), 3000);
  }

  return (
    <div className="space-y-6">
      <IllustratedBanner
        src="/src/assets/images/banner_nile_landmarks_1796897475059.jpg"
        alt={t.title}
        heightClass="h-44 sm:h-52"
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
      />

      <APIProvider apiKey={MAPS_API_KEY} language={locale.mapsLang}>
        <section
          aria-label={t.pickerLabel}
          className="rounded-3xl border border-[#E2E4E0] bg-white p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5">
              <PlaceSearchBox
                biasOrigin={searchBiasPoint}
                onSelectCustomPlace={(place) => {
                  setCustomTarget(place);
                  setOverviewMode(false);
                }}
              />
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="landmark-picker-select"
                className="block text-xs font-bold text-slate-700"
              >
                {t.pickerLabel}
              </label>
              <select
                id="landmark-picker-select"
                value={customTarget ? '__custom__' : selectedLandmark?.id ?? ''}
                onChange={(e) => {
                  if (e.target.value === '__custom__') return;
                  handleSelectLandmark(e.target.value);
                }}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F7F6F2] px-3 py-2.5 text-sm font-bold text-slate-800 focus:border-[#0E6870] focus:bg-white focus:outline-none"
              >
                {customTarget && <option value="__custom__">{customTarget.name}</option>}
                {localizedLandmarks.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.region.split('·')[0].trim()} — {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 md:col-span-3 md:justify-end">
              <div
                role="group"
                aria-label={t.satelliteBtn}
                className="inline-flex rounded-xl border border-[#E2E4E0] bg-[#F7F6F2] p-1"
              >
                <button
                  type="button"
                  onClick={() => setMapType('hybrid')}
                  aria-pressed={mapType === 'hybrid'}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
                    mapType === 'hybrid'
                      ? 'bg-[#0E6870] text-white'
                      : 'text-slate-600 hover:text-[#0D2B30]'
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.satelliteBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMapType('roadmap')}
                  aria-pressed={mapType === 'roadmap'}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
                    mapType === 'roadmap'
                      ? 'bg-[#0E6870] text-white'
                      : 'text-slate-600 hover:text-[#0D2B30]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.roadmapBtn}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] px-4 py-2.5 text-xs font-bold text-slate-700">
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                {t.currentPlaceLabel}{' '}
                <strong className="text-[#0D2B30]">{activeTitle}</strong> ({activeRegion})
              </span>
            </span>

            <button
              type="button"
              onClick={() => setOverviewMode((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-extrabold text-slate-800 hover:border-[#0E6870]/45 whitespace-nowrap"
            >
              <ZoomIn className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>{overviewMode ? t.zoomInBtn : t.overviewBtn}</span>
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-6">
            <section
              aria-label={t.title}
              className="rounded-3xl border border-[#E2E4E0] bg-white p-4 sm:p-5"
            >
              <div className="h-[440px] w-full overflow-hidden rounded-2xl border border-slate-200 sm:h-[520px]">
                {MAPS_API_KEY ? (
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    mapTypeId={mapType}
                    defaultCenter={cameraTarget}
                    defaultZoom={cameraZoom}
                    gestureHandling="greedy"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    className="h-full w-full"
                  >
                    <LiveCameraFocus centerPoint={cameraTarget} zoom={cameraZoom} />

                    {localizedLandmarks.map((place) => {
                      const coords = LANDMARK_COORDS[place.id];
                      if (!coords) return null;
                      const isSelected = !customTarget && place.id === selectedLandmark?.id;
                      return (
                        <AdvancedMarker
                          key={place.id}
                          position={coords}
                          title={place.name}
                          onClick={() => handleSelectLandmark(place.id)}
                        >
                          <Pin
                            background={isSelected ? '#D19729' : '#0E6870'}
                            borderColor="#FFFFFF"
                            glyphColor={isSelected ? '#0F172A' : '#FFFFFF'}
                          />
                        </AdvancedMarker>
                      );
                    })}

                    {customTarget && (
                      <AdvancedMarker position={customTarget.coords} title={customTarget.name}>
                        <Pin
                          background="#DC2626"
                          borderColor="#FFFFFF"
                          glyphColor="#FFFFFF"
                        />
                      </AdvancedMarker>
                    )}
                  </GoogleMap>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center bg-[#F7F6F2] p-6 text-center">
                    <MapPin className="h-10 w-10 text-amber-600" aria-hidden="true" />
                    <p className="mt-2 font-display text-base font-extrabold text-[#0D2B30]">
                      {activeTitle}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {localizedLandmarks.map((place) => {
                  const active = !customTarget && place.id === selectedLandmark?.id;
                  const cityLabel = place.region.split('·')[0].trim();
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => handleSelectLandmark(place.id)}
                      aria-pressed={active}
                      className={`rounded-2xl border px-3 py-2.5 text-start transition-all duration-150 ${
                        active
                          ? 'border-[#0E6870] bg-[#0E6870] text-white shadow-xs'
                          : 'border-[#E2E4E0] bg-[#F7F6F2] text-slate-800 hover:border-[#0E6870]/45 hover:bg-white'
                      }`}
                    >
                      <span
                        className={`block text-[10px] font-bold ${
                          active ? 'text-amber-300' : 'text-[#0E6870]'
                        }`}
                      >
                        {cityLabel}
                      </span>
                      <span className="mt-0.5 block truncate font-display text-xs font-extrabold">
                        {place.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="space-y-5 lg:col-span-6">
            {customTarget ? (
              <section className="space-y-4 rounded-3xl border border-[#E2E4E0] bg-white p-5 sm:p-6">
                <PlaceMediaPanel
                  placeId="pyramids"
                  placeName={customTarget.name}
                  region={t.customPlaceBadge}
                  description={customTarget.subtitle}
                  funFact=""
                  whyVisit=""
                  customPlace={customTarget.media}
                />
                <button
                  type="button"
                  onClick={() => {
                    setCustomTarget(null);
                    setOverviewMode(false);
                  }}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-[#F7F6F2] px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-[#0E6870]/45 whitespace-nowrap"
                >
                  {t.backToPlacesBtn}
                </button>
              </section>
            ) : (
              selectedLandmark && (
                <section
                  aria-label={selectedLandmark.name}
                  className="space-y-4 rounded-3xl border border-[#E2E4E0] bg-white p-5 sm:p-6"
                >
                  <PlaceMediaPanel
                    placeId={selectedLandmark.id}
                    placeName={selectedLandmark.name}
                    region={selectedLandmark.region}
                    description={selectedLandmark.description}
                    funFact={selectedLandmark.funFact}
                    whyVisit={selectedLandmark.whyVisit}
                    localizedScenes={selectedLandmark.scenes}
                  />

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onToggleDreamPlace(selectedLandmark.id)}
                      className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
                        isInTrip
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-[#0E6870] text-white hover:bg-[#094F56]'
                      }`}
                    >
                      {isInTrip ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>{t.addedTripBtn}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {t.addTripBtn} (+10 {common.pointsUnit})
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </section>
              )
            )}

            <section
              aria-label={t.dreamTripTitle}
              className="rounded-3xl border border-[#E2E4E0] bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#0D2B30]">
                    {t.dreamTripTitle}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-sky-700">
                    <Plane className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {profile.saudiCity} → {orderedStops.length} {t.stopsLabel}
                    </span>
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-500 tabular-nums">
                  {orderedStops.length} {t.stopsLabel} · {totalDays} {t.daysSuggestedLabel}
                </span>
              </div>

              {orderedStops.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                  {t.emptyTripHint}
                </div>
              ) : (
                <>
                  <ul className="mt-4 space-y-2.5">
                    {orderedStops.map((stop, idx) => (
                      <li
                        key={stop.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-[#F7F6F2] px-4 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D19729] text-xs font-extrabold text-[#0D2B30]">
                            {idx + 1}
                          </span>
                          <span className="font-display text-sm font-bold text-[#0D2B30]">
                            {stop.name} — {stop.region}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleDreamPlace(stop.id)}
                          aria-label={stop.name}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadBoardingPass}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#0E6870]/45"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.downloadPassBtn}</span>
                    </button>
                    {ticketSaved && (
                      <span className="text-xs font-bold text-emerald-700" role="status">
                        {t.passSavedMsg}
                      </span>
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        </div>
      </APIProvider>
    </div>
  );
}
