// 3D stacked slab columns standing on the ground plane. Every corner goes through `gv.projectPlane(px, py, z)` — the
// exact same matrix as the CSS ground SVG — so slabs stand squarely on their city pins at any pitch and bearing.
// Faces are culled against the true perspective eye point and shaded from the world's single key light (top-left).
// No CSS box-shadow / text-shadow glow (keeps layout-lint effect budget at <= 2); halos are SVG radial gradients.
import React from 'react';
import type {P2} from 'ios-motion-kit';
import {mixHex, rgba, type World} from '../tokens';
import type {Band} from './cities';
import type {ColumnGeom} from './columnGeometry';
import {clamp01, type GroundView} from './projection';

export interface MapColumnsProps {
  w: World;
  gv: GroundView;
  columns: readonly ColumnGeom[];
  /** 0 (#10) → 1 (#1): dims the green money-left halo as the squeeze tightens. */
  escalation: number;
}

const poly = (pts: P2[]): string => pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

const ColumnPrism: React.FC<{w: World; gv: GroundView; col: ColumnGeom; escalation: number}> = ({w, gv, col, escalation}) => {
  const {p} = w;
  const {px, py, halfW} = col;
  const b = (gv.bearing * Math.PI) / 180;
  const pr = (gv.pitch * Math.PI) / 180;
  const cosB = Math.cos(b), sinB = Math.sin(b);
  const eyeRy = gv.D * Math.sin(pr);
  const hwS = halfW * gv.k;
  const u = w.px(1) * (gv.zoom < 0.8 ? 0.75 : 1);

  // Cast shadow on the ground plane, thrown away from the top-left key light (+x, +y on screen, rotated by -bearing).
  const reach = col.topZ * 0.34;
  const sdx = (0.7071 * cosB + 0.7071 * sinB) * reach;
  const sdy = (-0.7071 * sinB + 0.7071 * cosB) * reach;
  const shadowPts: P2[] = [
    [px - halfW, py - halfW], [px + halfW, py - halfW],
    [px + halfW + sdx, py - halfW + sdy], [px - halfW + sdx, py - halfW + sdy],
  ].map(([x, y]) => {
    const [sx, sy] = gv.projectPlane(x, y, 0);
    return [sx, sy] as P2;
  });
  const basePts: P2[] = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sy]) => {
    const [x, y] = gv.projectPlane(px + sx * halfW, py + sy * halfW, 0);
    return [x, y] as P2;
  });

  const leftBand = col.bands[3];
  const leftK = clamp01(leftBand.k);
  const haloAlpha = (col.active ? 0.32 : 0.14) * (1 - 0.6 * escalation) * leftK * col.opacity;
  const colScreenW = col.rect ? col.rect.w : 160;
  const greenScreenH = Math.max(28, (leftBand.z1 - leftBand.z0) * gv.k * Math.sin(pr) * 1.2);

  return (
    <g opacity={col.opacity}>
      <polygon points={poly(shadowPts)} fill={rgba(p.deep, 0.26)} />
      <polygon points={poly(basePts)} fill={rgba(p.deep, 0.38)} />
      {leftK > 0.02 && haloAlpha > 0.005 ? (
        <ellipse
          cx={col.bandAnchor.left[0]}
          cy={col.bandAnchor.left[1]}
          rx={colScreenW * 1.15 + 40 * u}
          ry={greenScreenH * 1.7 + 44 * u}
          fill="url(#mw-left-halo)"
          opacity={haloAlpha}
        />
      ) : null}
      {col.bands.map((band) => {
        if (band.z1 - band.z0 < 1e-4) return null;
        const base = p[band.band as Band];
        // Hue-soften inactive columns toward neutral violet-grey (never dark p.lift, which turned coral muddy brown).
        const desat = col.active ? 0 : 0.14;
        const cAt = (sx: number, sy: number, z: number): P2 => {
          const [x, y] = gv.projectPlane(px + sx * halfW, py + sy * halfW, z);
          return [x, y];
        };
        const b00 = cAt(-1, -1, band.z0), b10 = cAt(1, -1, band.z0), b11 = cAt(1, 1, band.z0), b01 = cAt(-1, 1, band.z0);
        const t00 = cAt(-1, -1, band.z1), t10 = cAt(1, -1, band.z1), t11 = cAt(1, 1, band.z1), t01 = cAt(-1, 1, band.z1);

        type Face = {ry: number; pts: P2[]; nx: number; ny: number};
        const faces: Face[] = [];
        if (eyeRy * sinB - hwS > 0) faces.push({ry: hwS * sinB, pts: [b10, b11, t11, t10], nx: cosB, ny: sinB});
        if (-eyeRy * sinB - hwS > 0) faces.push({ry: -hwS * sinB, pts: [b01, b00, t00, t01], nx: -cosB, ny: -sinB});
        if (eyeRy * cosB - hwS > 0) faces.push({ry: hwS * cosB, pts: [b11, b01, t01, t11], nx: -sinB, ny: cosB});
        if (-eyeRy * cosB - hwS > 0) faces.push({ry: -hwS * cosB, pts: [b00, b10, t10, t00], nx: sinB, ny: -cosB});
        faces.sort((a, f) => a.ry - f.ry);

        const topLift = band.band === 'left' ? 0.26 : band.band === 'tax' ? 0.04 : 0.12;
        const topColor = mixHex(mixHex(base, p.ink, topLift), p.tax, desat);
        return (
          <g key={band.band}>
            {faces.map((f, fi) => {
              // Key light from screen top-left (lightDir 315 deg).
              const dot = f.nx * -0.7071 + f.ny * -0.7071;
              const lit = 0.5 + 0.5 * dot;
              const side = mixHex(mixHex(mixHex(base, p.deep, 0.28 - 0.22 * lit), p.ink, 0.09 * lit), p.tax, desat);
              return (
                <polygon
                  key={fi}
                  points={poly(f.pts)}
                  fill={side}
                  stroke={rgba(mixHex(base, p.ink, 0.2), col.active ? 0.28 : 0.16)}
                  strokeWidth={0.9 * u}
                  strokeLinejoin="round"
                />
              );
            })}
            <polygon
              points={poly([t00, t10, t11, t01])}
              fill={topColor}
              stroke={band.band === 'left' && col.active ? rgba(p.leftText, 0.85) : rgba(p.ink, col.active ? 0.32 : 0.18)}
              strokeWidth={(band.band === 'left' && col.active ? 2 : 1.1) * u}
              strokeLinejoin="round"
            />
          </g>
        );
      })}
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
        <ColumnPrism key={col.city.id} w={w} gv={gv} col={col} escalation={escalation} />
      ))}
    </svg>
  );
};
