// income-measure (15.1 s): the same family, measured against a different income. One green slab above a baseline ($316). On "swap the income measure"
// it re-measures: a second slab drops below the baseline and -$129 lands on it. Text uses the shared system (typo.tsx).
// Phrase times are ESTIMATED (src/redesign/voice.ts). Numbers: data/dc_income_measure.json.
import React from 'react';
import measure from '../../../data/dc_income_measure.json';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, usd} from '../rows';
import {makeWorld, spring} from '../tokens';
import {Hero, Label, sceneExit, stepBack} from '../typo';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = "One caution: swap the income measure — use the area's overall renter median instead of families with young kids — and this same family goes negative, about -$129. Treat every number here as a ranking, not a budget.";
const A = measure.youngFamilyIncome;
const B = measure.allRenterIncome;

/** Every spoken-word beat this scene times its two slabs and Hero numbers to. Pure (no frame/local in) — the single
 * source both the component below and the SFX pass (src/audio/sceneSfx.ts) read, so sound can never drift from what
 * is on screen. tDrop is the derived moment the second slab crosses the baseline, kept here too so the SFX pass never
 * re-derives the -1.9 offset separately from the picture. */
export const incomeMeasureBeats = () => {
  const tSwap = said('income-measure', 0, L, 'swap the income measure');
  const tMedian = said('income-measure', 0, L, 'use the area');
  const tNeg = said('income-measure', 0, L, 'goes negative');
  const tRank = said('income-measure', 0, L, 'Treat every number');
  return {tSwap, tMedian, tNeg, tDrop: tNeg - 1.9, tRank};
};

export const IncomeMeasure: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const {tSwap, tNeg, tDrop, tRank} = incomeMeasureBeats();
  // two measures side by side: $316 stays on screen, the all-renter result drops below the same baseline
  const u = (H * 0.27) / A;
  const yb = H * 0.62;
  const cw = W * 0.17;
  const grow = spring(local, 0.3, 0.9);
  const split = spring(local, tSwap, 0.8);
  const fall = spring(local, tDrop, 1.2);
  const xa = W * (0.5 - 0.17 * split);
  const xb = W * 0.67;
  // the measure being talked about is full strength; the other recedes
  const toB = spring(local, tSwap, 0.5);
  const back = spring(local, tRank, 0.5); // on the closing line both come back evenly
  const dimA = stepBack(1 - toB * (1 - back));
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: sceneExit(local, 15.1)}}>
        <Chrome w={w} local={local} title="Same family, a different income measure" />
        <div style={{position: 'absolute', left: W * 0.18, width: W * 0.64, top: yb - w.px(2), height: w.px(4), background: p.ink2, opacity: 0.7}} />
        <LitBar w={w} x={xa - cw / 2} y={yb - Math.max(A * u * grow, w.px(10))} width={cw} height={Math.max(A * u * grow, w.px(10))} color={p.left} glow={0.4} />
        <LitBar w={w} x={xb - cw / 2} y={yb} width={cw} height={Math.max(-B * u * fall, w.px(10))} color={p.daycare} opacity={Math.min(1, fall * 4)} />
        <Hero w={w} local={local} at={0.3} dur={0.01} step={1} value={A} prefix="$" scale={1.4} left={xa} top={H * 0.25} color={p.leftText} dim={dimA} safe="num-a" />
        <Hero w={w} local={local} at={tNeg - 0.1} dur={0.01} step={1} value={Math.abs(Math.round(B))} prefix="−$" scale={1.4} left={xb} top={H * 0.25} color={p.daycareText} safe="num-b" />
        <Label w={w} local={local} at={0.4} left={xa} top={H * 0.765} dim={dimA} safe="name-a">Families with young kids</Label>
        <Label w={w} local={local} at={tSwap + 0.25} left={xb} top={H * 0.765} safe="name-b">All renters in the area</Label>
        <Label w={w} local={local} at={0.3} out={back} left={W * 0.5} top={H * 0.85} color={p.ink2} safe="unit">Money left a month, after tax</Label>
        <Hero w={w} local={local} at={tRank} text="A ranking, not a budget" lines={['A ranking, not a budget']} left={W * 0.5} top={H * 0.875} scale={0.8} safe="close" />
      </div>
    </Backdrop>
  );
};
