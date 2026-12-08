// next (13.1 s, typographic): the series. This video's two slabs (rent, daycare) are joined by state tax and "everything this video left out", and fold into ONE combined ranking bar.
// Slab widths are illustrative (no figure is claimed). Phrase times are measured (src/redesign/voice.ts). One accent: the lit slab being said.
// Text: shared system (src/redesign/typo.tsx): the PayRanked brand label as the static title, one Hero + Detail per spoken beat in a bottom band, shared scene exit.
// Each beat is on screen once: the combined ranking is the Hero while spoken, then moves under the merged bar as a Label. The last beat stays in the band.
import React from 'react';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle} from '../rows';
import {smoothSpring} from '../countdown/choreo';
import {makeWorld, spring} from '../tokens';
import {Detail, Hero, Label, roleSizes, sceneExit, stepBack} from '../typo';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'This is part of the PayRanked series. Next: what your salary really buys in every metro — rent, daycare, state tax, everything this video left out — one combined ranking. Subscribe so you catch it.';

export const Next: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tSeries = said('next', 0, L, 'This is part');
  const tNext = said('next', 0, L, 'Next: what');
  const tRent = said('next', 0, L, 'rent,');
  const tDay = said('next', 0, L, 'daycare,');
  const tTax = said('next', 0, L, 'state tax');
  const tOut = said('next', 0, L, 'everything this video');
  const tOne = said('next', 0, L, 'one combined');
  const tSub = said('next', 0, L, 'Subscribe');
  const items = [
    {id: 'rent', name: 'Rent', col: p.rent, tx: p.rentText, at: tRent, end: tDay, w: 0.22},
    {id: 'daycare', name: 'Daycare', col: p.daycare, tx: p.daycareText, at: tDay, end: tTax, w: 0.3},
    {id: 'tax', name: 'State tax', col: p.tax, tx: p.taxText, at: tTax, end: tOut, w: 0.16},
    {id: 'rest', name: 'Everything else', col: p.neutral, tx: p.ink, at: tOut, end: tOne, w: 0.2},
  ];
  const sizes = roleSizes(w);
  const merge = spring(local, tOne, 0.9);
  const total = items.reduce((s, i) => s + i.w, 0);
  const rowW = w.safe.width * 0.86;
  const gap = W * 0.02 * (1 - merge);
  const barH = H * 0.15;
  const y = H * 0.36;
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  const exit = sceneExit(local, 13.1);
  const mergeOut = smoothSpring(local, tOne - 0.05, 0.18);
  const subOut = smoothSpring(local, tSub - 0.05, 0.18);
  let x = W / 2 - (rowW + gap * (items.length - 1)) / 2;
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <Chrome w={w} local={local} mark brand at={tSeries} />
      <div style={driftStyle(w, local)}>
        {items.map((it, i) => {
          // a slab only exists once its word is said, 0.3 s early like a plate
          const arrive = spring(local, it.at - 0.3, 0.7);
          const talked = spring(local, it.at - 0.1, 0.5) * (1 - spring(local, it.end - 0.05, 0.5));
          const dim = stepBack(talked);
          const width = (it.w / total) * rowW;
          const x1 = x;
          x += width + gap;
          const yy = y - (1 - arrive) * H * 0.04;
          return (
            <React.Fragment key={it.id}>
              <LitBar w={w} x={x1} y={yy} width={width} height={barH} color={it.col} glow={talked * 0.8} opacity={arrive * dim} />
              <Label w={w} local={local} at={it.at} out={mergeOut} dim={dim} color={it.tx} left={x1 + width / 2} top={y + barH + H * 0.05 + (i % 2) * H * 0.065} safe={`name-${it.id}`}>{it.name}</Label>
            </React.Fragment>
          );
        })}
        {local >= tSub - 0.1 ? <Label w={w} local={local} at={tSub} left={W / 2} top={y + barH + H * 0.075} safe="combined">One combined ranking</Label> : null}
      </div>
      {/* beat 1: the series */}
      <Hero w={w} local={local} at={tSeries} out={smoothSpring(local, tNext - 0.05, 0.18)} text="PayRanked series" left={W / 2} top={heroY} maxWidth={w.safe.width} lines={['PayRanked series']} safe="hero-series" />
      <Detail w={w} local={local} at={tSeries + 0.25} out={smoothSpring(local, tNext - 0.05, 0.18)} left={W / 2} top={detailY} safe="detail-series">this video is part of it</Detail>
      {/* beat 2: what comes next (stays while the slabs are named) */}
      {local >= tNext - 0.1 && local < tOut ? (
        <>
          <Hero w={w} local={local} at={tNext} out={smoothSpring(local, tOut - 0.05, 0.18)} text="Next: your salary" left={W / 2} top={heroY} maxWidth={w.safe.width} lines={['Next: your salary']} safe="hero-next" />
          <Detail w={w} local={local} at={tNext + 0.25} out={smoothSpring(local, tOut - 0.05, 0.18)} left={W / 2} top={detailY} safe="detail-next">what it buys in every metro</Detail>
        </>
      ) : null}
      {/* beat 3: what this video left out */}
      {local >= tOut - 0.1 && local < tOne ? (
        <>
          <Hero w={w} local={local} at={tOut} out={mergeOut} text="What was left out" left={W / 2} top={heroY} maxWidth={w.safe.width} lines={['What was left out']} safe="hero-out" />
          <Detail w={w} local={local} at={tOut + 0.25} out={mergeOut} left={W / 2} top={detailY} safe="detail-out">state tax and the rest</Detail>
        </>
      ) : null}
      {/* beat 4: one ranking; moves under the bar when the subscribe beat starts */}
      {local >= tOne - 0.1 && subOut < 0.999 ? (
        <>
          <Hero w={w} local={local} at={tOne} out={subOut} text="One ranking" left={W / 2} top={heroY} maxWidth={w.safe.width} lines={['One ranking']} safe="hero-one" />
          <Detail w={w} local={local} at={tOne + 0.25} out={subOut} left={W / 2} top={detailY} safe="detail-one">every metro, combined</Detail>
        </>
      ) : null}
      {/* beat 5: subscribe; stays until the scene exit */}
      <Hero w={w} local={local} at={tSub} text="Subscribe" left={W / 2} top={heroY} maxWidth={w.safe.width} lines={['Subscribe']} safe="hero-sub" />
      <Detail w={w} local={local} at={tSub + 0.3} left={W / 2} top={detailY} safe="detail-sub">so you catch it</Detail>
      </div>
    </Backdrop>
  );
};
