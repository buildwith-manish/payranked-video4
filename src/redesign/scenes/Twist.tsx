// twist (27.9 s, restyled to countdown-world grammar per docs/countdown-world/downstream-restyle-notes.md §1):
// enters on the countdown's landed money-left order (#10 Atlanta -> #1 Washington, left / $1,965), re-keys the SAME ten rows
// to coral daycare price on "But Houston: cheapest daycare" (keeping a green remainder footprint so the scale change is never
// silent), springs back to green money left on "yet 5th worst", draws take-home hairlines to explain Houston ($4,571 lowest)
// and Los Angeles ($6,007, 2nd behind DC $6,958), and closes on ONE green dollar scale with compact care-rank ticks.
import React from 'react';
import {cameraTransform, type CameraState} from 'ios-motion-kit';
import table from '../../../data/final_table.json';
import twist from '../../../data/twist_ranks.json';
import {smoothSpring} from '../countdown/choreo';
import {usd} from '../countdown/data';
import {compareChrome, compareTableLayout, RankTable, type CompareRow} from '../countdown/RankTable';
import {Backdrop} from '../pieces';
import type {RedesignScene} from '../scene';
import {makeWorld} from '../tokens';
import {Detail, Hero, sceneExit} from '../typo';
import {said} from '../voice';

const L1 = "Washington is worst on both lists — no surprise there. But Houston: cheapest daycare of all 10, yet 5th worst on money left. Why? Incomes for young families are also the lowest here. And Los Angeles: 3rd most expensive daycare, but only 6th worst — because incomes run higher.";
const L2 = "The priciest daycare isn't always where it hurts most. The cheapest isn't automatically the easiest. Check what's left — not the price tag.";

interface TwistItem {id: string; city: string; rankA: number; rankB: number; valA: number; valB: number; take: number; idx: number}

const items: TwistItem[] = twist.items.map((i, idx) => {
  const r = table.find((x) => x.city === i.label);
  if (!r) throw new Error(`twist: no row for ${i.label}`);
  return {id: i.id, city: i.label, rankA: i.ranks[0], rankB: i.ranks[1], valA: r.daycare_monthly_2025, valB: r.money_left_after_tax, take: r.takehome_monthly, idx};
});
const byId = (id: string): TwistItem => {
  const it = items.find((x) => x.id === id);
  if (!it) throw new Error(`twist: no item ${id}`);
  return it;
};
const wash = byId('washington');
const hou = byId('houston');
const la = byId('los-angeles');
const MAX_LEFT = Math.max(...items.map((i) => i.valB));
const MAX_CARE = Math.max(...items.map((i) => i.valA));
const TAKE_DESC = [...items].sort((a, b) => b.take - a.take);
const MAX_TAKE = TAKE_DESC[0].take;
if (wash.rankA !== 1 || wash.rankB !== 1 || hou.rankA !== 10 || hou.rankB !== 5 || la.rankA !== 3 || la.rankB !== 6) throw new Error('twist: ranks drifted from script');
if (MAX_LEFT !== 1965 || MAX_CARE !== 4474) throw new Error('twist: dollar scale maxima drifted');
if (TAKE_DESC[0].id !== 'washington' || TAKE_DESC[1].id !== 'los-angeles' || TAKE_DESC[9].id !== 'houston' || hou.take !== 4571 || la.take !== 6007) {
  throw new Error('twist: take-home order drifted (expect DC > LA > ... > HOU $4,571)');
}

const windowK = (local: number, a: number, b?: number, r = 0.5): number =>
  smoothSpring(local, a, r) * (b === undefined ? 1 : 1 - smoothSpring(local, b, r));

