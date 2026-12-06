// income-measure (15.1 s): the same family, measured against a different income. One green slab above a baseline ($316). On "swap the income measure"
// it re-measures: the slab drops below the baseline to -$129 and the number rolls through zero (a sign and an arrow carry the loss).
// Phrase times are ESTIMATED (src/redesign/voice.ts). Numbers: data/dc_income_measure.json.
import React from 'react';
import measure from '../../../data/dc_income_measure.json';
import {Backdrop, HeroNumber, fitFontSize} from '../pieces';
import {Chrome, LitBar, Say, lerp, usd, pushStyle} from '../rows';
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
  const tDrop = tNeg - 1.9; // the bar crosses the baseline just before the word "negative", so the crossing is the beat
  const tRank = said('income-measure', 0, L, 'Treat every number');
  const u = (H * 0.27) / A;
  const yb = H * 0.62;
  const cx = W / 2;
  const cw = W * 0.2;
  const grow = spring(local, 0.3, 0.9);
  // measured again in two moves: the first measure is struck (the bar drops back to the baseline), then it falls below it
  const vA = rollValueAt(local, buildRollSegments({from: A, to: 0, start: tMedian + 0.2, duration: 1.0}));
  const vB = rollValueAt(local, buildRollSegments({from: 0, to: B, start: tDrop, duration: 1.4}));
  const v = local < tDrop ? vA : vB;
  const value = v;
  const text = `${v < 0 ? '−' : ''}$${Math.abs(Math.round(v)).toLocaleString('en-US')}`;
  const land = settle(local, tDrop + 1.4);
  const h = value * u * grow;
  const neg = value < 0;
  const color = mixHex(p.left, p.neutral, 0.4 * Math.min(1, Math.max(0, -value / 129)));
  const fs = fitFontSize(w, '−$129', 0.2);
  const nameA = 1 - spring(local, tSwap, 0.5);
  const nameB = spring(local, tSwap + 0.25, 0.6);
  const arrow = spring(local, tNeg, 0.6);
  const rank = spring(local, tRank, 0.6);
  const lab: React.CSSProperties = {position: 'absolute', left: cx, whiteSpace: 'nowrap', textAlign: 'center', transform: 'translateX(-50%)', ...w.ts.label, lineHeight: 1.1};
  return (
    <Backdrop w={w}>
      <div style={pushStyle(w, local, [{at: tRank + 0.3, amount: 0.022, response: 4.2}])}>
      <div style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', left: cx - cw * 0.9, width: cw * 1.8, top: yb - w.px(2), height: w.px(4), borderRadius: w.px(2), background: p.ink2, opacity: 0.7}} />
        <LitBar w={w} x={cx - cw / 2} y={neg ? yb : yb - Math.max(h, w.px(10))} width={cw} height={Math.max(Math.abs(h), w.px(10))} color={color} glow={neg ? 0 : 0.4} />
      </div>
      <Chrome w={w} local={local} title="Same family, a different income measure" />
      <div data-safe="hero-left" style={{position: 'absolute', left: cx, top: H * 0.28, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, land.k)})`, opacity: spring(local, 0.3, 0.6)}}>
        <HeroNumber w={w} text={text} reserve={usd(B)} fontSize={fs} tint="left" sweep={land.sweep} />
      </div>
      <div data-safe="arrow" style={{...lab, top: H * 0.28 + fs * 0.55, color: p.leftText, opacity: arrow}}>▼ a month, after tax</div>
      <div data-safe="name-a" style={{...lab, top: yb + H * 0.16, color: p.ink2, opacity: nameA * spring(local, 0.4, 0.6), transform: `translateX(calc(-50% - ${(1 - nameA) * W * 0.06}px))`}}>Families with young kids</div>
      <div data-safe="name-b" style={{...lab, top: yb + H * 0.16, color: p.ink, opacity: nameB, transform: `translateX(calc(-50% + ${(1 - nameB) * W * 0.06}px))`}}>All renters in the area</div>
      {/* what the first measure gave: the old bar stays as a dashed comparison, so the fall is legible */}
      <div style={{position: 'absolute', left: cx - cw / 2 - cw - W * 0.02 + (1 - spring(local, tNeg + 1.5, 0.8)) * -W * 0.04, top: yb - A * u, width: cw, height: A * u, boxSizing: 'border-box', border: `${w.px(3)}px dashed ${mixHex(p.leftText, p.deep, 0.35)}`, borderRadius: w.px(12), opacity: 0.9 * spring(local, tNeg + 1.5, 0.8)}} />
      <div style={{position: 'absolute', left: cx - cw / 2 - cw - W * 0.02, top: yb + H * 0.052, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1, color: p.ink2, opacity: 0.85 * spring(local, tNeg + 1.7, 0.7)}}>{`on the family measure: ${usd(A)}`}</div>
      <Say w={w} top={H * 0.895} at={tRank} color={p.ink}>A ranking, not a budget</Say>
      </div>
    </Backdrop>
  );
};
