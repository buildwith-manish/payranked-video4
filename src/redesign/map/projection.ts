// Ground-plane 3D view for MapWorld (kit gap M3).
// The kit's `poseOf` / `planeToScreen` give the flat (pitch 0, bearing 0) camera; `flightOrientationAt` gives pitch and
// bearing on springs. Here the ground SVG is transformed by CSS `perspective(D) rotateX(pitch) rotateZ(bearing)` about
// the camera's screen anchor, and `projectPlane` evaluates the EXACT same matrix in JS for any height `z` above the
// ground (in plane units). At z = 0 the two agree to floating-point precision, so 3D slab columns stand on the map
// without drifting, while all text stays upright in a separate screen-space layer.
import {geoAlbers, type GeoConicProjection, type GeoProjection} from 'd3-geo';
import {OUTLINE_H, OUTLINE_W, fitScale, mapViewValue, planePoint, type CameraState, type Canvas, type MapViewValue, type PlaneBox} from 'ios-motion-kit';

export interface GroundPose {
  pose: CameraState;
  /** Degrees 0..60: 0 = top-down, larger = lower oblique pass (top edge tips away). */
  pitch: number;
  /** Degrees -180..180: heading rotation in the ground plane. */
  bearing: number;
  /** Screen anchor (canvas px) of the look-at point. */
  ax: number;
  ay: number;
}

export interface GroundView {
  canvas: Canvas;
  projection: GeoProjection;
  pose: CameraState;
  zoom: number;
  pitch: number;
  bearing: number;
  ax: number;
  ay: number;
  /** Screen px per plane unit at the anchor. */
  k: number;
  /** Perspective distance in screen px. */
  D: number;
  /** Plane point the camera looks at. */
  cx: number;
  cy: number;
  /** Expanded, snapped plane box used to select visible shapes (cache-friendly while panning). */
  cull: PlaneBox;
  /** Re-parameterisation factor from `scaledUsProjection` (scaled plane = plane * factor). */
  factor: number;
  /** Scaled-plane units per 1 screen px at the anchor (= factor / k). */
  unitPx: number;
  /** CSS transform for the ground SVG wrapper (origin ax ay). */
  cssTransform: string;
  /** Flat (pre-tilt) SVG viewBox in SCALED-plane units: (cx*factor, cy*factor) lands at screen (ax, ay) at k/factor px per unit. */
  viewBox: string;
  /** Numeric components of `viewBox` (for placing user-space light pools). */
  vb: {x: number; y: number; w: number; h: number};
  /** Project plane coordinates + height z (plane units along the ground normal) to upright screen px. */
  projectPlane: (px: number, py: number, z?: number) => [number, number, number];
  /** Project lat/lng + height z to upright screen px: [x, y, perspectiveScale]. */
  toScreen3: (lat: number, lng: number, z?: number) => [number, number, number];
  /** Kit-compatible MapView value (ground plane z = 0) for kit overlay helpers. */
  mapView: MapViewValue;
}

/** Same re-parameterisation as FlyMap's scaledProjection: keeps 0.1-unit path quantisation below 0.2 screen px at high zoom. */
export const scaledUsProjection = (p: GeoProjection, zoom: number): {projection: GeoProjection; factor: number} => {
  const factor = 2 ** Math.max(0, Math.ceil(zoom));
  const c = p as GeoConicProjection;
  const [tx, ty] = p.translate();
  const sp = geoAlbers().parallels(c.parallels()).rotate(c.rotate()).center(c.center()).precision(p.precision())
    .scale(p.scale() * factor).translate([tx * factor, ty * factor]);
  return {projection: sp, factor};
};

