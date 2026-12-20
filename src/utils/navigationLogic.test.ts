import test from 'node:test';
import assert from 'node:assert/strict';
import amakenRaw from '../data/amaken.json';
import type { Landmark } from '../types/app';
import {
  buildEgyptianCarRoute,
  calculateBearingDeg,
  findNearestStepForGps,
  formatDistanceArabic,
  haversineMeters,
  interpolateCarPosition,
  interpolateGeoPath,
  LANDMARK_COORDS,
  SAUDI_EGYPT_ORIGINS,
} from './navigationLogic';

const LANDMARKS = amakenRaw as Landmark[];

test('buildEgyptianCarRoute creates turn-by-turn steps and valid distance/time', () => {
  const from = LANDMARKS.find((l) => l.id === 'pyramids')!;
  const to = LANDMARKS.find((l) => l.id === 'luxor')!;

  const plan = buildEgyptianCarRoute(from, to);

  assert.equal(plan.fromPlace.id, 'pyramids');
  assert.equal(plan.toPlace.id, 'luxor');
  assert.ok(plan.totalDistanceKm > 100);
  assert.ok(plan.estimatedMinutes > 60);
  assert.equal(plan.steps.length, 4);
  assert.equal(plan.steps[0].maneuver, 'depart');
  assert.equal(plan.steps[plan.steps.length - 1].maneuver, 'arrive');
  assert.ok(plan.steps[1].voicePrompt.includes('يميناً'));
});

test('interpolateCarPosition returns start, midpoint, and destination coordinates smoothly', () => {
  const points = [
    { x: 100, y: 100 },
    { x: 200, y: 100 },
    { x: 200, y: 300 },
  ];

  const start = interpolateCarPosition(points, 0);
  assert.equal(start.x, 100);
  assert.equal(start.y, 100);

  const mid = interpolateCarPosition(points, 50);
  assert.ok(Math.abs(mid.x - 200) < 1);
  assert.ok(Math.abs(mid.y - 150) < 1);

  const end = interpolateCarPosition(points, 100);
  assert.equal(end.x, 200);
  assert.equal(end.y, 300);
});

test('haversineMeters computes accurate real-world distance between Riyadh and Giza', () => {
  const riyadh = SAUDI_EGYPT_ORIGINS.find((o) => o.id === 'sa-riyadh')!.coords;
  const giza = LANDMARK_COORDS.pyramids;
  const meters = haversineMeters(riyadh, giza);
  const km = meters / 1000;
  // Great-circle Riyadh <-> Giza is ~1610 km
  assert.ok(km > 1500 && km < 1750, `Expected ~1610km, got ${km}`);
  assert.ok(calculateBearingDeg(riyadh, giza) > 250);
  assert.equal(formatDistanceArabic(450), '450 متر');
});

test('findNearestStepForGps advances step when user moves near waypoint and detects arrival', () => {
  const dest = { lat: 29.9792, lng: 31.1342 };
  const steps = [
    {
      id: 's0',
      maneuver: 'depart' as const,
      roadName: 'طريق البداية',
      instruction: 'انطلق',
      voicePrompt: 'انطلق',
      distanceKm: 5,
      progressPercent: 0,
      location: { lat: 29.95, lng: 31.10 },
    },
    {
      id: 's1',
      maneuver: 'right' as const,
      roadName: 'المحور',
      instruction: 'اتجه يميناً',
      voicePrompt: 'اتجه يميناً',
      distanceKm: 2,
      progressPercent: 50,
      location: { lat: 29.965, lng: 31.12 },
    },
    {
      id: 's2',
      maneuver: 'arrive' as const,
      roadName: 'الأهرامات',
      instruction: 'وصلت',
      voicePrompt: 'وصلت',
      distanceKm: 0,
      progressPercent: 100,
      location: dest,
    },
  ];

  // Near waypoint s0 (< 65m) -> advances to s1
  const resNearS0 = findNearestStepForGps({ lat: 29.9501, lng: 31.1001 }, steps, dest);
  assert.equal(resNearS0.activeStepIndex, 1);
  assert.equal(resNearS0.arrived, false);

  // At destination (< 80m) -> arrived = true
  const resAtDest = findNearestStepForGps({ lat: 29.9793, lng: 31.1343 }, steps, dest);
  assert.equal(resAtDest.arrived, true);
  assert.equal(resAtDest.activeStepIndex, 2);

  // interpolateGeoPath produces valid intermediate coordinates
  const midGeo = interpolateGeoPath(
    [
      { lat: 24.7136, lng: 46.6753 },
      { lat: 30.0444, lng: 31.2357 },
    ],
    50
  );
  assert.ok(midGeo.point.lat > 26 && midGeo.point.lat < 29);
});
