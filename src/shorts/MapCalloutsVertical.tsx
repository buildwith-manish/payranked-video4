// Portrait (1080x1920) callouts for the Map countdown short: countdown-10 (Atlanta) and countdown-9 (Dallas). Same cue times, entry/exit
// springs and figures as src/redesign/map/MapCallouts.tsx; only layout and size differ. Fixed slots between the rank badge (ends ~y 470) and
// the ring (starts ~y 970): rent right and daycare left (where their arcs sit on the ring), then "left after tax" takes the middle as the hero.
// Covers the cards these two cities use (rent, daycare, money). Later cities' driver / shortfall cards are not laid out here.
import React from 'react';
import {KLine} from '../redesign/text';
import {mixHex, rgba, spring, type World} from '../redesign/tokens';
import {CITIES} from '../redesign/map/cities';
import type {ColumnGeom} from '../redesign/map/columnGeometry';

/** Canvas px on a 1080-wide frame. */
const SLOT = {
  money: {x: 140, y: 590, w: 800, h: 270, figure: 170, label: 48},
  daycare: {x: 60, y: 640, w: 450, h: 200, figure: 104, label: 46},
  rent: {x: 570, y: 640, w: 450, h: 200, figure: 104, label: 46},
} as const;

type Id = keyof typeof SLOT;
interface Card {id: Id; at: number; opacity: number; value: number; label: string; accent: string; figureColor: string; labelColor: string; anchor: readonly [number, number]}

export interface MapCalloutsVerticalProps {
  w: World;
  t: number;
  columns: readonly ColumnGeom[];
  activeIndex: number;
  zoom: number;
  departAt?: number;
}

const ease = (x: number): number => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

export const MapCalloutsVertical: React.FC<MapCalloutsVerticalProps> = ({w, t, columns, activeIndex, zoom, departAt}) => {
  const {p} = w;
  const col = activeIndex < 0 ? undefined : columns.find((c) => c.city.i === activeIndex);
  if (!col || zoom < 0.9) return null;
  const c = col.city;
  const s = w.W / 1080;

  // Identical exit rules to the landscape callouts.
  const goneK = activeIndex < CITIES.length - 1 ? spring(t, CITIES[activeIndex + 1].cue.left - 0.3, 0.45) : 0;
  const departExitAt = departAt === undefined ? Infinity : Math.max(departAt - 0.25, c.cue.left + 1.2);
  const departK = Number.isFinite(departExitAt) ? spring(t, departExitAt, 0.25) : 0;
  const liveOp = (1 - goneK) * (1 - departK);
  if (liveOp < 0.02) return null;

  const cards: Card[] = [];
  const bandOut = spring(t, c.cue.left + 0.45, 0.4);
  for (const [id, label, color, textColor, at] of [
    ['rent', 'Rent', p.rent, p.rentText, c.cue.rent],
    ['daycare', 'Daycare', p.daycare, p.daycareText, c.cue.daycare],
  ] as const) {
    const opacity = spring(t, at - 0.05, 0.4) * (1 - bandOut) * liveOp;
    if (opacity > 0.01) cards.push({id, at, opacity, value: c[id], label, accent: color, figureColor: p.ink, labelColor: textColor, anchor: col.bandAnchor[id]});
  }
  const moneyIn = spring(t, c.cue.amount - 0.1, 0.35);
  if (moneyIn > 0.01 && col.bands[3].k > 0.02) {
    cards.push({id: 'money', at: c.cue.amount - 0.1, opacity: moneyIn * liveOp, value: c.left, label: 'left after tax', accent: p.left, figureColor: p.leftText, labelColor: p.leftText, anchor: col.bandAnchor.left});
  }

  const build = (at: number) => {
    const age = t - (at - 0.05);
    return {dot: ease(age / 0.15), pulse: Math.min(1, Math.max(0, age / 0.6)), line: ease((age - 0.05) / 0.28), card: ease((age - 0.22) / 0.4)};
  };
  const font = (w.ts.headline as {fontFamily?: string}).fontFamily;

  return (
    <>
      <svg data-qa-ignore="" width={w.W} height={w.H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible'}}>
        {cards.map((card) => {
          const r = SLOT[card.id];
          const [ax, ay] = card.anchor;
          const bottom = (r.y + r.h) * s;
          // rent / daycare: out sideways from the ring, then up into the card; money: straight up. No leader crosses the ring.
          const x = card.id === 'money' ? Math.min((r.x + r.w - 40) * s, Math.max((r.x + 40) * s, ax)) : (r.x + r.w / 2) * s;
          const d = card.id === 'money' ? `M ${ax} ${ay} L ${x} ${bottom}` : `M ${ax} ${ay} L ${x} ${ay} L ${x} ${bottom}`;
          const b = build(card.at);
          const tint = mixHex(card.accent, p.ink, 0.45);
          return (
            <g key={card.id} opacity={Math.min(1, card.opacity * 1.5)}>
              <path d={d} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - b.line} stroke={rgba(mixHex(card.accent, p.ink, 0.35), 0.8)} strokeWidth={5 * s} />
              <circle cx={ax} cy={ay} r={11 * s * b.dot} fill={tint} />
              <circle cx={ax} cy={ay} r={(11 + 36 * b.pulse) * s} fill="none" stroke={tint} strokeWidth={4 * s} opacity={1 - b.pulse} />
            </g>
          );
        })}
      </svg>
      {cards.map((card) => {
        const r = SLOT[card.id];
        const k = build(card.at).card;
        return (
          <div
            key={card.id}
            data-qa-safe={`callout-${card.id}`}
            data-kit-role="label"
            style={{
              position: 'absolute', left: r.x * s, top: r.y * s, width: r.w * s, height: r.h * s, boxSizing: 'border-box',
              background: `linear-gradient(135deg, ${rgba(p.ink, 0.15)}, ${rgba(p.ink, 0.05)}), ${rgba(p.deep, 0.82)}`,
              border: `${2.5 * s}px solid ${rgba(p.ink, 0.22)}`, borderBottom: `${7 * s}px solid ${rgba(card.accent, 0.95)}`, borderRadius: 30 * s,
              opacity: card.opacity * Math.min(1, k * 2), transform: `scale(${0.55 + 0.45 * k})`, transformOrigin: '50% 100%',
              boxShadow: `0 ${18 * s}px ${48 * s}px ${rgba(p.deep, 0.55)}`,
            }}
          >
            <div style={{position: 'absolute', left: 0, width: '100%', top: 18 * s, textAlign: 'center', fontFamily: font, fontWeight: 800, fontSize: r.figure * s, lineHeight: 1, fontVariantNumeric: 'tabular-nums', color: card.figureColor}}>
              ${Math.round(card.value).toLocaleString('en-US')}
            </div>
            <KLine w={w} left={(r.w / 2) * s} top={(r.h - 48) * s} at={card.at} text={card.label} size={{fontSize: r.label * s}} color={card.labelColor} maxWidth={(r.w - 24) * s} />
          </div>
        );
      })}
    </>
  );
};
