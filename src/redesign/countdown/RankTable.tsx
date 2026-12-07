// Shared 10-row comparison stage for the approved downstream restyles (twist / houston-rank; home-care-dc uses the same
// dollar-scale + dashed-reference discipline on columns). Countdown-world grammar: direct type on navy, >=28 dpx everywhere,
// coral = daycare price, green = money left after tax, neutral hairline = take-home, dashed tick = prior-basis reference.
// Fixed label / care / value columns sit OUTSIDE the moving bar lane so springs never slide a bar under text (contrast-safe).
import React from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {scaleStyle} from 'ios-motion-kit';
import {mixHex, rgba, type World} from '../tokens';
import type {BoxRect} from './layout';
import {opaqueLitSurface} from './materials';

const r3 = (n: number): number => Math.round(n * 1000) / 1000;
const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

export interface CompareTableLayout {
  /** Bounded title-safe container (all rows are panel-local inside it). */
  box: Required<BoxRect>;
  L: number;
  R: number;
  topY: number;
  pitch: number;
  slotX: number;
  cityX: number;
  careX: number;
  barX: number;
  maxBarW: number;
  valueX: number;
  valueW: number;
  font: number;
}

export const compareTableLayout = (w: World): CompareTableLayout => {
  const px = w.px;
  const L = w.safe.left;
  const R = w.safe.left + w.safe.width;
  const topY = Math.max(px(236), w.safe.top + px(158));
  const pitch = px(66);
  // 32 dpx horizontal inset absorbs a <=1.022 slow push about canvas centre without any transformed corner leaving title-safe.
  const insetX = px(32);
  const innerW = R - L - insetX * 2;
  const valueW = px(150);
  const valueX = innerW - valueW;
  const barX = px(578);
  const maxBarW = valueX - px(24) - barX;
  return {
    box: {x: L + insetX, y: topY - px(26), width: innerW, height: 9 * pitch + px(52), radius: px(18)},
    L,
    R,
    topY,
    pitch,
    slotX: px(4),
    cityX: px(78),
    careX: px(292),
    barX,
    maxBarW,
    valueX,
    valueW,
    font: px(28),
  };
};

export interface CompareRow {
  id: string;
  /** Left rank text, e.g. '#10' (most left) .. '#1' (least left). */
  badge: string;
  city: string;
  /** Fractional 0-based vertical slot (top = 0, bottom = 9), spring-interpolated. */
  slot: number;
  appear: number;
  hi: number;
  careRank: number;
  /** 0..1 daycare price share (daycare / maxDaycare). */
  careW: number;
  /** 0..1+ money-left share on this scene's unitW. */
  leftW: number;
  /** 0 = green money-left bar, 1 = coral daycare-price bar. */
  careModeK: number;
  /** Green remainder footprint kept visible under coral mode so the scale change is shown, never silent. */
  footK?: number;
  /** Optional override for the care/take-home cell (mini price tick is omitted so the full 278 dpx cell is available). */
  careText?: string | null;
  careHot?: number;
  value: string;
  valueNode?: ReactNode;
  valueColor: string;
  /** Optional take-home hairline under the main bar (share of unitW) and its reveal spring. */
  takeW?: number;
  takeK?: number;
  /** Optional dashed reference tick inside the bar lane (share of unitW), e.g. prior basis. */
  wasW?: number;
  wasK?: number;
  /** Bounded specular pass across this row's exposed bar edge; null at rest. */
  pass?: {x: number; opacity: number} | null;
}

export interface RankTableProps {
  w: World;
  lay: CompareTableLayout;
  rows: readonly CompareRow[];
  /** unitW = maxBarW / headroom (headroom 1.06 lets toddler $2,053 extend +4.5% past the $1,965 infant reference). */
  headroom?: number;
  /** Optional full-column reference line at this fraction of unitW (e.g. 1 = $1,965 infant max). */
  refW?: number | null;
  refK?: number;
}

