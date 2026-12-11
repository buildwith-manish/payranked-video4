// Ten city pins anchored to the ground view. Uses the kit's `pinDropAt` spring + ground-shadow maths (kit gap M2:
// non-glass key-lit head, one landing ripple, no endless `% 3.2 s` loop). Pure function of absolute time `t`.
import React from 'react';
import {pinDropAt} from 'ios-motion-kit';
import {mixHex, rgba, spring, type World} from '../tokens';
import {SCENE_START} from '../timeline';
import {CITIES} from './cities';
import type {GroundView} from './projection';

export interface MapPinsProps {
  w: World;
  t: number;
  gv: GroundView;
  /** Index of the currently active city (-1 during intro before #10). */
  activeIndex: number;
}

export const FINALE_LIGHT_START = 225.90;

/**
 * Intro flyby of Miami (camera zooms in from 70.6 s, "Miami" spoken at 72.37 s per beat-map.md): the pin drops with the voice and lifts
 * off before the camera leaves for Atlanta (77.8 s). Miami's real, ranked pin still lands later on its own #8 cue.
 */
export const MIAMI_PREVIEW_AT = 72.32;
const MIAMI_PREVIEW_OUT = 77.30;

export const MapPins: React.FC<MapPinsProps> = ({w, t, gv, activeIndex}) => {
  const {p} = w;
  const national = gv.zoom < 0.6;
  const u = w.px(1) * (national ? 0.78 : gv.zoom < 1.8 ? 0.88 : 1);
  const introT = SCENE_START['countdown-intro'];

  return (
    <svg data-qa-ignore="" width={w.W} height={w.H} viewBox={`0 0 ${w.W} ${w.H}`} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible'}}>
      <defs>
        <radialGradient id="mw-pin-active" cx="32%" cy="26%" r="75%">
          <stop offset="0" stopColor={mixHex(p.left, p.ink, 0.55)} />
          <stop offset="0.48" stopColor={p.left} />
          <stop offset="1" stopColor={mixHex(p.left, p.deep, 0.45)} />
        </radialGradient>
        <radialGradient id="mw-pin-neutral" cx="32%" cy="26%" r="75%">
          <stop offset="0" stopColor={p.ink} />
          <stop offset="0.5" stopColor={p.ink2} />
          <stop offset="1" stopColor={mixHex(p.ink2, p.deep, 0.55)} />
        </radialGradient>
      </defs>
      {CITIES.map((c, i) => {
        const [x, y, persp] = gv.toScreen3(c.lat, c.lng, 0);
        if (x < -120 || x > w.W + 120 || y < -120 || y > w.H + 120) return null;

        // Portrait short: the pin drops as the camera lands on the city, not only on the spoken name, so the landing frame is not an empty map.
        const landAt = w.layout === 'vertical' && w.H > w.W ? Math.min(c.cue.name - 0.05, c.sceneStart + 0.4) : c.cue.name - 0.05;
        const revealed = t >= landAt;
        const isActive = i === activeIndex;
        const finaleK = spring(t, FINALE_LIGHT_START + i * 0.14, 0.5);
        const ghostK = spring(t, introT + 0.45 + i * 0.09, 0.5);

        if (!revealed && c.id === 'miami') {
          const k = spring(t, MIAMI_PREVIEW_AT, 0.3) * (1 - spring(t, MIAMI_PREVIEW_OUT, 0.35));
          if (k > 0.01) {
            const pd = pinDropAt(t, MIAMI_PREVIEW_AT, 120 * u);
            const pr = 14 * u * persp;
            const pHeadY = y - 26 * u * persp + pd.offsetY;
            return (
              <g key={`${c.id}-preview`} opacity={k}>
                <ellipse cx={x} cy={y} rx={16 * u * pd.shadowScale * persp} ry={6.5 * u * pd.shadowScale * persp} fill={rgba(p.deep, 0.25 + pd.shadowOpacity)} />
                <ellipse cx={x} cy={y} rx={pr * 1.35} ry={pr * 0.55} fill="none" stroke={rgba(p.ink2, 0.75)} strokeWidth={1.6 * u} />
                <line x1={x} y1={y} x2={x} y2={pHeadY} stroke={rgba(p.ink2, 0.85)} strokeWidth={3 * u} strokeLinecap="round" />
                <circle cx={x} cy={pHeadY} r={pr} fill="url(#mw-pin-neutral)" stroke={rgba(p.ink, 0.85)} strokeWidth={1.5 * u} />
              </g>
            );
          }
        }

        if (!revealed) {
          // Unrevealed: quiet ground point on national/intro views, even quieter on regional views. Never labelled.
          const op = ghostK * (national || t < CITIES[0].sceneStart ? 0.5 : 0.26);
          const r = (national ? 6.5 : 5.5) * u * persp;
          return (
            <g key={c.id} opacity={op}>
              <circle cx={x} cy={y} r={r * 2.1} fill={rgba(p.ink3, 0.12)} />
              <circle cx={x} cy={y} r={r} fill={mixHex(p.lift, p.ink3, 0.55)} stroke={rgba(p.ink2, 0.55)} strokeWidth={1.2 * u} />
            </g>
          );
        }

        const drop = pinDropAt(t, landAt, 120 * u);
        const sinceLand = t - landAt;
        const rippleP = sinceLand >= 0 && sinceLand <= 0.95 ? sinceLand / 0.95 : -1;
        const r = (isActive ? 14 : 9.5) * u * persp;
        const stem = (isActive ? 26 : 0) * u * persp;
        const headY = y - stem + drop.offsetY;
        const greened = t >= c.cue.left - 0.1 || finaleK > 0;
        const fill = greened ? 'url(#mw-pin-active)' : 'url(#mw-pin-neutral)';
        const op = isActive ? 1 : 0.82 + 0.18 * finaleK;

        return (
          <g key={c.id} opacity={op}>
            {/* ground shadow grows as the pin lands (kit pinDropAt) */}
            <ellipse cx={x} cy={y} rx={(isActive ? 16 : 11) * u * drop.shadowScale * persp} ry={(isActive ? 6.5 : 4.5) * u * drop.shadowScale * persp} fill={rgba(p.deep, 0.25 + drop.shadowOpacity)} />
            {rippleP >= 0 ? (
              <ellipse cx={x} cy={y} rx={(16 + 44 * rippleP) * u * persp} ry={(6.5 + 18 * rippleP) * u * persp} fill="none" stroke={rgba(p.left, 0.5 * (1 - rippleP) ** 2)} strokeWidth={2 * u} />
            ) : null}
            {/* settled ground ring */}
            <ellipse cx={x} cy={y} rx={r * 1.35} ry={r * 0.55} fill="none" stroke={rgba(greened ? p.left : p.ink2, isActive ? 0.75 : 0.4)} strokeWidth={1.6 * u} />
            {stem > 0 ? (
              <line x1={x} y1={y} x2={x} y2={headY} stroke={rgba(greened ? p.leftText : p.ink2, 0.85)} strokeWidth={3 * u} strokeLinecap="round" />
            ) : null}
            {greened && isActive ? <circle cx={x} cy={headY} r={r * 2.1} fill={rgba(p.left, 0.14)} /> : null}
            <circle cx={x} cy={headY} r={r} fill={fill} stroke={rgba(p.ink, isActive ? 0.85 : 0.45)} strokeWidth={1.5 * u} />
          </g>
        );
      })}
    </svg>
  );
};
