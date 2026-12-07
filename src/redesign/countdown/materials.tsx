// Materials under ONE key light (`lookOf(theme)` = 315 deg): opaque lit peeling bills, and the green remainder core in
// either `liquid` (kit liquidStyle, <=1 per frame, strength-tuned so the warm fringe never reads as coral loss) or `opaque`
// (key-lit mint body + specular rim + inner far-side shadow, zero backdrop-filter). Rail uses `card` (or matte), short delta
// tags use `pill` (or matte). Glass is NEVER placed inside an ancestor with opacity < 1 or a CSS filter.
import React from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {Glass, MotionBlur, glassStyle, liquidStyle, lookOf} from 'ios-motion-kit';
import type {CountdownCore, CountdownPerfTier} from '../../flags';
import {mixHex, rgba, type World} from '../tokens';
import type {PeelPose} from './choreo';
import type {BoxRect, PeelKey} from './layout';

/**
 * LiquidOptions.strength (0..1) scales the conic rim + both chroma fringes together. `Glass.tsx` does not forward `strength`
 * (kit gap C1), so the core calls `liquidStyle` directly. 0.55 keeps midnight's amber `semantic.warning` fringe subtle next
 * to the green remainder; verified against the Phase A 4K stills.
 */
export const LIQUID_STRENGTH = 0.55;

export type CoreMaterial = 'liquid' | 'opaque' | 'card' | 'matte';

export interface SurfacePlan {
  core: CoreMaterial;
  rail: 'card' | 'matte';
  pill: 'pill' | 'matte';
  liquidCount: number;
}

/**
 * Pure surface selection: normal playback uses `core`; perf harness overrides all three together on the same frame.
 * Default 'card' core pairs with a matte delta tag (= the measured `card` tier, +368.2 ms net over `none` in run 47845794025;
 * adding the `pill` tag cost +712.6 ms more). Default 'liquid' / 'opaque' keep the Phase A `pill` tag for A/B parity.
 */
export const surfacePlan = (core: CountdownCore, perf?: CountdownPerfTier): SurfacePlan => {
  if (perf === 'none') return {core: 'matte', rail: 'matte', pill: 'matte', liquidCount: 0};
  if (perf === 'card') return {core: 'card', rail: 'card', pill: 'matte', liquidCount: 0};
  if (perf === 'pill') return {core: 'card', rail: 'card', pill: 'pill', liquidCount: 0};
  if (perf === 'liquid') return {core: 'liquid', rail: 'card', pill: 'pill', liquidCount: 1};
  return {core, rail: 'card', pill: core === 'card' ? 'matte' : 'pill', liquidCount: core === 'liquid' ? 1 : 0};
};

const r3 = (n: number): number => Math.round(n * 1000) / 1000;

const castShadow = (w: World, distDesign: number, blurDesign: number, alpha: number): string => {
  const look = lookOf(w.theme);
  const d = w.px(distDesign);
  const r = Math.min(1, Math.max(0, 1 / Math.tan((Math.max(1, look.lightDir.elevationDeg) * Math.PI) / 180))) * 0.5;
  const a = (look.lightDir.angleDeg * Math.PI) / 180;
  const x = -Math.sin(a) * d * r;
  const y = d * (1 + Math.cos(a) * r);
  return `${r3(x)}px ${r3(y)}px ${r3(w.px(blurDesign))}px ${rgba(w.p.deep, alpha)}`;
};

export const bandColor = (w: World, key: PeelKey | 'left'): string =>
  key === 'rent' ? w.p.rent : key === 'daycare' ? w.p.daycare : key === 'tax' ? w.p.tax : w.p.left;

export const bandTextColor = (w: World, key: PeelKey | 'left'): string =>
  key === 'rent' ? w.p.rentText : key === 'daycare' ? w.p.daycareText : key === 'tax' ? w.p.taxText : w.p.leftText;

