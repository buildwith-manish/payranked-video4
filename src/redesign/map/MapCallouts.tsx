// Upright screen-space map callouts. All numbers roll via MapNumber (kit rollValueAt + MotionBlur, M9 settled-drum fix) and all words reveal via
// KLine (RevealText); every label is >= 36 design px (72 px at 4K). Matte p.deep scrims only — never Glass (M1).
// Placement uses kit geometry primitives (leaderEnd, rectOverlap, segmentsCross, segmentHitsRect) with explicit
// preferred-side ordering for the two crowded pairs (kit gap M4: kit layoutCallouts has no per-box preferred side):
//   NY -> NE, Philadelphia -> E/SE (W when NY is active), Washington -> SW; Dallas -> NW, Houston -> SE;
//   Miami -> E over Atlantic, Los Angeles -> W over Pacific, Chicago -> E over Lake Michigan.
// Cards are placed ONCE per city at a fixed reference pose (the "left after tax" beat) and stay locked to the screen; only the leader
// lines follow the ring. They exit before the camera departs for the next city, so no card rides a flight.
import React from 'react';
import {leaderEnd, rectOverlap, segmentHitsRect, segmentsCross, type P2, type ScreenRect} from 'ios-motion-kit';
import {KLine} from '../text';
import {SCENE_START} from '../timeline';
import {lineWindow} from '../voice';
import {mixHex, rgba, spring, type World} from '../tokens';
import {CITIES, type Band, type MapCity} from './cities';
import type {ColumnGeom} from './columnGeometry';
import type {DeltaArcGeom} from './DeltaArcs';
import {CALLOUT_ZONE_LEFT} from './layout';
import type {GroundView} from './projection';

interface BoxSpec {
  id: string;
  kind: 'money' | 'band' | 'delta' | 'needed';
  city: MapCity;
  anchor: P2;
  w: number;
  h: number;
  at: number;
  opacity: number;
  pref: [number, number][];
  band?: Band | 'takeHome';
  accent: string;
  to: number;
  from: number;
  prefix?: string;
  suffix?: string;
  rollAt: number;
  rollDuration: number;
  label: string;
  labelColor: string;
}

const ALL_DIRS: [number, number][] = [[1, -1], [-1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1], [0, 1]];

const preferredDirs = (c: MapCity, nyActive: boolean): [number, number][] => {
  const first: [number, number][] =
    c.id === 'new-york' ? [[1, -1], [1, 0], [0, -1]]
    : c.id === 'philadelphia' ? (nyActive ? [[-1, 1], [-1, 0], [-1, -1]] : [[1, 1], [1, -1], [1, 0]])
    : c.id === 'washington' ? [[-1, 1], [-1, 0], [-1, -1]]
    : c.id === 'dallas' ? [[-1, -1], [-1, 0], [0, -1]]
    : c.id === 'houston' ? [[1, 1], [1, 0], [1, -1]]
    : c.id === 'miami' ? [[1, -1], [1, 0], [1, 1]]
    : c.id === 'los-angeles' ? [[-1, -1], [-1, 0], [0, -1]]
    : c.id === 'chicago' ? [[1, -1], [1, 0], [1, 1]]
    : [[1, -1], [-1, -1]];
  return [...first, ...ALL_DIRS.filter((d) => !first.some((f) => f[0] === d[0] && f[1] === d[1]))];
};

const grow = (r: ScreenRect, m: number): ScreenRect => ({x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m});

