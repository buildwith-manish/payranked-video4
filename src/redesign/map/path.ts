// THE ONE CAMERA PATH for the whole countdown (absolute film seconds, 67.70 → 228.10 s).
// Built from the kit's own camera maths: `smoothZoomPath` (van Wijk & Nuij, as in `flyTo`), `resolveEase('spring')`
// (critically damped, renormalised to land exactly), `sampleCamera`, and `flightOrientationPlan` / `flightOrientationAt`
// for per-leg pitch and bearing. Move start times key off `said()` / scene starts from `beat-map.md`.
//
// Screen anchor: at national zoom (-0.18) the whole contiguous US sits inside x ∈ [~1140, ~3640] at 4K — right of the
// left ranking ladder (x 192..1016). At regional zoom the ground contact sits at ~74 % height so the standing slab
// column rises into the middle of the map zone.
//
// Hard cuts (`countdown-tease` 141.80 s, `countdown-halfway` 173.70 s) are 1-frame steps placed on the exact frame the
// outgoing scene unmounts. Both overlapping scenes evaluate this same pure function of `t`, so every frame before the
// cut is still pixel-identical across the 0.5 s dissolve.
import {
  OUTLINE_H, OUTLINE_W, fitScale, flightOrientationAt, flightOrientationPlan, planePoint, resolveEase, sampleCamera,
  smoothZoomPath, type CameraKeyframe, type CameraState, type Canvas, type FlightOrientationSegment,
} from 'ios-motion-kit';
import type {GeoProjection} from 'd3-geo';
import {SCENE_START} from '../timeline';
import {CITIES, CITY_BY_ID} from './cities';
import {smoothstep, type GroundPose} from './projection';
import {tunePlace, verticalAnchor} from '../../shorts/mapVertical';

/** 'vertical' = the native 1080x1920 shorts framing (src/shorts/mapVertical.ts). Landscape is the default and is unchanged. */
export type MapLayout = 'landscape' | 'vertical';

export interface Place {
  lat: number;
  lng: number;
  zoom: number;
  pitch: number;
  bearing: number;
}

export interface MoveRecord {
  kind: 'fly' | 'spring' | 'cut';
  label: string;
  from: number;
  to: number;
  duration: number;
}

export interface MapPath {
  keyframes: readonly CameraKeyframe[];
  orientation: readonly FlightOrientationSegment[];
  moves: readonly MoveRecord[];
  at: (t: number) => GroundPose;
}

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Where the look-at point sits on screen for a zoom level. */
export const anchorAt = (canvas: Pick<Canvas, 'width' | 'height'>, zoom: number, layout: MapLayout = 'landscape'): {ax: number; ay: number} => {
  if (layout === 'vertical') return verticalAnchor(canvas, zoom);
  const k = smoothstep(0.5, 3.1, zoom);
  return {
    ax: canvas.width * mix(0.612, 0.50, k),
    ay: canvas.height * mix(0.56, 0.70, k),
  };
};

/**
 * Kit `poseOfPlane` for a plane point. The off-centre screen anchor `(ax, ay)` lives in `makeGroundView` alone — shifting
 * `pose.x/y` here as well would apply the anchor offset twice.
 */
export const poseOfPlaneAnchored = (
  canvas: Pick<Canvas, 'width' | 'height'>, px: number, py: number, zoom: number,
): CameraState => {
  const f = fitScale(canvas);
  return {
    x: (px - OUTLINE_W / 2) * f,
    y: (py - OUTLINE_H / 2) * f,
    scale: 2 ** zoom,
    rotate: 0,
  };
};

export const poseOfPlace = (projection: GeoProjection, canvas: Pick<Canvas, 'width' | 'height'>, p: Place): CameraState => {
  const [px, py] = planePoint(projection, p.lat, p.lng);
  return poseOfPlaneAnchored(canvas, px, py, p.zoom);
};