/** Opaque key-lit body: brighter toward 315 deg, deeper away from it, crisp lit hairline + dark far-side thickness lip. */
export const opaqueLitSurface = (w: World, base: string, radius: number, lift = 0): CSSProperties => ({
  borderRadius: radius,
  background: `linear-gradient(${w.lit}deg, ${mixHex(base, w.p.ink, 0.34 + lift * 0.1)} 0%, ${base} 44%, ${mixHex(base, w.p.deep, 0.38)} 100%)`,
  boxShadow: [
    `inset ${r3(w.px(1))}px ${r3(w.px(1.2))}px 0 ${rgba(w.p.ink, 0.34)}`,
    `inset ${r3(-w.px(1.2))}px ${r3(-w.px(3))}px 0 ${mixHex(base, w.p.deep, 0.52)}`,
    castShadow(w, 10 + lift * 14, 18 + lift * 18, 0.5),
    castShadow(w, 2 + lift * 3, 4 + lift * 4, 0.65),
  ].join(', '),
});

/** Thin specular ring (same mask-composite ring technique as kit glass) for the opaque core; colours from theme tokens only. */
const specularRing = (w: World, widthDesign: number, peak: number): CSSProperties => ({
  position: 'absolute',
  inset: 0,
  borderRadius: 'inherit',
  padding: w.px(widthDesign),
  pointerEvents: 'none',
  background: `linear-gradient(${w.lit}deg, ${rgba(w.p.ink, peak)} 0%, ${rgba(w.p.ink, peak * 0.35)} 42%, ${rgba(w.p.ink, 0.04)} 100%)`,
  WebkitMask: `linear-gradient(${w.p.deep} 0 0) content-box, linear-gradient(${w.p.deep} 0 0)`,
  WebkitMaskComposite: 'xor',
  maskComposite: 'exclude',
});

export interface RemainderCoreProps {
  w: World;
  rect: Required<BoxRect>;
  material: CoreMaterial;
  /** 0..1 landing edge sweep; 1 = finished (no sweep layer drawn). */
  sweep?: number;
  /** While upper bills still sit on the core, only its bottom corners are fully rounded. */
  joined?: boolean;
  safeName?: string;
}

