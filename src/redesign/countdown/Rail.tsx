// Ranking rail: one shared dollar scale across all 10 cities (`left / MAX_LEFT`), one `card` (or matte) panel, no black cards.
// Past ranks keep the green remainder object that flew into their row; the active row receives it when the handoff lands;
// future ranks show rank + city only (no dollar spoilers before the voice says them).
import React from 'react';
import type {CSSProperties} from 'react';
import {scaleStyle} from 'ios-motion-kit';
import {mixHex, rgba, type World} from '../tokens';
import {smoothSpring, type HandoffState} from './choreo';
import {usd, type CountdownCity} from './data';
import type {StageLayout} from './layout';
import {RailSurface} from './materials';

export interface RankingRailProps {
  w: World;
  lay: StageLayout;
  active: CountdownCity;
  local: number;
  handoff: HandoffState;
  surface: 'card' | 'matte';
}

export const RankingRail: React.FC<RankingRailProps> = ({w, lay, active, local, handoff, surface}) => {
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
          const isActive = c.scene === active.scene;
          const isPast = c.i < active.i;
          const landedHere = isActive && handoff.complete;
          const revealed = isPast || landedHere;
          const valueIn = isActive ? smoothSpring(local, c.cue.amount, 0.5) : 1;
          const showValue = isPast || (isActive && local >= c.cue.amount - 0.1);
          const labelColor = isActive ? p.ink : isPast ? p.ink2 : p.ink3;
          const relY = row.cy - panel.y;
          const trackBase = isActive ? rgba(p.left, 0.16) : rgba(p.ink, isPast ? 0.07 : 0.09);
          const rowBox: CSSProperties = {position: 'absolute', left: row.label.x - panel.x, width: row.track.width, top: relY - w.px(26)};
          return (
            <div key={c.id} data-rail-row={c.id} data-rail-state={landedHere ? 'landed' : isActive ? 'active' : isPast ? 'carried' : 'ahead'}>
              {isActive ? (
                <div aria-hidden style={{position: 'absolute', left: w.px(8), top: relY - w.px(22), width: w.px(4), height: w.px(44), borderRadius: w.px(2), background: p.left}} />
              ) : null}
              <div style={rowBox}>
                <div style={{position: 'absolute', left: 0, top: 0, width: row.label.width, ...rowStyle, fontSize: rowFont, lineHeight: 1.15, color: labelColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                  <span style={{...numStyle, fontSize: rowFont, color: isActive ? p.leftText : p.ink3, marginRight: w.px(8)}}>{`#${c.rank}`}</span>
                  {c.city === 'Washington' ? 'Washington' : c.city}
                </div>
                {showValue ? (
                  <div style={{position: 'absolute', right: 0, top: 0, width: row.value.width, textAlign: 'right', ...numStyle, fontSize: rowFont, lineHeight: 1.15, color: isActive ? p.leftText : p.ink2, opacity: isPast ? 1 : valueIn, whiteSpace: 'nowrap'}}>
                    {usd(c.left)}
                  </div>
                ) : null}
              </div>
              <div style={{position: 'absolute', left: row.track.x - panel.x, top: row.track.y - panel.y, width: row.track.width, height: row.track.height, borderRadius: row.track.height / 2, background: trackBase, boxShadow: `inset 0 0 0 ${w.px(0.75)} ${rgba(p.ink, isActive ? 0.14 : 0.07)}`}} />
              {revealed ? (
                <div
                  data-rail-bar={c.id}
                  style={{
                    position: 'absolute', left: row.bar.x - panel.x, top: row.bar.y - panel.y, width: row.bar.width, height: row.bar.height,
                    borderRadius: row.bar.radius,
                    background: `linear-gradient(${w.lit}deg, ${mixHex(p.left, p.ink, isActive ? 0.3 : 0.14)} 0%, ${p.left} 55%, ${mixHex(p.left, p.deep, isActive ? 0.28 : 0.42)} 100%)`,
                    boxShadow: `inset 0 ${w.px(1)}px 0 ${rgba(p.ink, isActive ? 0.42 : 0.22)}`,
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
