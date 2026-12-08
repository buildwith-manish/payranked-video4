// do-this (11.3 s, utility scene): three cases, each a plate that slides in and then resolves. No glass panel and no list of
// lines that only dims: every row arrives as an object, and its answer slides out from under it with the accent rule beside it.
// One accent: the green rule that marks the answer being said. Phrase times are measured (src/redesign/voice.ts).
import React from 'react';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle} from '../rows';
import {makeWorld, mixHex, rgba, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'No FSA at work? Take the credit. FSA available and your tax is near zero already? FSA still saves you payroll tax. Otherwise — do the math, or ask a tax pro.';

export const DoThis: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const rows = [
    {id: 'a', q: 'No FSA at work?', a: 'Take the credit.', at: said('do-this', 0, L, 'No FSA'), ans: said('do-this', 0, L, 'Take the credit'), end: said('do-this', 0, L, 'FSA available')},
    {id: 'b', q: 'FSA available, and your tax is near zero already?', a: 'The FSA still saves you payroll tax.', at: said('do-this', 0, L, 'FSA available'), ans: said('do-this', 0, L, 'still saves you payroll tax'), end: said('do-this', 0, L, 'Otherwise')},
    {id: 'c', q: 'Otherwise', a: 'Do the math, or ask a tax pro.', at: said('do-this', 0, L, 'Otherwise'), ans: said('do-this', 0, L, 'ask a tax pro'), end: 99},
  ];
  const rowH = H * 0.245;
  const top = H * 0.2;
  const fsL = (w.ts.label as {fontSize: number}).fontSize;
  const fsH = (w.ts.headline as {fontSize: number}).fontSize;
  // leave before the next scene dissolves in (11.3 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (10.8 - local) / 0.15));
  const x = w.safe.left;
  const pw = w.safe.width;
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        {rows.map((r, i) => {
          const arrive = spring(local, r.at - 0.4, 0.7); // the plate itself slides in before its words
          const answer = spring(local, r.ans - 0.15, 0.6);
          const on = answer * (1 - spring(local, r.end, 0.5));
          const y = top + i * rowH;
          return (
            <React.Fragment key={r.id}>
              {/* the case plate */}
              <div
                data-safe={`plate-${r.id}`}
                style={{
                  position: 'absolute', left: x + (1 - arrive) * -W * 0.07, top: y, width: pw, height: rowH * 0.5,
                  borderRadius: w.px(18), boxSizing: 'border-box',
                  background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.5)}, ${rgba(p.base, 0.32)})`,
                  border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.14)}`,
                  boxShadow: `0 ${w.px(18)}px ${w.px(40)}px ${rgba(p.deep, 0.45)}`,
                  opacity: arrive,
                  display: 'flex', alignItems: 'center', padding: `0 ${w.px(44)}px`,
                }}
              >
                <span style={{...w.ts.label, fontSize: fsL * 1.35, lineHeight: 1.15, color: mixHex(p.ink2, p.ink, 0.5), whiteSpace: 'nowrap'}}>{r.q}</span>
              </div>
              {/* the answer slides out from under the plate, with the accent rule beside it */}
              <div style={{position: 'absolute', left: x + w.px(28), top: y + rowH * 0.5 + H * 0.014,
                transform: `translateY(${(1 - answer) * -H * 0.02}px) translateX(${(1 - answer) * -W * 0.03}px)`, opacity: answer,
                display: 'flex', alignItems: 'center', gap: w.px(22)}}>
                <div style={{position: 'relative', width: w.px(12), height: Math.max(w.px(16), H * 0.05), flex: 'none'}}>
                  <LitBar w={w} x={0} y={0} width={w.px(12)} height={Math.max(w.px(16), H * 0.05)} color={p.left} glow={on * 0.8} />
                </div>
                <span style={{...w.ts.headline, fontSize: fsH * 1.2, lineHeight: 1.1, color: mixHex(p.ink2, p.ink, on), whiteSpace: 'nowrap'}}>{r.a}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <Chrome w={w} local={local} title="What to do" />
      </div>
    </Backdrop>
  );
};
