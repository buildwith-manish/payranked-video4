// Shared pieces for Acts 4 and 5: lit slabs (2D, key-light shaded), ranked rows that re-sort with springs, and the scene chrome.
// Every value is a pure function of scene-local time. Springs only.
import React from 'react';
import {FamilyMark} from './pieces';
import {mixHex, rgba, spring, type World} from './tokens';
import {dofBlur2d} from './pieces3d';
import {KLine, toText} from './text';

export const usd = (n: number): string => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** A slab lit by the key light: gradient along the light, a bright top edge, a contact shadow and a soft cast shadow. */
export const LitBar: React.FC<{w: World; x: number; y: number; width: number; height: number; color: string; opacity?: number; glow?: number; blur?: number}> = ({w, x, y, width, height, color, opacity = 1, glow = 0, blur = 0}) => {
  const {p, lit, cast} = w;
  const wd = Math.max(0, width);
  const ht = Math.max(0, height);
  const r = Math.min(w.px(14), ht / 2, wd / 2);
  // light instead of borders: a specular edge along the key light, an inner shade at the foot, a tight contact shadow on the
  // surface and one soft thrown shadow. Same geometry, no outline.
  const shadows = [
    `inset 0 ${w.px(2)}px 0 ${rgba('#ffffff', 0.34)}`,
    `inset 0 ${-w.px(8)}px ${w.px(18)}px ${rgba(p.deep, 0.34)}`,
    `0 ${w.px(2)}px ${w.px(5)}px ${rgba(p.deep, 0.5)}`,
    `${cast.x * w.px(11)}px ${cast.y * w.px(11) + w.px(9)}px ${w.px(26)}px ${rgba(p.deep, 0.45)}`,
  ];
  if (glow > 0) shadows.push(`0 0 ${w.px(40)}px ${rgba(color, 0.45 * glow)}`);
  return <div style={{position: 'absolute', left: x, top: y, width: wd, height: ht, borderRadius: r, opacity, background: `linear-gradient(${lit}deg, ${mixHex(color, p.ink, 0.34)} 0%, ${color} 46%, ${mixHex(color, p.deep, 0.5)} 100%)`, boxShadow: shadows.join(', '), filter: blur > 0.01 ? `blur(${blur}px)` : undefined}} />;
};

/** Brand, optional family mark (start of an act), optional centred title. */
export const Chrome: React.FC<{w: World; local: number; title?: React.ReactNode; at?: number; mark?: boolean; brand?: boolean}> = ({w, local, title, at = 0.2, mark, brand = false}) => {
  const k = w.H / 2160;
  const a = spring(local, at, 0.6);
  return (
    <>
      {brand ? <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div> : null}
      {mark ? <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={at} size={w.px(26)} /></div> : null}
      {title ? <div data-safe="title"><KLine w={w} top={w.H * 0.125} at={at} text={toText(title)} size={w.ts.headline} color={w.p.ink} /></div> : null}
    </>
  );
};

/** One line of text centred at a height, revealed word by word by the kit (rise + blur on a spring). */
export const Say: React.FC<{w: World; top: number; at: number; out?: number; color?: string; children: React.ReactNode}> = ({w, top, at, out = 1, color, children}) => (
  <div data-safe="say">
    <KLine w={w} top={top} at={at} text={toText(children)} size={w.ts.headline} color={color ?? w.p.ink2} out={out} />
  </div>
);

/** A slow constant camera move: the whole stage creeps in so nothing is ever still. */
/**
 * A slow push over a whole scene, made of moves that each start on a narration beat. One camera move per scene: the moves are
 * summed into a single scale, so the viewer reads one continuous push that speeds up on the beat and eases off after it —
 * a move on the named number, never uniform drift.
 */
export const pushStyle = (w: World, local: number, moves: ReadonlyArray<{at: number; amount?: number; response?: number}>): React.CSSProperties => ({
  position: 'absolute', left: 0, top: 0, width: w.W, height: w.H,
  transform: `scale(${1 + moves.reduce((a, m) => a + (m.amount ?? 0.02) * spring(local, m.at, m.response ?? 3.6), 0)})`,
  transformOrigin: '50% 50%',
});

/** One beat-tied push: shorthand for `pushStyle` with a single move. */
export const breathe = (w: World, local: number, at = 1.8, amount = 0.02, response = 6): React.CSSProperties => pushStyle(w, local, [{at, amount, response}]);

export const driftStyle = (w: World, local: number, amount = 0.02): React.CSSProperties => ({position: 'absolute', left: 0, top: 0, width: w.W, height: w.H, transform: `scale(${1 - amount * spring(local, 0, 14)})`, transformOrigin: '50% 50%'});

