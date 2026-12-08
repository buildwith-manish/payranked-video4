// sources (5 s, utility scene, no narration): where each number comes from, as plates. Only sources the script and method scene already name.
// Text: shared system (src/redesign/typo.tsx): one static title, a Label (name) and a Detail (source) per plate, shared scene exit. No spoken beats, so no Hero.
import React from 'react';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle} from '../rows';
import {makeWorld, rgba, spring} from '../tokens';
import {Detail, Label, sceneExit} from '../typo';
import type {RedesignScene} from '../scene';

export const Sources: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const rows = [
    {id: 'income', name: 'Income', text: 'Census data, renter households with a kid under 6', col: p.ink},
    {id: 'rent', name: 'Rent', text: 'Metro median rent', col: p.rentText},
    {id: 'daycare', name: 'Daycare', text: 'Labor Department child care prices', col: p.daycareText},
    {id: 'tax', name: 'Tax', text: 'Federal income and payroll rules', col: p.taxText},
  ];
  const x = w.safe.left;
  const pw = w.safe.width;
  const plateH = H * 0.13;
  const rowH = H * 0.17;
  const top = H * 0.22;
  const exit = sceneExit(local, 5);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <Chrome w={w} local={local} title="Sources" />
      <div style={driftStyle(w, local)}>
        {rows.map((r, i) => {
          const at = 0.6 + i * 0.35;
          const arrive = spring(local, at - 0.3, 0.7); // the plate arrives 0.3 s before its text
          const slide = (1 - arrive) * -W * 0.07;
          const y = top + i * rowH;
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
                  opacity: arrive,
                }}
              />
              <LitBar w={w} x={x + w.px(30) + slide} y={y + plateH * 0.2} width={w.px(12)} height={plateH * 0.6} color={r.col} opacity={arrive} />
              <Label w={w} local={local} at={at} color={r.col} left={x + w.px(72)} top={y + plateH * 0.32} anchor="left" safe={`name-${r.id}`}>{r.name}</Label>
              <Detail w={w} local={local} at={at + 0.05} left={x + w.px(72)} top={y + plateH * 0.7} anchor="left" safe={`src-${r.id}`}>{r.text}</Detail>
            </React.Fragment>
          );
        })}
      </div>
      </div>
    </Backdrop>
  );
};
