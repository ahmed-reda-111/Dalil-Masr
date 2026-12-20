import type { Landmark } from '../types/app';

export interface RoutePoint {
  x: number;
  y: number;
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface OriginPreset {
  id: string;
  label: string;
  country: 'sa' | 'eg' | 'arab';
  coords: GeoPoint;
}

export interface NavigationStep {
  id: string;
  maneuver: 'depart' | 'right' | 'left' | 'straight' | 'arrive';
  roadName: string;
  instruction: string;
  voicePrompt: string;
  distanceKm: number;
  distanceMeters?: number;
  progressPercent: number;
  location?: GeoPoint;
}

export interface CarRoutePlan {
  fromPlace: Landmark;
  toPlace: Landmark;
  totalDistanceKm: number;
  estimatedMinutes: number;
  highwayLabel: string;
  routePoints: RoutePoint[];
  steps: NavigationStep[];
}

export const LANDMARK_COORDS: Record<string, GeoPoint> = {
  pyramids: { lat: 29.9792, lng: 31.1342 },
  alexandria: { lat: 31.2089, lng: 29.9092 },
  mansoura: { lat: 31.0409, lng: 31.3785 },
  sinai: { lat: 28.5392, lng: 33.975 },
  luxor: { lat: 25.7188, lng: 32.6573 },
  aswan: { lat: 24.0258, lng: 32.8842 },
};

export const SAUDI_EGYPT_ORIGINS: OriginPreset[] = [
  {
    id: 'sa-riyadh',
    label: 'الرياض، السعودية',
    country: 'sa',
    coords: { lat: 24.7136, lng: 46.6753 },
  },
  {
    id: 'sa-jeddah',
    label: 'جدة، السعودية',
    country: 'sa',
    coords: { lat: 21.5433, lng: 39.1728 },
  },
  {
    id: 'sa-dammam',
    label: 'الدمام، السعودية',
    country: 'sa',
    coords: { lat: 26.4207, lng: 50.0888 },
  },
  {
    id: 'sa-makkah',
    label: 'مكة المكرمة، السعودية',
    country: 'sa',
    coords: { lat: 21.4225, lng: 39.8262 },
  },
  {
    id: 'sa-madinah',
    label: 'المدينة المنورة، السعودية',
    country: 'sa',
    coords: { lat: 24.4672, lng: 39.6112 },
  },
  {
    id: 'ye-sanaa',
    label: 'صنعاء، اليمن',
    country: 'arab',
    coords: { lat: 15.3694, lng: 44.191 },
  },
  {
    id: 'ye-aden',
    label: 'عدن، اليمن',
    country: 'arab',
    coords: { lat: 12.7855, lng: 45.0187 },
  },
  {
    id: 'iq-baghdad',
    label: 'بغداد، العراق',
    country: 'arab',
    coords: { lat: 33.3152, lng: 44.3661 },
  },
  {
    id: 'iq-basra',
    label: 'البصرة، العراق',
    country: 'arab',
    coords: { lat: 30.5085, lng: 47.7804 },
  },
  {
    id: 'iq-erbil',
    label: 'أربيل، العراق',
    country: 'arab',
    coords: { lat: 36.1911, lng: 44.0092 },
  },
  {
    id: 'ae-dubai',
    label: 'دبي، الإمارات',
    country: 'arab',
    coords: { lat: 25.2048, lng: 55.2708 },
  },
  {
    id: 'kw-kuwait',
    label: 'مدينة الكويت، الكويت',
    country: 'arab',
    coords: { lat: 29.3759, lng: 47.9774 },
  },
  {
    id: 'qa-doha',
    label: 'الدوحة، قطر',
    country: 'arab',
    coords: { lat: 25.2854, lng: 51.531 },
  },
  {
    id: 'jo-amman',
    label: 'عمّان، الأردن',
    country: 'arab',
    coords: { lat: 31.9454, lng: 35.9284 },
  },
  {
    id: 'sy-damascus',
    label: 'دمشق، سوريا',
    country: 'arab',
    coords: { lat: 33.5138, lng: 36.2765 },
  },
  {
    id: 'lb-beirut',
    label: 'بيروت، لبنان',
    country: 'arab',
    coords: { lat: 33.8938, lng: 35.5018 },
  },
  {
    id: 'sd-khartoum',
    label: 'الخرطوم، السودان',
    country: 'arab',
    coords: { lat: 15.5007, lng: 32.5599 },
  },
  {
    id: 'ma-rabat',
    label: 'الرباط، المغرب',
    country: 'arab',
    coords: { lat: 34.0209, lng: -6.8416 },
  },
  {
    id: 'eg-cairo',
    label: 'وسط البلد – القاهرة، مصر',
    country: 'eg',
    coords: { lat: 30.0444, lng: 31.2357 },
  },
];

export function haversineMeters(a: GeoPoint, b: GeoPoint): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return Math.round(2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

export function calculateBearingDeg(from: GeoPoint, to: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);
  const dLng = toRad(to.lng - from.lng);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function formatDistanceArabic(meters: number): string {
  if (meters < 1000) {
    return `${Math.max(10, Math.round(meters / 10) * 10)} متر`;
  }
  const km = meters / 1000;
  return km >= 10 ? `${Math.round(km)} كم` : `${km.toFixed(1)} كم`;
}

export function stripHtmlTags(raw: string): string {
  return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function mapGoogleManeuver(
  maneuver: string | undefined,
  stepIndex: number,
  totalSteps: number
): NavigationStep['maneuver'] {
  if (stepIndex === 0) return 'depart';
  if (stepIndex >= totalSteps - 1) return 'arrive';
  const upper = (maneuver || '').toUpperCase();
  if (upper.includes('LEFT')) return 'left';
  if (upper.includes('RIGHT')) return 'right';
  return 'straight';
}

export function interpolateGeoPath(
  path: GeoPoint[],
  progressPercent: number
): { point: GeoPoint; headingDeg: number } {
  if (path.length === 0) {
    return { point: { lat: 30.0444, lng: 31.2357 }, headingDeg: 0 };
  }
  if (path.length === 1) {
    return { point: path[0], headingDeg: 0 };
  }

  const clamped = Math.max(0, Math.min(100, progressPercent)) / 100;
  const segLengths: number[] = [];
  let totalLen = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const len = haversineMeters(path[i], path[i + 1]);
    segLengths.push(len);
    totalLen += len;
  }

  if (totalLen === 0) {
    return { point: path[0], headingDeg: 0 };
  }

  let remaining = clamped * totalLen;
  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i];
    if (remaining <= segLen || i === segLengths.length - 1) {
      const ratio = segLen > 0 ? Math.min(1, remaining / segLen) : 0;
      const from = path[i];
      const to = path[i + 1];
      return {
        point: {
          lat: from.lat + (to.lat - from.lat) * ratio,
          lng: from.lng + (to.lng - from.lng) * ratio,
        },
        headingDeg: calculateBearingDeg(from, to),
      };
    }
    remaining -= segLen;
  }

