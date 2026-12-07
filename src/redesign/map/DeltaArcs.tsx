// City-to-city delta arcs. When both cities are in frame, the arc is a true 3D altitude arc sampled in lat/lng/height and
// projected through `gv.toScreen3`, so it banks with camera pitch and bearing. When the previous city is off-screen at
// regional zoom, the arc enters from the map-zone edge along the TRUE on-screen bearing of the previous city (never a
// fake pin). Length-accurate spring draw-on uses kit `polylineHead`; screen bezier control uses kit `arcControl`/`quadAt`.
import React from 'react';
import {arcControl, pathOf, planePoint, polylineHead, quadAt, type P2} from 'ios-motion-kit';
import {mixHex, rgba, spring, type World} from '../tokens';
import {CITIES, type MapCity} from './cities';
import type {ColumnGeom} from './columnGeometry';
import {MAP_ZONE_LEFT} from './layout';
import {clamp01, type GroundView} from './projection';

export interface DeltaArcGeom {
  city: MapCity;
  /** Full arc polyline in screen px. */
  full: P2[];
  /** Drawn prefix [0..drawK]. */
  drawn: P2[];
  head: P2;
  /** Midpoint of the full arc, used as the delta callout's anchor. */
  mid: P2;
  drawK: number;
  opacity: number;
  /** True while this is the current delta story (vs a quiet national-view trail). */
  current: boolean;
}

const clampToZone = (from: P2, toward: P2, w: World): P2 => {
  const x0 = MAP_ZONE_LEFT + 36, x1 = w.W - w.safe.right - 24;
  const y0 = w.safe.top + 120, y1 = w.H - w.safe.bottom - 80;
  const inside = (p: P2) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1;
  if (inside(toward)) return toward;
  // March from `from` (the active city, inside the zone) toward the off-screen previous city; stop at the zone edge.
  let lo = 0, hi = 1;
  for (let k = 0; k < 24; k++) {
    const m = (lo + hi) / 2;
    const p: P2 = [from[0] + (toward[0] - from[0]) * m, from[1] + (toward[1] - from[1]) * m];
    if (inside(p)) lo = m; else hi = m;
  }
  return [from[0] + (toward[0] - from[0]) * lo, from[1] + (toward[1] - from[1]) * lo];
};

export const buildDeltaArc = (
  c: MapCity, t: number, gv: GroundView, columns: readonly ColumnGeom[], w: World,
): DeltaArcGeom | null => {
  if (c.i < 1 || t < c.cue.left - 0.05) return null;
  const prev = CITIES[c.i - 1];
  const curCol = columns.find((x) => x.city.id === c.id);
  const prevCol = columns.find((x) => x.city.id === prev.id);
  if (!curCol) return null;

  const bPt: P2 = [curCol.bandAnchor.left[0], curCol.bandAnchor.left[1]];
  const [pgx, pgy] = gv.toScreen3(prev.lat, prev.lng, 0);
  const prevGround: P2 = [pgx, pgy];
  const rawA: P2 = prevCol ? [prevCol.bandAnchor.left[0], prevCol.bandAnchor.left[1]] : prevGround;
  const aPt = clampToZone(bPt, rawA, w);
  const clamped = Math.hypot(aPt[0] - rawA[0], aPt[1] - rawA[1]) > 4;

  const next = CITIES[c.i + 1];
  const outK = next ? spring(t, next.cue.left - 0.2, 0.5) : 0;
  const national = gv.zoom < 0.75;
  const isCurrent = t < (next ? next.cue.left - 0.2 : Infinity) || c.i === CITIES.length - 1;
  const drawK = national && t > c.sceneEnd ? 1 : clamp01(spring(t, c.cue.left - 0.02, 0.85));
  const opacity = national ? (isCurrent ? 0.55 : 0.24) : (isCurrent ? 0.92 * (1 - outK) : 0);
  if (opacity < 0.01) return null;

  const N = 48;
  const full: P2[] = [];
  if (clamped || !prevCol) {
    const ctrl = arcControl(aPt, bPt, 0.16);
    for (let s = 0; s <= N; s++) full.push(quadAt(aPt, ctrl, bPt, s / N));
  } else {
    const zA = (prevCol.bands[3].z0 + prevCol.bands[3].z1) / 2;
    const zB = (curCol.bands[3].z0 + curCol.bands[3].z1) / 2;
    const [apx, apy] = planePoint(gv.projection, prev.lat, prev.lng);
    const [bpx, bpy] = planePoint(gv.projection, c.lat, c.lng);
    const [ax, ay] = gv.projectPlane(apx, apy, 0);
    const [bx, by] = gv.projectPlane(bpx, bpy, 0);
    const distPlane = Math.hypot(bx - ax, by - ay) / gv.k;
    const hump = distPlane * 0.16;
    for (let s = 0; s <= N; s++) {
      const u = s / N;
      const lat = prev.lat + (c.lat - prev.lat) * u;
      const lng = prev.lng + (c.lng - prev.lng) * u;
      const z = zA + (zB - zA) * u + hump * Math.sin(Math.PI * u);
      const [x, y] = gv.toScreen3(lat, lng, z);
      full.push([x, y]);
    }
  }
  const {pts: drawn, head} = polylineHead(full, drawK);
  return {city: c, full, drawn, head, mid: full[Math.floor(N / 2)], drawK, opacity, current: isCurrent};
};

export const buildDeltaArcs = (
  t: number, gv: GroundView, columns: readonly ColumnGeom[], activeIndex: number, w: World,
): DeltaArcGeom[] => {
  const national = gv.zoom < 0.75;
  const out: DeltaArcGeom[] = [];
  for (const c of CITIES) {
    if (c.i < 1 || c.i > activeIndex) continue;
    const arc = buildDeltaArc(c, t, gv, columns, w);
    if (!arc) continue;
    if (national || arc.current) out.push(arc);
  }
  return out;
};

export const DeltaArcs: React.FC<{w: World; gv: GroundView; arcs: readonly DeltaArcGeom[]}> = ({w, gv, arcs}) => {
  const {p} = w;
  if (!arcs.length) return null;
  const u = w.px(1) * (gv.zoom < 0.75 ? 0.7 : 1);
  const core = mixHex(p.ink2, p.leftText, 0.6);
  return (
    <svg
      data-qa-ignore=""
      width={w.W}
      height={w.H}
      viewBox={`0 0 ${w.W} ${w.H}`}
      style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible'}}
    >
      {arcs.map((a) => {
        if (a.drawn.length < 2) return null;
        const d = pathOf(a.drawn);
        return (
          <g key={a.city.id} opacity={a.opacity}>
            <path d={d} fill="none" stroke={rgba(p.left, 0.14 * (1 - 0.4 * (1 - (a.current ? 1 : 0))))} strokeWidth={10 * u} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke={rgba(core, 0.9)} strokeWidth={2.6 * u} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={a.current ? `${10 * u} ${7 * u}` : undefined} />
            {a.drawK < 0.995 ? <circle cx={a.head[0]} cy={a.head[1]} r={5.5 * u} fill={p.leftText} /> : null}
            {a.current && a.drawK >= 0.995 ? (
              <circle cx={a.drawn[a.drawn.length - 1][0]} cy={a.drawn[a.drawn.length - 1][1]} r={4.5 * u} fill={p.leftText} />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};
