// not-advice (3.0 s, utility scene): one glass plate, one line.
import React from 'react';
import {Backdrop} from '../pieces';
import {Glass} from '../rows';
import {makeWorld, spring} from '../tokens';
import type {RedesignScene} from '../scene';

export const NotAdvice: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const a = spring(local, 0.2, 0.7);
  const hh = w.px(300);
  // leave before the next scene dissolves in (3.0 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (2.5 - local) / 0.15));
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <Glass w={w} x={w.safe.left} y={H / 2 - hh / 2} width={w.safe.width} height={hh} a={a}>
        <div data-safe="not-advice" style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...w.ts.headline, lineHeight: 1.1, color: p.ink}}>General information. Not tax advice.</div>
      </Glass>
      </div>
    </Backdrop>
  );
};
