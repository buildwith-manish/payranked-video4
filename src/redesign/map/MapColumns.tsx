// Flat PAY RINGS lying on the ground plane around each city pin (replaces the old stacked 3D slabs). Every vertex goes through
// `gv.projectPlane(px, py, 0)` — the exact same matrix as the CSS ground SVG — so rings sit squarely on their pins at any pitch and
// bearing. Ring size = gross monthly income (one shared scale); arc angle = share of gross: rent, daycare, tax, then the green
// money-left arc that closes the ring at 12 o'clock. No CSS box-shadow / text-shadow glow (layout-lint effect budget <= 2): the
// green halo is an SVG radial gradient. iOS-GLASS look (no backdrop-filter, theme tokens only): frosted pane + translucent key-lit band
// fills along `w.lit` + specular rim, so the map reads through the ring. Kept under the old file name so MapWorld / MapCallouts imports stay valid.
import React from 'react';
import type {P2} from 'ios-motion-kit';
import {mixHex, rgba, type World} from '../tokens';
import type {Band} from './cities';
import {RING_GAP, type BandGeom, type ColumnGeom} from './columnGeometry';
import {clamp01, type GroundView} from './projection';

export interface MapColumnsProps {
  w: World;
  gv: GroundView;
  columns: readonly ColumnGeom[];
  /** 0 (#10) → 1 (#1): dims the green money-left halo as the squeeze tightens. */
  escalation: number;
}

const poly = (pts: P2[]): string => pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

const ringPoint = (gv: GroundView, col: ColumnGeom, r: number, ang: number): P2 => {
  const [x, y] = gv.projectPlane(col.px + r * Math.cos(ang), col.py + r * Math.sin(ang), 0);
  return [x, y];
};

/** Annular sector between angles [a0, a1] (radians) as one projected polygon. */
const sector = (gv: GroundView, col: ColumnGeom, a0: number, a1: number): P2[] => {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.07));
  const outer: P2[] = [];
  const inner: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    outer.push(ringPoint(gv, col, col.R, a));
    inner.push(ringPoint(gv, col, col.r0, a));
  }
  return [...outer, ...inner.reverse()];
};

const bandSector = (gv: GroundView, col: ColumnGeom, b: BandGeom): P2[] | null => {
  const span = b.a1 - b.a0 - RING_GAP;
  if (span <= 0.002 || b.k <= 0.004) return null;
  const s0 = b.a0 + RING_GAP / 2;
  return sector(gv, col, s0, s0 + span * b.k);
};

