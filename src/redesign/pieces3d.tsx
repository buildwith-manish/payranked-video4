// 3D pieces for the redesign: a real perspective camera (pure function of its pose), boxes shaded by ONE key light, a matte surface,
// a soft contact shadow, a faint reflection and per-box depth of field. World units are cm: x along the row, y into the scene, z up.
import React from 'react';
import {mixHex, rgba, type World} from './tokens';

export type V3 = [number, number, number];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mulV = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => mulV(a, 1 / Math.hypot(a[0], a[1], a[2]));
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
export const lerpV = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

/** The one key light: direction TO the light (upper left, in front). Every face, shadow and numeral is lit from here. */
export const KEY_LIGHT: V3 = norm([-0.6, -0.5, 0.8]);

export interface Cam {pos: V3; aim: V3; fov: number}
export const lerpCam = (a: Cam, b: Cam, k: number): Cam => ({pos: lerpV(a.pos, b.pos, k), aim: lerpV(a.aim, b.aim, k), fov: mix(a.fov, b.fov, k)});

/** Aim of a camera at `pos` looking at `aim`, pitched up by `deg` (a tilt). */
export const pitched = (pos: V3, aim: V3, deg: number): V3 => {
  const d = sub(aim, pos);
  const len = Math.hypot(d[0], d[1], d[2]);
  const f = norm(d);
  const r = norm(cross(f, [0, 0, 1]));
  const u = cross(r, f);
  const a = (deg * Math.PI) / 180;
  return add(pos, mulV(add(mulV(f, Math.cos(a)), mulV(u, Math.sin(a))), len));
};

/** A 2D similarity applied after projection (a lens shift and zoom), so one fit places the settled pose and every other pose shares it. */
export interface Fit {sc: number; ox: number; oy: number}
export const NO_FIT: Fit = {sc: 1, ox: 0, oy: 0};
export type Project = (P: V3) => {x: number; y: number; z: number};

export const makeProject = (cam: Cam, W: number, H: number, fit: Fit = NO_FIT): Project => {
  const f = norm(sub(cam.aim, cam.pos));
  const r = norm(cross(f, [0, 0, 1]));
  const u = cross(r, f);
  const F = H / 2 / Math.tan((cam.fov * Math.PI) / 360);
  return (P) => {
    const d = sub(P, cam.pos);
    const z = dot(d, f);
    const x = W / 2 + (dot(d, r) / z) * F;
    const y = H / 2 - (dot(d, u) / z) * F;
    return {x: x * fit.sc + fit.ox, y: y * fit.sc + fit.oy, z};
  };
};

/** Fit that scales and centres the projected points into `region` (screen px), without distortion. */
export const fitToRegion = (project: Project, points: V3[], region: {x: number; y: number; w: number; h: number}): Fit => {
  const q = points.map(project);
  const x0 = Math.min(...q.map((a) => a.x));
  const x1 = Math.max(...q.map((a) => a.x));
  const y0 = Math.min(...q.map((a) => a.y));
  const y1 = Math.max(...q.map((a) => a.y));
  const sc = Math.min(region.w / (x1 - x0), region.h / (y1 - y0));
  return {sc, ox: region.x + (region.w - (x1 - x0) * sc) / 2 - x0 * sc, oy: region.y + (region.h - (y1 - y0) * sc) / 2 - y0 * sc};
};

export interface BoxSpec {
  id: string;
  x0: number; x1: number; y0: number; y1: number;
  /** Height in cm. */
  h: number;
  /** Current colour (already mixed from neutral to its band colour). */
  color: string;
  /** Depth-of-field blur in screen px (0 = in focus). */
  blur?: number;
  opacity?: number;
}

/** x extents of a row of values along x: width proportional to value, `rowLen` cm in total, `gap` cm between. */
export const layoutRow = (values: readonly number[], rowLen: number, gap: number, x = 0): Array<{x0: number; x1: number}> => {
  const sum = values.reduce((a, b) => a + b, 0);
  let cx = x;
  return values.map((v) => {
    const w = (v / sum) * rowLen;
    const r = {x0: cx, x1: cx + w};
    cx += w + gap;
    return r;
  });
};

const shade = (col: string, w: World, t: number): string => mixHex(mixHex(col, w.p.deep, 0.62), mixHex(col, w.p.ink, 0.34), clamp01(t / 0.95));

