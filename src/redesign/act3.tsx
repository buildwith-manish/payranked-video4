// Act 3, the countdown: ONE world and ONE camera path for all 15 scenes. The world and the camera are pure functions of absolute time, so every
// countdown scene draws the same frame underneath and adds its own text on top; the 0.5 s scene overlap then only dissolves the text (the pull-through).
// Ten rows of slabs (rent blue, daycare coral, tax violet-grey, money left green) sit one behind the other, nearest = number 10 (most left), farthest = number 1 (Washington).
// Row width per dollar is the same inside a row; each row is that city's gross month, framed to fill the frame. Numbers: data/final_table.json.
import React from 'react';
import {iosSpring} from 'ios-motion-kit';
import table from '../../data/final_table.json';
import {SlabStage, dofBlur, fitToRegion, layoutRow, makeProject, mix, type BoxSpec, type Cam, type Fit, type V3} from './pieces3d';
import {mixHex, type World} from './tokens';
import {SCENE_ORDER, SCENE_START} from './timeline';
import {said} from './voice';

export const ROW_Y = 60;
export const DEPTH = 24;
export const THICK = 6;
const GAP = 1.4;

export interface CityText { scene: string; city: string; text: string; rent?: string; day?: string; left: string }
// The spoken text of each countdown scene (scripts/lines.csv, locked) and the phrases the world keys its colours to.
export const CITY_SCENES: readonly CityText[] = [
  {scene: 'countdown-10', city: 'Atlanta', text: 'Number 10: Atlanta. Rent $1,813. Daycare $1,947. Left after tax: $1,965. Most breathing room of the 10.', rent: 'Rent $1,813', day: 'Daycare $1,947', left: 'Left after tax'},
  {scene: 'countdown-9', city: 'Dallas', text: 'Number 9: Dallas. Rent $1,744. Daycare $1,871. Left: $1,882.', rent: 'Rent $1,744', day: 'Daycare $1,871', left: 'Left:'},
  {scene: 'countdown-8', city: 'Miami', text: 'Number 8: Miami. Rent $2,151. Daycare $1,799. The only city where rent costs more than daycare. Left: $1,522.', rent: 'Rent $2,151', day: 'Daycare $1,799', left: 'Left:'},
  {scene: 'countdown-7', city: 'Phoenix', text: 'Number 7: Phoenix. Daycare $2,433 — the 4th most expensive of the 10. Left: $1,474.', day: 'Daycare $2,433', left: 'Left:'},
  {scene: 'countdown-6', city: 'Los Angeles', text: 'Number 6: Los Angeles. 3rd priciest daycare on the list — but only 6th worst on what\'s left. Incomes run higher here. Left: $1,393.', day: '3rd priciest daycare', left: 'Left:'},
  {scene: 'countdown-5', city: 'Houston', text: 'Number 5: Houston. Cheapest daycare of the 10 — $1,784. Still 5th worst. Left: $1,237. You\'d need to earn 39% more than the typical family here just to break even on half your pay.', day: 'Cheapest daycare', left: 'Left:'},
  {scene: 'countdown-4', city: 'Philadelphia', text: 'Number 4: Philadelphia. Left: $1,194. This one\'s on 2020 prices — Pennsylvania just never published newer numbers.', left: 'Left:'},
  {scene: 'countdown-3', city: 'Chicago', text: 'Number 3: Chicago. 5th priciest daycare — but 3rd worst left. Left: $1,148. A family here needs 46% more than the median income just to stay even.', day: '5th priciest daycare', left: 'Left:'},
  {scene: 'countdown-2', city: 'New York', text: 'Number 2: New York. 2nd priciest daycare on the list. Left: $875.', day: '2nd priciest daycare', left: 'Left:'},
  {scene: 'countdown-1', city: 'Washington', text: 'Number 1: Washington, DC. Daycare here runs double the rent. Left after tax: $316. You\'d need to earn 71% more than the median family here just to keep this to half your pay.', day: 'Daycare here runs double', left: 'Left after tax'},
];

export const NEEDED: Readonly<Record<string, number>> = Object.fromEntries(table.map((r) => [r.city, Math.round((r.needed_vs_median_x - 1) * 100)]));

export interface Row {
  i: number; scene: string; city: string; rank: number; y: number;
  rent: number; daycare: number; tax: number; left: number; len: number;
  x: Array<{x0: number; x1: number}>;
  cue: {name: number; rent: number; day: number; left: number};
}

const byCity = new Map(table.map((r) => [r.city, r]));
const gross = (r: (typeof table)[number]): number => r.rent_monthly + r.daycare_monthly_2025 + (r.fed_tax_annual + r.fica_annual) / 12 + r.money_left_after_tax;
const SCALE = 100 / gross(byCity.get('Washington')!);

const cueOf = (c: CityText, phrase: string | undefined, fallback: number): number => {
  if (!phrase) return fallback;
  try { return said(c.scene, 0, c.text, phrase); } catch { return fallback; }
};