  return {
    point: path[path.length - 1],
    headingDeg: calculateBearingDeg(path[path.length - 2], path[path.length - 1]),
  };
}

export function findNearestStepForGps(
  userPos: GeoPoint,
  steps: NavigationStep[],
  destination: GeoPoint
): {
  activeStepIndex: number;
  metersToNextStep: number;
  metersToDestination: number;
  arrived: boolean;
} {
  const metersToDestination = haversineMeters(userPos, destination);
  if (metersToDestination <= 80 || steps.length === 0) {
    return {
      activeStepIndex: Math.max(0, steps.length - 1),
      metersToNextStep: metersToDestination,
      metersToDestination,
      arrived: metersToDestination <= 80,
    };
  }

  let bestIdx = 0;
  let bestDist = Number.POSITIVE_INFINITY;
  for (let i = 0; i < steps.length; i++) {
    const loc = steps[i].location;
    if (!loc) continue;
    const dist = haversineMeters(userPos, loc);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }

  // If already very close (< 65m) to a waypoint step and there is a next step, advance ahead
  const currentLoc = steps[bestIdx]?.location;
  if (currentLoc && bestDist < 65 && bestIdx < steps.length - 1) {
    bestIdx += 1;
    bestDist = steps[bestIdx].location
      ? haversineMeters(userPos, steps[bestIdx].location!)
      : metersToDestination;
  }

  return {
    activeStepIndex: bestIdx,
    metersToNextStep: Number.isFinite(bestDist) ? bestDist : metersToDestination,
    metersToDestination,
    arrived: false,
  };
}

