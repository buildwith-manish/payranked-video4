// do-this (11.3 s, utility scene): three cases, each a plate that slides in when its question is spoken.
// One accent: the green rule that marks the case being said. Phrase times are measured (src/redesign/voice.ts).
// Text: shared system (src/redesign/typo.tsx): one static title, one Hero + Detail per spoken answer in a bottom band, shared scene exit.
// Each answer is on screen once: it is the Hero while spoken, then moves into its plate. The last one stays in the band.
import React from 'react';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle} from '../rows';
import {smoothSpring} from '../countdown/choreo';
import {makeWorld, rgba, spring} from '../tokens';
import {Detail, Hero, Label, roleSizes, sceneExit, stepBack} from '../typo';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'No FSA at work? Take the credit. FSA available and your tax is near zero already? FSA still saves you payroll tax. Otherwise — do the math, or ask a tax pro.';

export const DoThis: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const rows = [
    {id: 'a', q: 'No FSA at work?', a: 'Take the credit.', hero: 'Take the credit', detail: 'when there is no FSA at work',
      at: said('do-this', 0, L, 'No FSA'), ans: said('do-this', 0, L, 'Take the credit'), end: said('do-this', 0, L, 'FSA available')},
    {id: 'b', q: 'FSA available, and your tax is near zero already?', a: 'The FSA still saves you payroll tax.', hero: 'Still use the FSA', detail: 'it saves you payroll tax',
      at: said('do-this', 0, L, 'FSA available'), ans: said('do-this', 0, L, 'still saves you payroll tax'), end: said('do-this', 0, L, 'Otherwise')},
    {id: 'c', q: 'Otherwise', a: '', hero: 'Do the math', detail: 'or ask a tax pro',
      at: said('do-this', 0, L, 'Otherwise'), ans: said('do-this', 0, L, 'do the math'), end: 99},
  ];
  const sizes = roleSizes(w);
  // three plates sit between the title and the bottom band that carries one Hero + Detail per answer
  const rowH = H * 0.185;
  const plateH = H * 0.155;
  const top = H * 0.19;
  const x = w.safe.left;
  const pw = w.safe.width;
  const textX = x + w.px(72);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  const exit = sceneExit(local, 11.3);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        {rows.map((r, i) => {
          const arrive = spring(local, r.at - 0.4, 0.7); // the plate itself slides in before its words
          const gone = spring(local, r.end - 0.05, 0.5);
          const on = spring(local, r.at - 0.1, 0.5) * (1 - gone);
          const dim = stepBack(1 - gone);
          const y = top + i * rowH;
          // the answer takes over from the Hero when the next case starts
          const moved = spring(local, r.end, 0.55);
          const slide = (1 - arrive) * -W * 0.07;
          return (
            <React.Fragment key={r.id}>
              <div
                data-safe={`plate-${r.id}`}
                style={{
                  position: 'absolute', left: x + slide, top: y, width: pw, height: plateH,
                  borderRadius: w.px(18), boxSizing: 'border-box',
                  background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.5)}, ${rgba(p.base, 0.32)})`,
                  border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.14)}`,
                  boxShadow: `0 ${w.px(18)}px ${w.px(40)}px ${rgba(p.deep, 0.45)}`,
                  opacity: arrive * dim,
                }}
              />
              <LitBar w={w} x={x + w.px(30) + slide} y={y + plateH * 0.2} width={w.px(12)} height={plateH * 0.6} color={p.left} glow={on * 0.8} opacity={arrive * dim} />
              {/* a case without an answer in its plate keeps its question centred */}
              <Label w={w} local={local} at={r.at} dim={dim} left={textX} top={y + plateH * (r.a ? 0.5 - 0.18 * moved : 0.5)} anchor="left" safe={`q-${r.id}`}>{r.q}</Label>
              {r.a && local >= r.end - 0.1 ? <Label w={w} local={local} at={r.end} dim={dim} color={p.leftText} left={textX} top={y + plateH * 0.68} anchor="left" safe={`a-${r.id}`}>{r.a}</Label> : null}
            </React.Fragment>
          );
        })}
      </div>
      <Chrome w={w} local={local} title="What to do" />
      {rows.map((r) => {
        const out = r.end < 99 ? smoothSpring(local, r.end - 0.05, 0.18) : 0;
        if (local < r.ans - 0.1 || out >= 0.999) return null;
        // the last Detail waits for its own words ("ask a tax pro")
        const detailAt = r.id === 'c' ? said('do-this', 0, L, 'ask a tax pro') - 0.2 : r.ans + 0.25;
        return (
          <React.Fragment key={r.id}>
            <Hero w={w} local={local} at={r.ans} out={out} text={r.hero} left={W / 2} top={heroY} color={p.leftText} maxWidth={w.safe.width} lines={[r.hero]} safe={`hero-${r.id}`} />
            <Detail w={w} local={local} at={detailAt} out={out} left={W / 2} top={detailY} safe={`detail-${r.id}`}>{r.detail}</Detail>
          </React.Fragment>
        );
      })}
      </div>
    </Backdrop>
  );
};