export const RemainderCore: React.FC<RemainderCoreProps> = ({w, rect, material, sweep = 1, joined = false, safeName}) => {
  const look = lookOf(w.theme);
  const rad = Math.max(w.px(4), Math.min(rect.radius, rect.height * 0.45));
  const topRad = joined ? Math.min(rad, w.px(6)) : rad;
  const radii = `${topRad}px ${topRad}px ${rad}px ${rad}px`;
  const box: CSSProperties = {
    position: 'absolute',
    left: r3(rect.x),
    top: r3(rect.y),
    width: Math.max(w.px(6), r3(rect.width)),
    height: Math.max(w.px(6), r3(rect.height)),
    borderRadius: radii,
    overflow: 'hidden',
  };
  const position = {x: (rect.x + rect.width / 2) / w.W, y: (rect.y + rect.height / 2) / w.H};
  // Identical key-lit mint body over `card` and `liquid` fills so the remainder reads GREEN (not slate) while liquid still
  // blurs/refracts the pool + low history bars behind it, and perf compares tier cost on the same paint.
  const mintWash = `linear-gradient(${w.lit}deg, ${rgba(mixHex(w.p.left, w.p.ink, 0.14), 0.52)} 0%, ${rgba(w.p.left, 0.34)} 46%, ${rgba(mixHex(w.p.left, w.p.deep, 0.28), 0.3)} 100%)`;

  let surface: CSSProperties;
  let under: CSSProperties[] = [];
  let rim: CSSProperties;
  if (material === 'liquid') {
    const lq = liquidStyle(w.theme, rad, {lightAngle: look.lightDir.angleDeg, position, strength: LIQUID_STRENGTH});
    surface = {...lq.surface, borderRadius: radii, background: [mintWash, lq.surface.background].filter(Boolean).join(', ')};
    under = lq.under;
    rim = lq.rim;
  } else if (material === 'card') {
    const g = glassStyle(w.theme, 'card', rad);
    surface = {...g.surface, borderRadius: radii, background: [mintWash, g.surface.background].filter(Boolean).join(', ')};
    rim = g.rim;
  } else if (material === 'opaque') {
    surface = {
      ...opaqueLitSurface(w, w.p.left, rad),
      borderRadius: radii,
      boxShadow: [
        `inset ${r3(w.px(2))}px ${r3(w.px(2))}px ${r3(w.px(3))}px ${r3(-w.px(1))} ${rgba(w.p.ink, 0.5)}`,
        `inset ${r3(-w.px(8))}px ${r3(-w.px(10))}px ${r3(w.px(22))}px ${r3(-w.px(6))} ${rgba(w.p.deep, 0.32)}`,
        castShadow(w, 12, 24, 0.5),
        castShadow(w, 3, 5, 0.7),
      ].join(', '),
    };
    rim = specularRing(w, 0.9, 0.65);
  } else {
    surface = {
      borderRadius: radii,
      background: `linear-gradient(${w.lit}deg, ${mixHex(w.p.left, w.p.deep, 0.25)}, ${mixHex(w.p.left, w.p.deep, 0.55)})`,
      boxShadow: `${castShadow(w, 10, 20, 0.5)}, ${castShadow(w, 2, 4, 0.65)}`,
    };
    rim = specularRing(w, 0.8, 0.4);
  }

  const band = -30 + Math.min(1, Math.max(0, sweep)) * 160;
  return (
    <div data-safe={safeName} data-core-material={material} style={{...box, ...surface}}>
      {under.map((st, i) => <div key={i} aria-hidden style={st} />)}
      {sweep < 1 ? (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            pointerEvents: 'none',
            background: `linear-gradient(110deg, ${rgba(w.p.ink, 0)} ${band - 16}%, ${rgba(w.p.ink, 0.42)} ${band}%, ${rgba(w.p.ink, 0)} ${band + 16}%)`,
          }}
        />
      ) : null}
      <div aria-hidden style={rim} />
    </div>
  );
};

/**
 * One opaque bill peeling off the top of the monolith. At rest internal corners are flush (0) and there is NO cast shadow
 * between un-peeled parts — the stack reads as ONE monolith split by hairlines, not four separate buttons. Corner radius and
 * key-cast lift shadow ease in as the bill unseats. Motion blur lives on THIS opaque sibling only — never on glass.
 */
