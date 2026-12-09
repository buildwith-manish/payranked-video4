// copay-cap (8.0 s): a slab under a ceiling line at 7% of income; the line goes dashed and fades as the rule is dropped.
// The slab height is abstract (no amount is claimed). Numbers: data/childcare_help.json copayCapPercent. Phrase times are ESTIMATED.
// Text: shared system (src/redesign/typo.tsx): one static title, one Hero + Detail per spoken beat in a bottom band, shared scene exit.
import React from 'react';
import help from '../../../data/childcare_help.json';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle} from '../rows';
import {smoothSpring} from '../countdown/choreo';
import {makeWorld, rgba, settle, spring} from '../tokens';
import {Detail, Hero, roleSizes, sceneExit} from '../typo';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'And in 2026, the federal government dropped its rule capping copays at 7% of income. States decide on their own now.';
if (help.copayCapPercent !== 7) throw new Error('copay-cap: data no longer says 7%');

/** Every spoken-word beat this scene times its ceiling line and Hero beats to. Pure (no frame/local in) — the single source
 * both the component below and the SFX pass (src/audio/sceneSfx.ts) read, so sound can never drift from what is on screen. */
export const copayCapBeats = () => ({
  tCap: said('copay-cap', 0, L, 'capping copays'),
  tDrop: said('copay-cap', 0, L, 'dropped'),
  tStates: said('copay-cap', 0, L, 'States decide'),
});

export const CopayCap: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const {tCap, tDrop, tStates} = copayCapBeats();
  const rise = spring(local, 0.4, 0.9);
  const land = settle(local, 0.4 + 0.9);
  const gone = spring(local, tDrop, 0.7);
  // the voice says "dropped" BEFORE "capping copays at 7%", so the ceiling must already stand (solid) from the start for the drop to show
  const line = spring(local, 0.2, 0.6);
  const exit = sceneExit(local, 8.0);
  const slabW = W * 0.26;
  const slabX = W * 0.5 - slabW / 2;
  // slab sits above the bottom band that carries one Hero + Detail per beat
  const base = H * 0.68;
  const ceil = H * 0.26;
  const slabH = (base - ceil) * rise;
  const sizes = roleSizes(w);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  type Beat = {at: number; hero: {text: string} | {value: number; suffix: string}; detail: string};
  // in spoken order: the voice says "dropped" before "capping copays at 7%"
  const beats: Beat[] = ([
    {at: tDrop, hero: {text: 'Federal rule dropped'}, detail: 'in 2026, the copay cap is gone'},
    {at: tCap, hero: {value: help.copayCapPercent, suffix: '%'}, detail: 'of income, the old federal cap'},
    {at: tStates, hero: {text: 'States decide now'}, detail: 'each on their own'},
  ] as Beat[]).sort((a, b) => a.at - b.at);
  const lineLeft = slabX - W * 0.06;
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        <LitBar w={w} x={slabX} y={base - slabH} width={slabW} height={slabH} color={p.daycare} glow={land.k > 1 ? 0.3 : 0} />
        <div style={{position: 'absolute', left: lineLeft, width: slabW + W * 0.12, top: ceil - w.px(2), height: 0, borderTop: `${w.px(5)}px ${gone > 0.35 ? 'dashed' : 'solid'} ${rgba(p.ink, 0.9)}`, opacity: line * (1 - 0.65 * gone)}} />
      </div>
      <Chrome w={w} local={local} title="The federal copay cap" />
      {beats.map((b, i) => {
        const next = beats[i + 1];
        const out = next ? smoothSpring(local, next.at - 0.05, 0.18) : 0;
        if (local < b.at - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={b.at}>
            {'text' in b.hero
              ? <Hero w={w} local={local} at={b.at} out={out} text={b.hero.text} left={W / 2} top={heroY} color={p.ink} maxWidth={w.safe.width} lines={[b.hero.text]} safe={`hero-${i}`} />
              : <Hero w={w} local={local} at={b.at} out={out} value={b.hero.value} suffix={b.hero.suffix} step={1} dur={0.6} left={W / 2} top={heroY} color={p.ink} safe={`hero-${i}`} />}
            <Detail w={w} local={local} at={b.at + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${i}`}>{b.detail}</Detail>
          </React.Fragment>
        );
      })}
      </div>
    </Backdrop>
  );
};
