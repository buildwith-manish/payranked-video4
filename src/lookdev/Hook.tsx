// LookDev-Hook: the hybrid. Opens as B (title, $93,000, a giant lit $316), then the camera tilts down on
// "After rent. After daycare. After tax." and reveals C's slabs. The hero and the green sliver are one object:
// same material, same key light, joined by a light leader that draws on as the camera settles.
import React from 'react';
import {iosSpring, SPRING_PRESETS} from 'ios-motion-kit';
import {Eyebrow, Stage, useLookDev, HAIR, type LookDevCtx} from './shared';
import {DATA, MINUS, usd} from './data';
import {from, land} from './motion';
import {mixHex, rgba} from './palette';
import {T, TILT} from './timing';

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

// World in cm: x along the row, y into the scene, z up.
const ROW = 100;
const GAP_CM = 1.6;
const DEPTH = 24;
const THICK = 6;
const CAM: V3 = [44, -62, 36];
const AIM: V3 = [52, 12, 0];
const FOV = 36;
const HERO_PX = 2.9; // hero type scale at the opening; it shrinks to HERO_END as the camera tilts
const HERO_END = 1.6;
// labels: never below 36 px at 1080p = 72 px at 4K
const NAME_PX = 96;
const AMOUNT_SCALE = 1.35;

interface Slab {id: 'rent' | 'daycare' | 'tax' | 'left'; value: number; x0: number; x1: number}

