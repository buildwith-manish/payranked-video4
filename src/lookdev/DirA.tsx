// A. Column world: the family's month as one column of light. The green sliver is the story.
import React from 'react';
import {Eyebrow, Stage, useLookDev, HAIR, type LookDevCtx} from './shared';
import {TitleBlock} from './titleblock';
import {DATA, MINUS, usd} from './data';
import {land} from './motion';
import {mixHex, rgba} from './palette';
import {T} from './timing';

const COL_W = 380;
const COL_H = 1480;
const GAP = 6;

const Band: React.FC<{c: LookDevCtx; x: number; y: number; h: number; color: string; mix: number; dim: number; round: 'top' | 'bottom' | 'both' | 'none'}> = ({c, x, y, h, color, mix, dim, round}) => {
  const {p, lit} = c;
  const r = 28;
  const br = round === 'top' ? `${r}px ${r}px 6px 6px` : round === 'bottom' ? `6px 6px ${r}px ${r}px` : round === 'both' ? `${r}px` : '6px';
  const face = (col: string) => `linear-gradient(${lit}deg, ${mixHex(col, p.ink, 0.42)} 0%, ${col} 36%, ${mixHex(col, p.deep, 0.42)} 100%)`;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: COL_W, height: h, borderRadius: br, overflow: 'hidden', opacity: 1 - dim, boxShadow: `inset 0 0 0 ${HAIR}px ${rgba(p.ink, 0.2)}`}}>
      <div style={{position: 'absolute', inset: 0, background: face(p.neutral)}} />
      <div style={{position: 'absolute', inset: 0, background: face(color), opacity: mix}} />
      {/* key-light specular edge on the lit (left) side */}
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: '9%', background: `linear-gradient(90deg, ${rgba(p.ink, 0.38)}, ${rgba(p.ink, 0)})`}} />
    </div>
  );
};

const SideLabel: React.FC<{c: LookDevCtx; x: number; y: number; name: string; value: string; color: string; k: number; id: string}> = ({c, x, y, name, value, color, k, id}) => (
  <div data-safe={`label-${id}`} style={{position: 'absolute', left: x, top: y, transform: `translate(${(1 - k) * 56}px, -50%)`, opacity: k, display: 'flex', alignItems: 'center', gap: 24}}>
    <div style={{width: 48, height: 12, borderRadius: 6, background: color, flex: 'none'}} />
    <div>
      <div style={{...c.ts.label, lineHeight: 1.1}}>{name}</div>
      <div style={{...c.ts.figure, lineHeight: 1.05}}>{value}</div>
    </div>
  </div>
);

