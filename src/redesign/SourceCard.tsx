// A small, flexible source card: where a scene's numbers come from. New shared piece, additive only (no edits to rows.tsx, tokens, pieces).
// Lane: the top row, between the PayRanked label and the family mark (free in every scene; the bottom is the Hero/Detail band and the legend).
//   place 'right' (default): right-aligned, left of the mark. place 'left': left-aligned at the safe edge (scenes without the PayRanked label).
// Flexible, never competing with the text: it opens with the full source line when its data appears, holds ~`hold` s, then folds to a
// small "Source" badge (dot + label) that stays for the scene. With several sources it swaps the line on each `at` (tie `at` to said()).
// Look: small glass pill (same gradient, hairline and soft shadow as the plates), colour dot for the data it names.
// Wording must come from names the script or data/ already use (Census data, metro median rent, Labor Department child care prices).
import React from 'react';
import {rgba, spring, type World} from './tokens';
import {roleSizes} from './typo';

export interface SourceItem {
  /** Scene-local seconds this source appears (use said(), never hand-typed seconds). */
  at: number;
  text: string;
  /** Dot colour: the data it names (p.rent, p.daycare, p.taxText, p.ink for income). */
  color?: string;
}

export const SourceCard: React.FC<{
  w: World;
  local: number;
  sources: SourceItem[];
  place?: 'left' | 'right';
  /** Seconds the full line stays open after the last source lands, before folding to the badge. */
  hold?: number;
}> = ({w, local, sources, place = 'right', hold = 3}) => {
  const {p} = w;
  const k = w.H / 2160;
  const size = roleSizes(w).detail * 0.7;
  const first = sources[0].at;
  const arrive = spring(local, first, 0.6);
  // the active source = the latest one whose time has passed
  let idx = 0;
  sources.forEach((s, i) => { if (local >= s.at) idx = i; });
  const cur = sources[idx];
  const last = sources[sources.length - 1].at;
  const fold = spring(local, last + hold, 0.55); // 0 open .. 1 folded
  // cross-fade when the line changes
  const swap = idx === 0 ? 1 : spring(local, cur.at, 0.4);
  const prev = idx > 0 ? sources[idx - 1] : undefined;
  const open = 1 - fold;
  const textW = Math.max(...sources.map((s) => s.text.length)) * size * 0.56;
  const color = cur.color ?? p.ink;
  return (
    <div
      data-safe="source-card"
      style={{
        position: 'absolute',
        ...(place === 'right' ? {right: w.safe.right + w.W * 0.075} : {left: w.safe.left}),
        top: w.safe.top - w.H * 0.004,
        display: 'flex',
        alignItems: 'center',
        padding: `${size * 0.5}px ${size * 0.85}px`,
        borderRadius: 9999,
        boxSizing: 'border-box',
        background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.5)}, ${rgba(p.base, 0.3)})`,
        border: `${Math.max(1, w.px(1.5))}px solid ${rgba(p.ink, 0.14)}`,
        boxShadow: `0 ${w.px(10)}px ${w.px(26)}px ${rgba(p.deep, 0.4)}`,
        opacity: arrive * (0.72 + 0.28 * open),
        transform: `translateY(${(1 - arrive) * -24 * k}px)`,
        whiteSpace: 'nowrap',
        ...w.ts.label,
        fontSize: size,
        lineHeight: 1,
      }}
    >
      <span style={{width: size * 0.55, height: size * 0.55, borderRadius: 9999, background: color, boxShadow: `0 0 ${size * 0.6}px ${rgba(color, 0.5)}`, marginRight: size * 0.7}} />
      <span style={{color: rgba(p.ink, 0.55), textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: size * 0.78}}>Source</span>
      <span style={{display: 'inline-block', overflow: 'hidden', maxWidth: textW * open, marginLeft: size * 0.7 * open, opacity: open, position: 'relative', height: size * 1.1}}>
        {prev && swap < 1 ? <span style={{position: 'absolute', left: 0, top: 0, color: rgba(p.ink, 0.82), opacity: 1 - swap}}>{prev.text}</span> : null}
        <span style={{position: 'absolute', left: 0, top: 0, color: rgba(p.ink, 0.82), opacity: swap}}>{cur.text}</span>
        <span style={{visibility: 'hidden'}}>{cur.text}</span>
      </span>
    </div>
  );
};
