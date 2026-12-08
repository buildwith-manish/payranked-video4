// verdict (6.9 s, typographic): the least and the most money left after tax. Numbers: data/final_table.json (min and max of money_left_after_tax).
// Phrase times are measured (src/redesign/voice.ts). One accent: the green rule on the city being said.
// Text: shared system (src/redesign/typo.tsx): one static title, one Hero + Detail per spoken beat in a bottom band, shared scene exit.
// Each beat is on screen once: a city's amount is the Hero while spoken, then moves into that city's plate. The last beat stays in the band.
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle} from '../rows';
import {smoothSpring} from '../countdown/choreo';
import {makeWorld, rgba, spring} from '../tokens';
import {Detail, Hero, Label, roleSizes, sceneExit, stepBack} from '../typo';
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
  const cities = [
    {id: 'wa', name: 'Washington', value: LO, at: tLo, hero: said('verdict', 0, L, 'the least'), end: tHi},
    {id: 'atl', name: 'Atlanta', value: HI, at: tHi, hero: said('verdict', 0, L, 'the most'), end: tCheck},
  ];
  const fmt = (v: number) => `$${v.toLocaleString('en-US')}`;
  const sizes = roleSizes(w);
  const rowH = H * 0.185;
  const plateH = H * 0.155;
  const top = H * 0.19;
  const x = w.safe.left;
  const pw = w.safe.width;
  const textX = x + w.px(72);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  const exit = sceneExit(local, 6.9);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        {cities.map((c, i) => {
          const arrive = spring(local, c.at - 0.3, 0.7); // the plate itself slides in before its words
          const gone = spring(local, c.end - 0.05, 0.5);
          const on = spring(local, c.at - 0.1, 0.5) * (1 - gone);
          const dim = stepBack(1 - gone);
          const y = top + i * rowH;
          const slide = (1 - arrive) * -W * 0.07;
          const shown = local >= c.end - 0.1;
          return (
            <React.Fragment key={c.id}>
              <div
                data-safe={`plate-${c.id}`}
                style={{
                  position: 'absolute', left: x + slide, top: y, width: pw, height: plateH,
                  borderRadius: w.px(18), boxSizing: 'border-box',
                  background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.5)}, ${rgba(p.base, 0.32)})`,
                  border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.14)}`,
                  boxShadow: `0 ${w.px(18)}px ${w.px(40)}px ${rgba(p.deep, 0.45)}`,
                  opacity: arrive * dim,
                }}
              />
              <LitBar w={w} x={x + w.px(30) + slide} y={y + plateH * 0.2} width={w.px(12)} height={plateH * 0.6} color={p.left} glow={on * 0.8} opacity={arrive * dim} />
              <Label w={w} local={local} at={c.at} dim={dim} left={textX} top={y + plateH * 0.5} anchor="left" safe={`name-${c.id}`}>{c.name}</Label>
              {shown ? <Label w={w} local={local} at={c.end} dim={dim} color={p.leftText} left={x + pw - w.px(72)} top={y + plateH * 0.5} anchor="right" safe={`amount-${c.id}`}>{fmt(c.value)}</Label> : null}
            </React.Fragment>
          );
        })}
      </div>
      <Chrome w={w} local={local} title="Money left after tax: least and most" />
      {cities.map((c) => {
        const out = smoothSpring(local, c.end - 0.05, 0.18);
        if (local < c.hero - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={c.id}>
            <Hero w={w} local={local} at={c.hero} out={out} value={c.value} prefix="$" step={1} dur={0.35} left={W / 2} top={heroY} color={p.leftText} safe={`hero-${c.id}`} />
            <Detail w={w} local={local} at={c.hero + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${c.id}`}>left a month, after tax</Detail>
          </React.Fragment>
        );
      })}
      <Hero w={w} local={local} at={tCheck} text="Check what’s left" left={W / 2} top={heroY} color={p.leftText} maxWidth={w.safe.width} lines={['Check what’s left']} safe="hero-check" />
      <Detail w={w} local={local} at={tCheck + 0.3} left={W / 2} top={detailY} safe="detail-check">not just the daycare bill</Detail>
      </div>
    </Backdrop>
  );
};
