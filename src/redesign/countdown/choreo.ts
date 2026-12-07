// Pure motion for the countdown-world set piece: finite-guarded iOS springs, per-frame peel velocity for kit <MotionBlur>,
// ONE named camera move per city (kit sampleCamera slow push) + kit rackSharpness focus pull onto the remainder, and the
// kit sharedElement handoff that carries the green remainder into its ranking-rail bar.
import {
  cameraMotionDelta,
  iosSpring,
  rackSharpness,
  sampleCamera,
  sharedElement,
  type CameraKeyframe,
  type CameraState,
  type FocusKeyframe,
  type SharedElementState,
} from 'ios-motion-kit';
import type {World} from '../tokens';
import type {CountdownCity} from './data';
import {railRowFor, sliceRects, type BoxRect, type PeelKey, type SliceRect, type StageLayout} from './layout';

export const PEEL_RESPONSE = 0.56;
export const PEEL_BOUNCE = 0.08;
/** By 2.2 response lengths a peel spring is within ~1e-4 of rest: snap it so blur and shadow are exactly at rest. */
export const PEEL_SETTLE_S = PEEL_RESPONSE * 2.2;

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
const finite = (n: number, fallback = 0): number => (Number.isFinite(n) ? n : fallback);

/** Overshoot spring 0 -> ~1.04 -> 1, snapped to exact 0 before `at` and exact 1 once settled. */
export const settledSpring = (t: number, at: number, response: number, bounce = 0, settleAfter = response * 2.2): number => {
  const dt = finite(t) - finite(at);
  if (dt <= 0) return 0;
  if (dt >= settleAfter) return 1;
  const v = iosSpring(dt, response, {bounce});
  return Math.abs(1 - v) < 0.0015 ? 1 : v;
};

/** Monotonic spring 0 -> 1, snapped to exact 1 once settled. */
export const smoothSpring = (t: number, at: number, response = 0.6): number => clamp01(settledSpring(t, at, response, 0));

export interface PeelPose {
  key: PeelKey;
  at: number;
  progress: number;
  /** Signed travel since the previous render frame (canvas px/frame), for kit <MotionBlur>. Zero once settled. */
  vx: number;
  vy: number;
  x: number;
  y: number;
  rotateDeg: number;
  opacity: number;
  done: boolean;
}

const peelOffset = (w: World, key: PeelKey, p: number): {x: number; y: number; rotateDeg: number; opacity: number} => {
  const k = clamp01(p);
  // Unseat toward the key light first, then peel RIGHT with a modest lift (<=80 design px up) so even DC's top rent bill
  // never crosses the city title / state caption above the monolith (caught in run 47833073234 countdown-1 @1.9 s).
  const reach = key === 'daycare' ? 1.06 : key === 'rent' ? 1 : 0.88;
  const unseat = Math.sin(Math.PI * Math.min(1, k * 1.6)) * w.px(14);
  const x = w.px(410) * reach * k * k + w.cast.x * unseat;
  const y = -w.px(52) * Math.sin((Math.PI * 0.5) * k) - w.px(28) * k + w.cast.y * unseat * 0.25;
  const rotateDeg = (key === 'tax' ? -5 : -8) * k;
  const fade = clamp01((k - 0.72) / 0.28);
  return {x, y, rotateDeg, opacity: 1 - fade * fade};
};

export const peelPose = (w: World, city: CountdownCity, key: PeelKey, local: number): PeelPose => {
  const at = city.cue[key];
  const t = finite(local, -1);
  const p = settledSpring(t, at, PEEL_RESPONSE, PEEL_BOUNCE, PEEL_SETTLE_S);
  const prevP = settledSpring(t - 1 / w.fps, at, PEEL_RESPONSE, PEEL_BOUNCE, PEEL_SETTLE_S);
  const cur = peelOffset(w, key, p);
  const prev = peelOffset(w, key, prevP);
  const moving = p > 0 && p < 1;
  return {
    key,
    at,
    progress: p,
    vx: moving ? cur.x - prev.x : 0,
    vy: moving ? cur.y - prev.y : 0,
    x: cur.x,
    y: cur.y,
    rotateDeg: cur.rotateDeg,
    opacity: cur.opacity,
    done: p >= 1 || cur.opacity <= 0.005,
  };
};

