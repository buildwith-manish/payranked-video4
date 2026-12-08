// toddler-savings (21.0 s): the saving per city as green growing from nothing, largest first. Houston's is the smallest and is lit; Chicago and
// Phoenix are lit as they are named; at the end Houston carries "5th worst to 3rd worst". Numbers: data/toddler_savings.json, toddler_ranks.json.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import savings from '../../../data/toddler_savings.json';
import ranks from '../../../data/toddler_ranks.json';
import leftT from '../../../data/toddler_money_left.json';
import {Backdrop} from '../pieces';
import {Chrome, highlights, usd, type RankItem} from '../rows';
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
  const tUp = said('toddler-savings', 0, L, 'its own number went up');
  const {hi, focus} = highlights(local, [
    {id: 'houston', a: tHou, b: tChi - 0.2}, {id: 'chicago', a: tChi, b: tDrop - 0.3}, {id: 'phoenix', a: tChi + 0.3, b: tDrop - 0.3}, {id: 'houston', a: tDrop},
  ]);
  const {W} = w;
  const pt = H * 0.062;
  const y0 = H * 0.18;
  const barX = W * 0.3;
  const barMax = W * 0.43;
  const fsL = (w.ts.label as {fontSize: number}).fontSize;
  const hl = leftT.rows.find((r) => r.id === 'houston');
  if (!hl) throw new Error('toddler-savings: no Houston money-left row');
  const end = spring(local, tDrop, 0.5);
  // leave before the next scene dissolves in (21.0 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (20.5 - local) / 0.15));
  const line = (top: number, text: string, color: string, size: number, op: number) => (
    <div style={{position: 'absolute', left: 0, width: W, top, textAlign: 'center', ...w.ts.label, fontSize: size, lineHeight: 1.1, color, opacity: op}}>{text}</div>
  );
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
        <Chrome w={w} local={local} title="Saved a month, infant to toddler" />
        {items.map((it, i) => {
          const a = spring(local, tIntro + 0.2 + i * 0.1, 0.5);
          const h = Math.min(1, hi(it.id));
          const op = a * (1 - 0.65 * focus * (1 - h)); // others step back, but stay sharp
          const cy = y0 + i * pt + pt / 2;
          const bw = (it.valB / 304) * barMax * Math.min(1, a);
          const txt: React.CSSProperties = {position: 'absolute', top: cy, transform: 'translateY(-50%)', whiteSpace: 'nowrap', ...w.ts.label, fontSize: fsL * 1.25, lineHeight: 1, opacity: op};
          return (
            <React.Fragment key={it.id}>
              <div style={{...txt, left: w.safe.left, color: p.ink}}>{it.label}</div>
              <div style={{position: 'absolute', left: barX, top: cy - pt * 0.25, width: bw, height: pt * 0.5, borderRadius: w.px(12), background: p.left, opacity: op}} />
              <div style={{...txt, left: barX + bw + W * 0.012, color: p.leftText}}>{`+${usd(it.valB)}`}</div>
            </React.Fragment>
          );
        })}
        {line(H * 0.835, 'Houston: the smallest saving of the 10', p.ink, fsL * 2, spring(local, tHou + 0.8, 0.5) * (1 - spring(local, tChi - 0.1, 0.4)))}
        {line(H * 0.825, 'Houston: 5th-worst → 3rd-worst', p.daycareText, fsL * 2.1, end)}
        {line(H * 0.905, `even though money left rose ${usd(hl.infant)} → ${usd(hl.value)}`, p.ink, fsL * 1.4, spring(local, tUp - 0.2, 0.5))}
      </div>
    </Backdrop>
  );
};
