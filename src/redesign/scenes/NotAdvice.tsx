// not-advice (3.0 s, utility scene): two spoken beats, "General information." then "Not tax advice."
// One accent: the green rule that marks the beat being said. Phrase times are measured (src/redesign/voice.ts).
// Text: shared system (src/redesign/typo.tsx): one static title (the brand), one Hero + Detail per spoken beat in a bottom band, shared scene exit.
// Each beat is on screen once: the first is the Hero while spoken, then moves into its plate. The last one stays in the band.
import React from 'react';
import {Backdrop} from '../pieces';
import {LitBar} from '../rows';
import {smoothSpring} from '../countdown/choreo';
import {makeWorld, rgba, spring} from '../tokens';
import {Detail, Hero, Label, roleSizes, sceneExit} from '../typo';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'General information. Not tax advice.';

export const NotAdvice: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const beats = [
    {id: 'a', text: 'General information', detail: 'not about your own situation', at: said('not-advice', 0, L, 'General information'), end: said('not-advice', 0, L, 'Not tax advice')},
    {id: 'b', text: 'Not tax advice', detail: 'ask a tax pro about yours', at: said('not-advice', 0, L, 'Not tax advice'), end: 99},
  ];
  const sizes = roleSizes(w);
  const plateH = H * 0.155;
  const top = H * 0.19;
  const x = w.safe.left;
  const pw = w.safe.width;
  const textX = x + w.px(72);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  const exit = sceneExit(local, 3.0);
  // the plate slides in as the second beat starts, and the first beat takes its place in it (no empty plate on screen)
  const arrive = spring(local, beats[0].end - 0.3, 0.6);
  const slide = (1 - arrive) * -W * 0.07;
  const on = spring(local, beats[0].end, 0.5);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
        <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
        <div
          data-safe="plate-a"
          style={{
            position: 'absolute', left: x + slide, top, width: pw, height: plateH,
            borderRadius: w.px(18), boxSizing: 'border-box',
            background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.5)}, ${rgba(p.base, 0.32)})`,
            border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.14)}`,
            boxShadow: `0 ${w.px(18)}px ${w.px(40)}px ${rgba(p.deep, 0.45)}`,
            opacity: arrive,
          }}
        />
        <LitBar w={w} x={x + w.px(30) + slide} y={top + plateH * 0.2} width={w.px(12)} height={plateH * 0.6} color={p.left} glow={on * 0.8} opacity={arrive} />
        {local >= beats[0].end - 0.3 ? <Label w={w} local={local} at={beats[0].end - 0.3} left={textX} top={top + plateH * 0.5} anchor="left" safe="a-plate">{beats[0].text}</Label> : null}
        {beats.map((b) => {
          const out = b.end < 99 ? smoothSpring(local, b.end - 0.05, 0.18) : 0;
          if (local < b.at - 0.1 || out >= 0.999) return null;
          return (
            <React.Fragment key={b.id}>
              <Hero w={w} local={local} at={b.at} out={out} text={b.text} left={W / 2} top={heroY} color={p.leftText} maxWidth={w.safe.width} lines={[b.text]} safe={`hero-${b.id}`} />
              <Detail w={w} local={local} at={b.at + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${b.id}`}>{b.detail}</Detail>
            </React.Fragment>
          );
        })}
      </div>
    </Backdrop>
  );
};