export const ROWS: readonly Row[] = CITY_SCENES.map((c, i) => {
  const d = byCity.get(c.city === 'Washington' ? 'Washington' : c.city);
  if (!d) throw new Error(`act3: no data for ${c.city}`);
  const tax = (d.fed_tax_annual + d.fica_annual) / 12;
  if (!(tax > 0) || !(d.money_left_after_tax > 0)) throw new Error(`act3: ${c.city} has non-positive tax or money left`);
  const len = gross(d) * SCALE;
  const name = cueOf(c, 'Number', 0.1) + 0.2;
  return {
    i, scene: c.scene, city: c.city, rank: 10 - i, y: i * ROW_Y,
    rent: d.rent_monthly, daycare: d.daycare_monthly_2025, tax, left: d.money_left_after_tax, len,
    x: layoutRow([d.rent_monthly, d.daycare_monthly_2025, tax, d.money_left_after_tax], len, GAP),
    cue: {name, rent: cueOf(c, c.rent, name + 0.9), day: cueOf(c, c.day, name + 1.8), left: cueOf(c, c.left, name + 3.0)},
  };
});

const spr = (t: number, at: number, r: number): number => Math.min(1, Math.max(0, iosSpring(t - at, r)));
const rowCorners = (r: Row): V3[] => {
  const o: V3[] = [];
  for (const x of r.x) for (const px of [x.x0, x.x1]) for (const py of [r.y, r.y + DEPTH]) for (const pz of [0, THICK]) o.push([px, py, pz]);
  return o;
};

interface Pose { cam: Cam; fit: Fit }
interface Waypoint { at: number; r: number; pose: Pose; wide: boolean }
const HEIGHT = [40, 30, 46, 34, 50, 28, 44, 32, 38, 26];

const buildWaypoints = (w: World): Waypoint[] => {
  const {W, H} = w;
  const wide = (from: number, to: number, pos: V3, aim: V3, fov: number, region: {x: number; y: number; w: number; h: number}): Pose => {
    const cam: Cam = {pos, aim, fov};
    const pts = ROWS.slice(from, to + 1).flatMap(rowCorners);
    return {cam, fit: fitToRegion(makeProject(cam, W, H), pts, region)};
  };
  const reg = {x: w.safe.left, y: H * 0.34, w: w.safe.width, h: H * 0.4};
  const approach = (i: number): Pose => {
    const r = ROWS[i];
    const e = i / 9;
    const side = i % 2 ? 1 : -1;
    const cx = r.len / 2;
    const cam: Cam = {pos: [cx + side * mix(8, 30, e), r.y - mix(96, 70, e), HEIGHT[i]], aim: [cx - side * 4, r.y + DEPTH / 2, 0], fov: mix(34, 38, e)};
    const region = {x: w.safe.left, y: H * mix(0.43, 0.39, e), w: w.safe.width, h: H * mix(0.24, 0.31, e)};
    return {cam, fit: fitToRegion(makeProject(cam, W, H), rowCorners(r), region)};
  };
  const S = SCENE_START;
  const stack = wide(0, 9, [-170, -80, 150], [60, 250, 0], 38, {x: w.safe.left, y: H * 0.26, w: w.safe.width, h: H * 0.62});
  const list: Waypoint[] = [{at: S['countdown-intro'], r: 1, pose: stack, wide: true}];
  const push = (id: string, i: number, r: number) => list.push({at: S[id] - 0.3, r, pose: approach(i), wide: false});
  CITY_SCENES.slice(0, 5).forEach((c, i) => push(c.scene, i, mix(1.3, 1.1, i / 9)));
  list.push({at: S['countdown-tease'] - 0.3, r: 1.2, pose: wide(5, 9, [-120, ROWS[5].y - 80, 130], [55, ROWS[5].y + 170, 0], 38, {x: w.safe.left, y: H * 0.27, w: w.safe.width, h: H * 0.6}), wide: true});
  push('countdown-5', 5, 1.0);
  push('countdown-4', 6, 0.95);
  list.push({at: S['countdown-halfway'] - 0.3, r: 1.2, pose: wide(6, 9, [50, ROWS[6].y - 160, 110], [50, ROWS[6].y + 160, 0], 38, reg), wide: true});
  push('countdown-3', 7, 0.9);
  push('countdown-2', 8, 0.85);
  list.push({at: S['countdown-flag'] - 0.3, r: 1.2, pose: wide(8, 9, [50, ROWS[8].y - 150, 100], [50, ROWS[8].y + 150, 0], 38, reg), wide: true});
  list.push({at: S['countdown-guess'] - 0.3, r: 1.0, pose: stack, wide: true});
  push('countdown-1', 9, 0.8);
  return list;
};