const placeBoxes = (
  specs: BoxSpec[], bounds: ScreenRect, obstacles: ScreenRect[], margin: number, gap: number,
): Record<string, {x: number; y: number; score: number}> => {
  const placed: Record<string, {x: number; y: number; score: number}> = {};
  const candidates = (b: BoxSpec) => {
    const out: {x: number; y: number; rank: number}[] = [];
    for (const mult of [1, 1.8, 2.9]) {
      const g = gap * mult;
      b.pref.forEach(([sx, sy], rank) => {
        const rawX = sx > 0 ? b.anchor[0] + g : sx < 0 ? b.anchor[0] - g - b.w : b.anchor[0] - b.w / 2;
        const rawY = sy > 0 ? b.anchor[1] + g : sy < 0 ? b.anchor[1] - g - b.h : b.anchor[1] - b.h / 2;
        const x = Math.min(bounds.x + bounds.w - b.w, Math.max(bounds.x, rawX));
        const y = Math.min(bounds.y + bounds.h - b.h, Math.max(bounds.y, rawY));
        out.push({x, y, rank: rank + (mult - 1) * 1.5 + (Math.abs(x - rawX) + Math.abs(y - rawY)) * 0.01});
      });
    }
    return out;
  };
  const cost = (b: BoxSpec, x: number, y: number, rank: number): number => {
    const r: ScreenRect = {x, y, w: b.w, h: b.h};
    let c = rank * 260;
    const end = leaderEnd(b.anchor, r);
    c += Math.hypot(end[0] - b.anchor[0], end[1] - b.anchor[1]) * 0.35;
    c += (r.w * r.h - rectOverlap(r, bounds)) * 60;
    for (const o of obstacles) c += rectOverlap(r, o) * 80;
    for (const other of specs) {
      if (other.id === b.id) continue;
      const q = placed[other.id];
      if (!q) continue;
      const qr: ScreenRect = {x: q.x, y: q.y, w: other.w, h: other.h};
      c += rectOverlap(grow(r, margin / 2), grow(qr, margin / 2)) * 120;
      const qe = leaderEnd(other.anchor, qr);
      if (segmentsCross(b.anchor, end, other.anchor, qe)) c += 9000;
      if (segmentHitsRect(b.anchor, end, qr)) c += 6000;
      if (segmentHitsRect(other.anchor, qe, r)) c += 6000;
    }
    return c;
  };
  const place = (b: BoxSpec) => {
    let best = {x: b.anchor[0] + gap, y: b.anchor[1] - gap - b.h, score: Infinity};
    for (const cand of candidates(b)) {
      const s = cost(b, cand.x, cand.y, cand.rank);
      if (s < best.score - 1e-6) best = {x: cand.x, y: cand.y, score: s};
    }
    placed[b.id] = best;
  };
  specs.forEach(place);
  for (let pass = 0; pass < 2; pass++) {
    for (const b of specs) {
      const prev = placed[b.id];
      delete placed[b.id];
      place(b);
      if (placed[b.id].score > prev.score + 1e-6) placed[b.id] = prev;
    }
  }
  return placed;
};

export interface MapCalloutsProps {
  w: World;
  t: number;
  gv: GroundView;
  columns: readonly ColumnGeom[];
  arcs: readonly DeltaArcGeom[];
  activeIndex: number;
  /** Reference pose for card PLACEMENT (the city's "left after tax" beat): boxes are solved once there so they stay fixed on screen while the camera moves. */
  lock?: {gv: GroundView; columns: readonly ColumnGeom[]};
  /** Absolute time the camera leaves the active city (start of the next fly / cut / pull-back). Cards are gone before it so none ride the flight. */
  departAt?: number;
}

