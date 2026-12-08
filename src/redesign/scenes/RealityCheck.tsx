// reality-check (8.5 s): before and after tax as a pair. One green column of $1,110; on "Taxes alone take $794" its upper part turns violet-grey
// and lifts away to the right, and the number rolls down to what is left. Numbers: data/dc_reality.json and data/dc_waterfall.json.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import reality from '../../../data/dc_reality.json';
import water from '../../../data/dc_waterfall.json';
import {Backdrop, HeroNumber, fitFontSize, rollingText} from '../pieces';
import {Chrome, LitBar, driftStyle, usd} from '../rows';
import {makeWorld, mixHex, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'Before tax, this family shows $1,110 left. Taxes alone take $794 of that.';
const BEFORE = reality.left.value;
const AFTER = reality.right.value;
const TAX = -water.steps[0].delta;
if (water.start.value !== BEFORE || BEFORE - TAX !== AFTER) throw new Error('reality-check: the before, the tax and the after no longer add up');

export const RealityCheck: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const tBefore = said('reality-check', 0, L, 'Before tax');
  const tTax = said('reality-check', 0, L, 'Taxes alone');
  const u = (H * 0.44) / BEFORE;
  const yb = H * 0.8;
  const cw = W * 0.17;
  const grow = spring(local, tBefore, 0.9);
  const lift = spring(local, tTax + 0.1, 0.9);
  const cx = W * (0.5 - 0.14 * lift); // centred until the tax moves out
  const taxDx = W * 0.28;
  const hero = rollingText(local, {from: 0, to: BEFORE, start: tBefore + 0.3, duration: 0.8, prefix: '$'});
  const down = rollingText(local, {from: BEFORE, to: AFTER, start: tTax + 0.3, duration: 0.9, prefix: '$'});
  const shown = local >= tTax + 0.3 ? down : hero;
  const fs = fitFontSize(w, usd(BEFORE), 0.24);
  const lab = (a: number, x: number, y: number, top: string, bottom: string, col: string, key: string) => (
    <div key={key} data-safe={`lab-${key}`} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) translateY(${(1 - a) * 24 * k}px)`, opacity: a, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.1}}>
      <div style={{...w.ts.label, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.4, color: col}}>{top}</div>
      <div style={{...w.ts.figure, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.8, color: p.ink}}>{bottom}</div>
    </div>
  );
  const keep = u * AFTER * grow;
  const upper = u * TAX * grow;
  const taxColor = mixHex(p.left, p.tax, spring(local, tTax, 0.6));
  // leave before the next scene dissolves in (8.5 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (8.0 - local) / 0.15));
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        <LitBar w={w} x={cx - cw / 2} y={yb - keep} width={cw} height={Math.max(keep, w.px(10))} color={p.left} glow={shown.k} />
        <LitBar w={w} x={cx - cw / 2 + lift * taxDx} y={yb - keep - upper + lift * keep} width={cw} height={Math.max(upper, w.px(10))} color={taxColor} />
      </div>
      <Chrome w={w} local={local} title="Washington, DC: before and after tax" />
      <div data-safe="hero-left" style={{position: 'absolute', left: cx, top: H * 0.255, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, shown.k)})`, opacity: spring(local, tBefore, 0.6)}}>
        <HeroNumber w={w} text={usd(Math.round(BEFORE - TAX * Math.min(1, Math.max(0, down.k))))} reserve={usd(BEFORE)} fontSize={fs} tint="left" />
      </div>
      {lab(spring(local, tBefore + 0.2, 0.6) * (1 - lift), cx, yb + H * 0.03, 'Before tax', usd(BEFORE), p.ink2, 'before')}
      {lab(lift, cx + taxDx, yb + H * 0.03, 'Taxes alone take', `−${usd(TAX)}`, p.taxText, 'tax')}
      {lab(lift, cx, yb + H * 0.03, 'After tax', usd(AFTER), p.leftText, 'after')}
      </div>
    </Backdrop>
  );
};