/** The hero numeral: a lit material (gradient body, soft specular, soft shadow and glow), no extrusion, no hard edges. */
const HeroNum: React.FC<{c: LookDevCtx; text: string; fs: number; size: React.CSSProperties}> = ({c, text, fs, size}) => {
  const {p, lit, cast} = c;
  const layer: React.CSSProperties = {...size, lineHeight: 1, whiteSpace: 'nowrap', position: 'absolute', left: 0, top: 0};
  const clip: React.CSSProperties = {color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text'};
  return (
    <div style={{position: 'relative', ...size, lineHeight: 1, whiteSpace: 'nowrap', color: 'transparent'}}>
      <span style={{visibility: 'hidden'}}>{text}</span>
      {/* glow: the numeral lights the surface around it */}
      <div style={{...layer, color: rgba(p.left, 0.5), filter: `blur(${fs * 0.09}px)`}}>{text}</div>
      {/* soft shadow, thrown away from the key light */}
      <div style={{...layer, color: rgba(p.deep, 0.5), filter: `blur(${fs * 0.045}px)`, transform: `translate(${cast.x * fs * 0.035}px, ${cast.y * fs * 0.05}px)`}}>{text}</div>
      {/* body: soft gradient along the key light */}
      <div style={{...layer, ...clip, backgroundImage: `linear-gradient(${lit}deg, ${mixHex(p.left, p.ink, 0.5)} 0%, ${p.left} 36%, ${mixHex(p.left, p.deep, 0.42)} 100%)`}}>{text}</div>
      {/* specular: one broad soft highlight on the lit side */}
      <div style={{...layer, ...clip, backgroundImage: `radial-gradient(ellipse 40% 30% at 27% 20%, ${rgba('#ffffff', 0.68)} 0%, ${rgba('#ffffff', 0.18)} 55%, ${rgba('#ffffff', 0)} 100%)`}}>{text}</div>
    </div>
  );
};

export const Hook: React.FC = () => {
  const c = useLookDev();
  const {p, t, theme, safe, ts, lit, cast} = c;
  const W = theme.canvas.width;
  const H = theme.canvas.height;

  // ---- camera: one tilt spring; layers follow with a small stagger (parallax) ----
  const kCam = iosSpring(t - TILT.start, TILT.response);
  const kHero = iosSpring(t - TILT.start - 0.04, TILT.response + 0.1);
  const kSlab = iosSpring(t - TILT.start + 0.1, TILT.response);

  // ---- text timeline ----
  const heroHit = iosSpring(t - (T.hit316 - 0.8), SPRING_PRESETS.hero.response, {bounce: SPRING_PRESETS.hero.bounce});
  const heroOp = Math.min(1, Math.max(0, heroHit * 3));
  const outK = from(t, 3.7, 0.5);
  const in93 = land(t, T.hit93, 0.7, 0.45);
  const k93 = in93 * (1 - outK);
  const tail = land(t, T.hit316 + 0.05, 0.6, 0.3);

  // ---- slabs on a surface (fixed final camera; the tilt is an affine rise + pitch squash) ----
  const slabs: Slab[] = [];
  let x = 0;
  for (const [id, value] of [['rent', DATA.rent], ['daycare', DATA.daycare], ['tax', DATA.tax], ['left', DATA.left]] as const) {
    const w = (value / DATA.total) * ROW;
    slabs.push({id, value, x0: x, x1: x + w});
    x += w + GAP_CM;
  }
  const f = norm(sub(AIM, CAM));
  const r = norm(cross(f, [0, 0, 1]));
  const u = cross(r, f);
  const F = H / 2 / Math.tan((FOV * Math.PI) / 360);
  const raw = (P: V3) => {
    const d = sub(P, CAM);
    const zc = dot(d, f);
    return {x: W / 2 + (dot(d, r) / zc) * F, y: H / 2 - (dot(d, u) / zc) * F, z: zc};
  };
  const corners: V3[] = [];
  for (const s of slabs) for (const px of [s.x0, s.x1]) for (const py of [0, DEPTH]) for (const pz of [0, THICK]) corners.push([px, py, pz]);
  const pc = corners.map(raw);
  const bx0 = Math.min(...pc.map((q) => q.x));
  const bx1 = Math.max(...pc.map((q) => q.x));
  const by0 = Math.min(...pc.map((q) => q.y));
  const by1 = Math.max(...pc.map((q) => q.y));
  const regionX = safe.left + 40;
  const regionW = safe.width - 80;
  const regionY = H * 0.565;
  const regionH = H * 0.215;
  const sc = Math.min(regionW / (bx1 - bx0), regionH / (by1 - by0));
  const ox = regionX + (regionW - (bx1 - bx0) * sc) / 2 - bx0 * sc;
  const oy = regionY + (regionH - (by1 - by0) * sc) / 2 - by0 * sc;
  const pivotY = regionY + regionH; // the tilt squashes about the front edge
  const squash = mix(0.5, 1, kSlab);
  const rise = (1 - kSlab) * (H - regionY + 700);
  const P = (q: V3) => {
    const a = raw(q);
    const y0 = a.y * sc + oy;
    return {x: a.x * sc + ox, y: pivotY + (y0 - pivotY) * squash + rise, z: a.z};
  };
  const pts = (list: V3[]) => list.map((q) => { const a = P(q); return `${a.x.toFixed(1)},${a.y.toFixed(1)}`; }).join(' ');

  const key = {rent: land(t, T.rent.key, 0.6, 0.35), daycare: land(t, T.daycare.key, 0.6, 0.35), tax: land(t, T.tax.key, 0.6, 0.35)};
  const sliverLit = from(t, TILT.start + 0.5, 0.7); // the sliver takes the hero's green as the camera tilts
  const bandOf = {rent: p.rent, daycare: p.daycare, tax: p.tax, left: p.left};
  const kOf = (id: Slab['id']) => (id === 'left' ? sliverLit : key[id]);

  // depth of field: focus plane on the sliver end of the row, near and far areas soften
  const zOf = (s: Slab) => P([(s.x0 + s.x1) / 2, DEPTH / 2, THICK / 2]).z;
  const zf = zOf(slabs[2]);
  const blurOf = (s: Slab) => Math.min(5, (Math.abs(zOf(s) - zf) / zf) * 40);
  const order = [...slabs].sort((a, b) => zOf(b) - zOf(a));
  const shadowShift: V3 = [4, -3, 0];

  const grad = (id: string, a: string, b: string) => (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
  const anchors = slabs.map((s) => ({s, front: P([(s.x0 + s.x1) / 2, 0, 0]), top: P([(s.x0 + s.x1) / 2, DEPTH, THICK])}));
  const sliver = anchors[3];

  // ---- layout: start (B) -> end (slabs revealed) ----
  const headY = mix(H * 0.17, H * 0.14, kHero);
  const heroY = mix(H * 0.44, H * 0.285, kHero);
  const heroS = mix(HERO_PX, HERO_END, kHero);
  const tailY = mix(H * 0.665, H * 0.412, kHero);
  const afterY = mix(H * 0.9, H * 0.508, kCam);
  const heroFs = (ts.hero(1) as {fontSize: number}).fontSize * heroS;
  const heroRight = W / 2 + heroFs * 1.15;
  const heroBase = heroY + heroFs * 0.3;

  // leader: hero -> sliver, drawn on as the camera settles
  const lead = from(t, TILT.start + 1.0, 0.9);
  // anchor on the green slab's top face, near its right edge, so the leader drops clear of the "After ..." row
  const tf = P([slabs[3].x1 - 0.5, DEPTH * 0.45, THICK]);
  const sx = tf.x;
  const sy = tf.y;
  const lx = sx;
  const leader = `M ${heroRight} ${heroBase} C ${(heroRight + lx) / 2 + 300} ${heroBase - 40}, ${lx} ${heroBase - 20}, ${lx} ${heroBase + 260} L ${lx} ${sy}`;

  const afters = [
    {id: 'rent', word: 'rent', band: p.rent, text: p.rentText, at: T.rent.start},
    {id: 'daycare', word: 'daycare', band: p.daycare, text: p.daycareText, at: T.daycare.start},
    {id: 'tax', word: 'tax', band: p.tax, text: p.taxText, at: T.tax.start},
  ];

  return (
    <Stage c={c}>
      {/* the surface and the slabs */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="surf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.floor} stopOpacity="0" />
            <stop offset="0.4" stopColor={mixHex(p.floor, p.base, 0.35)} stopOpacity="0.95" />
            <stop offset="1" stopColor={mixHex(p.floor, p.deep, 0.6)} stopOpacity="1" />
          </linearGradient>
          <radialGradient id="pool" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={rgba(p.lift, 0.55)} />
            <stop offset="1" stopColor={rgba(p.lift, 0)} />
          </radialGradient>
          <linearGradient id="refl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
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
                {grad(`top-${s.id}`, mixHex(col, p.ink, 0.36), mixHex(col, p.deep, 0.1))}
                {grad(`front-${s.id}`, mixHex(col, p.deep, 0.28), mixHex(col, p.deep, 0.52))}
                {grad(`left-${s.id}`, mixHex(col, p.ink, 0.1), mixHex(col, p.deep, 0.25))}
                {grad(`right-${s.id}`, mixHex(col, p.deep, 0.5), mixHex(col, p.deep, 0.7))}
                <linearGradient id={`rf-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={col} stopOpacity="0.3" />
                  <stop offset="1" stopColor={col} stopOpacity="0" />
                </linearGradient>
              </React.Fragment>
            );
          })}
        </defs>
        <rect x={0} y={regionY - 220 + rise} width={W} height={H - regionY + 220} fill="url(#surf)" />
        <ellipse cx={W * 0.42} cy={regionY + regionH * 0.6 + rise} rx={W * 0.5} ry={regionH * 1.1} fill="url(#pool)" />
        {order.map((s) => {
          const g = 1;
          const h = THICK * g;
          const blur = blurOf(s);
          const floor: V3[] = [[s.x0, 0, 0], [s.x1, 0, 0], [s.x1, DEPTH, 0], [s.x0, DEPTH, 0]];
          return (
            <g key={s.id} filter={blur > 0.3 ? `url(#blur-${s.id})` : undefined}>
              {/* soft cast shadow away from the key light, then a tight contact shadow */}
              <polygon points={pts(floor.map((q) => [q[0] + shadowShift[0], q[1] + shadowShift[1], 0] as V3))} fill={rgba(p.deep, 0.55)} style={{filter: 'blur(26px)'}} />
              <polygon points={pts(floor.map((q) => [q[0] + cast.x * 0.5, q[1] - cast.y * 0.5, 0] as V3))} fill={rgba(p.deep, 0.75)} style={{filter: 'blur(8px)'}} />
              {/* reflection of the front face in the matte surface */}
              <polygon points={pts([[s.x0, 0, 0], [s.x1, 0, 0], [s.x1, 0, -h * 0.9], [s.x0, 0, -h * 0.9]])} fill={`url(#rf-${s.id})`} />
              {CAM[0] < s.x0 ? <polygon points={pts([[s.x0, 0, 0], [s.x0, DEPTH, 0], [s.x0, DEPTH, h], [s.x0, 0, h]])} fill={`url(#left-${s.id})`} /> : null}
              {CAM[0] > s.x1 ? <polygon points={pts([[s.x1, 0, 0], [s.x1, DEPTH, 0], [s.x1, DEPTH, h], [s.x1, 0, h]])} fill={`url(#right-${s.id})`} /> : null}
              <polygon points={pts([[s.x0, 0, 0], [s.x1, 0, 0], [s.x1, 0, h], [s.x0, 0, h]])} fill={`url(#front-${s.id})`} />
              <polygon points={pts([[s.x0, 0, h], [s.x1, 0, h], [s.x1, DEPTH, h], [s.x0, DEPTH, h]])} fill={`url(#top-${s.id})`} stroke={rgba(p.ink, 0.35)} strokeWidth={HAIR + 1} strokeLinejoin="round" />
            </g>
          );
        })}
        {/* hero <-> sliver: the same green, joined by a light leader */}
        <path d={leader} fill="none" stroke={rgba(p.leftText, 0.85)} strokeWidth={HAIR + 2} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lead} opacity={heroOp} />
        <circle cx={sx} cy={sy} r={16} fill={p.leftText} opacity={lead * heroOp} />
        <circle cx={sx} cy={sy} r={46} fill={rgba(p.left, 0.28)} opacity={lead * heroOp} />
      </svg>

      {/* shallow depth of field: the far and near strips of the surface soften (under the text) */}
      <div style={{position: 'absolute', left: 0, width: W, top: regionY - 110 + rise, height: 190, backdropFilter: 'blur(9px)', WebkitBackdropFilter: 'blur(9px)', WebkitMaskImage: 'linear-gradient(to bottom, #000, transparent)', maskImage: 'linear-gradient(to bottom, #000, transparent)', opacity: kSlab}} />
      <div style={{position: 'absolute', left: 0, width: W, top: regionY + regionH - 40 + rise, height: 240, backdropFilter: 'blur(9px)', WebkitBackdropFilter: 'blur(9px)', WebkitMaskImage: 'linear-gradient(to top, #000, transparent)', maskImage: 'linear-gradient(to top, #000, transparent)', opacity: kSlab}} />

      <Eyebrow c={c} />
      <div data-safe="title-line1" style={{position: 'absolute', left: W / 2, top: headY, transform: 'translate(-50%, -50%)', textAlign: 'center', whiteSpace: 'nowrap', ...ts.headline, lineHeight: 1.1, color: p.ink2}}>This family has</div>

      {/* $93,000, flat, then it steps aside */}
      <div data-safe="num-93000" style={{position: 'absolute', left: W / 2, top: H * 0.43, transform: `translate(-50%, calc(-50% + ${(1 - in93) * 50 - outK * 60}px)) scale(${0.96 + 0.04 * in93 - 0.04 * outK})`, opacity: k93, textAlign: 'center', whiteSpace: 'nowrap'}}>
        <span style={{...ts.hero(1.7), color: p.ink}}>{usd(DATA.annualStated)}</span>
        <span style={{...ts.label, fontSize: NAME_PX, marginLeft: 36}}>a year</span>
      </div>

      {/* the hero */}
      <div data-safe="hero-316" style={{position: 'absolute', left: W / 2, top: heroY, transform: `translate(-50%, -50%) translateY(${(1 - Math.min(1, heroHit)) * 90}px) scale(${(0.9 + 0.1 * heroHit) * (heroS / HERO_PX)})`, opacity: heroOp}}>
        <HeroNum c={c} text={usd(DATA.left)} fs={(ts.hero(1) as {fontSize: number}).fontSize * HERO_PX} size={ts.hero(HERO_PX)} />
      </div>
      <div data-safe="title-line2" style={{position: 'absolute', left: W / 2, top: tailY, transform: `translate(-50%, calc(-50% + ${(1 - tail) * 40}px))`, textAlign: 'center', whiteSpace: 'nowrap', ...ts.headline, lineHeight: 1.1, color: p.ink2, opacity: tail}}>left a month.</div>

      {/* the three "After ..." lines: centred under the hero, enlarged, each on its spoken word */}
      <div style={{position: 'absolute', left: safe.left, width: safe.width, top: afterY, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', gap: 120}}>
        {afters.map((a) => {
          const k = from(t, a.at, 0.5);
          return (
            <div key={a.id} data-safe={`after-${a.id}`} style={{...ts.after, fontSize: (ts.after as {fontSize: number}).fontSize * 1.1, display: 'flex', alignItems: 'center', gap: '0.4em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: k, transform: `translateY(${(1 - k) * 48}px)`}}>
              <span style={{width: '0.5em', height: '0.5em', flex: 'none', borderRadius: '0.15em', background: `linear-gradient(${lit}deg, ${mixHex(a.band, p.ink, 0.35)}, ${a.band} 45%, ${mixHex(a.band, p.deep, 0.4)})`}} />
              <span>After <span style={{color: a.text}}>{a.word}</span>.</span>
            </div>
          );
        })}
      </div>

      {/* slab labels: name and amount, never below 36 px at 1080p */}
      {anchors.slice(0, 3).map(({s, front}) => {
        const k = key[s.id as 'rent' | 'daycare' | 'tax'] * kSlab;
        const name = s.id === 'rent' ? 'Rent' : s.id === 'daycare' ? 'Daycare' : 'Tax';
        return (
          <div key={s.id} data-safe={`label-${s.id}`} style={{position: 'absolute', left: front.x, top: front.y + 36, transform: `translate(-50%, ${(1 - key[s.id as 'rent' | 'daycare' | 'tax']) * 36}px)`, opacity: k, textAlign: 'center', whiteSpace: 'nowrap'}}>
            <div style={{...ts.label, fontSize: NAME_PX, lineHeight: 1.1, color: p.ink2}}>{name}</div>
            <div style={{...ts.figure, fontSize: (ts.figure as {fontSize: number}).fontSize * AMOUNT_SCALE / 1.25, lineHeight: 1.05}}>{`${MINUS}${usd(s.value)}`}</div>
          </div>
        );
      })}
    </Stage>
  );
};
