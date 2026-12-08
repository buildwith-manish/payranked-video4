// fsa-vs-credit (11.8 s): two columns, FSA saves $1,474 and the credit alone saves $2,100; the credit wins by $626 (data/childcare_help.json).
// Green marks the saving that wins; the FSA column is tax-coloured. Phrase times are ESTIMATED.
import React from 'react';
import help from '../../../data/childcare_help.json';
import {Backdrop, HeroNumber, fitFontSize} from '../pieces';
import {Chrome, LitBar, Say, driftStyle, lerp, usd} from '../rows';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import {makeWorld, rgba, settle, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'For this family: FSA saves $1,474. The credit alone saves $2,100. The credit wins here — by $626.';
if (help.credit.value - help.fsa.value !== help.creditAdvantage) throw new Error('fsa-vs-credit: 2,100 - 1,474 no longer equals the stated advantage');

export const FsaVsCredit: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tFsa = said('fsa-vs-credit', 0, L, 'FSA saves');
  const tCredit = said('fsa-vs-credit', 0, L, 'The credit alone');
  const tWins = said('fsa-vs-credit', 0, L, 'The credit wins');
  const tBy = said('fsa-vs-credit', 0, L, 'by $626');
  const base = H * 0.73;
  const u = (H * 0.38) / help.credit.value;
  const bw = W * 0.2;
  const xF = W * 0.3 - bw / 2;
  const xC = W * 0.7 - bw / 2;
  const gF = spring(local, tFsa - 0.2, 0.9);
  const gC = spring(local, tCredit - 0.2, 0.9);
  const vF = rollValueAt(local, buildRollSegments({from: 0, to: help.fsa.value, start: tFsa, duration: 0.9}));
  const vC = rollValueAt(local, buildRollSegments({from: 0, to: help.credit.value, start: tCredit, duration: 0.9}));
  const lF = settle(local, tFsa + 0.9);
  const lC = settle(local, tCredit + 0.9);
  const win = spring(local, tWins, 0.6);
  const by = spring(local, tBy, 0.6);
  const lw = settle(local, tBy + 0.2);
  const fs = fitFontSize(w, '$1,474', 0.2);
  // both column names stand from the start so the opening shows what is being compared; leave before the next scene dissolves in (11.8 s, 0.5 s transition)
  const names = spring(local, 0.15, 0.6);
  const exit = Math.min(1, Math.max(0, (11.3 - local) / 0.15));
  const hF = help.fsa.value * u * gF;
  const hC = help.credit.value * u * gC;
  const yTopF = base - help.fsa.value * u;
  const yTopC = base - help.credit.value * u;
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        <div style={{position: 'absolute', left: W * 0.14, width: W * 0.72, top: base, height: w.px(3), background: rgba(p.ink2, 0.5)}} />
        <LitBar w={w} x={xF} y={base - hF} width={bw} height={Math.max(hF, w.px(8))} color={p.tax} opacity={1 - 0.25 * win} />
        <LitBar w={w} x={xC} y={base - hC} width={bw} height={Math.max(hC, w.px(8))} color={p.left} glow={win} />
        <div style={{position: 'absolute', left: xF + bw, width: xC - xF - bw + w.px(0), top: yTopF, height: 0, borderTop: `${w.px(4)}px dashed ${rgba(p.ink, 0.7)}`, opacity: by}} />
        <div style={{position: 'absolute', left: xC - w.px(4), top: yTopF - (yTopF - yTopC) * by, width: w.px(6), height: (yTopF - yTopC) * by, borderRadius: w.px(3), background: rgba(p.leftText, 0.95), opacity: by}} />
      </div>
      <Chrome w={w} local={local} title="FSA or credit, for this family" />
      <div data-safe="fsa-val" style={{position: 'absolute', left: W * 0.3, top: base - hF - H * 0.1, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, lF.k)})`, opacity: spring(local, tFsa - 0.1, 0.5)}}>
        <HeroNumber w={w} text={usd(vF)} reserve="$1,474" fontSize={fs} sweep={lF.sweep} />
      </div>
      <div data-safe="credit-val" style={{position: 'absolute', left: W * 0.7, top: base - hC - H * 0.1, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, lC.k)})`, opacity: spring(local, tCredit - 0.1, 0.5)}}>
        <HeroNumber w={w} text={usd(vC)} reserve="$2,100" fontSize={fs} tint="left" sweep={lC.sweep} />
      </div>
      <div data-safe="fsa-name" style={{position: 'absolute', left: W * 0.3, top: base + H * 0.04, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.taxText, opacity: names}}>Dependent Care FSA</div>
      <div data-safe="credit-name" style={{position: 'absolute', left: W * 0.7, top: base + H * 0.04, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.leftText, opacity: names}}>Child care credit</div>
      <div data-safe="by" style={{position: 'absolute', left: W * 0.5, top: (yTopF + yTopC) / 2, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * Math.min(1.04, lw.k)})`, whiteSpace: 'nowrap', ...w.ts.headline, fontSize: (w.ts.headline as {fontSize: number}).fontSize * 1.15, lineHeight: 1.1, color: p.leftText, opacity: by}}>{`+${usd(help.creditAdvantage)}`}</div>
      <Say w={w} top={H * 0.915} at={tWins} color={p.ink}>The credit wins here.</Say>
      </div>
    </Backdrop>
  );
};