// At zoom -0.40 the contiguous US (~1540 plane units wide) spans ~2520 px at 4K, centred at ax = 0.612 * W:
// x ∈ [~1090, ~3610] — right of the persistent ladder (ends at 1016) and inside the right safe edge (3648).
const NATIONAL: Place = {lat: 39.0, lng: -96.2, zoom: -0.40, pitch: 14, bearing: 0};
const near = (id: keyof typeof CITY_BY_ID, dLat: number, dLng: number, zoom: number, pitch: number, bearing: number): Place => {
  const c = CITY_BY_ID[id];
  return {lat: c.lat + dLat, lng: c.lng + dLng, zoom, pitch, bearing};
};

/** Absolute start of the Phoenix -> Los Angeles flight; Phoenix's callouts must be gone before it so nothing rides the camera. */
export const FLY_TO_LA_AT = 128.40;
/**
 * Every `fly()` move below as plain numbers, for the SFX pass (src/audio/sceneSfx.ts), which cannot build the path (no projection).
 * `build()` throws if this table and the real moves ever disagree, so sound can't drift from the camera.
 */
export const FLIGHTS: readonly {label: string; start: number; duration: number}[] = [
  {label: 'intro:to-atlanta', start: 77.80, duration: 3.50},
  {label: 'c9:atlanta-to-dallas', start: 92.90, duration: 2.30},
  {label: 'c8:dallas-to-miami', start: 103.40, duration: 2.50},
  {label: 'c7:miami-to-phoenix', start: 116.90, duration: 2.90},
  {label: 'c6:phoenix-to-la', start: FLY_TO_LA_AT, duration: 1.60},
  {label: 'c4:houston-to-philly', start: 161.60, duration: 3.20},
  {label: 'c3:philly-to-chicago', start: 180.20, duration: 2.00},
  {label: 'c2:chicago-to-ny', start: 193.80, duration: 1.80},
  {label: 'c1:hero-descent', start: 214.30, duration: 2.00},
  {label: 'c1:finale-pull-back', start: 225.80, duration: 2.30},
];
/** The wide intro flyby (a glide, not a fly): the first camera zoom. */
export const INTRO_FLYBY_AT = 70.60;

export const HARD_CUT_TEASE = CITIES[4].sceneEnd; // 141.80 s (end of countdown-6)
export const HARD_CUT_HALFWAY = CITIES[6].sceneEnd; // 173.70 s (end of countdown-4)

