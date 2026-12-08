// fsa-vs-credit (11.8 s): two columns, FSA saves $1,474 and the credit alone saves $2,100; the credit wins by $626 (data/childcare_help.json).
// Green marks the saving that wins; the FSA column is tax-coloured. Phrase times are ESTIMATED.
// Text: shared system (src/redesign/typo.tsx): one static title, one Hero + Detail per spoken beat in a bottom band, shared scene exit.
// Each amount is on screen once: it is the Hero while spoken, then moves up to label its column.
import React from 'react';
import help from '../../../data/childcare_help.json';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle, usd} from '../rows';
import {smoothSpring} from '../countdown/choreo';
import {makeWorld, rgba, spring} from '../tokens';
import {Detail, Hero, Label, roleSizes, sceneExit} from '../typo';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'For this family: FSA saves $1,474. The credit alone saves $2,100. The credit wins here — by $626.';
if (help.credit.value - help.fsa.value !== help.creditAdvantage) throw new Error('fsa-vs-credit: 2,100 - 1,474 no longer equals the stated advantage');

export const FsaVsCredit: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tFamily = said('fsa-vs-credit', 0, L, 'For this family');
  const tFsa = said('fsa-vs-credit', 0, L, 'FSA saves');
  const tCredit = said('fsa-vs-credit', 0, L, 'The credit alone');
  const tWins = said('fsa-vs-credit', 0, L, 'The credit wins');
  const tBy = said('fsa-vs-credit', 0, L, 'by $626');
  // columns sit above the bottom band that carries one Hero + Detail per beat
  const base = H * 0.68;
  const u = (H * 0.36) / help.credit.value;
  const bw = W * 0.2;
  const xF = W * 0.3 - bw / 2;
  const xC = W * 0.7 - bw / 2;
  const gF = spring(local, tFsa - 0.2, 0.9);
  const gC = spring(local, tCredit - 0.2, 0.9);
  const win = spring(local, tWins, 0.6);
  const by = spring(local, tBy, 0.6);
  // both column names stand from the start so the opening shows what is being compared
  const names = spring(local, 0.15, 0.6);
  const exit = sceneExit(local, 11.8);
  const hF = help.fsa.value * u * gF;
  const hC = help.credit.value * u * gC;
  const yTopF = base - help.fsa.value * u;
  const yTopC = base - help.credit.value * u;
  const sizes = roleSizes(w);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  type Beat = {at: number; hero: {text: string} | {value: number}; detail: string; color: string};
  const beats: Beat[] = [
    {at: tFamily, hero: {text: 'Which saves more?'}, detail: 'the FSA or the child care credit', color: p.ink},
    {at: tFsa, hero: {value: help.fsa.value}, detail: 'saved with the Dependent Care FSA', color: p.taxText},
    {at: tCredit, hero: {value: help.credit.value}, detail: 'saved with the child care credit alone', color: p.leftText},
    {at: tWins, hero: {text: 'The credit wins'}, detail: 'the bigger saving here', color: p.leftText},
    {at: tBy, hero: {value: help.creditAdvantage}, detail: 'more than the FSA saves', color: p.leftText},
  ];
  // the column's amount takes over from the Hero when the next beat starts
  const valueY = (h: number) => base - h - sizes.label * 0.9;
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
      <Label w={w} local={local} at={tCredit} left={W * 0.3} top={valueY(hF)} anchor="center" color={p.taxText} safe="fsa-val">{usd(help.fsa.value)}</Label>
      <Label w={w} local={local} at={tWins} left={W * 0.7} top={valueY(hC)} anchor="center" color={p.leftText} safe="credit-val">{usd(help.credit.value)}</Label>
      <div data-safe="fsa-name" style={{position: 'absolute', left: W * 0.3, top: base + H * 0.04, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.taxText, opacity: names}}>Dependent Care FSA</div>
      <div data-safe="credit-name" style={{position: 'absolute', left: W * 0.7, top: base + H * 0.04, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.leftText, opacity: names}}>Child care credit</div>
      {beats.map((b, i) => {
        const next = beats[i + 1];
        const out = next ? smoothSpring(local, next.at - 0.05, 0.18) : 0;
        if (local < b.at - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={b.at}>
            {'text' in b.hero
              ? <Hero w={w} local={local} at={b.at} out={out} text={b.hero.text} left={W / 2} top={heroY} color={b.color} maxWidth={w.safe.width} lines={[b.hero.text]} safe={`hero-${i}`} />
              : <Hero w={w} local={local} at={b.at} out={out} value={b.hero.value} prefix="$" step={b.hero.value < 1000 ? 10 : 100} dur={0.8} left={W / 2} top={heroY} color={b.color} safe={`hero-${i}`} />}
            <Detail w={w} local={local} at={b.at + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${i}`}>{b.detail}</Detail>
          </React.Fragment>
        );
      })}
      </div>
    </Backdrop>
  );
};