const addCam = (c: Cam, a: Cam, b: Cam, k: number): Cam => ({pos: [c.pos[0] + (b.pos[0] - a.pos[0]) * k, c.pos[1] + (b.pos[1] - a.pos[1]) * k, c.pos[2] + (b.pos[2] - a.pos[2]) * k], aim: [c.aim[0] + (b.aim[0] - a.aim[0]) * k, c.aim[1] + (b.aim[1] - a.aim[1]) * k, c.aim[2] + (b.aim[2] - a.aim[2]) * k], fov: c.fov + (b.fov - a.fov) * k});

const cache = new WeakMap<World, Waypoint[]>();
const waypointsFor = (w: World): Waypoint[] => { let l = cache.get(w); if (!l) { l = buildWaypoints(w); cache.set(w, l); } return l; };

/** The camera and lens at absolute time t: the first pose plus every later move, each a spring from its own start (pure function of t). */
export const actView = (w: World, t: number): {cam: Cam; fit: Fit; wide: number; P: ReturnType<typeof makeProject>} => {
  const wp = waypointsFor(w);
  let cam = wp[0].pose.cam;
  let fit = wp[0].pose.fit;
  let wide = wp[0].wide ? 1 : 0;
  for (let j = 1; j < wp.length; j++) {
    const k = spr(t, wp[j].at, wp[j].r);
    if (k <= 0) break;
    cam = addCam(cam, wp[j - 1].pose.cam, wp[j].pose.cam, k);
    wide += ((wp[j].wide ? 1 : 0) - (wp[j - 1].wide ? 1 : 0)) * k;
    fit = {sc: fit.sc + (wp[j].pose.fit.sc - wp[j - 1].pose.fit.sc) * k, ox: fit.ox + (wp[j].pose.fit.ox - wp[j - 1].pose.fit.ox) * k, oy: fit.oy + (wp[j].pose.fit.oy - wp[j - 1].pose.fit.oy) * k};
  }
  return {cam, fit, wide: Math.min(1, Math.max(0, wide)), P: makeProject(cam, w.W, w.H, fit)};
};

/** The world at absolute time t: rows rise in the intro, take their colours on their own spoken cues. `lift` lifts one row's daycare slab (the tease). */
export const CountdownStage: React.FC<{w: World; t: number; lift?: {row: number; k: number}; dim?: number}> = ({w, t, lift, dim = 0}) => {
  const {p, H} = w;
  const {cam, fit, wide} = actView(w, t);
  const S = SCENE_START;
  const cur = ROWS.reduce((a, r) => (t >= S[r.scene] - 0.3 ? r.i : a), -1);
  const guessK = spr(t, S['countdown-guess'] - 0.2, 0.8) * (1 - spr(t, S['countdown-1'] - 0.2, 0.6));
  const focus = Math.hypot(cam.aim[0] - cam.pos[0], cam.aim[1] - cam.pos[1], cam.aim[2] - cam.pos[2]);
  const boxes: BoxSpec[] = [];
  ROWS.forEach((r) => {
    if (r.y < cam.pos[1] - 20 || r.y > cam.pos[1] + 900) return; // behind the camera or too far away
    // a row leaves when the story moves on from it (the next scene on the timeline); rows ahead sit back as a faint ghost unless the camera is pulled back
    const nextScene = SCENE_ORDER[SCENE_ORDER.indexOf(r.scene) + 1];
    const gone = r.i < 9 ? spr(t, S[nextScene] - 0.2, 0.5) : 0;
    let vis = Math.max(1 - gone, guessK);
    if (r.i > cur) vis *= mix(0.16, 1, wide);
    vis *= 1 - 0.72 * dim;
    if (vis < 0.02) return;
    const cityStart = S[r.scene];
    const rise = spr(t, S['countdown-intro'] + 1.2 + r.i * 0.18, 0.8);
    const cols = [p.rent, p.daycare, p.tax, p.left];
    const keys = [cityStart + r.cue.rent, cityStart + r.cue.day, cityStart + r.cue.left, cityStart + r.cue.left];
    r.x.forEach((x, j) => {
      const ids = ['rent', 'day', 'tax', 'left'];
      const lifted = lift && lift.row === r.i && j === 1 ? 1 + 0.9 * lift.k : 1;
      const b: BoxSpec = {id: `${r.scene}-${ids[j]}`, x0: x.x0, x1: x.x1, y0: r.y, y1: r.y + DEPTH, h: Math.max(0.05, THICK * rise * lifted), color: mixHex(p.neutral, cols[j], spr(t, keys[j] - 0.3, 0.6)), opacity: Math.min(1, rise * 3) * vis};
      boxes.push({...b, blur: dofBlur(cam, b, focus, (2.4 * H) / 1080)});
    });
  });
  return <SlabStage w={w} cam={cam} fit={fit} boxes={boxes} floor={{x0: -3000, x1: 3000, y0: cam.pos[1] + 3, y1: 4000}} pool={[50, cam.aim[1], 0]} unitPx={(H / 2160) * 2} />;
};