export const PeelSlice: React.FC<{w: World; rect: BoxRect; pose: PeelPose; slabRadius: number; /** Hosted city-to-city refill: 0..1 bottom-up reveal of unpeeled bills; omit (=1) at rest. */ growK?: number}> = ({w, rect, pose, slabRadius, growK = 1}) => {
  if (pose.done || pose.opacity <= 0.005) return null;
  const gk = Math.min(1, Math.max(0, growK));
  const base = bandColor(w, pose.key);
  const unseatK = Math.min(1, Math.max(0, pose.progress) * 6);
  const lift = Math.min(1, Math.hypot(pose.x, pose.y) / Math.max(1, w.px(80))) * unseatK;
  const outer = Math.min(slabRadius, rect.height * 0.45);
  const liftRad = Math.min(slabRadius * 0.8, rect.height * 0.45);
  const restCorner = pose.key === 'rent' ? outer : 0;
  const topCorner = r3(restCorner + (liftRad - restCorner) * unseatK);
  const botCorner = r3(liftRad * unseatK);
  const lit = opaqueLitSurface(w, base, liftRad, lift);
  const insetSeam = [
    `inset 0 ${r3(w.px(1))}px 0 ${rgba(w.p.ink, 0.22)}`,
    `inset 0 ${r3(-w.px(1.2))}px 0 ${rgba(w.p.deep, 0.3)}`,
  ].join(', ');
  const boxShadow = unseatK <= 0.001
    ? insetSeam
    : [
        `inset ${r3(w.px(1))}px ${r3(w.px(1.2))}px 0 ${rgba(w.p.ink, 0.22 + 0.12 * unseatK)}`,
        `inset ${r3(-w.px(1.2))}px ${r3(-w.px(3))}px 0 ${mixHex(base, w.p.deep, 0.3 + 0.22 * unseatK)}`,
        castShadow(w, (10 + lift * 14) * unseatK, (18 + lift * 18) * unseatK, 0.5 * unseatK),
        castShadow(w, (2 + lift * 3) * unseatK, (4 + lift * 4) * unseatK, 0.65 * unseatK),
      ].join(', ');
  return (
    <MotionBlur
      dx={pose.vx}
      dy={pose.vy}
      cap={20}
      idPrefix={`cw-peel-${pose.key}`}
      style={{position: 'absolute', left: rect.x, top: rect.y, width: rect.width, height: rect.height, pointerEvents: 'none'}}
    >
      <div
        data-peel={pose.key}
        style={{
          width: '100%',
          height: '100%',
          ...lit,
          borderRadius: `${topCorner}px ${topCorner}px ${botCorner}px ${botCorner}px`,
          boxShadow,
          opacity: pose.opacity,
          clipPath: gk < 1 ? `inset(${r3((1 - gk) * 100)}% 0 0 0)` : undefined,
          transformOrigin: '0% 100%',
          transform: `translate(${r3(pose.x)}px, ${r3(pose.y)}px) rotate(${r3(pose.rotateDeg)}deg)`,
        }}
      />
    </MotionBlur>
  );
};

/** Rail panel (`card` or matte). No entrance opacity/filter on this wrapper: rows inside animate their own ink/track. */
export const RailSurface: React.FC<{w: World; rect: Required<BoxRect>; kind: 'card' | 'matte'; children?: ReactNode}> = ({w, rect, kind, children}) => {
  if (kind === 'card') {
    return (
      <Glass tier="card" kitRole="rail" radius={rect.radius} width={rect.width} height={rect.height} style={{position: 'absolute', left: rect.x, top: rect.y}}>
        {children}
      </Glass>
    );
  }
  return (
    <div
      data-kit-role="rail"
      style={{
        position: 'absolute', left: rect.x, top: rect.y, width: rect.width, height: rect.height, borderRadius: rect.radius,
        background: `linear-gradient(${w.lit}deg, ${mixHex(w.p.base, w.p.lift, 0.28)}, ${mixHex(w.p.deep, w.p.base, 0.35)})`,
        boxShadow: `inset 0 0 0 ${w.px(1)} ${rgba(w.p.ink, 0.1)}, ${castShadow(w, 10, 24, 0.45)}`,
      }}
    >
      {children}
    </div>
  );
};

/** Short delta tag (`pill` or matte), at most one visible at a time. Content fades inside; the glass shell itself has no filtered/faded ancestor. */
export const DeltaTag: React.FC<{w: World; x: number; y: number; height: number; kind: 'pill' | 'matte'; present: boolean; opacity: number; children?: ReactNode}> = ({w, x, y, height, kind, present, opacity, children}) => {
  if (!present) return null;
  const pad = `0 ${w.px(18)}px`;
  const common: CSSProperties = {
    position: 'absolute', left: x, top: y, height, display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap',
  };
  const inner = <span style={{opacity: Math.min(1, Math.max(0, opacity)), display: 'inline-flex', alignItems: 'baseline', gap: w.px(8)}}>{children}</span>;
  if (kind === 'pill') {
    return <div style={common}><Glass tier="pill" height={height} style={{padding: pad, display: 'inline-flex', alignItems: 'center'}}>{inner}</Glass></div>;
  }
  return (
    <div style={{...common, padding: pad, borderRadius: height / 2, background: mixHex(w.p.base, w.p.lift, 0.35), boxShadow: `inset 0 0 0 ${w.px(1)} ${rgba(w.p.ink, 0.12)}`}}>
      {inner}
    </div>
  );
};
