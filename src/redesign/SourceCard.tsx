// Source line: where a scene's numbers come from. New shared piece, additive only (no edits to rows.tsx, tokens, pieces).
// ONE position in every scene: the top row, right-aligned, just left of where the family mark sits (free in every scene; the bottom is the
// Hero/Detail band and the legend). Deliberately quiet: small dimmed text, no pill, no glow, no colour, no motion after it lands.
// With several sources the line swaps on each `at` (tie `at` to said()). Wording must come from names the script or data/ already use
// (Census data, metro median rent, Labor Department child care prices).
import React from 'react';
import {rgba, spring, type World} from './tokens';
import {roleSizes} from './typo';

export interface SourceItem {
  /** Scene-local seconds this source appears (use said(), never hand-typed seconds). */
  at: number;
  text: string;
}

/** Dimmer than Detail (65 %): a reference line, not something to read first. */
export const SOURCE_ALPHA = 0.42;

export const SourceCard: React.FC<{w: World; local: number; sources: SourceItem[]}> = ({w, local, sources}) => {
  const k = w.H / 2160;
  const size = roleSizes(w).detail * 0.7;
  const arrive = spring(local, sources[0].at, 0.8);
  let idx = 0;
  sources.forEach((s, i) => { if (local >= s.at) idx = i; });
  const cur = sources[idx];
  const prev = idx > 0 ? sources[idx - 1] : undefined;
  const swap = idx === 0 ? 1 : spring(local, cur.at, 0.5);
  const line: React.CSSProperties = {position: 'absolute', right: 0, top: 0, whiteSpace: 'nowrap'};
  return (
    <div
      data-safe="source"
      style={{
        position: 'absolute',
        right: w.safe.right + w.W * 0.075,
        top: w.safe.top,
        ...w.ts.label,
        fontSize: size,
        lineHeight: 1.1,
        color: rgba(w.p.ink, SOURCE_ALPHA),
        opacity: arrive,
        transform: `translateY(${(1 - arrive) * -10 * k}px)`,
        whiteSpace: 'nowrap',
        textAlign: 'right',
      }}
    >
      {/* the invisible copy keeps the box the right width; the visible lines cross-fade on top of it */}
      <span style={{visibility: 'hidden'}}>Source: {cur.text}</span>
      {prev && swap < 1 ? <span style={{...line, opacity: 1 - swap}}>Source: {prev.text}</span> : null}
      <span style={{...line, opacity: swap}}>Source: {cur.text}</span>
    </div>
  );
};
