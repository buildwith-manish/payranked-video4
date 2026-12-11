/**
 * Building blocks for the native vertical Shorts (1080x1920). Everything is a pure function of `t` (Short seconds) and the vertical
 * World (the film's own palette, type faces, key light and springs from src/redesign/tokens.ts), so the Shorts look like Video 4 but
 * are laid out for 9:16 from scratch: nothing from a 1920x1080 scene is scaled or cropped.
 *
 * Zones (px): content x 60..1020, y 230..1270; captions y 1290..1440; source line y 1452..1492. YouTube / Reels / Facebook UI covers
 * the top ~220 px and the bottom ~420 px, and the right rail; nothing important sits there.
 */
import React from 'react';
import {iosSpring} from 'ios-motion-kit';
import {HeroNumber} from '../../redesign/pieces';
import {mixHex, rgba, settle, spring, type World} from '../../redesign/tokens';

export const W = 1080;
export const H = 1920;
export const X0 = 60;
export const CW = 960;
export const TOP = 230;
export const CONTENT_BOTTOM = 1270;

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
/** 0 -> 1 spring from `at` (no overshoot). */
export const k = (t: number, at: number, response = 0.5): number => spring(t, at, response);
/** 0 -> 1 spring with a small overshoot (things that land). */
export const land = (t: number, at: number): number => settle(t, at).k;
export const sweepOf = (t: number, at: number): number => settle(t, at).sweep;
/** a quick 1 -> 0 flash after `at` (pulses on a spoken word) */
export const pulse = (t: number, at: number, len = 0.35): number => (t >= at ? Math.max(0, 1 - (t - at) / len) : 0);
/** linear 0..1 between a and b */
export const lin = (t: number, a: number, b: number): number => clamp01((t - a) / (b - a));
export const usd = (n: number): string => `${n < 0 ? '-' : ''}$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
/** a number rolling up to `to` from `at` over about 0.8 s */
export const roll = (t: number, at: number, to: number, from = 0, response = 0.7): number => from + (to - from) * clamp01(iosSpring(t - at, response));

export const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});

/** Fonts: the film's own faces (Inter Display for figures and headlines, Inter for labels). */
export const face = (w: World) => ({
  display: (w.ts.hero(1).fontFamily ?? 'Inter') as string,
  text: (w.ts.label.fontFamily ?? 'Inter') as string,
});

/**
 * A scene window: visible from `from` (springs in: fade + rise) until `to` (springs out: fade + lift). Renders nothing outside.
 * Scenes overlap by design only during these springs, so at most one scene is readable at a time.
 */
export const Win: React.FC<{t: number; from: number; to: number; children: React.ReactNode; lift?: number}> = ({t, from, to, children, lift = 50}) => {
  if (t < from - 0.02 || t > to + 0.7) return null;
  const a = k(t, from, 0.45);
  const b = k(t, to, 0.4);
  return <div style={abs({inset: 0, opacity: a * (1 - b), transform: `translateY(${(1 - a) * lift - b * lift * 1.2}px)`})}>{children}</div>;
};

/** Small caps label above a block (eyebrow). */
export const Eyebrow: React.FC<{w: World; t: number; at: number; top: number; children: React.ReactNode; color?: string; size?: number}> = ({w, t, at, top, children, color, size = 40}) => {
  const a = k(t, at, 0.45);
  return (
    <div style={abs({left: X0, width: CW, top, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 16}px)`})}>
      <span style={{fontFamily: face(w).text, fontWeight: 700, fontSize: size, letterSpacing: '0.1em', textTransform: 'uppercase', color: color ?? w.p.ink2}}>{children}</span>
    </div>
  );
};

/** A headline line (bold, centred). */
export const Headline: React.FC<{w: World; t: number; at: number; top: number; size?: number; color?: string; children: React.ReactNode}> = ({w, t, at, top, size = 76, color, children}) => {
  const a = k(t, at, 0.45);
  return (
    <div style={abs({left: X0, width: CW, top, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 24}px)`})}>
      <span style={{fontFamily: face(w).display, fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.01em', color: color ?? w.p.ink}}>{children}</span>
    </div>
  );
};

/** The film's lit numeral, centred at (cx, top), landing with the settle spring at `at`. */
export const Hero: React.FC<{w: World; t: number; at: number; text: string; reserve?: string; cx?: number; top: number; size: number; tint?: 'ink' | 'left'; color?: string}> = ({w, t, at, text, reserve, cx = W / 2, top, size, tint = 'ink', color}) => {
  const s = land(t, at);
  const o = clamp01((t - at) / 0.12);
  const inner = color ? (
    <div style={{fontFamily: face(w).display, fontWeight: 700, fontSize: size, lineHeight: 1, color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', textShadow: `0 0 ${size * 0.25}px ${rgba(color, 0.45)}`}}>{text}</div>
  ) : (
    <HeroNumber w={w} text={text} reserve={reserve} fontSize={size} tint={tint} sweep={sweepOf(t, at)} />
  );
  return <div style={abs({left: cx, top, transform: `translateX(-50%) scale(${0.82 + 0.18 * s})`, transformOrigin: '50% 60%', opacity: o})}>{inner}</div>;
};

/** A glass panel lit from the key light (the film's material, flattened for a phone screen). */
export const glass = (w: World, tint?: string, strength = 0.18): React.CSSProperties => ({
  borderRadius: 34,
  background: `linear-gradient(${w.lit}deg, ${rgba(tint ? mixHex(tint, w.p.lift, 0.55) : w.p.lift, 0.55 + strength)} 0%, ${rgba(w.p.base, 0.55)} 100%)`,
  border: `1.5px solid ${rgba(tint ?? '#ffffff', tint ? 0.45 : 0.16)}`,
  boxShadow: `0 24px 60px ${rgba(w.p.deep, 0.55)}, inset 0 1.5px 0 ${rgba('#ffffff', 0.12)}`,
  boxSizing: 'border-box',
});

/** A pill tag (one short phrase). */
export const Pill: React.FC<{w: World; t: number; at: number; color: string; children: React.ReactNode; size?: number; style?: React.CSSProperties}> = ({w, t, at, color, children, size = 42, style}) => {
  const s = land(t, at);
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', padding: `${size * 0.32}px ${size * 0.62}px`, borderRadius: 999, background: rgba(color, 0.18), border: `2px solid ${rgba(color, 0.75)}`, fontFamily: face(w).text, fontWeight: 800, fontSize: size, lineHeight: 1, color: mixHex(color, '#ffffff', 0.35), whiteSpace: 'nowrap', opacity: clamp01((t - at) / 0.1), transform: `scale(${0.7 + 0.3 * s})`, ...style}}>
      {children}
    </div>
  );
};

/** Faint drifting light behind the content so a held frame never looks frozen. */
export const Ambient: React.FC<{w: World; t: number}> = ({w, t}) => {
  const x = 50 + 8 * Math.sin(t * 0.35);
  const y = 30 + 6 * Math.cos(t * 0.27);
  return <div style={abs({inset: 0, background: `radial-gradient(60% 40% at ${x}% ${y}%, ${rgba(w.p.left, 0.07)} 0%, ${rgba(w.p.left, 0)} 70%)`})} />;
};
