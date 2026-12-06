// twist (27.9 s): ten rows, sorted by daycare price (priciest first). On "yet 5th worst on money left" they re-sort with springs by money left;
// the bar morphs from coral (daycare a month) to green (money left after tax). Then incomes: a thin take-home rail grows under every row (Houston's
// is the lowest), a rank chip travels with Los Angeles (3rd priciest, 6th worst), and on the closing lines the rows re-sort back to daycare order
// and forward again. Beat list: docs/redesign/beats.md. Numbers: data/twist_ranks.json and data/final_table.json. Phrase times are ESTIMATED.
import React from 'react';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import table from '../../../data/final_table.json';
import twist from '../../../data/twist_ranks.json';
import {Backdrop} from '../pieces';
import {Chrome, RankRows, Say, driftStyle, highlights, lerp, usd, type RankItem} from '../rows';
import {makeWorld, mixHex, rgba, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L1 = "Washington is worst on both lists — no surprise there. But Houston: cheapest daycare of all 10, yet 5th worst on money left. Why? Incomes for young families are also the lowest here. And Los Angeles: 3rd most expensive daycare, but only 6th worst — because incomes run higher.";
const L2 = "The priciest daycare isn't always where it hurts most. The cheapest isn't automatically the easiest. Check what's left — not the price tag.";
const ord = (n: number): string => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

const items: RankItem[] = twist.items.map((i) => {
  const r = table.find((x) => x.city === i.label);
  if (!r) throw new Error(`twist: no row for ${i.label}`);
  return {id: i.id, label: i.label, rankA: i.ranks[0], rankB: i.ranks[1], valA: r.daycare_monthly_2025, valB: r.money_left_after_tax};
});
const byId = (id: string): RankItem => {
  const it = items.find((x) => x.id === id);
  if (!it) throw new Error(`twist: no item ${id}`);
  return it;
};
const wash = byId('washington');
const hou = byId('houston');
const la = byId('los-angeles');
if (wash.rankA !== 1 || wash.rankB !== 1 || hou.rankA !== 10 || hou.rankB !== 5 || la.rankA !== 3 || la.rankB !== 6) throw new Error('twist: data no longer matches the script');
const take = (label: string): number => {
  const r = table.find((x) => x.city === label);
  if (!r) throw new Error(`twist: no take-home for ${label}`);
  return r.takehome_monthly;
};
const TAKE = items.map((i) => take(i.label));
if (take('Houston') !== Math.min(...TAKE)) throw new Error('twist: Houston no longer has the lowest take-home');

export const Twist: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tWash = said('twist', 0, L1, 'Washington is worst');
  const tHou = said('twist', 0, L1, 'But Houston');
  const tCheap = said('twist', 0, L1, 'cheapest daycare');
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
  const {hi, focus} = highlights(local, [
    {id: 'washington', a: tWash, b: tHou - 0.2},
    {id: 'houston', a: tHou, b: tLA - 0.2},
    {id: 'los-angeles', a: tLA, b: tPri - 0.2},
    {id: 'washington', a: tPri, b: tChe - 0.2},
    {id: 'houston', a: tChe, b: tCheck - 0.2},
    {id: 'houston', a: tCheck},
  ]);
  // rows morph: daycare order -> money-left order (tSort) -> back (tPri) -> forward again (tCheck)
  const stag = (it: RankItem): number => (it.rankA - 1) * 0.05;
  const mOf = (it: RankItem): number => Math.min(1, Math.max(0, spring(local, tSort + stag(it), 1.0) * (1 - spring(local, tPri + stag(it), 1.0)) + spring(local, tCheck + stag(it), 1.0)));
  const sortedG = Math.min(1, spring(local, tSort, 0.8) * (1 - spring(local, tPri, 0.8)) + spring(local, tCheck, 0.8));
  const calls = [
    {at: tWash, node: <>{wash.label} is worst on both lists</>},
    {at: tHou, node: <>{hou.label}: cheapest, yet {ord(hou.rankB)} worst</>},
    {at: tLA, node: <>{la.label}: {ord(la.rankA)} priciest daycare, only {ord(la.rankB)} worst</>},
    {at: tPri, node: <>The priciest isn’t always the hardest</>},
    {at: tChe, node: <>The cheapest isn’t automatically the easiest</>},
    {at: tCheck, node: <>Check what’s left, not the price tag</>},
  ];
  const active = [...calls].reverse().find((c) => local >= c.at - 0.1);
  const cs = active ? spring(local, active.at, 0.6) : 0;
  const cap: React.CSSProperties = {position: 'absolute', left: W / 2, top: H * 0.125, whiteSpace: 'nowrap', transform: 'translate(-50%, -50%)', ...w.ts.headline, lineHeight: 1.1};
  const capIn = spring(local, 0.2, 0.6);

  // geometry shared with RankRows (default top and pitch)
  const pt = H * 0.065;
  const y0 = H * 0.19;
  const barX = W * 0.31;
  const barMax = W * 0.43;
  const barH = pt * 0.56;
  const cyOf = (it: RankItem): number => y0 + (lerp(it.rankA, it.rankB, mOf(it)) - 1) * pt + pt / 2;
  const maxT = Math.max(...TAKE);
  const rail = (it: RankItem, idx: number) => {
    const a = spring(local, tInc + idx * 0.12, 0.7);
    const lit = Math.max(it.id === 'houston' ? spring(local, tLow, 0.5) : 0, it.id === 'los-angeles' ? spring(local, tHigh, 0.5) : 0);
    const len = (TAKE[idx] / maxT) * barMax * a;
    const cy = cyOf(it);
    return <div key={`rail-${it.id}`} style={{position: 'absolute', left: barX, top: cy + barH / 2 + w.px(5), width: len, height: w.px(7), borderRadius: w.px(4), background: mixHex(p.ink2, p.ink, lit), opacity: (0.35 + 0.65 * lit) * a}} />;
  };
  const railLabel = (it: RankItem, at: number, value: number) => {
    const v = rollValueAt(local, buildRollSegments({from: 0, to: value, start: at, duration: 0.8}));
    const a = spring(local, at, 0.5);
    return <div key={`rl-${it.id}`} data-safe={`take-${it.id}`} style={{position: 'absolute', right: w.safe.right, top: cyOf(it), transform: 'translate(0, -50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink, opacity: a * (1 - spring(local, tPri, 0.5))}}>{`take-home ${usd(v)}`}</div>;
  };
  // rank chip: Houston (10th -> 5th) and Los Angeles (3rd -> 6th)
  const chipX = W * 0.9;
  const slotY = (r: number): number => y0 + (r - 1) * pt + pt / 2;
  const chipH = spring(local, tHou, 0.5) * (1 - spring(local, tInc - 0.3, 0.5));
  const moveH = spring(local, tSort, 0.9);
  const chipHy = lerp(slotY(hou.rankA), slotY(hou.rankB), moveH);
  const chipL = spring(local, t3, 0.5) * (1 - spring(local, tHigh - 0.3, 0.5));
  const moveL = spring(local, t6, 0.9);
  const chipLy = lerp(slotY(la.rankA), slotY(la.rankB), moveL);
  const chipStyle: React.CSSProperties = {position: 'absolute', left: chipX, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, fontWeight: 700, color: p.ink};
  const push = spring(local, tPri + 1.8, 1.5) * (1 - spring(local, tChe + 1.4, 1.5));
  // "3rd most expensive" lifts that row 45 % (a spring up and back); "only 6th worst" walks its pill down a drawn track
  const liftLA = spring(local, t3, 0.5) * (1 - spring(local, t6 - 0.3, 0.5));
  const trackK = spring(local, t3 + 0.15, 0.7) * (1 - spring(local, tHigh, 0.5));
  const chipPad = {padding: `${w.px(9)}px ${w.px(20)}px`, borderRadius: w.px(999), background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.55)}, ${rgba(p.base, 0.4)})`, border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.2)}`};
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '50% 50%', transform: `scale(${1 + 0.04 * push})`}}>
        <div style={driftStyle(w, local)}>
          <RankRows w={w} items={items} colA={p.daycare} colB={p.left} maxA={Math.max(...items.map((i) => i.valA))} maxB={Math.max(...items.map((i) => i.valB))} rollIn
            appear={(it) => spring(local, 0.3 + (it.rankA - 1) * 0.08, 0.9)} morph={mOf} hi={(it) => hi(it.id)} focus={focus}
            lift={(it) => (it.id === 'los-angeles' ? 1 + 0.45 * liftLA : 1)} />
          {items.map((it, i) => rail(it, i))}
          {railLabel(hou, tLow, take('Houston'))}
          {railLabel(la, tHigh, take('Los Angeles'))}
          {/* the track the second pill walks down, drawn on "3rd most expensive" */}
          <div style={{position: 'absolute', left: chipX, top: slotY(la.rankA), width: w.px(3), height: (slotY(la.rankB) - slotY(la.rankA)) * trackK, transform: 'translateX(-50%)', background: `repeating-linear-gradient(180deg, ${rgba(p.ink2, 0.5)} 0 ${w.px(10)}px, transparent ${w.px(10)}px ${w.px(20)}px)`, opacity: trackK}} />
          <div data-safe="chip-hou" style={{...chipStyle, ...chipPad, top: chipHy, opacity: chipH}}>{moveH > 0.5 ? ord(hou.rankB) : ord(hou.rankA)}</div>
          <div data-safe="chip-la" style={{...chipStyle, ...chipPad, top: chipLy, opacity: chipL}}>{moveL > 0.5 ? ord(la.rankB) : ord(la.rankA)}</div>
        </div>
      </div>
      <Chrome w={w} local={local} mark brand />
      <div data-safe="cap-a" style={{...cap, opacity: capIn * (1 - sortedG)}}>Daycare a month, priciest first</div>
      <div data-safe="cap-b" style={{...cap, opacity: sortedG}}>Money left after tax, least first</div>
      {active ? <Say w={w} top={H * 0.895} a={cs} color={p.ink}>{active.node}</Say> : null}
    </Backdrop>
  );
};
