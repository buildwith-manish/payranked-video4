// Shared by A, B and C so the comparison is fair: one theme, one palette, one light direction, one type system.
import React, {useEffect, useMemo, useRef, type CSSProperties, type ReactNode, type RefObject} from 'react';
import {useCurrentFrame} from 'remotion';
import {createTheme, glassAngleDeg, iosTracking, lookOf, safeRect, scaleStyle, shadowOffset, typeScaleOf, weightOf, type Theme, type TypeScaleRole} from 'ios-motion-kit';
import {assertContrast, makePalette, rgba, type Palette} from './palette';
import {FPS} from './timing';

export const CANVAS_4K = {fps: FPS, width: 3840, height: 2160} as const;

export interface LookDevCtx {
  theme: Theme; p: Palette; t: number; frame: number;
  safe: ReturnType<typeof safeRect>;
  /** CSS gradient angle for surfaces lit by the key light. */
  lit: number;
  /** Unit vector the light throws shadows along (screen px per px of height). */
  cast: {x: number; y: number};
  ts: ReturnType<typeof typeSystem>;
}

/**
 * Optical tracking from the kit, never hand-set: one table, tightened as the type grows. `iosTracking` reads the kit's face
 * (display above 20 pt, text below) and weight; `scaleStyle`'s own tracking is used for hero/number/figure via autoTracking.
 */
const trackEm = (theme: Theme, role: TypeScaleRole, scale = 1, face: 'display' | 'text' = 'display'): string => {
  const t = typeScaleOf(theme)[role];
  return `${iosTracking(t.size * scale, face, weightOf(theme, t.weight))}em`;
};

/** The type system, identical in all three directions. Inter / Inter Display, tabular figures on every number. */
export const typeSystem = (theme: Theme, p: Palette) => ({
  eyebrow: {...scaleStyle(theme, 'label', {color: p.ink2, weight: 'bold'}), letterSpacing: trackEm(theme, 'label', 1, 'text')} as CSSProperties,
  headline: {...scaleStyle(theme, 'title', {scale: 1.35, color: p.ink, weight: 'bold'}), letterSpacing: trackEm(theme, 'title', 1.35)} as CSSProperties,
  after: {...scaleStyle(theme, 'title', {scale: 1.0, color: p.ink2, weight: 'bold'}), letterSpacing: trackEm(theme, 'title', 1)} as CSSProperties,
  figure: {...scaleStyle(theme, 'stat', {scale: 1.25, color: p.ink, tabular: true, moneyCase: true}), letterSpacing: trackEm(theme, 'stat', 1.25)} as CSSProperties,
  label: {...scaleStyle(theme, 'label', {color: p.ink2}), letterSpacing: trackEm(theme, 'label', 1, 'text')} as CSSProperties,
  hero: (scale: number): CSSProperties => scaleStyle(theme, 'hero', {scale, tabular: true, moneyCase: true, weight: 'bold', autoTracking: true}),
});

export const useLookDev = (): LookDevCtx => {
  const frame = useCurrentFrame();
  const theme = useMemo(() => createTheme({canvas: CANVAS_4K}), []);
  const p = useMemo(() => makePalette(theme), [theme]);
  return useMemo(() => {
    assertContrast(p);
    const look = lookOf(theme);
    const o = shadowOffset(look.lightDir, 1);
    return {theme, p, t: frame / FPS, frame, safe: safeRect(theme, 'title'), lit: glassAngleDeg(look), cast: o, ts: typeSystem(theme, p)};
  }, [theme, p, frame]);
};

/** Shared backdrop: deep navy with the key light as a soft lift from the top-left (lightDir 315 deg). */
export const Stage: React.FC<{c: LookDevCtx; children: ReactNode}> = ({c, children}) => {
  const a = (lookOf(c.theme).lightDir.angleDeg * Math.PI) / 180;
  const lx = 50 + Math.sin(a) * 55;
  const ly = 50 - Math.cos(a) * 55;
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} style={{position: 'absolute', left: 0, top: 0, width: c.theme.canvas.width, height: c.theme.canvas.height, overflow: 'hidden', background: `radial-gradient(120% 130% at ${lx}% ${ly}%, ${rgba(c.p.lift, 0.85)} 0%, ${c.p.base} 46%, ${c.p.deep} 100%)`}}>
      {children}
      <SafeCheck c={c} root={ref} />
    </div>
  );
};

export const Eyebrow: React.FC<{c: LookDevCtx}> = ({c}) => (
  <div data-safe="eyebrow" style={{position: 'absolute', left: c.safe.left, top: c.safe.top, ...c.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
);

/** A one-pixel-hairline at 4K is 2 px (1 design px). */
export const HAIR = 2;

/** Safe-area check on the rendered DOM: every visible [data-safe] box must sit inside the title-safe rectangle. */
const SafeCheck: React.FC<{c: LookDevCtx; root: RefObject<HTMLDivElement>}> = ({c, root}) => {
  useEffect(() => {
    const bad: string[] = [];
    const o = root.current?.getBoundingClientRect();
    if (!o) return;
    document.querySelectorAll<HTMLElement>('[data-safe]').forEach((el) => {
      if (Number(getComputedStyle(el).opacity) < 0.05) return;
      const b = el.getBoundingClientRect();
      const r = {left: b.left - o.left, right: b.right - o.left, top: b.top - o.top, bottom: b.bottom - o.top};
      const tol = 1;
      const inside = r.left >= c.safe.left - tol && r.top >= c.safe.top - tol && r.right <= c.theme.canvas.width - c.safe.right + tol && r.bottom <= c.theme.canvas.height - c.safe.bottom + tol;
      if (!inside) bad.push(`${el.dataset.safe} [${Math.round(r.left)},${Math.round(r.top)} - ${Math.round(r.right)},${Math.round(r.bottom)}]`);
    });
    // eslint-disable-next-line no-console
    console.log(bad.length ? `SAFE-VIOLATION frame ${c.frame}: ${bad.join(' | ')}` : `SAFE-OK frame ${c.frame}`);
  });
  return null;
};
