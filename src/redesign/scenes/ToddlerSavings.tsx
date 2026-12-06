// toddler-savings (21.0 s): the saving per city as green growing from nothing, largest first. Houston's is the smallest and is lit; Chicago and
// Phoenix are lit as they are named; at the end Houston carries "5th worst to 3rd worst". Numbers: data/toddler_savings.json, toddler_ranks.json.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import savings from '../../../data/toddler_savings.json';
import ranks from '../../../data/toddler_ranks.json';
import {Backdrop} from '../pieces';
import {Chrome, RankRows, Say, driftStyle, highlights, usd, type RankItem} from '../rows';
import {makeWorld, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = "But here's the part that surprised me: Houston actually gets RELATIVELY WORSE. It only saves $65 a month moving from infant to toddler — the smallest saving of the 10 — while Chicago saves $296 and Phoenix saves $304. Houston drops from 5th-worst to 3rd-worst, even though its own number went up.";
const items: RankItem[] = savings.rows.map((r, i) => ({id: r.id, label: r.label, rankA: i + 1, rankB: i + 1, valA: 0, valB: r.value}));
const last = items[items.length - 1];
const hr = ranks.items.find((i) => i.label === 'Houston');
if (last.label !== 'Houston' || last.valB !== 65 || !hr || hr.ranks[0] !== 5 || hr.ranks[1] !== 3) throw new Error('toddler-savings: data no longer matches the script');

export const ToddlerSavings: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, H} = w;
  const local = t - start;
  const tIntro = said('toddler-savings', 0, L, "But here's the part");
  const tHou = said('toddler-savings', 0, L, 'Houston actually');
  const tChi = said('toddler-savings', 0, L, 'while Chicago');
  const tDrop = said('toddler-savings', 0, L, 'Houston drops');
  const {hi, focus} = highlights(local, [
    {id: 'houston', a: tHou, b: tChi - 0.2}, {id: 'chicago', a: tChi, b: tDrop - 0.3}, {id: 'phoenix', a: tChi + 0.3, b: tDrop - 0.3}, {id: 'houston', a: tDrop},
  ]);
  const small = spring(local, tHou + 0.8, 0.6) * (1 - spring(local, tChi - 0.1, 0.5));
  const drop = spring(local, tDrop + 0.2, 0.6);
  return (
    <Backdrop w={w}>
      <div style={driftStyle(w, local)}>
        <RankRows w={w} items={items} colA={p.left} colB={p.left} maxA={304} maxB={304} ranks={false} fmt={(v) => `+${usd(v)}`}
          appear={(it) => spring(local, tIntro + 0.4 + (it.rankA - 1) * 0.12, 0.5)} morph={(it) => spring(local, tIntro + 0.6 + (it.rankA - 1) * 0.12, 1.1)} hi={(it) => hi(it.id)} focus={focus} />
      </div>
      <Chrome w={w} local={local} title="Saved a month, infant to toddler" />
      <Say w={w} top={H * 0.895} a={Math.max(small, drop)} color={p.ink}>{drop > small ? 'Houston: 5th worst to 3rd worst' : `Houston: the smallest saving of the 10`}</Say>
    </Backdrop>
  );
};
