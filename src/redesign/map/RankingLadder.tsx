// Persistent 10-slot ranking ladder inside the left safe column (x 192..1032 at 4K = 96..516 design px).
// All 10 slots exist from countdown-intro; rank numbers reveal once on the intro, each city name reveals on its spoken
// name via KLine (RevealText) and its money-left rolls down from the previous city's figure on the spoken amount via
// MapNumber (kit rollValueAt + digitPresence + MotionBlur, M9 settled-drum fix, tabular). Every label is 36 design px = 72 px at 4K (meets the 36 px label floor).
import React from 'react';
import {scaleStyle} from 'ios-motion-kit';
import {SCENE_START} from '../timeline';
import {KLine} from '../text';
import {mixHex, rgba, spring, type World} from '../tokens';
import {CITIES, MAX_LEFT} from './cities';
import {MapNumber} from './MapNumber';

export const LADDER_LEFT = 192;
export const LADDER_RIGHT = 1048;
export const LADDER_WIDTH = LADDER_RIGHT - LADDER_LEFT; // 840 canvas px = 420 design px
export const LADDER_BOX_TOP = 236;
export const LADDER_BOX_BOTTOM = 1856; // clears the layout-lint footer strip (y 1996 canvas = 998 design px)

const HEADER_Y = 292;
const ROW0_Y = 436;
const ROW_PITCH = 148;
const RANK_W = 140;

export interface RankingLadderProps {
  w: World;
  t: number;
  activeIndex: number;
  escalation: number;
}

export const RankingLadder: React.FC<RankingLadderProps> = ({w, t, activeIndex, escalation}) => {
  const {p} = w;
  const introAt = SCENE_START['countdown-intro'];
  const appear = spring(t, introAt + 0.15, 0.7);
  // 36 design px (= 72 canvas px at 4K): kit label role floor.
  const rowType = scaleStyle(w.theme, 'label', {weight: 'bold'});
  const numType = scaleStyle(w.theme, 'label', {weight: 'bold', tabular: true}); // 36 design px = 72 px at 4K, tabular
  const barMax = LADDER_WIDTH - RANK_W - 16;

  return (
    <div
      data-qa-role="rail"
      data-kit-role="rail"
      data-qa-safe="ranking-ladder"
      style={{
        position: 'absolute',
        left: LADDER_LEFT,
        top: LADDER_BOX_TOP,
        width: LADDER_WIDTH,
        height: LADDER_BOX_BOTTOM - LADDER_BOX_TOP,
        pointerEvents: 'none',
        opacity: appear,
      }}
    >
      <KLine
        w={w}
        left={0}
        top={HEADER_Y - LADDER_BOX_TOP}
        at={introAt + 0.15}
        text="Money left / month"
        size={{...w.ts.eyebrow, color: p.ink3}}
        color={p.ink3}
        anchor="left"
        maxWidth={LADDER_WIDTH}
      />

      {CITIES.map((c, i) => {
        const cy = ROW0_Y + i * ROW_PITCH - LADDER_BOX_TOP;
        const enter = spring(t, c.cue.rankHit - 0.05, 0.5);
        const exit = i < CITIES.length - 1 ? spring(t, CITIES[i + 1].cue.rankHit - 0.05, 0.5) : 0;
        const plate = enter * (1 - exit);
        const revealed = t >= c.cue.rankHit - 0.05;
        const isActive = i === activeIndex;
        const nameOut = 1 - enter;
        const barIn = spring(t, c.cue.left - 0.05, 0.7);
        const numIn = spring(t, c.cue.left - 0.05, 0.35);
        const prevLeft = i > 0 ? CITIES[i - 1].left : 0;
        const rankColor = mixHex(p.ink3, isActive ? p.ink : p.ink2, enter);
        const cityColor = isActive ? p.ink : mixHex(p.ink2, p.ink3, 0.2);
        const moneyColor = mixHex(p.leftText, p.ink2, (isActive ? 0.08 : 0.38) + 0.22 * escalation);
        const barColor = mixHex(p.left, p.ink3, (isActive ? 0.08 : 0.28) + 0.28 * escalation);
        const plateBg = mixHex(p.lift, w.theme.colors.tint.a, 0.12 * escalation);

        return (
          <div key={c.id} style={{position: 'absolute', left: 0, top: cy - 64, width: LADDER_WIDTH, height: 134}}>
            {/* active slot matte plate + green edge (non-text geometry, spring crossfade) */}
            <div
              data-qa-ignore=""
              style={{
                position: 'absolute', left: -w.px(10), top: 0, width: LADDER_WIDTH + w.px(6), height: 124,
                borderRadius: w.px(10), background: rgba(plateBg, 0.62 * plate),
                borderLeft: `${w.px(3)}px solid ${rgba(p.left, (0.85 - 0.35 * escalation) * plate)}`,
              }}
            />
            {/* slot divider */}
            <div data-qa-ignore="" style={{position: 'absolute', left: 0, right: 0, top: 128, height: 1, background: rgba(p.ink3, 0.16)}} />

            <KLine
              w={w}
              left={0}
              top={52}
              at={introAt + 0.22 + i * 0.05}
              text={`#${c.rank}`}
              size={rowType}
              color={rankColor}
              anchor="left"
              maxWidth={RANK_W}
            />
            {nameOut > 0.001 ? (
              <KLine
                w={w}
                left={RANK_W}
                top={52}
                at={introAt + 0.26 + i * 0.05}
                text="—"
                size={rowType}
                color={p.ink3}
                anchor="left"
                maxWidth={LADDER_WIDTH - RANK_W - w.px(120)}
                out={nameOut}
              />
            ) : null}
            {revealed ? (
              <KLine
                w={w}
                left={RANK_W}
                top={52}
                at={c.cue.name}
                text={c.name}
                size={rowType}
                color={cityColor}
                anchor="left"
                maxWidth={LADDER_WIDTH - RANK_W - w.px(120)}
              />
            ) : null}
            {t >= c.cue.left - 0.08 ? (
              <div style={{position: 'absolute', right: 0, top: 52, transform: 'translateY(-50%)', opacity: numIn}}>
                <MapNumber
                  from={prevLeft}
                  to={c.left}
                  at={c.cue.left - 0.05}
                  duration={0.85}
                  prefix="$"
                  size={numType}
                  color={moneyColor}
                />
              </div>
            ) : null}
            {/* proportional money-left bar (same MAX_LEFT scale for all ten slots) */}
            <div
              data-qa-ignore=""
              style={{
                position: 'absolute', left: RANK_W, top: 108, height: w.px(3), borderRadius: w.px(1.5),
                width: Math.max(0, barIn * (c.left / MAX_LEFT) * barMax),
                background: barColor,
                opacity: 0.9 - 0.25 * escalation,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
