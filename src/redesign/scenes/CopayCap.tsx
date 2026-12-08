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
  // the voice says "dropped" BEFORE "capping copays at 7%", so the ceiling must already stand (solid) from the start for the drop to show
  const line = spring(local, 0.2, 0.6);
  const heroK = spring(local, tCap - 0.3, 0.6);
  // slab starts centred, then slides right to make room for the 7%
  const slide = spring(local, tCap - 0.4, 0.8);
  // leave before the next scene dissolves in (8.0 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (7.5 - local) / 0.15));
  const slabW = W * 0.26;
  const slabX = W * 0.5 - slabW / 2 + W * 0.14 * slide;
  const base = H * 0.8;
  const ceil = H * 0.3;
  const slabH = (base - ceil) * rise;
  const fs = fitFontSize(w, '7%', 0.2);
  const lineLeft = slabX - W * 0.06;
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        <LitBar w={w} x={slabX} y={base - slabH} width={slabW} height={slabH} color={p.daycare} glow={land.k > 1 ? 0.3 : 0} />
        <div style={{position: 'absolute', left: lineLeft, width: slabW + W * 0.12, top: ceil - w.px(2), height: 0, borderTop: `${w.px(5)}px ${gone > 0.35 ? 'dashed' : 'solid'} ${rgba(p.ink, 0.9)}`, opacity: line * (1 - 0.65 * gone)}} />
      </div>
      <Chrome w={w} local={local} title="The federal copay cap" />
      <div data-safe="cap" style={{position: 'absolute', left: W * 0.24, top: H * 0.42, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, land.k)})`, opacity: heroK * (1 - 0.2 * gone)}}>
        <HeroNumber w={w} text="7%" fontSize={fs} sweep={land.sweep} />
      </div>
      <div data-safe="cap-label" style={{position: 'absolute', left: W * 0.24, top: H * 0.61, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink2, opacity: heroK}}>of income, the old federal cap</div>
      <Say w={w} top={H * 0.9} at={tStates} color={p.ink}>States decide on their own now.</Say>
      </div>
    </Backdrop>
  );
};