interface Face {name: string; n: V3; pts: V3[]}
const facesOf = (b: BoxSpec): Face[] => [
  {name: 'front', n: [0, -1, 0], pts: [[b.x0, b.y0, 0], [b.x1, b.y0, 0], [b.x1, b.y0, b.h], [b.x0, b.y0, b.h]]},
  {name: 'back', n: [0, 1, 0], pts: [[b.x1, b.y1, 0], [b.x0, b.y1, 0], [b.x0, b.y1, b.h], [b.x1, b.y1, b.h]]},
  {name: 'left', n: [-1, 0, 0], pts: [[b.x0, b.y1, 0], [b.x0, b.y0, 0], [b.x0, b.y0, b.h], [b.x0, b.y1, b.h]]},
  {name: 'right', n: [1, 0, 0], pts: [[b.x1, b.y0, 0], [b.x1, b.y1, 0], [b.x1, b.y1, b.h], [b.x1, b.y0, b.h]]},
  {name: 'top', n: [0, 0, 1], pts: [[b.x0, b.y0, b.h], [b.x1, b.y0, b.h], [b.x1, b.y1, b.h], [b.x0, b.y1, b.h]]},
];
const centre = (pts: V3[]): V3 => mulV(pts.reduce((a, q) => add(a, q), [0, 0, 0] as V3), 1 / pts.length);

export const boxDepth = (cam: Cam, b: BoxSpec): number => {
  const c: V3 = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.h / 2];
  return Math.hypot(...sub(c, cam.pos));
};

/** Depth-of-field blur (screen px) from a box's distance against the focus distance. Near and far soften, the focus plane is sharp. */
export const dofBlur = (cam: Cam, b: BoxSpec, focusDist: number, maxPx: number): number => Math.min(maxPx, (Math.abs(boxDepth(cam, b) - focusDist) / focusDist) * 9 * maxPx);

/**
 * The same measure for flat rows: blur grows with a row's distance from the focus plane, clamped at `maxPx`. `dist` is 1 on the
 * focus plane and 0 at the far edge, so a row that is not being talked about defocuses instead of fading out.
 */
export const dofBlur2d = (dist: number, focus = 1, maxPxPx = 5): number => Math.min(maxPxPx, (Math.abs(dist - focus) / Math.max(focus, 1e-6)) * maxPxPx);

/**
 * The surface with its boxes: a dark matte floor fading into the far distance, one light pool, then each box with a soft cast shadow,
 * a tight contact shadow, a faint reflection of its side faces, and faces shaded by the key light. Draws far boxes first.
 */
