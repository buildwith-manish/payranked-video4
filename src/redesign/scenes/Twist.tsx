// twist (27.9 s): ten rows, sorted by daycare price (priciest first). On "yet 5th worst on money left" they re-sort with springs by money left;
// the bar morphs from coral (daycare a month) to green (money left after tax). Washington, Houston and Los Angeles are lit as they are named.
// Phrase times are ESTIMATED (src/redesign/voice.ts). Numbers: data/twist_ranks.json and data/final_table.json.
import React from 'react';
import table from '../../../data/final_table.json';
import twist from '../../../data/twist_ranks.json';
import {Backdrop} from '../pieces';
import {Chrome, RankRows, Say, driftStyle, highlights, type RankItem} from '../rows';
import {makeWorld, spring} from '../tokens';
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

export const Twist: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, H} = w;
  const local = t - start;
  const tWash = said('twist', 0, L1, 'Washington is worst');
  const tHou = said('twist', 0, L1, 'But Houston');
  const tSort = said('twist', 0, L1, 'yet 5th worst');
  const tLA = said('twist', 0, L1, 'And Los Angeles');
  const tCheck = said('twist', 1, L2, 'Check what');
  const {hi, focus} = highlights(local, [
    {id: 'washington', a: tWash, b: tHou - 0.2},
    {id: 'houston', a: tHou, b: tLA - 0.2},
    {id: 'los-angeles', a: tLA, b: tCheck - 0.2},
  ]);
  const sorted = spring(local, tSort, 0.8);
  const calls = [
    {at: tWash, node: <>{wash.label} is worst on both lists</>},
    {at: tHou, node: <>{hou.label}: cheapest daycare, yet {ord(hou.rankB)} worst on money left</>},
    {at: tLA, node: <>{la.label}: {ord(la.rankA)} priciest daycare, only {ord(la.rankB)} worst</>},
    {at: tCheck, node: <>Check what’s left, not the price tag</>},
  ];
  const active = [...calls].reverse().find((c) => local >= c.at - 0.1);
  const cs = active ? spring(local, active.at, 0.6) : 0;
  const cap: React.CSSProperties = {position: 'absolute', left: w.W / 2, top: H * 0.125, whiteSpace: 'nowrap', transform: 'translate(-50%, -50%)', ...w.ts.headline, lineHeight: 1.1};
  const capIn = spring(local, 0.2, 0.6);
  return (
    <Backdrop w={w}>
      <div style={driftStyle(w, local)}>
        <RankRows w={w} items={items} colA={p.daycare} colB={p.left} maxA={Math.max(...items.map((i) => i.valA))} maxB={Math.max(...items.map((i) => i.valB))}
          appear={(it) => spring(local, 0.3 + (it.rankA - 1) * 0.08, 0.6)} morph={(it) => spring(local, tSort + (it.rankA - 1) * 0.05, 1.0)} hi={(it) => hi(it.id)} focus={focus} />
      </div>
      <Chrome w={w} local={local} mark />
      <div data-safe="cap-a" style={{...cap, opacity: capIn * (1 - sorted)}}>Daycare a month, priciest first</div>
      <div data-safe="cap-b" style={{...cap, opacity: sorted}}>Money left after tax, least first</div>
      {active ? <Say w={w} top={H * 0.905} a={cs} color={p.ink}>{active.node}</Say> : null}
    </Backdrop>
  );
};