const HIGHWAY_CORRIDORS: Record<string, { highway: string; scenery: string }> = {
  alexandria: {
    highway: 'طريق القاهرة – الإسكندرية الصحراوي السريع',
    scenery: 'مزارع الدلتا ونسيم البحر المتوسط',
  },
  mansoura: {
    highway: 'طريق المنصورة – بنها الزراعي السريع',
    scenery: 'الحقول الخضراء وضفاف فرع دمياط من النيل',
  },
  sinai: {
    highway: 'طريق نفق الشهيد أحمد حمدي وجنوب سيناء',
    scenery: 'جبال سيناء الذهبية ومياه البحر الأحمر الصافية',
  },
  luxor: {
    highway: 'طريق الصعيد الصحراوي الشرقي وكورنيش النيل',
    scenery: 'ضفاف نهر النيل والنخيل ومعابد الصعيد',
  },
  aswan: {
    highway: 'طريق الأقصر – أسوان الزراعي السريع',
    scenery: 'مجرى النيل الهادئ والبيوت النوبية الملونة',
  },
  pyramids: {
    highway: 'المحور الدائري وطريق الأهرامات السياحي',
    scenery: 'منظر أهرامات الجيزة والمتحف المصري الكبير',
  },
};

export function buildEgyptianCarRoute(
  fromPlace: Landmark,
  toPlace: Landmark
): CarRoutePlan {
  const fromName = fromPlace.region.split('·')[0].trim();
  const toName = toPlace.region.split('·')[0].trim();
  const dx = toPlace.mapX - fromPlace.mapX;
  const dy = toPlace.mapY - fromPlace.mapY;
  const svgDist = Math.hypot(dx, dy);

  const totalDistanceKm =
    fromPlace.id === toPlace.id
      ? 12
      : Math.max(45, Math.round(svgDist * 3.1));
  const estimatedMinutes = Math.max(15, Math.round((totalDistanceKm / 95) * 60));

  const corridor = HIGHWAY_CORRIDORS[toPlace.id] ?? {
    highway: 'الطريق المصري السريع',
    scenery: 'شوارع مصر ومناظر النيل الجميلة',
  };

  const midX = (fromPlace.mapX + toPlace.mapX) / 2;
  const midY = (fromPlace.mapY + toPlace.mapY) / 2;
  const curveOffset = dx >= 0 ? -12 : 12;

  const routePoints: RoutePoint[] =
    fromPlace.id === toPlace.id
      ? [
          { x: fromPlace.mapX - 18, y: fromPlace.mapY + 14 },
          { x: fromPlace.mapX - 9, y: fromPlace.mapY + 7 },
          { x: toPlace.mapX, y: toPlace.mapY },
        ]
      : [
          { x: fromPlace.mapX, y: fromPlace.mapY },
          {
            x: Math.round(fromPlace.mapX * 0.72 + toPlace.mapX * 0.28 + curveOffset * 0.6),
            y: Math.round(fromPlace.mapY * 0.72 + toPlace.mapY * 0.28),
          },
          {
            x: Math.round(midX + curveOffset),
            y: Math.round(midY),
          },
          {
            x: Math.round(fromPlace.mapX * 0.28 + toPlace.mapX * 0.72 + curveOffset * 0.4),
            y: Math.round(fromPlace.mapY * 0.28 + toPlace.mapY * 0.72),
          },
          { x: toPlace.mapX, y: toPlace.mapY },
        ];

  const leg1 = Math.max(5, Math.round(totalDistanceKm * 0.25));
  const leg2 = Math.max(10, Math.round(totalDistanceKm * 0.55));
  const leg3 = Math.max(2, totalDistanceKm - leg1 - leg2);

  const directionWord =
    dy < -25 ? 'شمالاً' : dy > 25 ? 'جنوباً' : dx > 25 ? 'شرقاً' : 'مباشرةً';

  const steps: NavigationStep[] = [
    {
      id: 'step-depart',
      maneuver: 'depart',
      roadName: `مخرج ${fromName}`,
      instruction: `انطلق بالسيارة من ${fromName} واتجه ${directionWord} لمسافة ${leg1} كم نحو المدخل الرئيسي.`,
      voicePrompt: `أهلاً بك في رحلتك! انطلق بالسيارة من ${fromName}، واتجه ${directionWord} لمسافة ${leg1} كيلومتر.`,
      distanceKm: leg1,
      progressPercent: 8,
    },
    {
      id: 'step-turn',
      maneuver: 'right',
      roadName: corridor.highway,
      instruction: `بعد ${leg1} كم، انعطف يميناً للدخول إلى ${corridor.highway} واستمر لمسافة ${leg2} كم.`,
      voicePrompt: `بعد ${leg1} كيلومتر، خُد المخرج يميناً وادخل ${corridor.highway}.`,
      distanceKm: leg2,
      progressPercent: 45,
    },
    {
      id: 'step-straight',
      maneuver: 'straight',
      roadName: `قرب ${toName}`,
      instruction: `استمر على طول الطريق وشاهد ${corridor.scenery}، متبقي ${leg3} كم فقط.`,
      voicePrompt: `استمر في السير مباشرة نحو ${toName}، متبقي ${leg3} كيلومتر فقط وتصل للمعلم.`,
      distanceKm: leg3,
      progressPercent: 78,
    },
    {
      id: 'step-arrive',
      maneuver: 'arrive',
      roadName: toPlace.name,
      instruction: `وصلت بالسلامة إلى ${toPlace.name} في ${toName}! استعد لاستكشاف المكان.`,
      voicePrompt: `حمداً لله على السلامة! لقد وصلت الآن إلى ${toPlace.name} في ${toName}. رحلة سعيدة!`,
      distanceKm: 0,
      progressPercent: 100,
    },
  ];

  return {
    fromPlace,
    toPlace,
    totalDistanceKm,
    estimatedMinutes,
    highwayLabel: corridor.highway,
    routePoints,
    steps,
  };
}

