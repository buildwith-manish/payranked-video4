// sources (5 s, utility scene, no narration): where each number comes from, as a glass list. Only sources the script and method scene already name.
import React from 'react';
import {Backdrop} from '../pieces';
import {Chrome, Glass} from '../rows';
import {makeWorld, spring} from '../tokens';
import type {RedesignScene} from '../scene';

export const Sources: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, H} = w;
  const local = t - start;
  const rows = [
    {id: 'income', name: 'Income', text: 'Census data, renter households with a kid under 6', col: p.ink2},
    {id: 'rent', name: 'Rent', text: 'Metro median rent', col: p.rentText},
    {id: 'daycare', name: 'Daycare', text: 'Labor Department child care prices', col: p.daycareText},
    {id: 'tax', name: 'Tax', text: 'Federal income and payroll rules', col: p.taxText},
  ];
  const rowH = w.px(165);
  return (
    <Backdrop w={w}>
      <Chrome w={w} local={local} title="Sources" />
      <Glass w={w} x={w.safe.left} y={H * 0.2} width={w.safe.width} height={rowH * 4 + w.px(40)} a={spring(local, 0.3, 0.8)}>
        {rows.map((r, i) => {
          const a = spring(local, 0.5 + i * 0.15, 0.6);
          return (
            <div key={r.id} data-safe={`src-${r.id}`} style={{position: 'absolute', left: w.px(40), right: w.px(40), top: w.px(20) + i * rowH, height: rowH, display: 'flex', alignItems: 'center', gap: w.px(28), opacity: a}}>
              <div style={{width: w.px(300), flex: 'none', ...w.ts.headline, lineHeight: 1.1, color: r.col}}>{r.name}</div>
              <div style={{...w.ts.label, lineHeight: 1.25, color: p.ink}}>{r.text}</div>
            </div>
          );
        })}
      </Glass>
    </Backdrop>
  );
};
