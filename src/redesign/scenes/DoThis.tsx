// do-this (11.3 s, utility scene): the three cases as a glass list, each lit as it is said. No hero visual. Phrase times are ESTIMATED.
import React from 'react';
import {Backdrop} from '../pieces';
import {Chrome, Glass} from '../rows';
import {makeWorld, mixHex, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'No FSA at work? Take the credit. FSA available and your tax is near zero already? FSA still saves you payroll tax. Otherwise — do the math, or ask a tax pro.';

export const DoThis: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const rows = [
    {id: 'a', q: 'No FSA at work?', a: 'Take the credit.', at: said('do-this', 0, L, 'No FSA'), end: said('do-this', 0, L, 'FSA available')},
    {id: 'b', q: 'FSA available, and your tax is near zero already?', a: 'The FSA still saves you payroll tax.', at: said('do-this', 0, L, 'FSA available'), end: said('do-this', 0, L, 'Otherwise')},
    {id: 'c', q: 'Otherwise', a: 'Do the math, or ask a tax pro.', at: said('do-this', 0, L, 'Otherwise'), end: 99},
  ];
  const rowH = w.px(260);
  const top = H * 0.22;
  return (
    <Backdrop w={w}>
      <Chrome w={w} local={local} title="What to do" />
      <Glass w={w} x={w.safe.left} y={top} width={w.safe.width} height={rowH * 3 + w.px(40)} a={spring(local, 0.4, 0.8)}>
        {rows.map((r, i) => {
          const seen = spring(local, r.at, 0.5);
          const on = seen * (1 - spring(local, r.end, 0.5));
          return (
            <div key={r.id} data-safe={`row-${r.id}`} style={{position: 'absolute', left: w.px(50), right: w.px(50), top: w.px(20) + i * rowH, height: rowH, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: w.px(12), opacity: 0.55 + 0.45 * Math.max(on, 0.5 * seen)}}>
              <div style={{...w.ts.label, lineHeight: 1.2, color: p.ink2}}>{r.q}</div>
              <div style={{...w.ts.headline, lineHeight: 1.1, color: mixHex(p.ink2, p.ink, on), whiteSpace: 'nowrap'}}>{r.a}</div>
            </div>
          );
        })}
      </Glass>
    </Backdrop>
  );
};