export function interpolateCarPosition(
  routePoints: RoutePoint[],
  progressPercent: number
): { x: number; y: number; angleDeg: number } {
  if (routePoints.length === 0) {
    return { x: 180, y: 120, angleDeg: 0 };
  }
  if (routePoints.length === 1) {
    return { x: routePoints[0].x, y: routePoints[0].y, angleDeg: 0 };
  }

  const clamped = Math.max(0, Math.min(100, progressPercent)) / 100;
  const segments: Array<{ from: RoutePoint; to: RoutePoint; len: number }> = [];
  let totalLen = 0;

  for (let i = 0; i < routePoints.length - 1; i++) {
    const from = routePoints[i];
    const to = routePoints[i + 1];
    const len = Math.hypot(to.x - from.x, to.y - from.y);
    segments.push({ from, to, len });
    totalLen += len;
  }

  if (totalLen === 0) {
    return { x: routePoints[0].x, y: routePoints[0].y, angleDeg: 0 };
  }

  let targetDist = clamped * totalLen;
  for (const seg of segments) {
    if (targetDist <= seg.len || seg === segments[segments.length - 1]) {
      const ratio = seg.len > 0 ? Math.min(1, targetDist / seg.len) : 0;
      const x = seg.from.x + (seg.to.x - seg.from.x) * ratio;
      const y = seg.from.y + (seg.to.y - seg.from.y) * ratio;
      const angleDeg =
        (Math.atan2(seg.to.y - seg.from.y, seg.to.x - seg.from.x) * 180) / Math.PI;
      return { x, y, angleDeg };
    }
    targetDist -= seg.len;
  }

  const last = routePoints[routePoints.length - 1];
  return { x: last.x, y: last.y, angleDeg: 0 };
}