export type FocusLayer = 'peels' | 'remainder' | 'rail';

/** One focus pull per city: peeled bills / history hold focus until just before "Left", then focus lands on the remainder. */
export const focusSchedule = (city: CountdownCity): readonly FocusKeyframe[] => [
  {t: 0, layer: 'peels'},
  {t: Math.max(city.cue.tax + 0.15, city.cue.left - 0.3), layer: 'remainder'},
];

/** Sibling-plane defocus (design-scaled px): NEVER wrap glass in this; blur only sibling ghosts/peels/rail history. */
export const siblingDefocus = (w: World, city: CountdownCity, local: number, layer: FocusLayer, maxDesignPx = 4.5): number => {
  const sharp = rackSharpness(finite(local, -1), focusSchedule(city), layer, 0.7);
  const b = w.px(maxDesignPx) * (1 - sharp);
  return b < 0.15 ? 0 : Math.round(b * 2) / 2;
};

export interface CameraPlan {
  name: CountdownCity['move'];
  keyframes: readonly CameraKeyframe[];
}

/** ONE camera move per city: a calm slow push (<=4.2%) drifting a few design px toward the uncovered remainder. */
export const cameraPlanFor = (w: World, lay: StageLayout, city: CountdownCity): CameraPlan => {
  const rects = sliceRects(w, lay, city);
  const targetX = (rects.left.x + rects.left.width * 0.5 - w.W * 0.5) * 0.035;
  const targetY = (rects.left.y + rects.left.height * 0.5 - w.H * 0.5) * 0.025;
  const scale = city.city === 'Washington' ? 1.042 : city.city === 'Miami' ? 1.032 : 1.036;
  return {
    name: city.move,
    keyframes: [
      // `sampleCamera` resolves each segment's ease from the keyframe it LEAVES (`a.ease`).
      {t: 0, x: 0, y: 0, scale: 1, ease: 'ios'},
      {t: city.duration, x: targetX, y: targetY, scale},
    ],
  };
};

export const cameraStateAt = (w: World, lay: StageLayout, city: CountdownCity, local: number): CameraState =>
  sampleCamera(cameraPlanFor(w, lay, city).keyframes, Math.max(0, finite(local)));

/** Apparent camera travel at a right-of-centre anchor since the previous frame (canvas px/frame). */
export const cameraSpeedAt = (w: World, lay: StageLayout, city: CountdownCity, local: number): number => {
  const t = Math.max(0, finite(local));
  const kf = cameraPlanFor(w, lay, city).keyframes;
  const d = cameraMotionDelta(sampleCamera(kf, t - 1 / w.fps), sampleCamera(kf, t), w.theme.canvas);
  return Math.hypot(d.dx, d.dy);
};

/**
 * Exact box mapping for our rotate=0 `cameraTransform` (`scale(s) translate(-x,-y)` about the canvas centre):
 * world/camera-local box -> screen box. Used so a core inside the moving camera wrapper can land on a rail outside it.
 */
export const forwardCameraRect = (w: World, r: BoxRect, cam: CameraState): Required<BoxRect> => {
  if (Math.abs(cam.rotate) > 1e-6) throw new Error('countdown-world camera plans must keep rotate = 0');
  const cx = w.W * 0.5;
  const cy = w.H * 0.5;
  const rad = r.radius ?? 0;
  return {
    x: cx + cam.scale * (r.x - cx - cam.x),
    y: cy + cam.scale * (r.y - cy - cam.y),
    width: r.width * cam.scale,
    height: r.height * cam.scale,
    radius: rad * cam.scale,
  };
};