export const DirA: React.FC = () => {
  const c = useLookDev();
  const {p, t, theme, safe, ts, cast} = c;
  const W = theme.canvas.width;
  const H = theme.canvas.height;
  const colX = Math.round(W * 0.7) - COL_W / 2;
  const colBottom = H - safe.bottom - 90;
  const colTop = colBottom - COL_H;
  const total = DATA.total;
  const hOf = (v: number) => (v / total) * (COL_H - GAP * 3);
  const hs = {rent: hOf(DATA.rent), daycare: hOf(DATA.daycare), tax: hOf(DATA.tax), left: hOf(DATA.left)};
  const ys = {rent: colTop, daycare: colTop + hs.rent + GAP, tax: colTop + hs.rent + hs.daycare + GAP * 2, left: colTop + hs.rent + hs.daycare + hs.tax + GAP * 3};

  const grow = land(t, T.hit93, 0.8, 0.7);
  const s316 = land(t, T.hit316, 0.7, 0.45);
  const kRent = land(t, T.rent.key, 0.6, 0.35);
  const kDay = land(t, T.daycare.key, 0.6, 0.35);
  const kTax = land(t, T.tax.key, 0.6, 0.35);
  // The rest of the month steps back when the green sliver lands, and comes forward again as each band is named.
  const dimOf = (k: number) => 0.5 * s316 * (1 - k);
  const label93 = land(t, T.hit93, 0.6, 0.35);

  const sh = {x: cast.x * 70, y: cast.y * 70};
  return (
    <Stage c={c}>
      <Eyebrow c={c} />
      <TitleBlock c={c} left={safe.left} top={safe.top + 330} width={1650} />

      {/* track: the empty column outline is on screen from frame 0 */}
      <div style={{position: 'absolute', left: colX, top: colTop, width: COL_W, height: COL_H, borderRadius: 28, boxShadow: `inset 0 0 0 ${HAIR}px ${rgba(p.ink, 0.22)}`}} />

      {/* cast shadow, thrown along the shared light direction */}
      <div style={{position: 'absolute', left: colX + sh.x, top: colTop + sh.y, width: COL_W, height: COL_H, borderRadius: 28, background: rgba(p.deep, 0.55), filter: 'blur(48px)', transformOrigin: '50% 100%', transform: `scaleY(${grow})`}} />

      {/* the column grows from the floor as one block of light */}
      <div style={{position: 'absolute', left: colX, top: colTop, width: COL_W, height: COL_H, transformOrigin: '50% 100%', transform: `scaleY(${grow})`}}>
        <Band c={c} x={0} y={hs.rent * 0 + 0} h={hs.rent} color={p.rent} mix={kRent} dim={dimOf(kRent)} round="top" />
        <Band c={c} x={0} y={ys.daycare - colTop} h={hs.daycare} color={p.daycare} mix={kDay} dim={dimOf(kDay)} round="none" />
        <Band c={c} x={0} y={ys.tax - colTop} h={hs.tax} color={p.tax} mix={kTax} dim={dimOf(kTax)} round="none" />
        <Band c={c} x={0} y={ys.left - colTop} h={hs.left} color={p.left} mix={s316} dim={0} round="bottom" />
      </div>

      {/* $93,000 a year, above the column */}
      <div data-safe="label-93000" style={{position: 'absolute', left: colX + COL_W / 2, top: colTop - 56, transform: `translate(-50%, calc(-100% + ${(1 - label93) * 40}px))`, opacity: label93, textAlign: 'center', whiteSpace: 'nowrap'}}>
        <span style={{...ts.figure, fontSize: 112}}>{usd(DATA.annualStated)}</span>
        <span style={{...ts.label, marginLeft: 22}}>a year</span>
      </div>

      {/* band labels, right of the column; a minus sign marks every outgoing amount */}
      <SideLabel c={c} id="rent" x={colX + COL_W + 90} y={ys.rent + hs.rent / 2} name="Rent" value={`${MINUS}${usd(DATA.rent)}`} color={p.rent} k={kRent} />
      <SideLabel c={c} id="daycare" x={colX + COL_W + 90} y={ys.daycare + hs.daycare / 2} name="Daycare" value={`${MINUS}${usd(DATA.daycare)}`} color={p.daycare} k={kDay} />
      <SideLabel c={c} id="tax" x={colX + COL_W + 90} y={ys.tax + hs.tax / 2} name="Tax" value={`${MINUS}${usd(DATA.tax)}`} color={p.tax} k={kTax} />

      {/* the story: the sliver and its figure, left of the column */}
      <div style={{position: 'absolute', left: colX - 70 - 700, top: colBottom, width: 700, transform: `translate(${(1 - s316) * -50}px, -100%)`, opacity: s316, textAlign: 'right'}}>
        <div data-safe="label-316" style={{display: 'inline-block', textAlign: 'right'}}>
          <div style={{...ts.hero(0.62), color: p.leftText, lineHeight: 1}}>{usd(DATA.left)}</div>
          <div style={{...ts.label, lineHeight: 1.1, marginTop: 6}}>left each month</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: colX - 60, top: ys.left + hs.left / 2 - 1, width: 60 * s316, height: HAIR, background: rgba(p.leftText, 0.8)}} />
    </Stage>
  );
};