export const Twist: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p} = w;
  const local = t - start;
  const tWash = said('twist', 0, L1, 'Washington is worst');
  const tHou = said('twist', 0, L1, 'But Houston');
  const tSort = said('twist', 0, L1, 'yet 5th worst');
  const tInc = said('twist', 0, L1, 'Incomes for young families');
  const tLow = said('twist', 0, L1, 'lowest here');
  const tLA = said('twist', 0, L1, 'And Los Angeles');
  const t3 = said('twist', 0, L1, '3rd most expensive');
  const t6 = said('twist', 0, L1, 'only 6th worst');
  const tHigh = said('twist', 0, L1, 'because incomes run higher');
  const tPri = said('twist', 1, L2, 'The priciest');
  const tChe = said('twist', 1, L2, 'The cheapest');
  const tCheck = said('twist', 1, L2, 'Check what');

  const tl = compareTableLayout(w);
  const ch = compareChrome(w);
  const px = w.px;

  // ONE camera family: calm slow push on the re-key back to money left, and on the closing line (<=1.022, rotate=0).
  const cam: CameraState = {
    x: 0,
    y: 0,
    scale: 1 + 0.01 * smoothSpring(local, tSort, 2.2) + 0.012 * smoothSpring(local, tCheck, 2.2),
    rotate: 0,
  };

  const washK = windowK(local, tWash - 0.05, tHou - 0.15, 0.45);
  const houK = windowK(local, tHou - 0.05, tLA - 0.15, 0.45);
  const houCloseK = windowK(local, tChe - 0.05, undefined, 0.5) * 0.65;
  const laK = windowK(local, tLA - 0.05, tPri - 0.15, 0.45);
  const takeOut = smoothSpring(local, tPri + 0.2, 0.6);
  // closing line: Washington lit on "priciest" (houCloseK lights Houston on "cheapest"), then a sweep down the money-left list on "check what's left"
  const priK = windowK(local, tPri - 0.05, tChe - 0.15, 0.45);

  const rows: CompareRow[] = items.map((it) => {
    const stag = (it.rankA - 1) * 0.035;
    // Start on the landed money-left rail (priceK=0); show price order for Houston's cheapest-care beat, then return to green.
    const priceK = Math.min(1, Math.max(0,
      smoothSpring(local, tHou + 0.15 + stag, 0.85) - smoothSpring(local, tSort + stag, 0.85),
    ));
    const leftSlot = 10 - it.rankB;
    const priceSlot = it.rankA - 1;
    const slot = leftSlot + (priceSlot - leftSlot) * priceK;
    const isHou = it.id === 'houston';
    const isLa = it.id === 'los-angeles';
    const isDc = it.id === 'washington';
    const sweepAt = tCheck + (10 - it.rankB) * 0.22;
    const sweepK = 0.6 * windowK(local, sweepAt, sweepAt + 0.45, 0.4);
    const hi = Math.max(isDc ? Math.max(washK, priK) : 0, isHou ? Math.max(houK, houCloseK) : 0, isLa ? laK : 0, sweepK);
    // Rows are already on stage from countdown-1: no second full fade-in under RedesignSequence's 0.5 s dissolve.
    const appear = Math.max(0.82, smoothSpring(local, -0.2 + leftSlot * 0.02, 0.45));
    const takeK = smoothSpring(local, tInc + it.idx * 0.1, 0.7) * (1 - takeOut);

    let careText: string | null = null;
    let careHot = hi;
    if (isDc && local < tHou) {
      careText = `#1 care · ${usd(it.valA)}`;
    } else if (isHou) {
      if (local >= tLow - 0.1 && local < tLA) careText = `Take-home ${usd(it.take)}`;
      else if (local >= tSort - 0.1 && local < tLow - 0.1) careText = '#10 care → #5 left';
      else if (local < tLA) careText = `#10 care · ${usd(it.valA)}`;
    } else if (isLa && local >= tLA - 0.1 && local < tPri) {
      if (local >= tHigh - 0.1) careText = `Take-home ${usd(it.take)}`;
      else if (local >= t6 - 0.1) careText = '#3 care → #6 left';
      else careText = `#3 care · ${usd(it.valA)}`;
    }
    if (isHou && local >= tLow - 0.1 && local < tLA) careHot = Math.max(hi, windowK(local, tLow, tLA, 0.45));
    const inPrice = priceK >= 0.5;
    return {
      id: it.id,
      badge: `#${inPrice ? it.rankA : it.rankB}`,
      city: it.city,
      slot,
      // while one city is being discussed, every other row steps back but stays readable
      appear: appear * (1 - 0.42 * Math.max(washK, houK, laK) * (1 - Math.min(1, hi))),
      hi,
      careRank: it.rankA,
      careW: it.valA / MAX_CARE,
      leftW: it.valB / MAX_LEFT,
      careModeK: priceK,
      footK: priceK * 0.85,
      careText,
      careHot: isLa && local >= tHigh - 0.1 ? 0 : careHot,
      value: usd(inPrice ? it.valA : it.valB),
      valueColor: inPrice ? p.daycareText : hi > 0.25 ? p.leftText : p.ink,
      takeW: it.take / MAX_TAKE,
      takeK,
    };
  });

  // one hero phrase + one detail line per spoken beat (shared text system); the previous beat leaves before the next lands
  const calls: {at: number; hero: string; detail: string}[] = [
    {at: tWash, hero: 'Washington: worst on both', detail: `priciest care ${usd(wash.valA)} · least left ${usd(wash.valB)}`},
    {at: tHou, hero: 'Houston: cheapest daycare', detail: `${usd(hou.valA)} a month, lowest of all 10`},
    {at: tSort, hero: 'Yet 5th worst on money left', detail: `${usd(hou.valB)} left a month`},
    {at: tLow, hero: 'The lowest take-home', detail: `${usd(hou.take)} a month · cheap care still leaves ${usd(hou.valB)}`},
    {at: tLA, hero: 'And Los Angeles', detail: ''},
    {at: t3, hero: '3rd priciest daycare', detail: `${usd(la.valA)} a month`},
    {at: tHigh, hero: 'Higher incomes keep LA 6th', detail: `take-home ${usd(la.take)}, 2nd highest`},
    {at: tPri, hero: 'Priciest isn’t always worst', detail: ''},
    {at: tChe, hero: 'Cheapest isn’t always easiest', detail: ''},
    {at: tCheck, hero: 'Check what’s left', detail: 'not the price tag'},
  ];
  const priceMode = local >= tHou + 0.5 && local < tSort + 0.5;
  const takeMode = local >= tInc && local < tPri + 0.2;
  const titleIn = smoothSpring(local, 0, 0.5);

  // leave before the next scene dissolves in (27.9 s scene, 0.5 s transition)
  const exit = sceneExit(local, 27.9);

  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div data-safe="brand" style={{...ch.brand, opacity: titleIn}}>PayRanked</div>
      <div data-safe="title" style={{...ch.title, opacity: titleIn}}>Two lists, ten cities: price vs money left</div>
      <div data-safe="location" style={{...ch.location, opacity: titleIn}}>
        {priceMode
          ? 'Coral $ = daycare a month (max $4,474) · green tick = money left'
          : takeMode
            ? `Green $ = money left (max $1,965) · grey line = take-home (max ${usd(MAX_TAKE)})`
            : 'Green $ = money left after tax (max $1,965) · care # = daycare price rank'}
      </div>
      <div data-camera-move="twist-slow-push" style={{position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: cameraTransform(cam)}}>
        <RankTable w={w} lay={tl} rows={rows} />
      </div>
      {calls.map((c, i) => {
        const next = calls[i + 1];
        const out = next ? smoothSpring(local, next.at - 0.05, 0.18) : 0;
        if (local < c.at - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={c.at}>
            <Hero w={w} local={local} at={c.at} out={out} text={c.hero} left={w.safe.left} top={ch.calloutY - px(50)} anchor="left" color={p.ink} maxWidth={w.safe.width} lines={[c.hero]} />
            {c.detail ? <Detail w={w} local={local} at={c.at + 0.25} out={out} left={w.safe.left} top={ch.calloutY + px(52)} anchor="left">{c.detail}</Detail> : null}
          </React.Fragment>
        );
      })}
      </div>
    </Backdrop>
  );
};