/** Inverse of {@link forwardCameraRect}: place a screen-space box inside the camera wrapper with zero landing pop. */
export const inverseCameraRect = (w: World, r: BoxRect, cam: CameraState): Required<BoxRect> => {
  if (Math.abs(cam.rotate) > 1e-6) throw new Error('countdown-world camera plans must keep rotate = 0');
  const cx = w.W * 0.5;
  const cy = w.H * 0.5;
  const width = r.width / cam.scale;
  const height = r.height / cam.scale;
  const scx = r.x + r.width * 0.5;
  const scy = r.y + r.height * 0.5;
  return {
    x: (scx - cx) / cam.scale + cx + cam.x - width * 0.5,
    y: (scy - cy) / cam.scale + cy + cam.y - height * 0.5,
    width,
    height,
    radius: (r.radius ?? 0) / cam.scale,
  };
};

export interface HandoffState extends SharedElementState {
  active: boolean;
  complete: boolean;
  deferredToNextScene: boolean;
  /** Camera pose at `absT` (camera wrapper in CityStage). */
  cam: CameraState;
  /** Box to draw INSIDE the camera wrapper: exact slab rect before launch; lands on screen at `rect` (= rail bar). */
  localRect: Required<BoxRect>;
}

/**
 * Remainder core -> this city's rail bar. One object: before launch it is attached to the slab base; during flight
 * `sharedElement` springs in SCREEN space from where the pushed camera showed the core at launch to the un-pushed rail bar;
 * `localRect` applies the inverse camera each frame so unseating from the slab and handoff to the rail are both C0-exact.
 */
export const remainderHandoff = (w: World, lay: StageLayout, city: CountdownCity, absT: number): HandoffState => {
  const t = finite(absT);
  const local = t - city.start;
  const cam = cameraStateAt(w, lay, city, local);
  const fromLocal = sliceRects(w, lay, city).left;
  const camAtLaunch = cameraStateAt(w, lay, city, city.cue.handoff);
  const from = forwardCameraRect(w, fromLocal, camAtLaunch);
  const to = railRowFor(lay, city.scene).bar;
  const deferred = city.cue.handoff > city.duration;
  const start = city.start + city.cue.handoff;
  const state = sharedElement({
    from,
    to,
    frame: Math.round(t * w.fps),
    fps: w.fps,
    start,
    duration: city.cue.handoffDuration,
    spring: {curve: 'spring', response: city.cue.handoffDuration * 0.62},
  });
  const rad = fromLocal.radius ?? 0;
  const localRect: Required<BoxRect> =
    state.progress <= 0
      ? {x: fromLocal.x, y: fromLocal.y, width: fromLocal.width, height: fromLocal.height, radius: rad}
      : inverseCameraRect(w, state.rect, cam);
  return {
    ...state,
    active: !deferred && state.progress > 0 && state.progress < 1,
    complete: !deferred && state.progress >= 1,
    deferredToNextScene: deferred,
    cam,
    localRect,
  };
};

export interface LandingPulse {
  /** Scale around the numeral's rest size (1 at rest). */
  scale: number;
  /** 0..1 light sweep across the glyphs (1 = finished). */
  sweep: number;
  settled: boolean;
}

/** Rolling numeral lands with a small (<=3.5%) overshoot pulse + one light sweep, then sits at exactly 1. */
export const landingPulse = (city: CountdownCity, local: number): LandingPulse => {
  const landAt = city.cue.rollStart + city.cue.rollDuration;
  const t = finite(local, -1);
  const k = settledSpring(t, landAt, 0.45, 0.14, 1.0);
  const mono = smoothSpring(t, landAt, 0.45);
  const dt = t - landAt;
  const pulse = dt <= 0 || dt >= 1.0 ? 0 : Math.min(0.035, Math.max(0, k - mono) * 0.8);
  const sweep = smoothSpring(t, landAt + 0.06, 0.5);
  const rolling = t >= city.cue.rollStart && t < landAt;
  return {scale: (rolling ? 0.97 + 0.03 * smoothSpring(t, city.cue.rollStart, 0.3) : 1) + pulse, sweep, settled: t >= landAt + 1.0};
};