export const RankTable: React.FC<RankTableProps> = ({w, lay, rows, headroom = 1, refW = null, refK = 0}) => {
  const {p} = w;
  const px = w.px;
  const b = lay.box;
  const unitW = lay.maxBarW / headroom;
  const rowType: CSSProperties = {...scaleStyle(w.theme, 'caption', {weight: 'medium'}), fontSize: lay.font, lineHeight: 1.1, whiteSpace: 'nowrap'};
  const numType: CSSProperties = {...rowType, ...scaleStyle(w.theme, 'caption', {weight: 'medium', tabular: true}), fontSize: lay.font, lineHeight: 1.1};
  const centre: CSSProperties = {position: 'absolute', top: 0, transform: 'translateY(-50%)', display: 'flex', alignItems: 'center'};

  return (
    <div data-safe="compare-table" data-qa-role="rail" data-kit-role="rail" style={{position: 'absolute', left: b.x, top: b.y, width: b.width, height: b.height}}>
      {/* Hairline top/bottom stage edges: no extra card or glass behind the ten rows. */}
      <div aria-hidden style={{position: 'absolute', left: 0, top: 0, width: b.width, height: px(1), background: `linear-gradient(90deg, ${rgba(p.ink, 0.16)}, ${rgba(p.ink, 0.04)})`}} />
      <div aria-hidden style={{position: 'absolute', left: 0, top: b.height - px(1), width: b.width, height: px(1), background: `linear-gradient(90deg, ${rgba(p.ink, 0.12)}, ${rgba(p.ink, 0.03)})`}} />
      {refW !== null && refK > 0.01 ? (
        <div aria-hidden style={{position: 'absolute', left: lay.barX + unitW * refW, top: px(4), width: 0, height: b.height - px(8), borderLeft: `${px(1.5)}px dashed ${rgba(p.ink, 0.34 * refK)}`}} />
      ) : null}

      {rows.map((r) => {
        const ap = clamp01(r.appear);
        if (ap <= 0.002) return null;
        const hi = clamp01(r.hi);
        const cm = clamp01(r.careModeK);
        const cy = px(26) + r.slot * lay.pitch;
        const footK = clamp01(r.footK ?? 0);
        const takeK = clamp01(r.takeK ?? 0);
        const wasK = clamp01(r.wasK ?? 0);
        const careHot = clamp01(r.careHot ?? hi);
        const greenW = Math.max(px(4), unitW * Math.max(0, r.leftW));
        const coralW = Math.max(px(4), unitW * Math.max(0, r.careW));
        const coralLit = opaqueLitSurface(w, p.daycare, px(9), 0.18 + 0.25 * careHot);
        const customCare = Boolean(r.careText);
        return (
          <div key={r.id} data-compare-row={r.id} style={{position: 'absolute', left: 0, top: cy, width: b.width, height: 0, opacity: ap}}>
            {/* Rank badge + city: fixed left of every moving bar. */}
            <div style={{...centre, left: lay.slotX, width: px(66), ...numType, color: hi > 0.25 ? p.leftText : p.ink2}}>{r.badge}</div>
            <div style={{...centre, left: lay.cityX, width: px(204), ...rowType, color: mixHex(p.ink2, p.ink, Math.max(0.3, hi)), overflow: 'hidden'}}>{r.city}</div>

            {/* Care-rank / take-home cell: fixed column between city and bar lane. */}
            <div style={{...centre, left: lay.careX, width: lay.barX - lay.careX - px(10), gap: customCare ? 0 : px(10)}}>
              {!customCare ? (
                <span aria-hidden style={{display: 'inline-block', width: px(8 + 24 * clamp01(r.careW)), height: px(6), borderRadius: px(3), background: rgba(p.daycare, 0.4 + 0.5 * careHot), flex: 'none'}} />
              ) : null}
              <span style={{...(r.careText?.includes('$') ? numType : rowType), color: careHot > 0.25 ? p.daycareText : p.ink2}}>{r.careText ?? `care #${r.careRank}`}</span>
            </div>

            {/* Bar lane: no text inside or under it. */}
            <div aria-hidden style={{position: 'absolute', left: lay.barX, top: -px(9), width: lay.maxBarW, height: px(18), borderRadius: px(9), background: rgba(p.ink, 0.07 + 0.03 * hi), boxShadow: `inset 0 0 0 ${px(1)} ${rgba(p.ink, 0.07 + 0.1 * hi)}`}} />
            {footK > 0.01 ? (
              <div aria-hidden style={{position: 'absolute', left: lay.barX, top: px(12), width: greenW, height: px(3.5), borderRadius: px(2), background: rgba(p.left, 0.5 * footK)}} />
            ) : null}
            {cm > 0.003 ? (
              <div aria-hidden style={{position: 'absolute', left: lay.barX, top: -px(9), width: coralW, height: px(18), borderRadius: px(9), background: coralLit.background, boxShadow: coralLit.boxShadow, opacity: cm}} />
            ) : null}
            {cm < 0.997 ? (
              <div
                aria-hidden
                style={{
                  position: 'absolute', left: lay.barX, top: -px(9), width: greenW, height: px(18), borderRadius: px(9), opacity: 1 - cm,
                  background: `linear-gradient(${w.lit}deg, ${mixHex(p.left, p.ink, 0.22 + 0.18 * hi)} 0%, ${p.left} 55%, ${mixHex(p.left, p.deep, 0.3 + 0.12 * (1 - hi))} 100%)`,
                  boxShadow: `inset 0 ${px(1)}px 0 ${rgba(p.ink, 0.24 + 0.18 * hi)}${hi > 0.3 ? `, 0 0 ${r3(px(18 * hi))}px ${rgba(p.left, 0.22 * hi)}` : ''}`,
                }}
              />
            ) : null}
            {wasK > 0.01 && r.wasW !== undefined ? (
              <div aria-hidden style={{position: 'absolute', left: lay.barX + unitW * r.wasW, top: -px(13), width: 0, height: px(26), borderLeft: `${px(2)}px dashed ${rgba(p.ink, 0.78 * wasK)}`}} />
            ) : null}
            {takeK > 0.01 && r.takeW !== undefined ? (
              <div aria-hidden style={{position: 'absolute', left: lay.barX, top: px(14), width: Math.max(px(3), unitW * r.takeW * takeK), height: px(5), borderRadius: px(2.5), background: mixHex(p.ink2, p.ink, hi), opacity: (0.42 + 0.58 * hi) * takeK}} />
            ) : null}
            {r.pass && r.pass.opacity > 0.01 ? (
              <div aria-hidden style={{position: 'absolute', left: lay.barX + greenW * r.pass.x - px(28), top: -px(10), width: px(56), height: px(2), borderRadius: px(1), opacity: r.pass.opacity, background: `linear-gradient(90deg, ${rgba(p.ink, 0)}, ${rgba(p.ink, 0.75)}, ${rgba(p.ink, 0)})`, pointerEvents: 'none'}} />
            ) : null}

            {/* Value: right-aligned beyond maxBarW + 24 dpx — bars can never pass beneath it. */}
            <div style={{position: 'absolute', left: lay.valueX, top: -px(16), width: lay.valueW, textAlign: 'right', ...numType, color: r.valueColor}}>
              {r.valueNode ?? r.value}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Shared direct-on-navy header + single callout placement, aligned with countdown-world's stageLayout slots. */
export const compareChrome = (w: World): {
  brand: CSSProperties;
  title: CSSProperties;
  location: CSSProperties;
  callout: CSSProperties;
  calloutY: number;
} => {
  const px = w.px;
  const L = w.safe.left;
  const R = w.safe.left + w.safe.width;
  const calloutY = Math.min(w.safe.top + w.safe.height - px(62), px(962));
  return {
    brand: {position: 'absolute', left: L, top: w.safe.top + px(18), transform: 'translateY(-50%)', ...w.ts.eyebrow, lineHeight: 1},
    title: {position: 'absolute', left: L, top: w.safe.top + px(78), transform: 'translateY(-50%)', ...scaleStyle(w.theme, 'title', {scale: 1.05, color: w.p.ink, weight: 'bold'}), lineHeight: 1.05, whiteSpace: 'nowrap'},
    location: {position: 'absolute', left: L, top: w.safe.top + px(124), transform: 'translateY(-50%)', ...scaleStyle(w.theme, 'caption', {color: w.p.ink2, weight: 'regular'}), fontSize: px(28), lineHeight: 1.15, whiteSpace: 'nowrap'},
    callout: {position: 'absolute', left: L, top: calloutY, width: R - L, transform: 'translateY(-50%)', ...scaleStyle(w.theme, 'title', {scale: 0.72, color: w.p.ink, weight: 'bold'}), fontSize: px(38), lineHeight: 1.15, whiteSpace: 'nowrap'},
    calloutY,
  };
};