const RingGlyph: React.FC<{w: World; gv: GroundView; col: ColumnGeom; escalation: number}> = ({w, gv, col, escalation}) => {
  const {p} = w;
  const u = w.px(1) * (gv.zoom < 0.8 ? 0.75 : 1);
  const leftBand = col.bands[3];
  const leftK = clamp01(leftBand.k);
  const screenW = col.rect ? col.rect.w : 160;
  // Halo scales with the green arc's share, so DC's $316 sliver glows small and Atlanta's wide arc glows wide.
  const leftShare = clamp01((leftBand.a1 - leftBand.a0) / (Math.PI * 2));
  const haloAlpha = (col.active ? 0.34 : 0.14) * (1 - 0.55 * escalation) * leftK * col.opacity;
  const haloR = screenW * (0.22 + 0.9 * Math.sqrt(leftShare));
  const desat = col.active ? 0 : 0.14;

  // Key-light direction in objectBoundingBox space (CSS-style angle: 0deg = up). Start stop = lit side.
  const th = (w.lit * Math.PI) / 180;
  const gx = Math.sin(th) * 0.5;
  const gy = -Math.cos(th) * 0.5;
  const gid = col.city.id;
  const litDir = {x1: 0.5 - gx, y1: 0.5 - gy, x2: 0.5 + gx, y2: 0.5 + gy};
  const rect = col.rect ?? {x: 0, y: 0, w: 160, h: 160};
  const rimDir = {
    x1: rect.x + rect.w * (0.5 - gx), y1: rect.y + rect.h * (0.5 - gy),
    x2: rect.x + rect.w * (0.5 + gx), y2: rect.y + rect.h * (0.5 + gy),
  };
  const glassA = col.active ? 1 : 0.8;
  const shownK = Math.max(...col.bands.map((b) => clamp01(b.k)));

  const track = sector(gv, col, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 - 0.0001);
  // Full disc (outer circle only) so the hole around the pin is matte too.
  const base: P2[] = Array.from({length: 40}, (_, i) => ringPoint(gv, col, col.R * 1.04, (i / 40) * Math.PI * 2));

  return (
    <g opacity={col.opacity}>
      {/* matte disc under the ring so county hairlines never cut through it, then a faint full-circle track */}
      <defs>
        {/* frosted pane under the ring: lit side lifts, far side sinks (map still reads through) */}
        <linearGradient id={`mw-frost-${gid}`} gradientUnits="userSpaceOnUse" {...rimDir}>
          <stop offset="0" stopColor={rgba(p.lift, 0.5)} />
          <stop offset="1" stopColor={rgba(p.deep, 0.5)} />
        </linearGradient>
        {/* specular rim: bright on the lit edge, fading across, faint kick on the far edge */}
        <linearGradient id={`mw-rim-${gid}`} gradientUnits="userSpaceOnUse" {...rimDir}>
          <stop offset="0" stopColor={rgba(p.ink, 0.95)} />
          <stop offset="0.45" stopColor={rgba(p.ink, 0.16)} />
          <stop offset="1" stopColor={rgba(p.ink, 0.38)} />
        </linearGradient>
        {col.bands.map((band) => {
          const c = p[band.band as Band];
          return (
            <linearGradient key={band.band} id={`mw-glass-${gid}-${band.band}`} {...litDir}>
              <stop offset="0" stopColor={mixHex(c, p.ink, 0.42)} stopOpacity={0.82} />
              <stop offset="0.55" stopColor={c} stopOpacity={0.6} />
              <stop offset="1" stopColor={mixHex(c, p.deep, 0.3)} stopOpacity={0.5} />
            </linearGradient>
          );
        })}
      </defs>
      <polygon points={poly(base)} fill={`url(#mw-frost-${gid})`} />
      <polygon points={poly(track)} fill={rgba(p.ink, col.active ? 0.07 : 0.04)} stroke={rgba(p.ink, col.active ? 0.2 : 0.1)} strokeWidth={1 * u} strokeLinejoin="round" />
      {leftK > 0.02 && haloAlpha > 0.005 ? (
        <ellipse
          cx={col.bandAnchor.left[0]}
          cy={col.bandAnchor.left[1]}
          rx={haloR}
          ry={haloR * 0.72}
          fill="url(#mw-left-halo)"
          opacity={haloAlpha}
        />
      ) : null}
      {col.bands.filter((band) => band.band !== 'tax').map((band) => {
        const pts = bandSector(gv, col, band);
        if (!pts) return null;
        const isLeft = band.band === 'left';
        return (
          <polygon
            key={band.band}
            points={poly(pts)}
            fill={`url(#mw-glass-${gid}-${band.band})`}
            fillOpacity={glassA * (1 - desat)}
            stroke={isLeft && col.active ? rgba(p.leftText, 0.75) : rgba(p.ink, col.active ? 0.26 : 0.14)}
            strokeWidth={(isLeft && col.active ? 1.6 : 0.9) * u}
            strokeLinejoin="round"
          />
        );
      })}
      {shownK > 0.05 ? (
        <g opacity={shownK * (col.active ? 1 : 0.6)} fill="none" strokeLinejoin="round">
          <polygon points={poly(Array.from({length: 72}, (_, i) => ringPoint(gv, col, col.R, (i / 72) * Math.PI * 2)))} stroke={`url(#mw-rim-${gid})`} strokeWidth={1.5 * u} />
          <polygon points={poly(Array.from({length: 72}, (_, i) => ringPoint(gv, col, col.r0, (i / 72) * Math.PI * 2)))} stroke={`url(#mw-rim-${gid})`} strokeWidth={1 * u} opacity={0.6} />
        </g>
      ) : null}
    </g>
  );
};

export const MapColumns: React.FC<MapColumnsProps> = ({w, gv, columns, escalation}) => {
  const {p} = w;
  if (!columns.length) return null;
  return (
    <svg
      data-qa-ignore=""
      width={w.W}
      height={w.H}
      viewBox={`0 0 ${w.W} ${w.H}`}
      style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible'}}
    >
      <defs>
        <radialGradient id="mw-left-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={rgba(p.left, 0.85)} />
          <stop offset="0.45" stopColor={rgba(p.left, 0.32)} />
          <stop offset="1" stopColor={rgba(p.left, 0)} />
        </radialGradient>
      </defs>
      {columns.map((col) => (
        <RingGlyph key={col.city.id} w={w} gv={gv} col={col} escalation={escalation} />
      ))}
    </svg>
  );
};