export interface BeatWindow {
  at: number;
  end: number;
  label: string;
}

/** VO-driven object beats on the slab/figure/rail, in scene-local seconds. */
export const objectBeatsFor = (city: CountdownCity, calloutAts: readonly number[]): BeatWindow[] => {
  const q = city.cue;
  const inScene = q.handoff <= city.duration;
  const beats: BeatWindow[] = [
    {at: Math.max(0, q.name - 0.75), end: q.name + 0.45, label: 'title + month'},
    {at: q.rent, end: q.rent + PEEL_SETTLE_S, label: 'rent peel'},
    {at: q.daycare, end: q.daycare + PEEL_SETTLE_S, label: 'daycare peel'},
    {at: q.tax, end: q.tax + PEEL_SETTLE_S, label: 'tax peel'},
    {at: q.left - 0.06, end: q.left + 0.6, label: 'remainder reveal'},
    {at: q.rollStart, end: q.rollStart + q.rollDuration + 1.0, label: 'roll + landing'},
    ...calloutAts.map((at) => ({at: at - 0.08, end: at + 0.8, label: 'callout'})),
    ...(inScene ? [{at: q.handoff, end: q.handoffEnd, label: 'handoff to rail'}] : []),
    ...(q.halfPay !== null ? [{at: q.halfPay, end: q.halfPay + 1.0, label: 'half-pay tick pulse'}] : []),
  ];
  return beats.sort((a, b) => a.at - b.at);
};

export interface EdgePass {
  at: number;
  duration: number;
}

/**
 * Bounded, deterministic specular passes along the exposed monolith edge, inserted ONLY after the entrance beat where the
 * gap between VO-driven object beats would exceed 1.2 s (no `%` idle loop; each pass travels once across the slab width and
 * returns to exact rest; never drawn before the slab appears). Static schedule max gap <= 1.20 s; Phase C audits real pixels.
 * Pure function of the city's cue schedule — identical across parallel render workers and across overlapping scenes.
 */
export const edgePassesFor = (city: CountdownCity, calloutAts: readonly number[]): EdgePass[] => {
  const beats = objectBeatsFor(city, calloutAts);
  const passes: EdgePass[] = [];
  // Cross-fade + title/monolith entrance already animate through beats[0]; never fire a pass on an un-appeared slab.
  let cursor = beats.length > 0 ? beats[0].end : 0.4;
  const bridge = (until: number) => {
    let guard = 0;
    while (until - cursor > 1.2 && guard < 6) {
      const at = Number((cursor + 0.55).toFixed(3));
      passes.push({at, duration: 0.65});
      cursor = at + 0.65;
      guard++;
    }
  };
  for (const b of beats.slice(1)) {
    if (b.at > cursor) bridge(b.at);
    cursor = Math.max(cursor, b.end);
  }
  bridge(city.duration - 0.15);
  return passes;
};

/** Horizontal 0..1 travel + envelope of the active edge pass, or null at rest (zero overlay drawn). */
export const edgePassAt = (passes: readonly EdgePass[], local: number): {x: number; opacity: number} | null => {
  const t = finite(local, -1);
  for (const p of passes) {
    const u = (t - p.at) / p.duration;
    if (u > 0 && u < 1) {
      const s = smoothSpring(t, p.at, p.duration * 0.75);
      return {x: s, opacity: Math.sin(Math.PI * u)};
    }
  }
  return null;
};

/** Screen-space box of the remainder object (after handoff it rests at the rail bar). Use `handoff.localRect` inside the camera. */
export const coreRectFor = (w: World, lay: StageLayout, city: CountdownCity, absT: number): Required<BoxRect> => {
  const h = remainderHandoff(w, lay, city, absT);
  const r = h.complete ? railRowFor(lay, city.scene).bar : h.rect;
  return {x: r.x, y: r.y, width: r.width, height: r.height, radius: r.radius ?? 0};
};

export type {BoxRect, SliceRect};
