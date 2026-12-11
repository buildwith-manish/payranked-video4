// Portrait (1080x1920) framing for the Map countdown camera. The flights, glides, start times and durations stay exactly the ones in
// src/redesign/map/path.ts (FLIGHTS, the SFX table, is unchanged); only WHERE the look-at point sits on screen and a small per-move
// framing offset change, and only when the map is built with layout="vertical". Landscape never reads this file's numbers.
//
// Pure numbers, no imports from the kit or from path.ts (path.ts imports this file).

/** Smooth 0..1 ramp, same shape as the map's own `smoothstep`. */
const smooth = (a: number, b: number, x: number): number => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/**
 * Where the look-at point sits on screen. x is the middle of the safe column (x 60..1020 is centred on 540). y: at national zoom the whole
 * US is centred below the headline zone (y 220..480); at city zoom the ground contact sits near 54.5 % of the height (y ~1045) so the columns
 * rise into y 320..1045 and the callouts have y 220..1230, above the captions (y 1250..1500).
 */
export const verticalAnchor = (canvas: {width: number; height: number}, zoom: number): {ax: number; ay: number} => {
  const k = smooth(0.5, 3.1, zoom);
  return {ax: canvas.width * 0.5, ay: canvas.height * mix(0.50, 0.545, k)};
};

/** Framing offset for one camera move: zoom delta (log2) and a look-at nudge in degrees. 0 means "the landscape target as is". */
export interface VerticalTune {dz?: number; dLat?: number; dLng?: number}

/**
 * Keyed by the move label in path.ts. `map:start` is the national establish the window opens on. Only the moves inside the Map short
 * window (67.70..103.95 s) are listed. City landings are 0.45 closer than landscape so the column reads on a phone. The national beat and the city landings need a closer zoom in portrait
 * (see docs/shorts/progress.md, Part 6b).
 */
export const VERTICAL_TUNE: Readonly<Record<string, VerticalTune>> = {
  'map:start': {dz: 0.38},
  'intro:miami-flyby': {},
  'intro:miami-rent-rule': {},
  'intro:to-atlanta': {dz: 0.45},
  'c10:rent-to-daycare': {dz: 0.45},
  'c10:breathing-room': {dz: 0.45},
  'c9:atlanta-to-dallas': {dz: 0.45},
  'c9:cost-pan': {dz: 0.45},
  'c9:left-settle': {dz: 0.45},
};

interface PlaceLike {lat: number; lng: number; zoom: number; pitch: number; bearing: number}

/** The landscape target of move `label`, reframed for portrait. Unlisted labels come back unchanged. */
export const tunePlace = <P extends PlaceLike>(label: string, p: P): P => {
  const t = VERTICAL_TUNE[label];
  if (!t) return p;
  return {...p, zoom: p.zoom + (t.dz ?? 0), lat: p.lat + (t.dLat ?? 0), lng: p.lng + (t.dLng ?? 0)};
};
