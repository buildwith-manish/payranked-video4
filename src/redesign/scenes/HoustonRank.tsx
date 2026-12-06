// houston-rank (6.9 s): money left, least first, infant then toddler. The rows re-sort with springs and Houston's marker slides from 5th-worst to 3rd-worst.
// Numbers: data/toddler_ranks.json, data/toddler_money_left.json. Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import ranks from '../../../data/toddler_ranks.json';
import leftT from '../../../data/toddler_money_left.json';
import {Backdrop} from '../pieces';
import {Chrome, RankRows, Say, driftStyle, highlights, type RankItem} from '../rows';
import {makeWorld, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = "Getting older doesn't fix the ranking the same way in every city. The gap between cities is still the real story.";
const items: RankItem[] = ranks.items.map((i) => {
  const m = leftT.rows.find((x) => x.id === i.id);
  if (!m) throw new Error(`houston-rank: no money-left row for ${i.id}`);
  return {id: i.id, label: i.label, rankA: i.ranks[0], rankB: i.ranks[1], valA: m.infant, valB: m.value};
});
const hou = items.find((i) => i.id === 'houston');
if (!hou || hou.rankA !== 5 || hou.rankB !== 3) throw new Error('houston-rank: data no longer matches the script');
const MAX = Math.max(...items.map((i) => Math.max(i.valA, i.valB)));

export const HoustonRank: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, H} = w;
  const local = t - start;
  const tMove = said('houston-rank', 0, L, "doesn't fix the ranking");
  const tGap = said('houston-rank', 0, L, 'The gap between');
  const {hi, focus} = highlights(local, [{id: 'houston', a: 0.4, b: tGap}]);
  const slid = spring(local, tMove, 0.8);
  return (
    <Backdrop w={w}>
      <div style={driftStyle(w, local)}>
        <RankRows w={w} items={items} colA={p.left} colB={p.left} maxA={MAX} maxB={MAX}
          appear={(it) => spring(local, 0.15 + (it.rankA - 1) * 0.05, 0.5)} morph={(it) => spring(local, tMove + (it.rankA - 1) * 0.04, 0.9)} hi={(it) => hi(it.id)} focus={focus} />
      </div>
      <Chrome w={w} local={local} title="Money left, least first: infant, then toddler" />
      <Say w={w} top={H * 0.905} a={spring(local, 0.5, 0.6)} color={p.ink}>{slid > 0.5 ? `Houston: ${hou.rankB}rd worst now` : `Houston: ${hou.rankA}th worst`}</Say>
    </Backdrop>
  );
};
