// income-measure (15.1 s): the same family, measured against a different income. One green slab above a baseline ($316). On "swap the income measure"
// it re-measures: the slab drops below the baseline to -$129 and the number rolls through zero (a sign and an arrow carry the loss).
// Phrase times are ESTIMATED (src/redesign/voice.ts). Numbers: data/dc_income_measure.json.
import React from 'react';
import measure from '../../../data/dc_income_measure.json';
import {Backdrop, HeroNumber, fitFontSize} from '../pieces';
import {Chrome, LitBar, Say, driftStyle, lerp, usd} from '../rows';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import {makeWorld, mixHex, settle, spring} from '../tokens';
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
  const tRank = said('income-measure', 0, L, 'Treat every number');
  const u = (H * 0.27) / A;
  const yb = H * 0.62;
  const cx = W / 2;
  const cw = W * 0.2;
  const s = spring(local, tMedian + 0.2, 1.1);
  const value = lerp(A, B, s);
  const grow = spring(local, 0.3, 0.9);
  const v = rollValueAt(local, buildRollSegments({from: A, to: B, start: tMedian + 0.2, duration: 1.1}));
  const text = `${v < 0 ? '−' : ''}$${Math.abs(Math.round(v)).toLocaleString('en-US')}`;
  const land = settle(local, tMedian + 0.2 + 1.1);
  const h = value * u * grow;
  const neg = value < 0;
  const color = mixHex(p.left, p.neutral, 0.4 * Math.min(1, Math.max(0, -value / 129)));
  const fs = fitFontSize(w, '−$129', 0.2);
  const nameA = 1 - spring(local, tSwap, 0.5);
  const nameB = spring(local, tSwap + 0.2, 0.6);
  const arrow = spring(local, tNeg, 0.6);
  const rank = spring(local, tRank, 0.6);
  const lab: React.CSSProperties = {position: 'absolute', left: cx, whiteSpace: 'nowrap', textAlign: 'center', transform: 'translateX(-50%)', ...w.ts.label, lineHeight: 1.1};
  return (
    <Backdrop w={w}>
      <div style={driftStyle(w, local)}>
        <div style={{position: 'absolute', left: cx - cw * 0.9, width: cw * 1.8, top: yb - w.px(2), height: w.px(4), borderRadius: w.px(2), background: p.ink2, opacity: 0.7}} />
        <LitBar w={w} x={cx - cw / 2} y={neg ? yb : yb - Math.max(h, w.px(10))} width={cw} height={Math.max(Math.abs(h), w.px(10))} color={color} glow={neg ? 0 : 0.4} />
      </div>
      <Chrome w={w} local={local} title="Same family, a different income measure" />
      <div data-safe="hero-left" style={{position: 'absolute', left: cx, top: H * 0.28, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, land.k)})`, opacity: spring(local, 0.3, 0.6)}}>
        <HeroNumber w={w} text={text} reserve={usd(B)} fontSize={fs} tint="left" sweep={land.sweep} />
      </div>
      <div data-safe="arrow" style={{...lab, top: H * 0.28 + fs * 0.55, color: p.leftText, opacity: arrow}}>▼ a month, after tax</div>
      <div data-safe="name-a" style={{...lab, top: yb + H * 0.16, color: p.ink2, opacity: nameA * spring(local, 0.4, 0.6)}}>Families with young kids</div>
      <div data-safe="name-b" style={{...lab, top: yb + H * 0.16, color: p.ink, opacity: nameB}}>All renters in the area</div>
      <Say w={w} top={H * 0.895} a={rank} color={p.ink}>A ranking, not a budget</Say>
    </Backdrop>
  );
};
