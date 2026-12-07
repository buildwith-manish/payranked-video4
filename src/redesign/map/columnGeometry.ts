// Shared, pure column geometry for MapColumns, MapCallouts and DeltaArcs.
// ONE dollar scale (`unitsPerDollar(zoom)`) for all ten cities at frame `t`. Stack bottom -> top:
//   rent (blue) -> daycare (coral) -> tax (violet-grey) -> money-left (green cap). Top of column = gross monthly income;
//   top of tax = take-home pay (rent + daycare + money-left). Checked against final_table.json in cities.ts.
import {iosSpring, planePoint, type P2, type ScreenRect} from 'ios-motion-kit';
import {CITIES, type Band, type MapCity} from './cities';
import {escalationAt} from './escalation';
import {slabHalfWidth, unitsPerDollar, type GroundView} from './projection';

export interface BandGeom {
  band: Band;
  value: number;
  /** Plane units above ground. */
  z0: number;
  z1: number;
  k: number;
}

export interface ColumnGeom {
  city: MapCity;
  active: boolean;
  opacity: number;
  px: number;
  py: number;
  halfW: number;
  uD: number;
  bands: BandGeom[];
  /** Gross top height (plane units). */
  topZ: number;
  /** Take-home height = top of tax = bottom of green cap (plane units). */
  takeHomeZ: number;
  baseScreen: P2;
  topScreen: P2;
  bandAnchor: Record<Band, P2>;
  /** Conservative screen-space box around the projected prism (null when fully off-screen). */
  rect: ScreenRect | null;
}

/** Spring rise time of each band from the locked voiceover cues. Later cities land with a slightly snappier spring. */
export const bandSprings = (c: MapCity, t: number): Record<Band, number> => {
  const esc = escalationAt(t);
  const response = 0.58 - 0.14 * esc;
  const bounce = 0.08 + 0.05 * esc;
  const s = (at: number) => Math.max(0, iosSpring(t - at, response, {bounce}));
  return {
    rent: s(c.cue.rent - 0.15),
    daycare: s(c.cue.daycare - 0.08),
    tax: s(c.cue.daycare + 0.28),
    left: s(c.cue.left - 0.05),
  };
};

export const buildColumn = (
  c: MapCity, t: number, gv: GroundView, activeIndex: number, canvasW: number, canvasH: number,
): ColumnGeom | null => {
  const ks = bandSprings(c, t);
  if (ks.rent <= 0 && ks.daycare <= 0 && ks.tax <= 0 && ks.left <= 0) return null;
  const uD = unitsPerDollar(gv.zoom);
  const halfW = slabHalfWidth(gv.zoom);
  const [px, py] = planePoint(gv.projection, c.lat, c.lng);

  let z = 0;
  const mk = (band: Band, value: number): BandGeom => {
    const h = value * uD * ks[band];
    const b: BandGeom = {band, value, z0: z, z1: z + h, k: ks[band]};
    z += h;
    return b;
  };
  const rent = mk('rent', c.rent);
  const daycare = mk('daycare', c.daycare);
  const tax = mk('tax', c.tax);
  const left = mk('left', c.left);
  const bands = [rent, daycare, tax, left];
  const topZ = left.z1;
  const takeHomeZ = tax.z1;

  const mid = (b: BandGeom): P2 => {
    const [x, y] = gv.projectPlane(px, py, (b.z0 + b.z1) / 2);
    return [x, y];
  };
  const [bx, by] = gv.projectPlane(px, py, 0);
  const [tx, ty] = gv.projectPlane(px, py, topZ);

  // Conservative screen box across all 8 prism corners.
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const zz of [0, topZ]) {
    const [x, y] = gv.projectPlane(px + sx * halfW, py + sy * halfW, zz);
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  const off = x1 < -160 || x0 > canvasW + 160 || y1 < -160 || y0 > canvasH + 160;
  if (off) return null;

  const active = c.i === activeIndex;
  const past = c.i < activeIndex;
  const national = gv.zoom < 0.8;
  const opacity = active ? 1 : past ? (national ? 0.85 : 0.68) : 0.9;

  return {
    city: c, active, opacity, px, py, halfW, uD, bands, topZ, takeHomeZ,
    baseScreen: [bx, by],
    topScreen: [tx, ty],
    bandAnchor: {rent: mid(rent), daycare: mid(daycare), tax: mid(tax), left: mid(left)},
    rect: {x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0)},
  };
};

export const buildColumns = (
  t: number, gv: GroundView, activeIndex: number, canvasW: number, canvasH: number,
): ColumnGeom[] => {
  const out: ColumnGeom[] = [];
  for (const c of CITIES) {
    if (activeIndex >= 0 && c.i > activeIndex) continue;
    const col = buildColumn(c, t, gv, activeIndex, canvasW, canvasH);
    if (col) out.push(col);
  }
  // Painter's order between cities: draw the column farther from the camera first (smaller screen base y / deeper z).
  return out.sort((a, b) => a.baseScreen[1] - b.baseScreen[1]);
};
