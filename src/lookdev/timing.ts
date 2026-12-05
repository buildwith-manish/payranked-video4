// Seconds in the hook scene. Measured vs estimated: see docs/look-dev/timing.md.
export const FPS = 60;
export const DURATION_FRAMES = 582; // 9.7 s
export const T = {
  onset: 0.1,
  hit93: 2.4, // estimated
  hit316: 4.95, // estimated
  rent: {start: 5.98, key: 6.55, end: 6.81}, // start/end measured, key estimated
  daycare: {start: 7.01, key: 7.35, end: 7.97},
  tax: {start: 8.22, key: 8.52, end: 9.03},
  endAfterTax: 9.03, // measured
} as const;

/** The five review stills: name and frame at 60 fps. */
export const STILLS: ReadonlyArray<{name: string; frame: number}> = [
  {name: 't0.1s', frame: Math.round(0.1 * FPS)},
  {name: 'hit-93000', frame: Math.round(T.hit93 * FPS)},
  {name: 'hit-316', frame: Math.round(T.hit316 * FPS)},
  {name: 'end-after-tax', frame: Math.round(T.endAfterTax * FPS)},
  {name: 'final', frame: DURATION_FRAMES - 1},
];

/** LookDev-Hook: the camera tilt down to the slabs. It starts just before the narrator begins "After rent" (5.94 s) and settles by ~7.3 s. */
export const TILT = {start: 5.75, response: 1.5} as const;