export const makeGroundView = (canvas: Canvas, projection: GeoProjection, gp: GroundPose, frame: number): GroundView => {
  const {pose, pitch, bearing, ax, ay} = gp;
  const f = fitScale(canvas);
  const k = f * pose.scale;
  const cx = OUTLINE_W / 2 + pose.x / f;
  const cy = OUTLINE_H / 2 + pose.y / f;
  const zoom = Math.log2(pose.scale);
  const p = (pitch * Math.PI) / 180;
  const b = (bearing * Math.PI) / 180;
  const cosP = Math.cos(p), sinP = Math.sin(p);
  const cosB = Math.cos(b), sinB = Math.sin(b);
  const D = Math.max(canvas.width, canvas.height) * 1.8;

  const projectPlane = (px: number, py: number, z = 0): [number, number, number] => {
    const dx = (px - cx) * k;
    const dy = (py - cy) * k;
    const rx = dx * cosB - dy * sinB;
    const ry = dx * sinB + dy * cosB;
    const x1 = rx;
    const y1 = ry * cosP - z * k * sinP;
    const z1 = ry * sinP + z * k * cosP;
    const s = D / Math.max(D * 0.35, D - z1);
    return [ax + x1 * s, ay + y1 * s, s];
  };

  const toScreen3 = (lat: number, lng: number, z = 0): [number, number, number] => {
    const [px, py] = planePoint(projection, lat, lng);
    return projectPlane(px, py, z);
  };

  // Culling box: centred on (cx, cy), large enough to cover the off-centre anchor (ax, ay) after tilt + bearing.
  // Snapped to half-view cells so selectShapes reuses its cache across dozens of frames of smooth pan.
  const reachY = 1 / Math.max(0.42, cosP);
  const hw0 = Math.max(ax, canvas.width - ax) / k;
  const hh0 = (Math.max(ay, canvas.height - ay) / k) * reachY;
  const rad = Math.hypot(hw0, hh0);
  const hw = Math.max(hw0 * 1.3, rad * Math.abs(sinB) + hw0 * Math.abs(cosB));
  const hh = Math.max(hh0 * 1.25, rad * Math.abs(cosB) * 0.75 + hh0 * 0.5);
  const gx = Math.max(hw * 0.5, 1e-6), gy = Math.max(hh * 0.5, 1e-6);
  const cull: PlaneBox = {
    x0: Math.floor((cx - hw) / gx) * gx,
    y0: Math.floor((cy - hh) / gy) * gy,
    x1: (Math.floor((cx + hw) / gx) + 1) * gx,
    y1: (Math.floor((cy + hh) / gy) + 1) * gy,
  };

  const factor = 2 ** Math.max(0, Math.ceil(zoom));
  const unitPx = factor / k;
  const vb = {x: cx * factor - ax * unitPx, y: cy * factor - ay * unitPx, w: canvas.width * unitPx, h: canvas.height * unitPx};

  const base = mapViewValue(canvas, projection, pose, frame);
  const mapView: MapViewValue = {
    ...base,
    view: cull,
    toScreen: (lat, lng) => {
      const [x, y] = toScreen3(lat, lng, 0);
      return [x, y];
    },
  };

  return {
    canvas, projection, pose, zoom, pitch, bearing, ax, ay, k, D, cx, cy, cull,
    factor, unitPx, vb,
    cssTransform: `perspective(${D}px) rotateX(${pitch}deg) rotate(${bearing}deg)`,
    viewBox: `${vb.x} ${vb.y} ${vb.w} ${vb.h}`,
    projectPlane,
    toScreen3,
    mapView,
  };
};

/**
 * ONE shared dollar scale across all ten cities at every frame: plane units of height per dollar of monthly gross.
 * Zoom compensation (`2^(-0.45 * zoom)`) is a single global scalar — every city reads it identically, so relative band
 * and column heights are exact everywhere. Net on-screen height grows gently with zoom (`~2^(0.55 * zoom)` before tilt),
 * keeping #10 at ~24 % of 4K frame height and #1 at ~50 % (squeeze escalation) without any column leaving the frame.
 */
export const unitsPerDollar = (zoom: number): number => 0.02 * 2 ** (-0.45 * Math.max(-0.5, zoom));

/** Slab footprint half-width in plane units on the same shared scale. */
export const slabHalfWidth = (zoom: number): number => 700 * unitsPerDollar(zoom);

/** Escalation 0 (#10 Atlanta) → 1 (#1 Washington): tightens framing, cools the light, dims the green halo. */
export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
export const smoothstep = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
