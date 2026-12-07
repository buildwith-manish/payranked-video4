// Ranking rail: one shared dollar scale across all 10 cities (`left / MAX_LEFT`), one `card` (or matte) panel, no black cards.
// Past ranks keep the green remainder object that flew into their row; the active row receives it when the handoff lands;
// future ranks show rank + city only (no dollar spoilers before the voice says them). In Phase B's absolute world `view`
// drives rows from `t` (including #8 Miami / #2 NY cross-cut landings and interlude spotlights); Phase A props still work.
import React from 'react';
import type {CSSProperties} from 'react';
import {scaleStyle} from 'ios-motion-kit';
import {mixHex, rgba, type World} from '../tokens';
import {smoothSpring, type HandoffState} from './choreo';
import {usd, type CountdownCity} from './data';
import type {StageLayout} from './layout';
import {RailSurface} from './materials';
import {NEGATIVE_FED_IDS, isRailLanded, railValueCueAbs, type RailView} from './schedule';

export interface RankingRailProps {
  w: World;
  lay: StageLayout;
  surface: 'card' | 'matte';
  /** Absolute-world rail state (Phase B). */
  view?: RailView;
  /** Standalone single-city fallback (Phase A). */
  active?: CountdownCity;
  local?: number;
  handoff?: HandoffState;
}

const NEG_SET: ReadonlySet<string> = new Set(NEGATIVE_FED_IDS);

