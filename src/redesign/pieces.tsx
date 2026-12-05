// Shared pieces. Part 2 ships Backdrop, HeroNumber and FamilyMark; Slab, SlabRow, Sliver and Camera are extracted from the Hook in Part 3.
import React from 'react';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import {emWidth, mixHex, rgba, settle, spring, type World} from './tokens';

/** The world's backdrop: deep navy lifted by the key light. */
export const Backdrop: React.FC<{w: World; children?: React.ReactNode}> = ({w, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: w.W, height: w.H, overflow: 'hidden', background: `radial-gradient(120% 130% at ${w.keyAt.x}% ${w.keyAt.y}%, ${w.p.lift} 0%, ${w.p.base} 45%, ${w.p.deep} 100%)`}}>
    {children}
  </div>
);

type Tint = 'ink' | 'left';

/**
 * A lit numeral: gradient body along the key light, one soft specular, a soft thrown shadow and a glow. No extrusion, no hard edge.
 * `sweep` (0..1, from `settle`) moves a light band along the numeral when it lands; 1 = finished.
 */
export const HeroNumber: React.FC<{w: World; text: string; fontSize: number; tint?: Tint; sweep?: number; reserve?: string}> = ({w, text, fontSize: fs, tint = 'ink', sweep = 1, reserve}) => {
  const {p, lit, cast} = w;
  const base = tint === 'left' ? p.left : p.ink;
  const font: React.CSSProperties = {...w.ts.hero(1), fontSize: fs, lineHeight: 1, whiteSpace: 'nowrap'};
  const layer: React.CSSProperties = {...font, position: 'absolute', left: 0, top: 0};
  const clip: React.CSSProperties = {color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text'};
  const band = -25 + sweep * 150; // percent across the numeral
  return (
    <div style={{position: 'relative', ...font, color: 'transparent'}}>
      <span style={{visibility: 'hidden'}}>{reserve ?? text}</span>
      <div style={{...layer, color: rgba(base, tint === 'left' ? 0.5 : 0.22), filter: `blur(${fs * 0.09}px)`}}>{text}</div>
      <div style={{...layer, color: rgba(p.deep, 0.5), filter: `blur(${fs * 0.045}px)`, transform: `translate(${cast.x * fs * 0.035}px, ${cast.y * fs * 0.05}px)`}}>{text}</div>
      <div style={{...layer, ...clip, backgroundImage: `linear-gradient(${lit}deg, ${mixHex(base, p.ink, tint === 'left' ? 0.5 : 0)} 0%, ${base} 36%, ${mixHex(base, p.deep, tint === 'left' ? 0.42 : 0.2)} 100%)`}}>{text}</div>
      <div style={{...layer, ...clip, backgroundImage: `radial-gradient(ellipse 40% 30% at 27% 20%, ${rgba('#ffffff', 0.6)} 0%, ${rgba('#ffffff', 0.16)} 55%, ${rgba('#ffffff', 0)} 100%)`}}>{text}</div>
      {sweep < 1 ? <div style={{...layer, ...clip, backgroundImage: `linear-gradient(100deg, ${rgba('#ffffff', 0)} ${band - 14}%, ${rgba('#ffffff', 0.75)} ${band}%, ${rgba('#ffffff', 0)} ${band + 14}%)`}}>{text}</div> : null}
    </div>
  );
};

/** A number that rolls (kit roll curve) and lands with a settle. Pure function of absolute time `t`. */
export const rollingText = (t: number, o: {from: number; to: number; start: number; duration: number; prefix?: string; decimals?: number}) => {
  const value = rollValueAt(t, buildRollSegments({from: o.from, to: o.to, start: o.start, duration: o.duration}));
  const text = `${o.prefix ?? ''}${Math.round(value).toLocaleString('en-US')}`;
  return {text, ...settle(t, o.start + o.duration)};
};

/** Fit a numeral to a share of the canvas width. */
export const fitFontSize = (w: World, text: string, share: number): number => (share * w.W) / emWidth(text);

/**
 * The family: two larger dots (the adults) and two smaller dots (the two kids), abstract, in neutral ink with the key-light gradient.
 * No faces, no photos. Each dot springs in with a small stagger from `at`; `size` is the large dot diameter in px.
 */
export const FamilyMark: React.FC<{w: World; t: number; at: number; size: number}> = ({w, t, at, size}) => {
  const {p} = w;
  const dots = [{d: 1, c: p.ink}, {d: 1, c: p.ink}, {d: 0.62, c: p.ink2}, {d: 0.62, c: p.ink2}];
  const gap = size * 0.28;
  return (
    <div data-safe="family-mark" style={{display: 'flex', alignItems: 'flex-end', gap}}>
      {dots.map((o, i) => {
        const k = spring(t, at + i * 0.07, 0.5);
        const s = size * o.d;
        return (
          <div key={i} style={{width: s, height: s, borderRadius: '50%', opacity: k, transform: `translateY(${(1 - k) * size * 0.5}px) scale(${0.85 + 0.15 * k})`, background: `radial-gradient(circle at 30% 25%, ${mixHex(o.c, '#ffffff', 0.35)} 0%, ${o.c} 45%, ${mixHex(o.c, p.deep, 0.5)} 100%)`, boxShadow: `${w.cast.x * s * 0.25}px ${w.cast.y * s * 0.3}px ${s * 0.35}px ${rgba(p.deep, 0.55)}`}} />
        );
      })}
    </div>
  );
};
