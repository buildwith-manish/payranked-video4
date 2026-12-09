// fsa-intro (13.7 s, two lines): giant "$7,500" typography on "Up to $7,500", then the catch: an FSA slab slides over a tax-credit slab and eats into it.
// The size of the bite is illustrative (no amount claimed). Numbers: data/childcare_help.json fsaLimit. Phrase times are ESTIMATED.
// Text: shared system (src/redesign/typo.tsx): one static title, one Hero + Detail per spoken beat in a bottom band, shared scene exit.
import React from 'react';
import help from '../../../data/childcare_help.json';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle, lerp} from '../rows';
import {smoothSpring} from '../countdown/choreo';
import {makeWorld, spring} from '../tokens';
import {Detail, Hero, roleSizes, sceneExit} from '../typo';
import {lineWindow, said} from '../voice';
import type {RedesignScene} from '../scene';

const L1 = 'One real lever: a Dependent Care FSA. Up to $7,500 pre-tax, if your employer offers it.';
const L2 = "But there's a catch. Put money in the FSA, and it eats into a separate tax credit.";
if (help.fsaLimit !== 7500) throw new Error('fsa-intro: data no longer says $7,500');

/** Every spoken-word beat this scene times its text, slabs and the bite to. Pure (no frame/local in) — the single source
 * both the component below and the SFX pass (src/audio/sceneSfx.ts) read, so sound can never drift from what is on screen. */
export const fsaIntroBeats = () => ({
  tLever: said('fsa-intro', 0, L1, 'One real lever'),
  tUpTo: said('fsa-intro', 0, L1, 'Up to $7,500'),
  t2: lineWindow('fsa-intro', 1).start,
  tEats: said('fsa-intro', 1, L2, 'it eats into'),
});

export const FsaIntro: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const {tLever, tUpTo, t2, tEats} = fsaIntroBeats();
  // the slabs stand side by side from the first beat (no empty screen); the bite is the catch
  const slabsIn = spring(local, tLever + 0.3, 0.7);
  const bite = spring(local, tEats, 0.8);
  const sw = W * 0.32;
  const sh = H * 0.22;
  const sy = H * 0.36;
  const sizes = roleSizes(w);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  type Beat = {at: number; hero: {text: string} | {value: number; prefix: string}; detail: string};
  const beats: Beat[] = [
    {at: tLever, hero: {text: 'One real lever'}, detail: 'a Dependent Care FSA'},
    {at: tUpTo, hero: {value: help.fsaLimit, prefix: '$'}, detail: 'pre-tax, if your employer offers it'},
    {at: t2, hero: {text: "There's a catch"}, detail: 'the FSA and a tax credit overlap'},
    {at: tEats, hero: {text: 'Eats into the credit'}, detail: 'money in the FSA shrinks the child care credit'},
  ];
  const exit = sceneExit(local, 13.7);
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
      <div data-safe="fsa-label" style={{position: 'absolute', left: fsaX, top: sy + sh + w.px(60), whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.taxText, opacity: slabsIn}}>FSA</div>
      <div data-safe="credit-label" style={{position: 'absolute', left: creditX + creditShift + creditW, top: sy + sh + w.px(60), transform: 'translateX(-100%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink, opacity: slabsIn}}>Child care credit</div>
      {beats.map((b, i) => {
        const next = beats[i + 1];
        const out = next ? smoothSpring(local, next.at - 0.05, 0.18) : 0;
        if (local < b.at - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={b.at}>
            {'text' in b.hero
              ? <Hero w={w} local={local} at={b.at} out={out} text={b.hero.text} left={W / 2} top={heroY} color={p.ink} maxWidth={w.safe.width} lines={[b.hero.text]} safe={`hero-${i}`} />
              : <Hero w={w} local={local} at={b.at} out={out} value={b.hero.value} prefix={b.hero.prefix} step={100} dur={1.0} left={W / 2} top={heroY} color={p.ink} safe={`hero-${i}`} />}
            <Detail w={w} local={local} at={b.at + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${i}`}>{b.detail}</Detail>
          </React.Fragment>
        );
      })}
      </div>
    </Backdrop>
  );
};
