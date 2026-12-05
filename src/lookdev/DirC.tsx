// C. Miniature world: the month as small lit slabs on a surface, macro camera with shallow depth of field.
import React from 'react';
import {Eyebrow, Stage, useLookDev, HAIR, type LookDevCtx} from './shared';
import {TitleBlock} from './titleblock';
import {DATA, MINUS, usd} from './data';
import {land} from './motion';
import {mixHex, rgba} from './palette';
import {T} from './timing';

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / l, a[1] / l, a[2] / l];
};

// World in cm: x along the row, y into the scene, z up.
const ROW = 100;
const GAP_CM = 1.6;
const DEPTH = 24;
const THICK = 6;
const CAM: V3 = [44, -62, 50];
const AIM: V3 = [52, 12, 0];
const FOV = 36;

interface Slab {id: 'rent' | 'daycare' | 'tax' | 'left'; value: number; x0: number; x1: number}

export const DirC: React.FC = () => {
  const c: LookDevCtx = useLookDev();
  const {p, t, theme, safe, ts} = c;
  const W = theme.canvas.width;
  const H = theme.canvas.height;

  const slabs: Slab[] = [];
  let x = 0;
  for (const [id, value] of [['rent', DATA.rent], ['daycare', DATA.daycare], ['tax', DATA.tax], ['left', DATA.left]] as const) {
    const w = (value / DATA.total) * ROW;
    slabs.push({id, value, x0: x, x1: x + w});
    x += w + GAP_CM;
  }

  // camera
  const f = norm(sub(AIM, CAM));
  const r = norm(cross(f, [0, 0, 1]));
  const u = cross(r, f);
  const F = H / 2 / Math.tan((FOV * Math.PI) / 360);
  const raw = (P: V3) => {
    const d = sub(P, CAM);
    const zc = dot(d, f);
    return {x: W / 2 + (dot(d, r) / zc) * F, y: H / 2 - (dot(d, u) / zc) * F, z: zc};
  };
  // fit the grown row into the lower band of the frame (a framing step, not a style choice)
  const corners: V3[] = [];
  for (const s of slabs) for (const px of [s.x0, s.x1]) for (const py of [0, DEPTH]) for (const pz of [0, THICK]) corners.push([px, py, pz]);
  const pc = corners.map(raw);
  const bx0 = Math.min(...pc.map((q) => q.x));
  const bx1 = Math.max(...pc.map((q) => q.x));
  const by0 = Math.min(...pc.map((q) => q.y));
  const by1 = Math.max(...pc.map((q) => q.y));
  const regionX = safe.left;
  const regionW = safe.width;
  const regionY = 1230;
  const regionH = 520;
  const sc = Math.min(regionW / (bx1 - bx0), regionH / (by1 - by0));
  const ox = regionX + (regionW - (bx1 - bx0) * sc) / 2 - bx0 * sc;
  const oy = regionY + (regionH - (by1 - by0) * sc) / 2 - by0 * sc;
  const P = (q: V3) => {
    const a = raw(q);
    return {x: a.x * sc + ox, y: a.y * sc + oy, z: a.z};
  };
  const pts = (list: V3[]) => list.map((q) => { const a = P(q); return `${a.x.toFixed(1)},${a.y.toFixed(1)}`; }).join(' ');

  const key = {rent: land(t, T.rent.key, 0.6, 0.35), daycare: land(t, T.daycare.key, 0.6, 0.35), tax: land(t, T.tax.key, 0.6, 0.35)};
  const s316 = land(t, T.hit316, 0.7, 0.45);
  const label93 = land(t, T.hit93, 0.6, 0.35);
  const bandOf = {rent: p.rent, daycare: p.daycare, tax: p.tax, left: p.left};
  const kOf = (id: Slab['id']) => (id === 'left' ? s316 : key[id]);
  const dim = (id: Slab['id']) => (id === 'left' ? 0 : 0.5 * s316 * (1 - key[id]));

  // depth of field: the focus plane sits mid-row, then pulls to the sliver when it lands
  const zOf = (s: Slab) => P([(s.x0 + s.x1) / 2, DEPTH / 2, THICK / 2]).z;
  const zMid = zOf(slabs[1]);
  const zEnd = zOf(slabs[3]);
  const zf = zMid + (zEnd - zMid) * s316;
  const blurOf = (s: Slab) => Math.min(16, (Math.abs(zOf(s) - zf) / zf) * 90);

  const order = [...slabs].sort((a, b) => zOf(b) - zOf(a));
  const shadowShift: V3 = [5, -4, 0];

  const face = (id: string, a: string, b: string) => (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );

  const anchors = slabs.map((s) => ({s, front: P([(s.x0 + s.x1) / 2, 0, 0]), top: P([(s.x0 + s.x1) / 2, DEPTH, THICK])}));
  const sliver = anchors[3];
  const heroCx = Math.min(sliver.top.x, safe.left + safe.width - 250);

  return (
    <Stage c={c}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="floor-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.floor} stopOpacity="0" />
            <stop offset="0.38" stopColor={p.floor} stopOpacity="0.9" />
            <stop offset="1" stopColor={mixHex(p.floor, p.deep, 0.5)} stopOpacity="1" />
          </linearGradient>
          {slabs.map((s) => (
            <filter key={s.id} id={`blur-${s.id}`} x="-30%" y="-90%" width="160%" height="280%">
              <feGaussianBlur stdDeviation={blurOf(s)} />
            </filter>
          ))}
          {slabs.map((s) => {
            const col = mixHex(p.neutral, bandOf[s.id], kOf(s.id));
            return (
              <React.Fragment key={s.id}>
                {face(`top-${s.id}`, mixHex(col, p.ink, 0.38), mixHex(col, p.deep, 0.12))}
                {face(`front-${s.id}`, mixHex(col, p.deep, 0.3), mixHex(col, p.deep, 0.55))}
                {face(`left-${s.id}`, mixHex(col, p.ink, 0.1), mixHex(col, p.deep, 0.25))}
                {face(`right-${s.id}`, mixHex(col, p.deep, 0.5), mixHex(col, p.deep, 0.7))}
              </React.Fragment>
            );
          })}
        </defs>
        {/* the surface */}
        <rect x={0} y={H * 0.36} width={W} height={H * 0.64} fill="url(#floor-fade)" />

        {order.map((s, i) => {
          const g = land(t, T.hit93 + i * 0.05, 0.8, 0.7);
          const h = THICK * g;
          if (g < 0.01) return null;
          const op = (1 - dim(s.id)) * Math.min(1, g * 4);
          const blur = blurOf(s);
          return (
            <g key={s.id} opacity={op} filter={blur > 0.3 ? `url(#blur-${s.id})` : undefined}>
              <polygon points={pts([[s.x0, 0, 0], [s.x1, 0, 0], [s.x1, DEPTH, 0], [s.x0, DEPTH, 0]].map((q) => [q[0] + shadowShift[0], q[1] + shadowShift[1], 0] as V3))} fill={rgba(p.deep, 0.6)} style={{filter: 'blur(14px)'}} />
              {CAM[0] < s.x0 ? <polygon points={pts([[s.x0, 0, 0], [s.x0, DEPTH, 0], [s.x0, DEPTH, h], [s.x0, 0, h]])} fill={`url(#left-${s.id})`} /> : null}
              {CAM[0] > s.x1 ? <polygon points={pts([[s.x1, 0, 0], [s.x1, DEPTH, 0], [s.x1, DEPTH, h], [s.x1, 0, h]])} fill={`url(#right-${s.id})`} /> : null}
              <polygon points={pts([[s.x0, 0, 0], [s.x1, 0, 0], [s.x1, 0, h], [s.x0, 0, h]])} fill={`url(#front-${s.id})`} />
              <polygon points={pts([[s.x0, 0, h], [s.x1, 0, h], [s.x1, DEPTH, h], [s.x0, DEPTH, h]])} fill={`url(#top-${s.id})`} stroke={rgba(p.ink, 0.4)} strokeWidth={HAIR + 1} strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>

      <Eyebrow c={c} />
      <TitleBlock c={c} left={safe.left} top={safe.top + 250} width={1650} />

      {/* $93,000 a year */}
      <div data-safe="label-93000" style={{position: 'absolute', right: W - (safe.left + safe.width), top: safe.top + 120, opacity: label93, transform: `translateY(${(1 - label93) * 40}px)`, textAlign: 'right', whiteSpace: 'nowrap'}}>
        <span style={{...ts.figure, fontSize: 128}}>{usd(DATA.annualStated)}</span>
        <span style={{...ts.label, marginLeft: 22}}>a year</span>
      </div>

      {/* labels under each slab; a minus sign marks every outgoing amount */}
      {anchors.slice(0, 3).map(({s, front}) => {
        const k = key[s.id as 'rent' | 'daycare' | 'tax'];
        const name = s.id === 'rent' ? 'Rent' : s.id === 'daycare' ? 'Daycare' : 'Tax';
        return (
          <div key={s.id} data-safe={`label-${s.id}`} style={{position: 'absolute', left: front.x, top: front.y + 60, transform: `translate(-50%, ${(1 - k) * 40}px)`, opacity: k, textAlign: 'center', whiteSpace: 'nowrap'}}>
            <div style={{margin: '0 auto 14px', width: 56, height: 12, borderRadius: 6, background: bandOf[s.id]}} />
            <div style={{...ts.label, lineHeight: 1.1}}>{name}</div>
            <div style={{...ts.figure, lineHeight: 1.05}}>{`${MINUS}${usd(s.value)}`}</div>
          </div>
        );
      })}

      {/* the story: the green sliver */}
      <div style={{position: 'absolute', left: sliver.top.x, top: sliver.top.y - 50 - 120 * (1 - s316), width: HAIR, height: 120 * s316, background: rgba(p.leftText, 0.8), opacity: s316}} />
      <div data-safe="label-316" style={{position: 'absolute', left: heroCx, top: sliver.top.y - 170, transform: `translate(-50%, calc(-100% + ${(1 - s316) * 40}px))`, opacity: s316, textAlign: 'center', whiteSpace: 'nowrap'}}>
        <div style={{...ts.hero(0.62), color: p.leftText, lineHeight: 1}}>{usd(DATA.left)}</div>
        <div style={{...ts.label, lineHeight: 1.1, marginTop: 6}}>left each month</div>
      </div>
    </Stage>
  );
};
