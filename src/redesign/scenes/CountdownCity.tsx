// A countdown city (numbers 10 to 6 here, the rest in Part 6). The shared Act 3 world and camera (act3.tsx) are drawn underneath;
// this scene adds the grammar every city shares: rank and name, the hero "left after tax" joined to the green sliver, rent and daycare on their slabs, one callout.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import {Backdrop, HeroNumber, fitFontSize, rollingText} from '../pieces';
import {CountdownStage, NEEDED, ROWS, THICK, DEPTH, actView, CITY_SCENES} from '../act3';
import {makeWorld, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const usd = (n: number): string => `$${Math.round(n).toLocaleString('en-US')}`;

type Callout = {at: string; node: (c: {rent: string; day: string; ink: string}) => React.ReactNode};
const CALLOUTS: Record<number, Callout[]> = {
  0: [{at: 'Most breathing room', node: () => 'Most breathing room of the 10'}],
  2: [{at: 'The only city', node: (c) => <><span style={{color: c.rent}}>Rent</span> costs more than <span style={{color: c.day}}>daycare</span> here</>}],
  3: [{at: 'the 4th most', node: () => '4th most expensive daycare of the 10'}],
  4: [{at: '3rd priciest', node: () => '3rd priciest daycare, only 6th worst left'}, {at: 'Incomes run higher', node: () => 'Incomes run higher here'}],
};

// "You'd need to earn N% more" is spoken in three scenes; the number on screen comes from the data and must match the voice.
const needed = (city: string, spoken: string): string => {
  const pct = NEEDED[city];
  if (!spoken.includes(`${pct}%`)) throw new Error(`countdown: data says ${city} needs ${pct}% but the script does not say so`);
  return `Needs ${pct}% more income to break even`;
};
const cityText = (i: number): string => CITY_SCENES[i].text;
CALLOUTS[5] = [{at: 'Cheapest daycare', node: () => 'Cheapest daycare of the 10'}, {at: 'Still 5th worst', node: () => 'Still 5th worst on money left'}, {at: "You'd need to earn", node: () => needed('Houston', cityText(5))}];
CALLOUTS[6] = [{at: "This one's on 2020 prices", node: () => 'Daycare prices here are from 2020'}];
CALLOUTS[7] = [{at: '5th priciest', node: () => '5th priciest daycare'}, {at: 'but 3rd worst', node: () => '3rd worst on money left'}, {at: 'A family here needs', node: () => needed('Chicago', cityText(7))}];
CALLOUTS[8] = [{at: '2nd priciest', node: () => '2nd priciest daycare on the list'}];
CALLOUTS[9] = [{at: 'Daycare here runs double', node: (c) => <>Daycare runs double the <span style={{color: c.rent}}>rent</span></>}, {at: "You'd need to earn", node: () => needed('Washington', cityText(9))}];

export const makeCity = (i: number): RedesignScene => {
  const Scene: RedesignScene = ({t, start, theme, layout}) => {
    const w = makeWorld(theme, layout);
    const {p, W, H} = w;
    const k = H / 2160;
    const local = t - start;
    const r = ROWS[i];
    const text = CITY_SCENES[i].text;
    const {P} = actView(w, t);
    const fs = fitFontSize(w, usd(r.left), 0.23);
    const roll = rollingText(local, {from: 0, to: r.left, start: r.cue.left, duration: 0.7, prefix: '$'});
    const title = spring(local, r.cue.name - 0.2, 0.6);
    const heroIn = spring(local, r.cue.left - 0.1, 0.6);
    const lead = spring(local, r.cue.left + 0.5, 0.9);
    const labelRent = spring(local, r.cue.rent, 0.6);
    const labelDay = spring(local, r.cue.day, 0.6);
    const centred: React.CSSProperties = {position: 'absolute', left: W / 2, whiteSpace: 'nowrap', textAlign: 'center'};
    const heroY = H * 0.285;
    const sliver = P([r.x[3].x1 - (r.x[3].x1 - r.x[3].x0) * 0.4, r.y + DEPTH * 0.5, THICK]);
    const heroBottom = heroY + fs * 0.4;
    const leader = `M ${W / 2} ${heroBottom + w.px(46)} C ${W / 2} ${heroBottom + 200 * k}, ${sliver.x} ${heroBottom + 90 * k}, ${sliver.x} ${sliver.y}`;
    const callouts = (CALLOUTS[i] ?? []).map((c) => ({...c, t: said(CITY_SCENES[i].scene, 0, text, c.at)}));
    const active = [...callouts].reverse().find((c) => local >= c.t - 0.1);
    const cs = active ? spring(local, active.t, 0.6) : 0;
    // every callout also lands on the objects: the city's daycare slab lifts and sets back down, and a band of light
    // crosses the big number. Both are objects moving, so a long sentence between callouts is never a still frame.
    // the last callout is often 3 s before the scene ends, so the sentence gets two more beats after it: the slab lifts
    // again and the number takes another pass of light (a beat past the end simply never fires)
    const lastAt = callouts.length ? callouts[callouts.length - 1].t : r.cue.left;
    const beats = [...callouts.map((c) => c.t), lastAt + 2.3, lastAt + 4.8];
    const liftK = Math.max(0, ...beats.map((bt) => {
      const dt = local - bt - 0.1;
      return 0.55 * spring(dt, 0.3) * (1 - spring(dt - 0.8, 0.55));
    }));
    const beatsForLight = beats.filter((bt) => local >= bt);
    const lastBeat = beatsForLight.length ? beatsForLight[beatsForLight.length - 1] : -9;
    const reSweep = local < 0 ? 1 : Math.min(1, Math.max(0, (local - lastBeat) / 0.55));
    const pop = local >= lastBeat ? spring(local, lastBeat, 0.4) * (1 - spring(local, lastBeat + 0.5, 0.45)) : 0;
    // the hero keeps a slow push after the callouts have landed, so the board never holds dead still
    const breatheK = spring(local, 2.2, 6);
    const label = (x0: number, x1: number, name: string, amount: number, kk: number, key: string) => {
      const front = P([(x0 + x1) / 2, r.y, 0]);
      return (
        <div key={key} data-safe={`label-${key}`} style={{position: 'absolute', left: front.x, top: front.y + 34 * k, transform: `translate(-50%, ${(1 - kk) * 30 * k}px)`, opacity: kk, textAlign: 'center', whiteSpace: 'nowrap'}}>
          <div style={{...w.ts.label, fontSize: 96 * k, lineHeight: 1.1, color: p.ink2}}>{name}</div>
          <div style={{...w.ts.figure, fontSize: (w.ts.figure as {fontSize: number}).fontSize * 1.08, lineHeight: 1.05}}>{usd(amount)}</div>
        </div>
      );
    };
    return (
      <Backdrop w={w}>
        <CountdownStage w={w} t={t} lift={{row: r.i, k: liftK}} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={leader} fill="none" stroke={p.leftText} strokeOpacity={0.9} strokeWidth={9 * k} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lead} />
          <circle cx={sliver.x} cy={sliver.y} r={22 * k} fill={p.leftText} opacity={lead} />
        </svg>
        <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
        <div data-safe="title" style={{...centred, top: H * 0.125, transform: `translate(-50%, calc(-50% + ${(1 - title) * 40 * k}px))`, opacity: title, display: 'flex', alignItems: 'baseline', gap: 36 * k}}>
          <span style={{...w.ts.hero(0.6), color: p.ink2}}>{`#${r.rank}`}</span>
          <span style={{...w.ts.hero(0.5), color: p.ink}}>{r.city}</span>
        </div>
        <div data-safe="hero-left" style={{...centred, top: heroY, transform: `translate(-50%, -50%) scale(${(0.92 + 0.08 * Math.min(1.04, roll.k)) * (1 + 0.035 * pop)} * (1 + 0.02 * breatheK))`, opacity: heroIn}}>
          <HeroNumber w={w} text={roll.text} reserve={usd(r.left)} fontSize={fs} tint="left" sweep={Math.min(roll.sweep, reSweep)} />
        </div>
        <div data-safe="hero-left-label" style={{...centred, top: heroY + fs * 0.5 + w.px(18), transform: 'translateX(-50%)', ...w.ts.label, lineHeight: 1.1, opacity: heroIn}}>left a month, after tax</div>
        {label(r.x[0].x0, r.x[0].x1, 'Rent', r.rent, labelRent, 'rent')}
        {label(r.x[1].x0, r.x[1].x1, 'Daycare', r.daycare, labelDay, 'daycare')}
        {active ? <div data-safe="callout" style={{...centred, top: H * 0.885, transform: `translate(-50%, -50%) translateY(${(1 - cs) * 30 * k}px)`, ...w.ts.headline, lineHeight: 1.1, color: p.ink2, opacity: cs}}>{active.node({rent: p.rentText, day: p.daycareText, ink: p.ink})}</div> : null}
      </Backdrop>
    );
  };
  return Scene;
};
