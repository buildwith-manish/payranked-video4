// verdict (6.9 s, typographic): the least and the most money left after tax. Numbers: data/final_table.json (min and max of money_left_after_tax).
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, HeroNumber, fitFontSize, rollingText} from '../pieces';
import {Chrome, LitBar, Say, driftStyle} from '../rows';
import {makeWorld, mixHex, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = "Washington leaves the least. Atlanta leaves the most. Check what's left — not just the daycare bill.";
const sorted = [...table].sort((a, b) => a.money_left_after_tax - b.money_left_after_tax);
const lo = sorted[0];
const hi = sorted[sorted.length - 1];
if (lo.city !== 'Washington' || hi.city !== 'Atlanta') throw new Error('verdict: the least and the most are no longer Washington and Atlanta');
const LO = Math.round(lo.money_left_after_tax);
const HI = Math.round(hi.money_left_after_tax);

export const Verdict: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tLo = said('verdict', 0, L, 'Washington leaves');
  const tHi = said('verdict', 0, L, 'Atlanta leaves');
  const tCheck = said('verdict', 0, L, 'Check what');
  const a = rollingText(local, {from: 0, to: LO, start: tLo, duration: 0.8, prefix: '$'});
  const b = rollingText(local, {from: 0, to: HI, start: tHi, duration: 0.8, prefix: '$'});
  const fs = fitFontSize(w, '$1,965', 0.27);
  // leave before the next scene dissolves in (6.9 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (6.4 - local) / 0.15));
  const barMax = W * 0.36;
  const col = (cx: number, name: string, at: number, r: ReturnType<typeof rollingText>, val: number, reserve: string) => {
    const k = spring(local, at - 0.1, 0.6);
    // both city names stand from the start (no empty half-screen); the name brightens when it is spoken
    const nk = spring(local, 0.2, 0.6);
    return (
      <>
        <div data-safe={`name-${name}`} style={{position: 'absolute', left: cx, top: H * 0.27, transform: `translate(-50%, -50%) translateY(${(1 - nk) * w.px(30)}px)`, whiteSpace: 'nowrap', ...w.ts.headline, lineHeight: 1.1, color: mixHex(p.ink2, p.ink, k), opacity: nk}}>{name}</div>
        <div data-safe={`hero-${name}`} style={{position: 'absolute', left: cx, top: H * 0.45, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, r.k)})`, opacity: k}}>
          <HeroNumber w={w} text={r.text} reserve={reserve} fontSize={fs} tint="left" sweep={r.sweep} />
        </div>
        <LitBar w={w} x={cx - barMax / 2} y={H * 0.6} width={Math.max(w.px(12), (val / HI) * barMax * spring(local, at, 0.9))} height={w.px(26)} color={p.left} opacity={k} />
        <div data-safe={`cap-${name}`} style={{position: 'absolute', left: cx, top: H * 0.67, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink2, opacity: k}}>left a month, after tax</div>
      </>
    );
  };
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        {col(W * 0.27, 'Washington', tLo, a, LO, '$316')}
        {col(W * 0.73, 'Atlanta', tHi, b, HI, '$1,965')}
      </div>
      <Chrome w={w} local={local} title="Money left after tax: least and most" />
      <Say w={w} top={H * 0.87} at={tCheck} color={p.ink}>Check what’s left, not just the daycare bill.</Say>
      </div>
    </Backdrop>
  );
};
