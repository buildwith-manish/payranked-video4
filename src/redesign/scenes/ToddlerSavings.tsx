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
import {Detail, Hero, Label, count, roleSizes, sceneExit, stepBack} from '../typo';
import type {RedesignScene} from '../scene';

const L = "But here's the part that surprised me: Houston actually gets RELATIVELY WORSE. It only saves $65 a month moving from infant to toddler — the smallest saving of the 10 — while Chicago saves $296 and Phoenix saves $304. Houston drops from 5th-worst to 3rd-worst, even though its own number went up.";
const items: RankItem[] = savings.rows.map((r, i) => ({id: r.id, label: r.label, rankA: i + 1, rankB: i + 1, valA: 0, valB: r.value}));
const last = items[items.length - 1];
const hr = ranks.items.find((i) => i.label === 'Houston');
if (last.label !== 'Houston' || last.valB !== 65 || !hr || hr.ranks[0] !== 5 || hr.ranks[1] !== 3) throw new Error('toddler-savings: data no longer matches the script');

/** Every spoken-word beat this scene times its text and numbers to. Pure (no frame/local in) — the single source both the
 * component below and the SFX pass (src/audio/sceneSfx.ts) read, so sound can never drift from what is on screen. */
export const toddlerSavingsBeats = () => ({
  tIntro: said('toddler-savings', 0, L, "But here's the part"),
  tHou: said('toddler-savings', 0, L, 'Houston actually'),
  tRel: said('toddler-savings', 0, L, 'RELATIVELY WORSE'),
  t65: said('toddler-savings', 0, L, 'It only saves $65'),
  tSmall: said('toddler-savings', 0, L, 'the smallest saving'),
  tChi: said('toddler-savings', 0, L, 'while Chicago'),
  tPho: said('toddler-savings', 0, L, 'Phoenix saves $304'),
  tDrop: said('toddler-savings', 0, L, 'Houston drops'),
  tFive: said('toddler-savings', 0, L, 'from 5th-worst'),
  tUp: said('toddler-savings', 0, L, 'its own number went up'),
});

export const ToddlerSavings: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, H, W} = w;
  const local = t - start;
  const {tIntro, tHou, tRel, t65, tSmall, tChi, tPho, tDrop, tFive, tUp} = toddlerSavingsBeats();
  const {hi, focus} = highlights(local, [
    {id: 'houston', a: tHou, b: tChi - 0.2}, {id: 'chicago', a: tChi, b: tDrop - 0.3}, {id: 'phoenix', a: tChi + 0.3, b: tDrop - 0.3}, {id: 'houston', a: tDrop},
  ]);
  const pt = H * 0.062;
  const y0 = H * 0.18;
  const barX = W * 0.3;
  const barMax = W * 0.29;
  const rs = roleSizes(w);
  const hl = leftT.rows.find((r) => r.id === 'houston');
  if (!hl) throw new Error('toddler-savings: no Houston money-left row');
  // the right-hand panel: ONE hero per spoken beat. Each beat leaves a little before the next arrives.
  const px0 = W * 0.7;
  const pw = W * 0.26;
  const gone = (at: number): number => spring(local, at - 0.2, 0.35);
  const outSurprise = gone(tRel);
  const outRel = gone(t65);
  const outHou = gone(tChi);
  const outChi = gone(tDrop);
  const exit = sceneExit(local, 21.0);
  const pos = (top: number) => ({left: px0, top, anchor: 'left' as const});
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
        <Chrome w={w} local={local} title="Saved a month, infant to toddler" />
        {items.map((it, i) => {
          const at = tIntro + 0.2 + i * 0.1;
          const a = spring(local, at, 0.5);
          const h = Math.min(1, hi(it.id));
          const dim = stepBack(1 - focus * (1 - h)); // others step back to 58 %, text stays sharp
          const cy = y0 + i * pt + pt / 2;
          const bw = (it.valB / 304) * barMax * Math.min(1, a);
          return (
            <React.Fragment key={it.id}>
              <Label w={w} local={local} at={at} left={w.safe.left} top={cy} anchor="left" dim={dim} safe={`city-${it.id}`}>{it.label}</Label>
              <div style={{position: 'absolute', left: barX, top: cy - pt * 0.25, width: bw, height: pt * 0.5, borderRadius: w.px(12), background: p.left, opacity: a * dim}} />
              <Label w={w} local={local} at={at} left={barX + bw + W * 0.012} top={cy} anchor="left" dim={dim} color={p.leftText} safe={`val-${it.id}`}>{`+$${count(local, it.valB, at, 0.5, 1)}`}</Label>
            </React.Fragment>
          );
        })}
        {/* beat 1: the surprise, then Houston gets relatively worse */}
        <Hero w={w} local={local} at={tIntro} out={outSurprise} {...pos(H * 0.46)} text="The surprise" lines={["The", "surprise"]} maxWidth={pw} safe="hero-surprise" />
        <Label w={w} local={local} at={tHou} out={outHou} {...pos(H * 0.3)} color={p.ink} safe="lab-houston">Houston</Label>
        <Hero w={w} local={local} at={tRel} out={outRel} {...pos(H * 0.46)} text="Relatively worse" lines={["Relatively", "worse"]} maxWidth={pw} color={p.daycareText} safe="hero-rel" />
        {/* beat 2: $65, the smallest of 10 */}
        <Hero w={w} local={local} at={t65} out={outHou} {...pos(H * 0.46)} value={65} prefix="+$" step={1} color={p.leftText} safe="hero-65" />
        <Detail w={w} local={local} at={t65} out={outHou} {...pos(H * 0.57)} safe="det-65">a month, infant to toddler</Detail>
        <Label w={w} local={local} at={tSmall} out={outHou} {...pos(H * 0.64)} safe="lab-smallest">the smallest saving<br />of the 10</Label>
        {/* beat 3: Chicago and Phoenix */}
        <Label w={w} local={local} at={tChi} out={outChi} {...pos(H * 0.29)} safe="lab-chi">Chicago</Label>
        <Hero w={w} local={local} at={tChi} out={outChi} {...pos(H * 0.37)} value={296} prefix="+$" step={1} color={p.leftText} safe="hero-chi" />
        <Label w={w} local={local} at={tPho} out={outChi} {...pos(H * 0.55)} safe="lab-pho">Phoenix</Label>
        <Hero w={w} local={local} at={tPho} out={outChi} {...pos(H * 0.63)} value={304} prefix="+$" step={1} color={p.leftText} safe="hero-pho" />
        {/* beat 4: Houston drops, and its own number went up */}
        <Label w={w} local={local} at={tDrop} {...pos(H * 0.3)} safe="lab-drop">Houston drops</Label>
        <Hero w={w} local={local} at={tFive} {...pos(H * 0.44)} text="5th to 3rd worst" lines={["5th to", "3rd worst"]} maxWidth={pw} color={p.daycareText} safe="hero-drop" />
        <Label w={w} local={local} at={tUp - 0.2} {...pos(H * 0.62)} safe="lab-up">money left rose</Label>
        <Label w={w} local={local} at={tUp} {...pos(H * 0.69)} color={p.leftText} safe="lab-left">{`${usd(hl.infant)} to ${usd(hl.value)}`}</Label>
      </div>
    </Backdrop>
  );
};
