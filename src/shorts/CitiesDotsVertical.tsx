// cities-dots at 1080x1920: the ten cities are ten full-width rows (name, rent bar over daycare bar on one common zero-based scale, and how
// far daycare is above or below rent), under the beat's hero phrase. Everything sits inside y 220..1250 (the captions own 1250..1500).
// Beat times, data and the Miami move come from the scene, so voice and picture stay in step.
import React from 'react';
import {Backdrop, FamilyMark} from '../redesign/pieces';
import {emWidth, mixHex, rgba, spring, type World} from '../redesign/tokens';
import {VLine} from './VLine';

export interface CityRow {
  city: string;
  rent_monthly: number;
  daycare_monthly_2025: number;
  daycare_pct_of_rent_2025: number;
}

export interface CitiesDotsVerticalProps {
  w: World;
  local: number;
  rows: readonly CityRow[];
  /** The one city where daycare is under rent. */
  flipCity: string;
  beat: {at: number; hero: string; sub: string; color: string; subAt?: number};
  /** 0..1 exit of the current beat. */
  out: number;
  /** 0..1 how far the other rows have stepped back for the flip city. */
  focus: number;
  /** Scene-local second "In 9 of them" is spoken: the differences arrive. */
  tNine: number;
  /** Scene-end fade. */
  exit: number;
}

const ROWS = {top: 600, pitch: 64, nameX: 60, barX: 390, barW: 450, barH: 22, barGap: 4, deltaRight: 1020};

export const CitiesDotsVertical: React.FC<CitiesDotsVerticalProps> = ({w, local, rows, flipCity, beat, out, focus, tNine, exit}) => {
  const {p, W, H} = w;
  const vs = W / 1080;
  const maxV = Math.max(...rows.map((r) => Math.max(r.rent_monthly, r.daycare_monthly_2025)));
  const heroSize = Math.min(190, 960 / emWidth(beat.hero));
  const heroIn = spring(local, beat.at, 0.55);
  const subIn = spring(local, beat.subAt ?? beat.at + 0.2, 0.55);
  const headIn = spring(local, tNine, 0.55);

  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: exit}}>
        <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, fontSize: 40 * vs, lineHeight: 1}}>PayRanked</div>
        <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={0.2} size={40 * vs} /></div>

        <div data-safe="hero" style={{position: 'absolute', left: W / 2, top: 365 * vs, whiteSpace: 'nowrap', transform: `translate(-50%, -50%) translateY(${(1 - heroIn) * 24 * vs}px)`, opacity: heroIn * (1 - out), ...w.ts.hero(1), fontSize: heroSize * vs, lineHeight: 1, color: beat.color}}>{beat.hero}</div>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
          {subIn > 0.001 ? <VLine w={w} local={local} at={beat.subAt ?? beat.at + 0.2} x={540} y={485} size={48} color={p.ink2} safe="sub">{beat.sub}</VLine> : null}
        </div>

        {/* column key: what the two bars are, and what the figure on the right says */}
        <div data-safe="legend" style={{position: 'absolute', left: ROWS.nameX * vs, top: 562 * vs, transform: 'translateY(-50%)', display: 'flex', gap: 36 * vs, ...w.ts.label, fontSize: 44 * vs, lineHeight: 1.1, whiteSpace: 'nowrap'}}>
          {([['Rent', p.rent, p.rentText], ['Daycare', p.daycare, p.daycareText]] as const).map(([name, swatch, text]) => (
            <span key={name} style={{display: 'flex', alignItems: 'center', gap: '0.35em', color: text}}>
              <span style={{width: '0.6em', height: '0.6em', borderRadius: '0.12em', background: swatch, flex: 'none'}} />
              {name}
            </span>
          ))}
        </div>
        <div data-safe="delta-head" style={{position: 'absolute', right: (1080 - ROWS.deltaRight) * vs, top: 562 * vs, transform: 'translateY(-50%)', ...w.ts.label, fontSize: 40 * vs, lineHeight: 1.1, color: p.ink2, whiteSpace: 'nowrap', opacity: headIn}}>daycare vs rent</div>

        {rows.map((r, i) => {
          const kr = spring(local, 0.1 + i * 0.07, 0.6);
          const kd = spring(local, tNine + i * 0.05, 0.45);
          const isFlip = r.city === flipCity;
          const delta = Math.round(r.daycare_pct_of_rent_2025 - 100);
          const bar = (v: number, color: string, top: number) => (
            <div style={{position: 'absolute', left: ROWS.barX * vs, top: top * vs, width: Math.max(2, (v / maxV) * ROWS.barW * kr) * vs, height: ROWS.barH * vs, borderRadius: 7 * vs, background: `linear-gradient(180deg, ${mixHex(color, p.ink, 0.22)}, ${color} 50%, ${mixHex(color, p.deep, 0.25)})`, boxShadow: `0 ${4 * vs}px ${10 * vs}px ${rgba(p.deep, 0.5)}`}} />
          );
          const pad = (ROWS.pitch - 2 * ROWS.barH - ROWS.barGap) / 2;
          return (
            <div key={r.city} data-safe={`city-${i}`} style={{position: 'absolute', left: 0, top: (ROWS.top + i * ROWS.pitch) * vs, width: W, height: ROWS.pitch * vs, opacity: Math.min(1, kr * 2) * (isFlip ? 1 : 1 - 0.55 * focus)}}>
              {isFlip ? <div style={{position: 'absolute', left: 40 * vs, right: 40 * vs, top: 1 * vs, bottom: 1 * vs, borderRadius: 16 * vs, background: rgba(p.ink, 0.08), boxShadow: `inset 0 0 0 ${2 * vs}px ${rgba(p.rentText, 0.8)}`, opacity: focus}} /> : null}
              <div style={{position: 'absolute', left: ROWS.nameX * vs, top: (ROWS.pitch / 2) * vs, transform: 'translateY(-50%)', ...w.ts.label, fontSize: 42 * vs, lineHeight: 1.1, whiteSpace: 'nowrap', color: isFlip && focus > 0.5 ? p.ink : p.ink2}}>{r.city}</div>
              {bar(r.rent_monthly, p.rent, pad)}
              {bar(r.daycare_monthly_2025, p.daycare, pad + ROWS.barH + ROWS.barGap)}
              <div style={{position: 'absolute', right: (1080 - ROWS.deltaRight) * vs, top: (ROWS.pitch / 2) * vs, transform: `translateY(-50%) translateX(${(kd - 1) * 20 * vs}px)`, ...w.ts.figure, fontSize: 44 * vs, lineHeight: 1.1, whiteSpace: 'nowrap', color: delta > 0 ? p.daycareText : p.rentText, opacity: kd}}>{delta > 0 ? '+' : '−'}{Math.abs(delta)}%</div>
            </div>
          );
        })}
      </div>
    </Backdrop>
  );
};
