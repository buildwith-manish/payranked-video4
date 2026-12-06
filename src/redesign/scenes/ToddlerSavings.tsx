// toddler-savings (21.0 s): the saving per city as green growing from nothing, largest first. Houston's is the smallest and is lit; Chicago and
// Phoenix are lit as they are named; at the end Houston carries "5th worst to 3rd worst". Numbers: data/toddler_savings.json, toddler_ranks.json.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import savings from '../../../data/toddler_savings.json';
import ranks from '../../../data/toddler_ranks.json';
import {Backdrop} from '../pieces';
import {Chrome, RankRows, Say, driftStyle, highlights, usd, type RankItem} from '../rows';
import {makeWorld, mixHex, rgba, spring} from '../tokens';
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
  const tPho = said('toddler-savings', 0, L, 'and Phoenix');
  const tDrop = said('toddler-savings', 0, L, 'Houston drops');
  const tUp = said('toddler-savings', 0, L, 'its own number went up');
  const {hi, focus} = highlights(local, [
    {id: 'houston', a: tHou, b: tChi - 0.2}, {id: 'chicago', a: tChi, b: tDrop - 0.3}, {id: 'phoenix', a: tChi + 0.3, b: tDrop - 0.3}, {id: 'houston', a: tDrop},
  ]);
  const small = spring(local, tHou + 0.8, 0.6) * (1 - spring(local, tChi - 0.1, 0.5));
  const drop = spring(local, tDrop + 0.2, 0.6);
  // a named city's bar dips and grows back: the saving being quoted, made an object
  const dip = (at: number) => 0.25 * spring(local, at, 0.45) * (1 - spring(local, at + 0.45, 0.5));
  const tRail = tDrop + 1.5;
  // the spread of the whole list on one rail: the smallest saving to the largest, drawn across the rows
  const {W} = w;
  const pt = H * 0.065;
  const y0 = H * 0.19;
  const barX = W * 0.31;
  const barMax = W * 0.43;
  const houEnd = barX + (65 / 304) * barMax;
  const phoEnd = barX + barMax;
  const yHou = y0 + 9 * pt + pt / 2;
  const yPho = y0 + 0 * pt + pt / 2;
  const railK = spring(local, tRail, 1.1) * (1 - spring(local, tUp - 0.5, 0.5));
  return (
    <Backdrop w={w}>
      <div style={driftStyle(w, local)}>
        <RankRows w={w} items={items} colA={p.left} colB={p.left} maxA={304} maxB={304} ranks={false} fmt={(v) => `+${usd(v)}`}
          appear={(it) => spring(local, tIntro + 0.4 + (it.rankA - 1) * 0.12, 0.5)} morph={(it) => spring(local, tIntro + 0.6 + (it.rankA - 1) * 0.12, 1.1)} hi={(it) => hi(it.id)} focus={focus}
          regrow={(it) => 1 - (it.id === 'chicago' ? dip(tChi) : it.id === 'phoenix' ? dip(tPho) : 0)} />
        {/* the rail from the smallest saving to the largest */}
        <div style={{position: 'absolute', left: houEnd, top: yHou + H * 0.031 - w.px(4), width: (phoEnd - houEnd) * railK, height: w.px(8), borderRadius: w.px(4), background: mixHex(p.ink2, p.ink, 0.3), opacity: railK}} />
        <div style={{position: 'absolute', left: phoEnd - w.px(2), top: yPho, width: w.px(4), height: (yHou - yPho) * railK, borderRadius: w.px(2), background: mixHex(p.ink2, p.ink, 0.3), opacity: railK}} />
        <div data-safe="rail-label" style={{position: 'absolute', left: phoEnd - w.px(10), top: yHou + H * 0.031, transform: 'translate(-100%, -50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink, opacity: railK,
          background: `linear-gradient(${w.lit}deg, ${rgba(p.deep, 0.92)}, ${rgba(p.base, 0.92)})`, border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.18)}`, borderRadius: w.px(999), padding: `${w.px(8)}px ${w.px(20)}px`}}>$65 to $304 a month</div>
      </div>
      <Chrome w={w} local={local} title="Saved a month, infant to toddler" />
      <Say w={w} top={H * 0.895} at={tHou + 0.8} out={1 - spring(local, tChi - 0.1, 0.5)} color={p.ink}>{drop > small ? 'Houston: 5th worst to 3rd worst' : `Houston: the smallest saving of the 10`}</Say>
    </Backdrop>
  );
};