const build = (projection: GeoProjection, canvas: Canvas, layout: MapLayout): MapPath => {
  const vertical = layout === 'vertical';
  /** Portrait reframing of a move's target; the identity in landscape. */
  const tune = (label: string, p: Place): Place => (vertical ? tunePlace(label, p) : p);
  const f = fitScale(canvas);
  const fps = canvas.fps;
  const keyframes: CameraKeyframe[] = [];
  const legs: Array<{departs: number; lands: number; pitch?: number; bearing?: number}> = [];
  const moves: MoveRecord[] = [];
  let cur: Place = tune('map:start', {...NATIONAL, pitch: 14, bearing: -4});
  let lastT = SCENE_START['countdown-intro']; // 67.70 s = countdown-intro start

  const pushPose = (t: number, p: Place, ease: CameraKeyframe['ease']) => {
    keyframes.push({t, ...poseOfPlace(projection, canvas, p), ease});
  };
  pushPose(lastT, cur, 'spring');

  const holdTo = (t: number) => {
    if (t > lastT + 1e-6) {
      pushPose(t, cur, 'spring');
      lastT = t;
    }
  };

  const fly = (label: string, start: number, duration: number, target: Place, rho = 1.42) => {
    const to = tune(label, target);
    holdTo(start);
    const a = planePoint(projection, cur.lat, cur.lng);
    const b = planePoint(projection, to.lat, to.lng);
    const wOf = (z: number) => canvas.width / (f * 2 ** z);
    const path = smoothZoomPath({x: a[0], y: a[1], w: wOf(cur.zoom)}, {x: b[0], y: b[1], w: wOf(to.zoom)}, rho);
    const ease = resolveEase('spring', duration);
    const steps = 48;
    for (let i = 1; i <= steps; i++) {
      const tau = i / steps;
      const s = path(i === steps ? 1 : ease(tau));
      const z = i === steps ? to.zoom : Math.log2(canvas.width / (f * s.w));
      keyframes.push({t: start + duration * tau, ...poseOfPlaneAnchored(canvas, s.x, s.y, z), ease: 'linear'});
    }
    legs.push({departs: start, lands: start + duration, pitch: to.pitch, bearing: to.bearing});
    moves.push({kind: 'fly', label, from: start, to: start + duration, duration});
    cur = to;
    lastT = start + duration;
  };

  const glide = (label: string, start: number, duration: number, target: Place) => {
    const to = tune(label, target);
    holdTo(start);
    pushPose(start + duration, to, 'spring');
    legs.push({departs: start, lands: start + duration, pitch: to.pitch, bearing: to.bearing});
    moves.push({kind: 'spring', label, from: start, to: start + duration, duration});
    cur = to;
    lastT = start + duration;
  };

  const cut = (label: string, at: number, to: Place) => {
    const dt = 1 / fps;
    holdTo(at - dt);
    // 1-frame step between two adjacent 60 fps frames: no interpolated in-between frame exists.
    keyframes[keyframes.length - 1].ease = 'linear';
    pushPose(at, to, 'linear');
    legs.push({departs: at - dt, lands: at, pitch: to.pitch, bearing: to.bearing});
    moves.push({kind: 'cut', label, from: at - dt, to: at, duration: dt});
    cur = to;
    lastT = at;
  };

  // Move starts/ends are keyed to `said()` cues in beat-map.md AND spaced so no 60 fps stretch anywhere in
  // 67.70–228.10 s is frozen for > 1.8 s: passes both `redesign_motion_diff.py` (flags >= 3.0 s quiet) and
  // `kit_motion_audit.mjs --min-static 2` (flags > 2.0 s pixel-static).

  // --- countdown-intro: national establish -> Miami wide flyby -> tilted approach into Atlanta ---
  glide('intro:miami-flyby', INTRO_FLYBY_AT, 3.00, near('miami', 0.6, -0.4, 1.55, 24, 8));
  glide('intro:miami-rent-rule', 75.20, 2.20, near('miami', 1.2, -1.0, 1.85, 32, 2));
  fly('intro:to-atlanta', 77.80, 3.50, near('atlanta', 0, 0, 2.55, 32, -14), 1.25);

  // --- #10 Atlanta ($1,965): rent 82.44, daycare 85.34, left 88.48, $1,965 89.60, breathing room 91.80 ---
  glide('c10:rent-to-daycare', 83.50, 1.80, near('atlanta', 0, 0, 2.64, 34, -10));
  glide('c10:breathing-room', 87.60, 4.80, near('atlanta', 0, 0, 2.78, 36, -6));

  // --- #9 Dallas ($1,882): name 94.83, rent 95.83, daycare 98.78, left 101.89 ---
  fly('c9:atlanta-to-dallas', 92.90, 2.30, near('dallas', 0.35, 0.15, 2.62, 24, 16), 1.35);
  glide('c9:cost-pan', 97.20, 1.80, near('dallas', 0.35, 0.15, 2.68, 26, 14));
  glide('c9:left-settle', 101.50, 1.80, near('dallas', 0.35, 0.15, 2.74, 28, 12));

  // --- #8 Miami ($1,522): rent 106.88, daycare 109.82, rent > daycare 111.59–113.81, left 116.12 ---
  fly('c8:dallas-to-miami', 103.40, 2.50, near('miami', 0.25, -0.15, 2.70, 36, -20), 1.35);
  glide('c8:rent-to-daycare', 108.30, 1.80, near('miami', 0.25, -0.15, 2.80, 40, -4));
  glide('c8:rent-over-daycare', 111.40, 3.50, near('miami', 0.25, -0.15, 2.95, 48, 10));

  // --- #7 Phoenix ($1,474): name 120.13, daycare 121.08, 4th priciest 124.45, left 126.32 ---
  fly('c7:miami-to-phoenix', 116.90, 2.90, near('phoenix', 0, 0, 2.88, 28, 10), 1.80);
  glide('c7:4th-priciest', 123.60, 2.50, near('phoenix', 0, 0, 3.15, 40, 4));

  // --- #6 Los Angeles ($1,393): name 130.79, daycare 131.81, 6th worst 134.79, incomes 136.47, left 138.21 ---
  fly('c6:phoenix-to-la', FLY_TO_LA_AT, 1.60, near('los-angeles', 0.05, -0.10, 2.98, 34, -24), 0.90);
  glide('c6:coral-push', 133.40, 2.20, near('los-angeles', 0.05, -0.10, 3.04, 40, -20));
  glide('c6:incomes-run-higher', 136.30, 2.20, near('los-angeles', 0.05, -0.10, 3.12, 48, -14));
  glide('c6:settle-before-cut', 139.80, 1.40, near('los-angeles', 0.05, -0.10, 3.16, 48, -12));

  // --- countdown-tease: HARD CUT at 141.80 to Texas two-city frame (Dallas lit NW, Houston unnamed SE) ---
  cut('tease:hard-cut-texas', HARD_CUT_TEASE, {lat: 31.25, lng: -96.10, zoom: 1.90, pitch: 26, bearing: 4});
  glide('tease:where-does-it-land', 142.00, 4.40, {lat: 30.90, lng: -95.90, zoom: 2.15, pitch: 30, bearing: 8});

  // --- #5 Houston ($1,237): name 147.51, cheapest daycare 148.43, 5th worst 152.98, left 154.63, 39% 158.97 ---
  glide('c5:houston-settle', 146.40, 3.40, {lat: 30.45, lng: -95.75, zoom: 2.45, pitch: 32, bearing: 12});
  glide('c5:still-5th-worst', 150.80, 2.80, {lat: 30.35, lng: -95.70, zoom: 2.55, pitch: 46, bearing: 8});
  glide('c5:needed-39pct', 157.20, 2.60, {lat: 30.32, lng: -95.70, zoom: 2.66, pitch: 46, bearing: 6});

  // --- #4 Philadelphia ($1,194): name 164.57, left 165.82, 2020 prices 169.15, Pennsylvania 170.35 ---
  fly('c4:houston-to-philly', 161.60, 3.20, {lat: 40.25, lng: -75.55, zoom: 2.94, pitch: 32, bearing: -16}, 1.45);
  glide('c4:2020-prices', 168.80, 3.20, {lat: 40.15, lng: -75.55, zoom: 3.08, pitch: 38, bearing: -12});

  // --- countdown-halfway: HARD CUT at 173.70 + pull-back over the 6 states revealed so far ---
  cut('halfway:hard-cut-high', HARD_CUT_HALFWAY, {lat: 38.8, lng: -95.5, zoom: 0.25, pitch: 30, bearing: -4});
  glide('halfway:pull-back-revealed', HARD_CUT_HALFWAY, 4.80, {...NATIONAL});

  // --- #3 Chicago ($1,148): name 182.23, daycare 183.06, 3rd worst 185.22, left 186.69, 46% 191.47 ---
  fly('c3:philly-to-chicago', 180.20, 2.00, near('chicago', -0.03, 0.18, 3.12, 38, 20), 1.30);
  glide('c3:coral-push', 184.60, 1.80, near('chicago', -0.03, 0.18, 3.24, 40, 18));
  glide('c3:46pct-squeeze', 189.60, 3.00, near('chicago', -0.03, 0.18, 3.44, 44, 14));

  // --- #2 New York ($875): name 195.66, daycare 196.41, left 199.87, $875 200.72 ---
  fly('c2:chicago-to-ny', 193.80, 1.80, {lat: 40.52, lng: -74.35, zoom: 3.30, pitch: 34, bearing: -22}, 1.20);
  glide('c2:daycare-push', 196.90, 1.30, {lat: 40.52, lng: -74.35, zoom: 3.38, pitch: 36, bearing: -20});
  glide('c2:left-settle', 198.80, 1.80, {lat: 40.52, lng: -74.35, zoom: 3.44, pitch: 38, bearing: -18});

  // --- countdown-flag (utility): ease out behind one plain Glass card (Step 5 wires the card rows) ---
  glide('flag:ease-out', 201.95, 2.05, {lat: 39.2, lng: -80.5, zoom: 1.45, pitch: 20, bearing: 0});
  glide('flag:drift', 204.40, 3.00, {lat: 39.0, lng: -85.0, zoom: 1.00, pitch: 18, bearing: 2});
  glide('flag:credit-pull', 208.60, 2.90, {...NATIONAL, pitch: 16});

  // --- countdown-guess: climb above the NE corridor to set up the hero dive ---
  glide('guess:pre-hero-perch', 212.40, 1.90, {lat: 39.40, lng: -76.80, zoom: 1.60, pitch: 12, bearing: -8});

  // --- #1 Washington, DC ($316): THE HERO descent, hold on lit $316, 71% at 223.57, then pull back to all ten lit ---
  fly('c1:hero-descent', 214.30, 2.00, {lat: 39.30, lng: -76.45, zoom: 3.50, pitch: 44, bearing: 14}, 0.75);
  glide('c1:sliver-land', 218.60, 2.00, {lat: 39.30, lng: -76.45, zoom: 3.58, pitch: 46, bearing: 12});
  glide('c1:needed-71', 222.40, 2.20, {lat: 39.32, lng: -76.45, zoom: 3.64, pitch: 46, bearing: 10});
  fly('c1:finale-pull-back', 225.80, 2.30, {...NATIONAL, pitch: 16}, 1.60);

  holdTo(CITIES[9].sceneEnd + 1);

  const flies = moves.filter((m) => m.kind === 'fly');
  if (flies.length !== FLIGHTS.length || flies.some((m, i) => m.label !== FLIGHTS[i].label || Math.abs(m.from - FLIGHTS[i].start) > 1e-6 || Math.abs(m.duration - FLIGHTS[i].duration) > 1e-6)) {
    throw new Error('map/path: FLIGHTS (used for flight SFX) no longer matches the fly() moves; update the table in path.ts');
  }

  const orientation = flightOrientationPlan(legs) ?? [];
  const at = (t: number): GroundPose => {
    const pose = sampleCamera(keyframes, t);
    const o = flightOrientationAt(orientation, t) ?? {pitch: cur.pitch, bearing: cur.bearing};
    const zoom = Math.log2(pose.scale);
    const {ax, ay} = anchorAt(canvas, zoom, layout);
    return {pose, pitch: o.pitch, bearing: o.bearing, ax, ay};
  };

  return {keyframes, orientation, moves, at};
};

const cache = new WeakMap<GeoProjection, {w: number; h: number; fps: number; layout: MapLayout; path: MapPath}>();

export const getMapPath = (projection: GeoProjection, canvas: Canvas, layout: MapLayout = 'landscape'): MapPath => {
  const hit = cache.get(projection);
  if (hit && hit.w === canvas.width && hit.h === canvas.height && hit.fps === canvas.fps && hit.layout === layout) return hit.path;
  const path = build(projection, canvas, layout);
  cache.set(projection, {w: canvas.width, h: canvas.height, fps: canvas.fps, layout, path});
  return path;
};
