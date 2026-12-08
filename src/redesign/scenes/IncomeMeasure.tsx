// income-measure (15.1 s): the same family, measured against a different income. One green slab above a baseline ($316). On "swap the income measure"
// it re-measures: the slab drops below the baseline to -$129 and the number rolls through zero (a sign and an arrow carry the loss).
// Phrase times are ESTIMATED (src/redesign/voice.ts). Numbers: data/dc_income_measure.json.
import React from 'react';
import measure from '../../../data/dc_income_measure.json';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, usd} from '../rows';
import {makeWorld, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = "One caution: swap the income measure — use the area's overall renter median instead of families with young kids — and this same family goes negative, about -$129. Treat every number here as a ranking, not a budget.";
const A = measure.youngFamilyIncome;
const B = measure.allRenterIncome;

export const IncomeMeasure: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tSwap = said('income-measure', 0, L, 'swap the income measure');
  const tMedian = said('income-measure', 0, L, 'use the area');
  const tNeg = said('income-measure', 0, L, 'goes negative');
  const tDrop = tNeg - 1.9; // the bar crosses the baseline just before the word "negative", so the crossing is the beat
  const tRank = said('income-measure', 0, L, 'Treat every number');
  // two measures side by side: $316 stays on screen, the all-renter result drops below the same baseline
  const u = (H * 0.27) / A;
  const yb = H * 0.62;
  const cw = W * 0.17;
  const grow = spring(local, 0.3, 0.9);
  const split = spring(local, tSwap, 0.8);
  const fall = spring(local, tDrop, 1.2);
  const xa = W * (0.5 - 0.17 * split);
  const xb = W * 0.67;
  const family = (w.ts.headline as {fontFamily?: string}).fontFamily;
  const num = (x: number, text: string, color: string, op: number) => (
    <div style={{position: 'absolute', left: x, top: H * 0.25, transform: 'translate(-50%, -50%)', fontFamily: family, fontSize: w.px(150), fontWeight: 800, lineHeight: 1, color, opacity: op, whiteSpace: 'nowrap'}}>{text}</div>
  );
  const name = (x: number, top: string, color: string, op: number) => (
    <div style={{position: 'absolute', left: x, top: H * 0.76, transform: 'translateX(-50%)', fontFamily: family, fontSize: w.px(52), fontWeight: 700, color, opacity: op, whiteSpace: 'nowrap'}}>{top}</div>
  );
  const rank = spring(local, tRank, 0.5);
  // leave before the next scene dissolves in (15.1 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (14.6 - local) / 0.15));
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
        <Chrome w={w} local={local} title="Same family, a different income measure" />
        <div style={{position: 'absolute', left: W * 0.18, width: W * 0.64, top: yb - w.px(2), height: w.px(4), background: p.ink2, opacity: 0.7}} />
        <LitBar w={w} x={xa - cw / 2} y={yb - Math.max(A * u * grow, w.px(10))} width={cw} height={Math.max(A * u * grow, w.px(10))} color={p.left} glow={0.4} />
        <LitBar w={w} x={xb - cw / 2} y={yb} width={cw} height={Math.max(-B * u * fall, w.px(10))} color={p.daycare} opacity={Math.min(1, fall * 4)} />
        {num(xa, usd(A), p.leftText, grow)}
        {num(xb, `−$${Math.abs(Math.round(B)).toLocaleString('en-US')}`, p.daycareText, spring(local, tNeg - 0.1, 0.4))}
        {name(xa, 'Families with young kids', p.ink, spring(local, 0.4, 0.6))}
        {name(xb, 'All renters in the area', p.ink, spring(local, tSwap + 0.25, 0.6))}
        <div style={{position: 'absolute', left: 0, width: W, top: H * 0.855, textAlign: 'center', fontFamily: family, fontSize: w.px(40), color: p.ink2, opacity: grow}}>Money left a month, after tax</div>
        <div style={{position: 'absolute', left: 0, width: W, top: H * 0.91, textAlign: 'center', fontFamily: family, fontSize: w.px(66), fontWeight: 800, color: p.ink, opacity: rank}}>A ranking, not a budget</div>
      </div>
    </Backdrop>
  );
};