export const RankingRail: React.FC<RankingRailProps> = ({w, lay, surface, view, active, local = 0, handoff}) => {
  const {p} = w;
  const panel = lay.rail.panel;
  const headStyle = scaleStyle(w.theme, 'caption', {color: p.ink2, weight: 'medium'});
  const rowStyle = scaleStyle(w.theme, 'caption', {weight: 'regular'});
  const numStyle = scaleStyle(w.theme, 'caption', {weight: 'medium', tabular: true});
  const rowFont = Number(rowStyle.fontSize);

  return (
    <div data-safe="rail" style={{position: 'absolute', left: panel.x, top: panel.y, width: panel.width, height: panel.height}}>
      {/* Outer wrapper already sits at (panel.x, panel.y); the surface + all row boxes below are panel-local. */}
      <RailSurface w={w} rect={{x: 0, y: 0, width: panel.width, height: panel.height, radius: panel.radius}} kind={surface}>
        <div style={{position: 'absolute', left: lay.rail.header.x - panel.x, top: lay.rail.header.y - panel.y, right: w.px(22), transform: 'translateY(-50%)', display: 'flex', justifyContent: 'space-between', ...headStyle, lineHeight: 1.1}}>
          <span>Money left / month</span>
          <span style={{color: p.ink3}}>after tax</span>
        </div>
        {lay.rail.rows.map((row) => {
          const c = row.city;
          let isActive = false;
          let landed = false;
          let showValue = false;
          let valueIn = 1;
          let isPast = false;
          let isSpot = false;
          let negK = 0;
          let pulse = 0;
          if (view) {
            const t = view.t;
            landed = isRailLanded(c, t);
            isPast = landed;
            isActive = view.activeScene === c.scene;
            isSpot = view.spotlightIds.includes(c.id);
            const vAt = railValueCueAbs(c);
            showValue = landed || t >= vAt;
            valueIn = landed ? 1 : smoothSpring(t, vAt, 0.5);
            negK = NEG_SET.has(c.id) ? view.negativeFedK : 0;
            pulse = view.pulseRank === c.rank ? view.pulseK : !landed && !showValue ? view.pulseAheadK : 0;
          } else if (active && handoff) {
            isActive = c.scene === active.scene;
            isPast = c.i < active.i;
            landed = isActive && handoff.complete;
            valueIn = isActive ? smoothSpring(local, c.cue.amount, 0.5) : 1;
            showValue = isPast || (isActive && local >= c.cue.amount - 0.1);
          }
          const revealed = isPast || landed;
          const emph = Math.max(isActive ? 1 : 0, isSpot ? 0.85 : 0, pulse * 0.8);
          const labelColor = isActive || isSpot ? p.ink : isPast ? p.ink2 : pulse > 0.2 ? mixHex(p.ink3, p.ink, pulse * 0.7) : p.ink3;
          const relY = row.cy - panel.y;
          const trackBase = isActive
            ? rgba(p.left, 0.16 + 0.06 * pulse)
            : isSpot
              ? rgba(p.daycare, 0.14)
              : negK > 0.05
                ? rgba(p.tax, 0.08 + 0.12 * negK)
                : rgba(p.ink, isPast ? 0.07 : 0.09 + 0.08 * pulse);
          const tickColor = negK > 0.5 && !isActive ? p.taxText : isSpot && !landed ? p.daycareText : p.left;
          // Unrevealed-row lifts tint the track only (no per-row tick), so intro/tease never point at one city.
          const showTick = isActive || isSpot || negK > 0.05 || (view?.pulseRank === c.rank && pulse > 0.05);
          const state = landed ? 'landed' : isActive ? 'active' : isPast ? 'carried' : isSpot ? 'spotlight' : 'ahead';
          const rowBox: CSSProperties = {position: 'absolute', left: row.label.x - panel.x, width: row.track.width, top: relY - w.px(26)};
          return (
            <div key={c.id} data-rail-row={c.id} data-rail-state={state}>
              {showTick ? (
                <div
                  aria-hidden
                  style={{
                    position: 'absolute', left: w.px(8), top: relY - w.px(22), width: w.px(4), height: w.px(44), borderRadius: w.px(2),
                    background: tickColor,
                    opacity: isActive ? 1 : Math.min(1, Math.max(negK, isSpot ? 0.9 : 0, pulse)),
                  }}
                />
              ) : null}
              <div style={rowBox}>
                <div style={{position: 'absolute', left: 0, top: 0, width: row.label.width, ...rowStyle, fontSize: rowFont, lineHeight: 1.15, color: labelColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                  <span style={{...numStyle, fontSize: rowFont, color: isActive ? p.leftText : negK > 0.4 ? p.taxText : isSpot ? p.daycareText : p.ink3, marginRight: w.px(8)}}>{`#${c.rank}`}</span>
                  {c.city === 'Washington' ? 'Washington' : c.city}
                </div>
                {showValue ? (
                  <div style={{position: 'absolute', right: 0, top: 0, width: row.value.width, textAlign: 'right', ...numStyle, fontSize: rowFont, lineHeight: 1.15, color: isActive || isSpot ? p.leftText : p.ink2, opacity: isPast ? 1 : valueIn, whiteSpace: 'nowrap'}}>
                    {usd(c.left)}
                  </div>
                ) : null}
              </div>
              <div
                style={{
                  position: 'absolute', left: row.track.x - panel.x, top: row.track.y - panel.y, width: row.track.width, height: row.track.height,
                  borderRadius: row.track.height / 2, background: trackBase,
                  boxShadow: `inset 0 0 0 ${w.px(0.75 + 0.65 * Math.max(pulse, negK * 0.8))} ${negK > 0.1 ? rgba(p.taxText, 0.1 + 0.4 * negK) : rgba(p.ink, isActive ? 0.14 : 0.07 + 0.3 * pulse + 0.2 * emph)}`,
                }}
              />
              {revealed ? (
                <div
                  data-rail-bar={c.id}
                  style={{
                    position: 'absolute', left: row.bar.x - panel.x, top: row.bar.y - panel.y, width: row.bar.width, height: row.bar.height,
                    borderRadius: row.bar.radius,
                    background: `linear-gradient(${w.lit}deg, ${mixHex(p.left, p.ink, isActive || isSpot ? 0.3 : 0.14)} 0%, ${p.left} 55%, ${mixHex(p.left, p.deep, isActive || isSpot ? 0.28 : 0.42)} 100%)`,
                    boxShadow: `inset 0 ${w.px(1)}px 0 ${rgba(p.ink, isActive || isSpot ? 0.42 : 0.22)}`,
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </RailSurface>
    </div>
  );
};
