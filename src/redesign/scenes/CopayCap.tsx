// copay-cap (8.0 s): a slab under a ceiling line at 7% of income; the line goes dashed and fades as the rule is dropped.
// The slab height is abstract (no amount is claimed). Numbers: data/childcare_help.json copayCapPercent. Phrase times are ESTIMATED.
import React from 'react';
import help from '../../../data/childcare_help.json';
import {Backdrop, HeroNumber, fitFontSize} from '../pieces';
import {Chrome, LitBar, Say, driftStyle} from '../rows';
import {makeWorld, rgba, settle, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'And in 2026, the federal government dropped its rule capping copays at 7% of income. States decide on their own now.';
if (help.copayCapPercent !== 7) throw new Error('copay-cap: data no longer says 7%');

export const CopayCap: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tCap = said('copay-cap', 0, L, 'capping copays');
  const tDrop = said('copay-cap', 0, L, 'dropped');
  const tStates = said('copay-cap', 0, L, 'States decide');
  const rise = spring(local, 0.4, 0.9);
  const land = settle(local, 0.4 + 0.9);
  const gone = spring(local, tDrop, 0.7);
  const line = spring(local, tCap - 0.3, 0.6);
  const slabW = W * 0.34;
  const slabX = W / 2 - slabW / 2;
  const base = H * 0.78;
  const ceil = H * 0.38;
  const slabH = (base - ceil) * rise;
  const fs = fitFontSize(w, '7%', 0.13);
  const lineLeft = W * 0.2;
  return (
    <Backdrop w={w}>
      <div style={driftStyle(w, local)}>
        <LitBar w={w} x={slabX} y={base - slabH} width={slabW} height={slabH} color={p.daycare} glow={land.k > 1 ? 0.3 : 0} />
        <div style={{position: 'absolute', left: lineLeft, width: W - 2 * lineLeft, top: ceil - w.px(34) * 0 - w.px(2), height: 0, borderTop: `${w.px(5)}px ${gone > 0.35 ? 'dashed' : 'solid'} ${rgba(p.ink, 0.9)}`, opacity: line * (1 - 0.65 * gone)}} />
      </div>
      <Chrome w={w} local={local} title="The federal copay cap" />
      <div data-safe="cap" style={{position: 'absolute', left: W / 2, top: H * 0.27, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, land.k)})`, opacity: line * (1 - 0.45 * gone)}}>
        <HeroNumber w={w} text="7%" fontSize={fs} sweep={land.sweep} />
      </div>
      <div data-safe="cap-label" style={{position: 'absolute', left: W / 2, top: H * 0.345, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink2, opacity: line}}>of income, the old federal cap</div>
      <Say w={w} top={H * 0.9} a={spring(local, tStates, 0.6)} color={p.ink}>States decide on their own now.</Say>
    </Backdrop>
  );
};