export const SlabStage: React.FC<{w: World; cam: Cam; fit: Fit; boxes: BoxSpec[]; floor: {x0: number; x1: number; y0: number; y1: number}; pool?: V3; unitPx: number; floorOpacity?: number}> = ({w, cam, fit, boxes, floor, pool, unitPx, floorOpacity = 1}) => {
  const {p} = w;
  const P = makeProject(cam, w.W, w.H, fit);
  const poly = (pts: V3[]): string => pts.map((q) => { const a = P(q); return `${a.x.toFixed(1)},${a.y.toFixed(1)}`; }).join(' ');
  const order = [...boxes].sort((a, b) => boxDepth(cam, b) - boxDepth(cam, a)); // far first
  const ell = (c: V3, rx: number, ry: number): V3[] => Array.from({length: 40}, (_, i) => [c[0] + Math.cos((i / 40) * 2 * Math.PI) * rx, c[1] + Math.sin((i / 40) * 2 * Math.PI) * ry, 0] as V3);
  const qb = (b: BoxSpec): number => ((b.blur ?? 0) > 0.3 ? Math.max(1, Math.round((b.blur ?? 0) * 2)) : 0); // blur in half-px steps
  const blurs = [...new Set(order.map(qb).filter((q) => q > 0))];
  const castShift: V3 = [-KEY_LIGHT[0] / KEY_LIGHT[2], -KEY_LIGHT[1] / KEY_LIGHT[2], 0];
  return (
    <svg width={w.W} height={w.H} viewBox={`0 0 ${w.W} ${w.H}`} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="r3-surf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.floor} stopOpacity="0" />
          <stop offset="0.35" stopColor={mixHex(p.floor, p.base, 0.35)} stopOpacity="0.95" />
          <stop offset="1" stopColor={mixHex(p.floor, p.deep, 0.6)} stopOpacity="1" />
        </linearGradient>
        <linearGradient id="r3-mfade" gradientUnits="userSpaceOnUse" x1="0" y1={w.H * 0.42} x2="0" y2={w.H * 0.62}>
          <stop offset="0" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask id="r3-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={w.W} height={w.H}>
          <rect x="0" y="0" width={w.W} height={w.H} fill="url(#r3-mfade)" />
        </mask>
        <radialGradient id="r3-pool" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={rgba(p.lift, 0.55)} />
          <stop offset="1" stopColor={rgba(p.lift, 0)} />
        </radialGradient>
        {order.map((b) => (
          <React.Fragment key={b.id}>
            <linearGradient id={`r3-rf-${b.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={b.color} stopOpacity="0.28" />
              <stop offset="1" stopColor={b.color} stopOpacity="0" />
            </linearGradient>
            {facesOf(b).map((f) => {
              const t = Math.max(0, dot(f.n, KEY_LIGHT));
              return (
                <linearGradient key={f.name} id={`r3-${b.id}-${f.name}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor={shade(b.color, w, 0.12 + 0.88 * t + 0.07)} />
                  <stop offset="1" stopColor={shade(b.color, w, 0.12 + 0.88 * t - 0.07)} />
                </linearGradient>
              );
            })}
          </React.Fragment>
        ))}
        {blurs.map((q) => (
          <filter key={q} id={`r3-blur-${q}`} filterUnits="userSpaceOnUse" x={0} y={0} width={w.W} height={w.H}>
            <feGaussianBlur stdDeviation={q / 2} />
          </filter>
        ))}
      </defs>
      <g mask="url(#r3-mask)">
      <polygon points={poly([[floor.x0, floor.y0, 0], [floor.x1, floor.y0, 0], [floor.x1, floor.y1, 0], [floor.x0, floor.y1, 0]])} fill="url(#r3-surf)" opacity={floorOpacity} />
      {pool ? <polygon points={poly(ell(pool, (floor.x1 - floor.x0) * 0.32, (floor.y1 - floor.y0) * 0.22))} fill="url(#r3-pool)" opacity={floorOpacity} /> : null}
      </g>
      {order.map((b) => {
        const foot: V3[] = [[b.x0, b.y0, 0], [b.x1, b.y0, 0], [b.x1, b.y1, 0], [b.x0, b.y1, 0]];
        const cast = foot.map((q) => add(q, mulV(castShift, b.h * 0.8)));
        const contact: V3[] = [[b.x0 - 0.4, b.y0 - 0.4, 0], [b.x1 + 0.4, b.y0 - 0.4, 0], [b.x1 + 0.4, b.y1 + 0.4, 0], [b.x0 - 0.4, b.y1 + 0.4, 0]];
        const mirrored = (f: Face): V3[] => f.pts.map((q) => [q[0], q[1], -q[2] * 0.9] as V3);
        const visible = facesOf(b).filter((f) => dot(f.n, sub(cam.pos, centre(f.pts))) > 0);
        return (
          <g key={b.id} opacity={b.opacity ?? 1} filter={qb(b) > 0 ? `url(#r3-blur-${qb(b)})` : undefined}>
            <polygon points={poly(cast)} fill={rgba(p.deep, 0.55)} style={boxDepth(cam, b) < 170 ? {filter: `blur(${unitPx * 13}px)`} : undefined} />
            <polygon points={poly(contact)} fill={rgba(p.deep, 0.75)} style={boxDepth(cam, b) < 170 ? {filter: `blur(${unitPx * 4}px)`} : undefined} />
            {visible.filter((f) => f.name !== 'top').map((f) => <polygon key={`m-${f.name}`} points={poly(mirrored(f))} fill={`url(#r3-rf-${b.id})`} />)}
            {visible.map((f) => (
              <polygon key={f.name} points={poly(f.pts)} fill={`url(#r3-${b.id}-${f.name})`} stroke={f.name === 'top' ? rgba(p.ink, 0.35) : undefined} strokeWidth={f.name === 'top' ? unitPx * 1.5 : undefined} strokeLinejoin="round" />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
