// subsidy (11.6 s): a hundred dots, one per eligible child in the sample; the 16 who got a subsidy light up (data/dot_counts.json, data/childcare_help.json).
// "1.8 million of 11.8 million" is read from the locked script, not from data/. Phrase times are ESTIMATED (src/redesign/voice.ts).
// Text: shared system (src/redesign/typo.tsx): one static title, one Hero + Detail per spoken beat in a bottom band, shared scene exit.
import React from 'react';
import dots from '../../../data/dot_counts.json';
import help from '../../../data/childcare_help.json';
import {Backdrop} from '../pieces';
import {Chrome, driftStyle} from '../rows';
import {smoothSpring} from '../countdown/choreo';
import {makeWorld, mixHex, rgba, spring} from '../tokens';
import {Detail, Hero, roleSizes, sceneExit} from '../typo';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'Help exists. It barely reaches anyone. Only 16% of eligible kids actually get a subsidy — about 1.8 million out of 11.8 million.';
if (dots.subsidy.lit !== 16 || dots.subsidy.total !== 100 || help.subsidyPercent !== 16) throw new Error('subsidy: data no longer says 16 of 100');

/** Every spoken-word beat this scene times its dots and Hero beats to. Pure (no frame/local in) — the single source both
 * the component below and the SFX pass (src/audio/sceneSfx.ts) read, so sound can never drift from what is on screen. */
export const subsidyBeats = () => ({
  tHelp: said('subsidy', 0, L, 'Help exists'),
  tBarely: said('subsidy', 0, L, 'It barely'),
  tOnly: said('subsidy', 0, L, 'Only 16%'),
  tMil: said('subsidy', 0, L, 'about 1.8 million'),
});

export const Subsidy: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const {tHelp, tBarely, tOnly, tMil} = subsidyBeats();
  // 10 x 10 grid, centred; sits above the bottom band that carries one Hero + Detail per beat
  const pitch = H * 0.052;
  const d = pitch * 0.62;
  const gx = W * 0.5 - pitch * 4.5;
  const gy = H * 0.215;
  const sizes = roleSizes(w);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  type Beat = {at: number; hero: {text: string} | {value: number; suffix: string}; detail: string};
  const beats: Beat[] = [
    {at: tHelp, hero: {text: 'Help exists'}, detail: 'each dot is one eligible child'},
    {at: tBarely, hero: {text: 'It barely reaches anyone'}, detail: 'most dots stay dark'},
    {at: tOnly, hero: {value: help.subsidyPercent, suffix: '%'}, detail: 'of eligible kids get a subsidy'},
    {at: tMil, hero: {text: 'About 1.8 million'}, detail: 'out of 11.8 million eligible kids'},
  ];
  const exit = sceneExit(local, 11.6);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        {Array.from({length: 100}, (_, i) => {
          const r = Math.floor(i / 10);
          const c = i % 10;
          const appear = spring(local, tHelp - 0.2 + (r + c) * 0.03, 0.6);
          const isLit = i < dots.subsidy.lit;
          const on = isLit ? spring(local, tOnly + 0.1 + i * 0.04, 0.45) : 0;
          const dim = spring(local, tBarely, 0.6);
          const col = mixHex(p.ink3, p.ink, on);
          return <div key={i} style={{position: 'absolute', left: gx + c * pitch, top: gy + r * pitch, width: d, height: d, borderRadius: '50%', opacity: appear * (0.55 - 0.15 * dim * (1 - on) + 0.45 * on), background: `radial-gradient(circle at 30% 25%, ${mixHex(col, '#ffffff', 0.3)} 0%, ${col} 50%, ${mixHex(col, p.deep, 0.5)} 100%)`, boxShadow: on > 0 ? `0 0 ${d * 0.9}px ${rgba(p.ink, 0.5 * on)}` : `${w.cast.x * d * 0.2}px ${w.cast.y * d * 0.25}px ${d * 0.3}px ${rgba(p.deep, 0.5)}`}} />;
        })}
      </div>
      <Chrome w={w} local={local} title="Eligible kids who get a subsidy" />
      {beats.map((b, i) => {
        const next = beats[i + 1];
        const out = next ? smoothSpring(local, next.at - 0.05, 0.18) : 0;
        if (local < b.at - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={b.at}>
            {'text' in b.hero
              ? <Hero w={w} local={local} at={b.at} out={out} text={b.hero.text} left={W / 2} top={heroY} color={p.ink} maxWidth={w.safe.width} lines={[b.hero.text]} safe={`hero-${i}`} />
              : <Hero w={w} local={local} at={b.at} out={out} value={b.hero.value} suffix={b.hero.suffix} step={1} dur={0.9} left={W / 2} top={heroY} color={p.ink} safe={`hero-${i}`} />}
            <Detail w={w} local={local} at={b.at + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${i}`}>{b.detail}</Detail>
          </React.Fragment>
        );
      })}
      </div>
    </Backdrop>
  );
};
