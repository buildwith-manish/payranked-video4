// fsa-intro (13.7 s, two lines): giant "$7,500" typography on "Up to $7,500", then the catch: an FSA slab slides over a tax-credit slab and eats into it.
// The size of the bite is illustrative (no amount claimed). Numbers: data/childcare_help.json fsaLimit. Phrase times are ESTIMATED.
import React from 'react';
import help from '../../../data/childcare_help.json';
import {Backdrop, HeroNumber, fitFontSize} from '../pieces';
import {Chrome, LitBar, Say, driftStyle, lerp} from '../rows';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import {makeWorld, settle, spring} from '../tokens';
import {lineWindow, said} from '../voice';
import type {RedesignScene} from '../scene';

const L1 = 'One real lever: a Dependent Care FSA. Up to $7,500 pre-tax, if your employer offers it.';
const L2 = "But there's a catch. Put money in the FSA, and it eats into a separate tax credit.";
if (help.fsaLimit !== 7500) throw new Error('fsa-intro: data no longer says $7,500');

export const FsaIntro: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tLever = said('fsa-intro', 0, L1, 'One real lever');
  const tUpTo = said('fsa-intro', 0, L1, 'Up to $7,500');
  const tPre = said('fsa-intro', 0, L1, 'pre-tax');
  const t2 = lineWindow('fsa-intro', 1).start;
  const tEats = said('fsa-intro', 1, L2, 'it eats into');
  const v = rollValueAt(local, buildRollSegments({from: 0, to: help.fsaLimit, start: tUpTo, duration: 1.0}));
  const land = settle(local, tUpTo + 1.0);
  const move = spring(local, t2 - 0.2, 0.9);
  const fs = lerp(fitFontSize(w, '$7,500', 0.5), fitFontSize(w, '$7,500', 0.22), move);
  const y = lerp(H * 0.4, H * 0.27, move);
  const slabsIn = spring(local, t2 + 0.3, 0.7);
  const bite = spring(local, tEats, 0.8);
  const sw = W * 0.32;
  const sh = H * 0.24;
  const sy = H * 0.47;
  // the opening line fills the first seconds (no empty screen), then makes way for the number; the catch line makes way for the bite
  const leverOut = 1 - spring(local, tUpTo - 0.25, 0.35);
  const catchOut = 1 - spring(local, tEats - 0.2, 0.3);
  // leave before the next scene dissolves in (13.7 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (13.2 - local) / 0.15));
  const creditX = W * 0.5;
  const fsaX = lerp(W * 0.1, W * 0.37, bite);
  const creditW = lerp(sw, sw * 0.58, bite);
  const creditShift = lerp(0, sw - creditW, bite);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        <LitBar w={w} x={creditX + creditShift} y={sy} width={creditW} height={sh * slabsIn} color={p.neutral} opacity={slabsIn} />
        <LitBar w={w} x={fsaX} y={sy - w.px(0)} width={sw} height={sh * slabsIn} color={p.tax} opacity={slabsIn} />
      </div>
      <Chrome w={w} local={local} title="Dependent Care FSA" />
      <div data-safe="fsa-hero" style={{position: 'absolute', left: W / 2, top: y, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, land.k)})`, opacity: spring(local, tUpTo - 0.2, 0.5)}}>
        <HeroNumber w={w} text={`$${Math.round(v).toLocaleString('en-US')}`} reserve="$7,500" fontSize={fs} sweep={land.sweep} />
      </div>
      <Say w={w} top={H * 0.45} at={tLever} out={leverOut} color={p.ink}>One real lever: a Dependent Care FSA.</Say>
      <Say w={w} top={H * 0.68} at={tPre} out={1 - move} color={p.ink}>pre-tax, if your employer offers it</Say>
      <div data-safe="fsa-label" style={{position: 'absolute', left: fsaX, top: sy + sh + w.px(60), whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.taxText, opacity: slabsIn}}>FSA</div>
      <div data-safe="credit-label" style={{position: 'absolute', left: creditX + creditShift + creditW, top: sy + sh + w.px(60), transform: 'translateX(-100%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink, opacity: slabsIn}}>Child care credit</div>
      <Say w={w} top={H * 0.9} at={t2} out={catchOut} color={p.ink}>There’s a catch.</Say>
      <Say w={w} top={H * 0.9} at={tEats} color={p.ink}>The FSA eats into the credit.</Say>
      </div>
    </Backdrop>
  );
};
