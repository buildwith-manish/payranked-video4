// reality-check (8.5 s): before and after tax as a pair. One green column of $1,110; on "Taxes alone take $794" its upper part turns violet-grey
// and lifts away to the right, and the number rolls down to what is left. Numbers: data/dc_reality.json and data/dc_waterfall.json.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import reality from '../../../data/dc_reality.json';
import water from '../../../data/dc_waterfall.json';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle, usd} from '../rows';
import {makeWorld, mixHex, spring} from '../tokens';
import {count, Detail, Hero, Label, sceneExit} from '../typo';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'Before tax, this family shows $1,110 left. Taxes alone take $794 of that.';
const BEFORE = reality.left.value;
const AFTER = reality.right.value;
const TAX = -water.steps[0].delta;
if (water.start.value !== BEFORE || BEFORE - TAX !== AFTER) throw new Error('reality-check: the before, the tax and the after no longer add up');

/** Every spoken-word beat this scene times its columns and Hero numbers to. Pure (no frame/local in) — the single
 * source both the component below and the SFX pass (src/audio/sceneSfx.ts) read, so sound can never drift from what
 * is on screen. tDown is the derived moment the left figure starts counting down (kept here too so the SFX pass never
 * re-derives the +0.3 offset separately from the picture). */
export const realityCheckBeats = () => {
  const tBefore = said('reality-check', 0, L, 'Before tax');
  const tTax = said('reality-check', 0, L, 'Taxes alone');
  return {tBefore, tTax, tDown: tTax + 0.3};
};

export const RealityCheck: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const {tBefore, tTax, tDown} = realityCheckBeats();
  const u = (H * 0.44) / BEFORE;
  const yb = H * 0.8;
  const cw = W * 0.17;
  const grow = spring(local, tBefore, 0.9);
  const lift = spring(local, tTax + 0.1, 0.9);
  const cx = W * (0.5 - 0.14 * lift); // centred until the tax moves out
  const taxDx = W * 0.28;
  // plain counting (no odometer): up to the before figure, then down to what is left; whole tens so nothing half-cut
  const dk = Math.min(1, Math.max(0, (local - tDown) / 0.9));
  const downV = Math.round((BEFORE - (BEFORE - AFTER) * (1 - (1 - dk) * (1 - dk) * (1 - dk))) / 10) * 10;
  const leftV = local < tDown ? count(local, BEFORE, tBefore + 0.3, 0.8, 10) : dk >= 1 ? AFTER : downV;
  const glowK = Math.min(1, Math.max(0, grow));
  const keep = u * AFTER * grow;
  const upper = u * TAX * grow;
  const taxColor = mixHex(p.left, p.tax, spring(local, tTax, 0.6));
  // leave before the next scene dissolves in (8.5 s scene, 0.5 s transition)
  const exit = sceneExit(local, 8.5);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        <LitBar w={w} x={cx - cw / 2} y={yb - keep} width={cw} height={Math.max(keep, w.px(10))} color={p.left} glow={glowK} />
        <LitBar w={w} x={cx - cw / 2 + lift * taxDx} y={yb - keep - upper + lift * keep} width={cw} height={Math.max(upper, w.px(10))} color={taxColor} />
      </div>
      <Chrome w={w} local={local} title="Washington, DC: before and after tax" />
      <Hero w={w} local={local} at={tBefore} left={cx} top={H * 0.245} value={leftV} scale={1.25} step={1} dur={0.001} prefix="$" color={p.leftText} safe="hero-left" />
      <Detail w={w} local={local} at={tBefore + 0.3} left={cx} top={H * 0.338} out={lift} safe="detail-before">before tax, a month</Detail>
      <Detail w={w} local={local} at={tTax + 0.4} left={cx} top={H * 0.338} dim={lift} safe="detail-after">after tax, a month</Detail>
      <Hero w={w} local={local} at={tTax + 0.1} left={cx + taxDx} top={H * 0.245} value={TAX} scale={1.25} step={1} prefix="−$" color={p.taxText} safe="hero-tax" />
      <Label w={w} local={local} at={tTax + 0.1} left={cx + taxDx} top={yb + H * 0.045} safe="lab-tax" color={p.taxText}>Taxes alone take</Label>
      <Label w={w} local={local} at={tBefore + 0.2} left={cx} top={yb + H * 0.045} out={lift} safe="lab-before" color={p.ink2}>Before tax</Label>
      <Label w={w} local={local} at={tTax + 0.1} left={cx} top={yb + H * 0.045} safe="lab-after" color={p.leftText}>After tax</Label>
      </div>
    </Backdrop>
  );
};
