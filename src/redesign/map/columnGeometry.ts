// Shared, pure PAY-RING geometry for MapColumns, MapCallouts and DeltaArcs (replaces the old stacked 3D slabs).
// Each city is a flat ring lying on the ground plane around its pin. Ring OUTER RADIUS is linear in gross monthly income on ONE
// shared scale (`RING_SCALE * slabHalfWidth(zoom) * gross / MAX_GROSS`), so a bigger ring = a bigger paycheck in every city.
// Arc ANGLE = share of that gross: clockwise from 12 o'clock rent (blue) -> daycare (coral) -> tax (violet-grey) -> money-left
// (green), so the green arc closes the ring back at 12 o'clock. Slots are fixed at their final angles; each arc only fills its slot
// as its spring rises, so arcs never overlap mid-move. Checked against final_table.json in cities.ts.
import {iosSpring, planePoint, type P2, type ScreenRect} from 'ios-motion-kit';
import {CITIES, MAX_GROSS, type Band, type MapCity} from './cities';
import {escalationAt} from './escalation';
import {slabHalfWidth, unitsPerDollar, type GroundView} from './projection';

/** Outer ring radius of the largest-gross city, in slab-half-widths. ONE constant to tune the ring size. */
export const RING_SCALE = 6.0;
/** Inner radius as a fraction of the outer radius (ring thickness = 1 - this). */
export const RING_INNER = 0.68;
/** Angular gap between neighbouring arcs, radians. */
export const RING_GAP = 0.04;

export interface BandGeom {
  band: Band;
  value: number;
  /** Always 0: the ring is flat on the ground (kept so delta arcs can still read z). */
  z0: number;
  z1: number;
  /** Fill 0..1 of this band's arc slot (spring, clamped). */
  k: number;
  /** Final arc slot, radians (0 = +x, clockwise on screen); start at -PI/2. */
  a0: number;
  a1: number;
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
  /** Outer / inner ring radius (plane units). */
  R: number;
  r0: number;
  /** Always 0 (flat ring); kept for API compatibility. */
  topZ: number;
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
  const halfW = slabHalfWidth(gv.zoom);
  const [px, py] = planePoint(gv.projection, c.lat, c.lng);
  // Rings are damped on the national pull-back so all ten can sit on the map without touching.
  const R = RING_SCALE * (c.id === 'washington' ? 0.6 : 1) * (gv.zoom < 0.8 ? 0.45 : 1) * halfW * (c.gross / MAX_GROSS);
  const r0 = R * RING_INNER;
  const rMid = (R + r0) / 2;

  // the ring is take-home pay: rent + daycare + left close it fully (tax gets no slice)
  const total = c.rent + c.daycare + c.left;
  let a = -Math.PI / 2;
  const mk = (band: Band, value: number): BandGeom => {
    const a0 = a;
    a += (value / total) * Math.PI * 2;
    return {band, value, z0: 0, z1: 0, k: Math.min(1, Math.max(0, ks[band])), a0, a1: a};
  };
  const rent = mk('rent', c.rent);
  const daycare = mk('daycare', c.daycare);
  const tax = mk('tax', 0);
  const left = mk('left', c.left);
  const bands = [rent, daycare, tax, left];

  const at = (r: number, ang: number): P2 => {
    const [x, y] = gv.projectPlane(px + r * Math.cos(ang), py + r * Math.sin(ang), 0);
    return [x, y];
  };
  const midOf = (b: BandGeom): P2 => at(rMid, (b.a0 + b.a1) / 2);
  const [bx, by] = gv.projectPlane(px, py, 0);
  const topScreen = at(R, -Math.PI / 2);

  // Conservative screen box around the projected outer circle (null when fully off-screen).
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let s = 0; s < 24; s++) {
    const [x, y] = at(R, (s / 24) * Math.PI * 2);
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  const off = x1 < -160 || x0 > canvasW + 160 || y1 < -160 || y0 > canvasH + 160;
  if (off) return null;

  const active = c.i === activeIndex;
  const past = c.i < activeIndex;
  const national = gv.zoom < 0.8;
  // One hero per beat: on city-zoom beats earlier cities leave the map; they return on the national pull-back.
  if (past && !national) return null;
  const opacity = active ? 1 : past ? (national ? 0.85 : 0.68) : 0.9;

  return {
    city: c, active, opacity, px, py, halfW, uD: unitsPerDollar(gv.zoom), bands, R, r0, topZ: 0, takeHomeZ: 0,
    baseScreen: [bx, by],
    topScreen,
    bandAnchor: {rent: midOf(rent), daycare: midOf(daycare), tax: [bx, by] as P2, left: midOf(left)},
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
