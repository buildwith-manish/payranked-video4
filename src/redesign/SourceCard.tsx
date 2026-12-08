// A small source card: where a scene's numbers come from. New shared piece, additive only (no edits to rows.tsx, tokens or pieces).
// Look: a small glass pill (same gradient, hairline and soft shadow as the plates), a colour dot for the data it names, a tiny
// "Source" eyebrow and one line of dimmed text. It lands once on a spring, stays for the scene, and leaves with the scene root's exit.
// Wording must come from names the script or data/ already use (Census data, metro median rent, Labor Department child care prices).
import React from 'react';
import {rgba, spring, type World} from './tokens';
import {roleSizes} from './typo';

export const SourceCard: React.FC<{
  w: World;
  local: number;
  /** Scene-local seconds it lands (default 0.9: after the title, before the first beat). */
  at?: number;
  /** Dot colour: the data the source belongs to (p.rent, p.daycare, p.taxText, p.ink for income). */
  color?: string;
  /** Optional multiplier for exit fades. */
  out?: number;
  children: React.ReactNode;
}> = ({w, local, at = 0.9, color, out = 0, children}) => {
  const {p} = w;
  const k = w.H / 2160;
  const a = spring(local, at, 0.6) * (1 - out);
  const size = roleSizes(w).detail * 0.74;
  const padY = size * 0.55;
  const padX = size * 0.9;
  return (
    <div
      data-safe="source-card"
      style={{
        position: 'absolute',
        right: w.safe.right + w.W * 0.075,
        top: w.safe.top - w.H * 0.004,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.7,
        padding: `${padY}px ${padX}px`,
        borderRadius: 9999,
        boxSizing: 'border-box',
        background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.5)}, ${rgba(p.base, 0.3)})`,
        border: `${Math.max(1, w.px(1.5))}px solid ${rgba(p.ink, 0.14)}`,
        boxShadow: `0 ${w.px(10)}px ${w.px(26)}px ${rgba(p.deep, 0.4)}`,
        opacity: a,
        transform: `translateY(${(1 - a) * -24 * k}px)`,
        whiteSpace: 'nowrap',
        ...w.ts.label,
        fontSize: size,
        lineHeight: 1,
      }}
    >
      <span style={{width: size * 0.55, height: size * 0.55, borderRadius: 9999, background: color ?? p.ink, boxShadow: `0 0 ${size * 0.6}px ${rgba(color ?? p.ink, 0.5)}`}} />
      <span style={{color: rgba(p.ink, 0.5), textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: size * 0.78}}>Source</span>
      <span style={{color: rgba(p.ink, 0.82)}}>{children}</span>
    </div>
  );
};