export const MapCallouts: React.FC<MapCalloutsProps> = ({w, t, gv, columns, arcs, activeIndex, lock, departAt}) => {
  const {p} = w;
  if (activeIndex < 0) return null;
  const activeCol = columns.find((c) => c.city.i === activeIndex);
  if (!activeCol) return null;
  const c = activeCol.city;

  // On national pull-backs (halfway / finale) map-side callouts stay off so NE + TX pins never collide with text;
  // the ladder carries all ten names and figures. (Step 6 gives DC its hero numeral treatment.)
  const national = gv.zoom < 0.9;
  if (national) return null;

  // Never pass Infinity to iosSpring ("time must be finite"): the last city has no hand-off.
  const goneK = activeIndex < CITIES.length - 1 ? spring(t, CITIES[activeIndex + 1].cue.left - 0.3, 0.45) : 0;
  const isLA = c.id === 'los-angeles';
  // Every city's cards leave just before the camera departs, so nothing rides the flight to the next city.
  // Floor: keep them up for at least 1.2 s after the spoken \"left\" beat so the figure can be read.
  const departExitAt = departAt === undefined ? Infinity : Math.max(departAt - 0.25, c.cue.left + 1.2);
  const departK = Number.isFinite(departExitAt) ? spring(t, departExitAt, 0.25) : 0;
  // LA cards leave when the last spoken word of the line ends (voice clock), not at the scene's hard cut.
  const laExitAt = isLA ? SCENE_START[c.scene] + lineWindow(c.scene, 0).end - 0.08 : Infinity;
  const exitK = Number.isFinite(laExitAt) ? spring(t, laExitAt, 0.25) : 0;
  const liveOp = (1 - goneK) * (1 - departK) * (1 - exitK);
  if (liveOp < 0.02) return null;

  const nyActive = c.id === 'new-york';
  const pref = preferredDirs(c, nyActive);
  const fromLeft = c.i > 0 ? CITIES[c.i - 1].left : 0;

  // `force` = layout pass: every card that will ever show for this city, at full opacity, so placement never depends on t.
  const buildSpecs = (col: ColumnGeom, force: boolean): BoxSpec[] => {
  const lo = force ? 1 : liveOp;
  const specs: BoxSpec[] = [];
  const moneyIn = spring(t, c.cue.amount - 0.1, 0.35);
  if (force || (moneyIn > 0.01 && col.bands[3].k > 0.02)) {
    specs.push({
      id: 'money', kind: 'money', city: c,
      anchor: [col.bandAnchor.left[0], col.bandAnchor.left[1]],
      w: w.px(360), h: w.px(140), at: c.cue.amount - 0.1, opacity: moneyIn * lo, pref,
      accent: p.left, to: c.left, from: fromLeft, prefix: '$', rollAt: c.cue.amount - 0.2, rollDuration: 0.85,
      label: 'left after tax', labelColor: p.leftText,
    });
  }

  // Cost-band callouts: rent and daycare speak first, then hand the frame to money-left + delta (except the driver band).
  const holdBand = (b: Band): boolean =>
    (c.id === 'miami' && (b === 'rent' || b === 'daycare')) ||
    (c.driverBand === b && (c.id === 'phoenix' || c.id === 'philadelphia' || c.id === 'new-york'));
  const bandOutAt = (b: Band): number => (holdBand(b) || c.id === 'washington' ? Infinity : c.cue.left + 0.45);
  const neededAt = c.id === 'houston' || c.id === 'chicago' || c.id === 'washington' ? c.cue.needed : Infinity;
  const bandRows = c.id === 'philadelphia'
    ? ([['daycare', 'Daycare', p.daycare, p.daycareText, c.cue.driver]] as const)
    : ([
      ['rent', 'Rent', p.rent, p.rentText, isLA ? c.cue.daycare : c.cue.rent],
      ['daycare', 'Daycare', p.daycare, p.daycareText, c.cue.daycare],
    ] as const);
  for (const [b, word, color, textColor, at] of bandRows) {
    const inK = spring(t, at - 0.05, 0.4);
    const outAt = Math.min(bandOutAt(b), Number.isFinite(neededAt) && c.id !== 'washington' ? neededAt - 0.25 : Infinity);
    const outK = Number.isFinite(outAt) ? spring(t, outAt, 0.4) : 0;
    const op = inK * (1 - outK) * lo;
    if (force || op > 0.01) {
      specs.push({
        id: `band-${b}`, kind: 'band', city: c, band: b,
        anchor: [col.bandAnchor[b][0], col.bandAnchor[b][1]],
        w: w.px(290), h: w.px(128), at, opacity: op, pref,
        accent: color, to: c[b], from: 0, prefix: '$', rollAt: at, rollDuration: 0.7,
        label: word, labelColor: textColor,
      });
    }
  }

  // Column-top driver (LA, Houston, Chicago): take-home sits at the top of the violet-grey tax band.
  const isTopDriver = c.id === 'los-angeles' || c.id === 'houston' || c.id === 'chicago';
  if (isTopDriver) {
    const at = c.cue.driver;
    const inK = spring(t, at - 0.1, 0.45);
    const outK = Number.isFinite(neededAt) ? spring(t, neededAt + 0.8, 0.5) : 0;
    const op = inK * (1 - outK) * lo;
    // Take-home = everything except the tax arc, so the callout sits on the violet-grey tax arc (the gap it excludes).
    const [tx, ty] = col.bandAnchor.tax;
    if (force || op > 0.01) {
      specs.push({
        id: 'band-takehome', kind: 'band', city: c, band: 'takeHome',
        anchor: [tx, ty], w: w.px(260), h: w.px(116), at, opacity: op, pref,
        accent: p.tax, to: Math.round(c.takeHome), from: 0, prefix: '$', rollAt: at, rollDuration: 0.8,
        label: 'take-home', labelColor: p.taxText,
      });
    }
  }

  // Data-only delta callout: "$X less than <previous city>", anchored to the arc midpoint once the arc has drawn.
  const arc = arcs.find((a) => a.city.id === c.id && a.current);
  if (arc && c.prevName && c.delta > 0) {
    const at = c.cue.amount + 0.55;
    const inK = spring(t, at, 0.45) * (arc.drawK > 0.6 ? 1 : 0);
    const outK = Number.isFinite(neededAt) ? spring(t, neededAt - 0.25, 0.4) : 0;
    const op = inK * (1 - outK) * lo;
    if (force || op > 0.01) {
      const wide = c.prevName.length >= 10;
      specs.push({
        id: 'delta', kind: 'delta', city: c,
        anchor: [arc.mid[0], arc.mid[1]],
        w: w.px(wide ? 480 : 370), h: w.px(120), at, opacity: op, pref,
        accent: p.ink2, to: c.delta, from: 0, prefix: '$', rollAt: at, rollDuration: 0.6,
        label: `less than ${c.prevName}`, labelColor: p.ink,
      });
    }
  }

  // Verified shortfall callout on the spoken "39% / 46% / 71%" beat (data: needed_vs_median_x - 1).
  if (Number.isFinite(neededAt)) {
    const at = neededAt - 0.15;
    const op = spring(t, at, 0.45) * lo;
    if (force || op > 0.01) {
      specs.push({
        id: 'needed', kind: 'needed', city: c,
        anchor: [col.topScreen[0], col.topScreen[1]],
        w: w.px(460), h: w.px(124), at, opacity: op, pref,
        accent: p.tax, to: c.neededPct, from: 0, suffix: '%', rollAt: at, rollDuration: 0.75,
        label: c.id === 'houston' ? 'above typical income' : 'above median income', labelColor: p.ink,
      });
    }
  }
  return specs;
  };

  const specs = buildSpecs(activeCol, false);
  if (!specs.length) return null;
  const layCol = lock ? lock.columns.find((x) => x.city.i === activeIndex) : undefined;
  const layCols = lock && layCol ? lock.columns : columns;
  const layoutSpecs = lock && layCol ? buildSpecs(layCol, true) : specs;

  const bounds: ScreenRect = {
    x: CALLOUT_ZONE_LEFT,
    y: w.px(200),
    w: w.W - w.safe.right - w.px(8) - CALLOUT_ZONE_LEFT,
    h: w.px(750),
  };
  const obstacles: ScreenRect[] = [];
  for (const col of layCols) {
    if (col.rect) obstacles.push(grow(col.rect, w.px(10)));
  }
  // Headline exclusion zone across the top of the map zone.
  obstacles.push({x: CALLOUT_ZONE_LEFT - w.px(20), y: 0, w: w.W - CALLOUT_ZONE_LEFT + w.px(20), h: w.px(195)});

  const placed = placeBoxes(layoutSpecs, bounds, obstacles, w.px(16), w.px(44));
  const figMoney = {fontSize: w.px(70)};
  const figBand = {fontSize: w.px(56)};
  const labelStyle = {fontSize: w.px(36), fontWeight: 700};

  // build order for every callout: dot pulses on the slice, the line draws out, then the card opens from the line
  const ease = (x: number): number => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const build = (at: number) => {
    const age = t - (at - 0.05);
    return {dot: ease(age / 0.15), pulse: Math.min(1, Math.max(0, age / 0.6)), line: ease((age - 0.05) / 0.28), card: ease((age - 0.22) / 0.4)};
  };

  return (
    <>
      {/* leader lines under the matte callout plates */}
      <svg data-qa-ignore="" width={w.W} height={w.H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible'}}>
        {specs.map((s) => {
          const q = placed[s.id];
          const end = leaderEnd(s.anchor, {x: q.x, y: q.y, w: s.w, h: s.h});
          const b = build(s.at);
          const tint = mixHex(s.accent, p.ink, 0.45);
          return (
            <g key={`lead-${s.id}`} opacity={Math.min(1, s.opacity * 1.5)}>
              <line x1={s.anchor[0]} y1={s.anchor[1]} x2={s.anchor[0] + (end[0] - s.anchor[0]) * b.line} y2={s.anchor[1] + (end[1] - s.anchor[1]) * b.line} stroke={rgba(mixHex(s.accent, p.ink, 0.35), 0.75)} strokeWidth={w.px(3)} />
              <circle cx={s.anchor[0]} cy={s.anchor[1]} r={w.px(7) * b.dot} fill={tint} />
              <circle cx={s.anchor[0]} cy={s.anchor[1]} r={w.px(7 + 26 * b.pulse)} fill="none" stroke={tint} strokeWidth={w.px(2.5)} opacity={1 - b.pulse} />
            </g>
          );
        })}
      </svg>
      {specs.map((s) => {
        const q = placed[s.id];
        const pad = w.px(14);
        const k = build(s.at).card;
        const end = leaderEnd(s.anchor, {x: q.x, y: q.y, w: s.w, h: s.h});
        const origin = `${((end[0] - q.x) / s.w) * 100}% ${((end[1] - q.y) / s.h) * 100}%`;
        const numSize = s.kind === 'money' ? figMoney : figBand;
        const numH = s.kind === 'money' ? w.px(62) : w.px(50);
        return (
          <div
            key={s.id}
            data-qa-safe={`callout-${s.id}`}
            data-kit-role="label"
            style={{
              position: 'absolute', left: q.x, top: q.y, width: s.w, height: s.h, boxSizing: 'border-box',
              background: `linear-gradient(135deg, ${rgba(p.ink, 0.15)}, ${rgba(p.ink, 0.05)})`,
              backdropFilter: `blur(${w.px(14)}px)`,
              border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.22)}`,
              borderRadius: w.px(18),
              borderLeft: `${w.px(3)}px solid ${rgba(s.accent, 0.9)}`,
              opacity: s.opacity * Math.min(1, k * 2),
              transform: `scale(${0.55 + 0.45 * k})`, transformOrigin: origin,
              boxShadow: `0 0 ${w.px(36) * (1 - k)}px ${rgba(s.accent, 0.8 * (1 - k))}, 0 ${w.px(12)}px ${w.px(32)}px ${rgba(p.deep, 0.5)}`,
              pointerEvents: 'none',
              fontSize: w.px(36),
            }}
          >
            <div style={{position: 'absolute', left: pad, top: w.px(10), height: numH, display: 'flex', alignItems: 'center'}}>
              <div style={{fontSize: numSize.fontSize, fontFamily: (w.ts.headline as {fontFamily?: string}).fontFamily, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums', color: s.kind === 'money' ? p.leftText : p.ink}}>{`${s.prefix ?? ''}${Math.round(s.to).toLocaleString('en-US')}${s.suffix ?? ''}`}</div>
            </div>
            <KLine
              w={w}
              left={pad}
              top={s.h - w.px(26)}
              at={s.at}
              text={s.label}
              size={labelStyle}
              color={s.labelColor}
              anchor="left"
              maxWidth={s.w - pad * 2}
            />
          </div>
        );
      })}
    </>
  );
};
