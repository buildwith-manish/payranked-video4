// World tokens for the redesign. Extends the look-dev palette and type system (src/lookdev) and adds: one key-light direction,
// materials, spring presets and the "settle" (a spring with a small overshoot plus a light sweep along the edge when a number lands).
import {SPRING_PRESETS, glassAngleDeg, iosSpring, lookOf, px, safeRect, shadowOffset, type Theme} from 'ios-motion-kit';
import {assertContrast, makePalette, mixHex, rgba, type Palette} from '../lookdev/palette';
import {typeSystem} from '../lookdev/shared';
import type {Layout} from './scene';

export {mixHex, rgba};

export interface World {
  theme: Theme;
  layout: Layout;
  p: Palette;
  /** Design px to canvas px. */
  px: (n: number) => number;
  W: number;
  H: number;
  /** Composition frame rate, for kit text components that take a frame number. */
  fps: number;
  safe: ReturnType<typeof safeRect>;
  /** CSS gradient angle (deg) of surfaces lit by the key light. */
  lit: number;
  /** Direction the key light throws shadows (screen units per unit of height). */
  cast: {x: number; y: number};
  /** Key-light position as a percentage of the canvas (for radial gradients). */
  keyAt: {x: number; y: number};
  ts: ReturnType<typeof typeSystem>;
}

/**
 * Native 9:16 safe zone, design px at 1080x1920: text and key graphics inside x 60..1020, y 220..1500. `right` and `bottom` are insets from
 * the edge (like the kit's safeRect, which scenes use as `right: w.safe.right`). Applies to layout 'vertical' on a portrait 9:16 canvas only,
 * so the landscape film (and every landscape scene) gets exactly the kit's rect as before.
 */
export const VERTICAL_SAFE = {left: 60, right: 60, top: 220, bottom: 420, width: 960, height: 1280} as const;

const safeFor = (theme: Theme, layout: Layout): ReturnType<typeof safeRect> => {
  const base = safeRect(theme, 'title');
  const {width, height} = theme.canvas;
  if (layout !== 'vertical' || width * 16 !== height * 9) return base;
  const s = width / 1080; // 1080 wide = 1:1; a scaled 9:16 canvas keeps the same proportions
  const out: Record<string, unknown> = {...base};
  (Object.keys(VERTICAL_SAFE) as (keyof typeof VERTICAL_SAFE)[]).forEach((k) => { if (k in base) out[k] = VERTICAL_SAFE[k] * s; });
  return out as unknown as ReturnType<typeof safeRect>;
};

export const makeWorld = (theme: Theme, layout: Layout = 'landscape'): World => {
  const p = makePalette(theme);
  assertContrast(p);
  const look = lookOf(theme);
  const a = (look.lightDir.angleDeg * Math.PI) / 180;
  return {
    theme, layout, p,
    px: (n) => px(theme, n),
    W: theme.canvas.width, H: theme.canvas.height,
    fps: theme.canvas.fps,
    safe: safeFor(theme, layout),
    lit: glassAngleDeg(look),
    cast: shadowOffset(look.lightDir, 1),
    keyAt: {x: 50 + Math.sin(a) * 55, y: 50 - Math.cos(a) * 55},
    ts: typeSystem(theme, p),
  };
};

/** Spring presets (seconds). Springs only; no linear easing anywhere in the redesign. */
export const SPRINGS = {
  /** Things that land: a small overshoot. */
  settle: {response: 0.55, bounce: 0.12},
  /** Things that arrive or leave without drama. */
  smooth: {response: 0.6, bounce: 0},
  /** Camera moves: slow, no overshoot. */
  camera: {response: 1.5, bounce: 0},
  hero: SPRING_PRESETS.hero,
} as const;

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

/** Spring progress from `at` seconds; clamped to 0..1 (no overshoot). */
export const spring = (t: number, at: number, response: number = SPRINGS.smooth.response): number => clamp01(iosSpring(t - at, response));

/** The "settle": `k` springs 0 -> 1 with a small overshoot at `at`; `sweep` runs 0 -> 1 a moment later and drives a light sweep along the edge. */
export const settle = (t: number, at: number): {k: number; sweep: number} => ({
  k: iosSpring(t - at, SPRINGS.settle.response, {bounce: SPRINGS.settle.bounce}),
  sweep: clamp01(iosSpring(t - at - 0.1, 0.5)),
});

/** Rough advance width of a tabular figure string in em, to size a numeral so it fits a share of the canvas width. */
export const emWidth = (text: string): number => [...text].reduce((s, ch) => s + (/[0-9$]/.test(ch) ? 0.62 : /[,.]/.test(ch) ? 0.3 : 0.55), 0);