export interface Interval {id: string; a: number; b?: number}
/** Highlight springs: in at `a`, out at `b`. `focus` is how much of the stage is currently dimmed behind the highlight. */
export const highlights = (local: number, ivs: Interval[]): {hi: (id: string) => number; focus: number} => {
  const v = (iv: Interval): number => spring(local, iv.a, 0.5) * (iv.b === undefined ? 1 : 1 - spring(local, iv.b, 0.5));
  return {hi: (id) => Math.max(0, ...ivs.filter((iv) => iv.id === id).map(v)), focus: Math.max(0, ...ivs.map(v))};
};

export interface RankItem {id: string; label: string; rankA: number; rankB: number; valA: number; valB: number}

/** Ten rows, each a city: a name, a lit bar and a value. Rows re-sort from rank A to rank B (springs) while the bar and its colour morph from A to B. */
export const RankRows: React.FC<{
  w: World; items: RankItem[]; colA: string; colB: string; maxA: number; maxB: number;
  appear: (it: RankItem) => number; morph: (it: RankItem) => number; hi: (it: RankItem) => number; focus: number;
  fmt?: (v: number) => string; ranks?: boolean; top?: number; pitch?: number; rollIn?: boolean;
  regrow?: (it: RankItem) => number; lift?: (it: RankItem) => number;
}> = ({w, items, colA, colB, maxA, maxB, appear, morph, hi, focus, fmt = usd, ranks = true, top, pitch, rollIn = false, regrow, lift}) => {
  const {p, W, H} = w;
  const pt = pitch ?? H * 0.065;
  const y0 = top ?? H * 0.19;
  const barX = W * 0.31;
  const barMax = W * 0.43;
  const barH = pt * 0.56;
  return (
    <>
      {items.map((it) => {
        const s = morph(it);
        const a = appear(it);
        const h = hi(it);
        const rank = lerp(it.rankA, it.rankB, s);
        const cy = y0 + (rank - 1) * pt + pt / 2;
        const rg = regrow ? regrow(it) : 1;
        const bh = barH * (lift ? lift(it) : 1);
        const len = Math.max(w.px(12), lerp((it.valA / maxA) * barMax, (it.valB / maxB) * barMax, s) * Math.min(1, a) * rg);
        // defocus, don't dim: a row away from the one being talked about takes depth-of-field blur, the same measure as dofBlur
        // cap is 4 px at 1080p, in world px like every other measurement, so it scales with the canvas
        const blurPx = dofBlur2d(h, 1, Math.max(0, 4 * (w.H / 1080) * focus));
        const op = a * (1 - 0.3 * focus * (1 - h));
        const opT = a * (1 - 0.16 * focus * (1 - h));
        const row: React.CSSProperties = {position: 'absolute', top: cy, transform: 'translateY(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, opacity: opT, filter: blurPx > 0.01 ? `blur(${blurPx}px)` : undefined};
        return (
          <React.Fragment key={it.id}>
            {ranks ? <div data-safe={`rank-${it.id}`} style={{...row, left: w.safe.left, color: p.ink2}}>{`#${Math.round(rank)}`}</div> : null}
            <div data-safe={`city-${it.id}`} style={{...row, left: w.safe.left + (ranks ? W * 0.06 : 0), color: mixHex(p.ink2, p.ink, h)}}>{it.label}</div>
            <LitBar w={w} x={barX} y={cy - bh / 2} width={len} height={bh} color={mixHex(colA, colB, s)} opacity={op} glow={h} blur={blurPx} />
            <div data-safe={`value-${it.id}`} style={{...row, left: barX + len + W * 0.012, color: p.ink}}>{fmt(lerp(it.valA, it.valB, s) * (rollIn ? Math.min(1, a) : 1) * rg)}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/** A glass panel. Utility scenes only (method, disclaimers, sources, chapter) and readability plates, never a hero. */
export const Glass: React.FC<{w: World; x: number; y: number; width: number; height: number; a?: number; children?: React.ReactNode}> = ({w, x, y, width, height, a = 1, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width, height, borderRadius: w.px(40), opacity: a, transform: `translateY(${(1 - a) * w.px(40)}px)`, background: `linear-gradient(${w.lit}deg, ${rgba(w.p.lift, 0.55)}, ${rgba(w.p.base, 0.35)})`, border: `${w.px(1.5)}px solid ${rgba(w.p.ink, 0.16)}`, boxShadow: `0 ${w.px(30)}px ${w.px(70)}px ${rgba(w.p.deep, 0.6)}`, backdropFilter: `blur(${w.px(20)}px)`}}>{children}</div>
);
