/**
 * Short 3, "9 of 10": the same family in ten US cities; in nine, daycare costs more than rent. Miami is the one that breaks the rule,
 * and two more cities flip the story (open loop). Voice: p1-06 (first three sentences), p1-13 (Miami, whole), p1-10 ("Two cities ...
 * flip everything you'd expect"). About 25 s.
 *
 *   A  0 .. 8.4 s    ten city tiles (2 x 5); "9 / 10" lands on "nine", nine tiles turn daycare-coloured "daycare > rent", Miami flips
 *   B  8.8 .. 22 s   #8 Miami: rent $2,151 vs daycare $1,799 (rent the longer bar), "the only city", left $1,522
 *   C  22 .. end     "two more cities flip everything": two face-down cards with "?"
 */
import React from 'react';
import {rgba, type World} from '../../redesign/tokens';
import {captionTokens, makeCut} from './cut';
import {CITIES, cityOf, short} from './data';
import type {ShortDef} from './Shell';
import {CW, Eyebrow, Headline, Hero, Pill, W, Win, X0, abs, face, glass, k, land, pulse, roll, usd} from './ui';

const MIA = cityOf('Miami');

export const cut = makeCut([
  {line: 'p1-06', from: 0, to: 8.4, gap: 0, says: 'I ran this same family through 10 US cities. In 9 of them, daycare costs more than rent. Only one city breaks that rule.'},
  {line: 'p1-13', from: 0.9, to: 13.82, gap: 0.35, says: 'Number 8: Miami. Rent $2,151. Daycare $1,799. The only city where rent costs more than daycare. Left: $1,522.'},
  {line: 'p1-10', from: 4.15, to: 7.55, gap: 0.35, says: "Two cities on this list are about to flip everything you'd expect."},
]);

export const T = {
  cities: cut.at('p1-06', 'cities'),
  nine: cut.at('p1-06', 'nine'),
  daycare: cut.at('p1-06', 'daycare'),
  only: cut.at('p1-06', 'only'),
  breaks: cut.at('p1-06', 'breaks'),
  miami: cut.at('p1-13', 'miami'),
  rent: cut.at('p1-13', 'rent'),
  rentFig: cut.at('p1-13', 'two', 2),
  care: cut.at('p1-13', 'daycare'),
  careFig: cut.at('p1-13', 'one', 3),
  onlyCity: cut.at('p1-13', 'only'),
  left: cut.at('p1-13', 'left'),
  leftFig: cut.at('p1-13', 'one', 4),
  two: cut.at('p1-10', 'two'),
  flip: cut.at('p1-10', 'flip'),
  expect: cut.at('p1-10', 'expect'),
};
const B0 = cut.startOf(1), C0 = cut.startOf(2);

const tokens = captionTokens(cut, [
  [0, 'I ran this|the same family through 10|penn US|us cities./ In 9|nine of them,|them daycare costs more than rent./ Only one city breaks that rule./'],
  [1, 'Number 8:|eight Miami./ Rent $2,151.|two/ Daycare $1,799.|one/ The only city where|were rent|when costs more than daycare./ Left: $1,522.|one/'],
  [2, "Two cities on this list/ are about to flip everything you'd expect./"],
]);

// ---------------------------------------------------------------------------------------------------------------------------
const ORDER = ['Washington', 'New York', 'Chicago', 'Philadelphia', 'Houston', 'Los Angeles', 'Phoenix', 'Miami', 'Dallas', 'Atlanta'];
const SceneA: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const tw = (CW - 30) / 2, th = 124, gy = 18, top = 520;
  return (
    <Win t={t} from={0} to={B0 - 0.2}>
      <Eyebrow w={w} t={t} at={0} top={250}>Same family · 10 US cities</Eyebrow>
      <Hero w={w} t={t} at={T.nine - 0.05} text="9 of 10" top={300} size={170} color={w.p.daycareText} />
      {ORDER.map((name, i) => {
        const c = cityOf(name);
        const col = i % 2, row = Math.floor(i / 2);
        const isM = name === 'Miami';
        const a = k(t, 0.05 + i * 0.07, 0.45);
        const lit = isM ? 0 : k(t, T.daycare - 0.1 + i * 0.05, 0.35);
        const flip = isM ? land(t, T.breaks) : 0;
        const tint = isM && flip > 0.5 ? w.p.rent : lit > 0.5 ? w.p.daycare : undefined;
        const sign = isM ? (flip > 0.5 ? 'Rent > daycare' : '') : lit > 0.5 ? 'Daycare > rent' : '';
        return (
          <div key={name} style={abs({left: X0 + col * (tw + 30), top: top + row * (th + gy), width: tw, height: th, ...glass(w, tint, tint ? 0.25 : 0.18), display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 30, opacity: a * (isM ? 1 : 1 - 0.35 * k(t, T.breaks, 0.4)), transform: `translateY(${(1 - a) * 30}px) rotateX(${isM ? Math.sin(Math.PI * Math.min(1, flip)) * 60 : 0}deg) scale(${isM ? 1 + 0.06 * Math.min(1, flip) : 1})`})}>
            <div style={{fontFamily: f.display, fontWeight: 700, fontSize: 48, color: w.p.ink, whiteSpace: 'nowrap'}}>{short(c.city).replace('Washington DC', 'Washington')}</div>
            <div style={{fontFamily: f.text, fontWeight: 700, fontSize: 34, color: isM ? w.p.rentText : w.p.daycareText, opacity: sign ? 1 : 0, whiteSpace: 'nowrap'}}>{sign || '·'}</div>
          </div>
        );
      })}
    </Win>
  );
};

const SceneB: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const max = Math.max(MIA.rent, MIA.daycare);
  const bar = (top: number, label: string, v: number, color: string, at: number) => {
    const len = (v / max) * (CW - 60) * k(t, at - 0.1, 0.7);
    return (
      <>
        <div style={abs({left: X0, top, fontFamily: f.text, fontWeight: 700, fontSize: 44, color: w.p.ink2, opacity: k(t, at - 0.4)})}>{label}</div>
        <div style={abs({left: X0, top: top + 62, width: len, height: 120, borderRadius: 24, background: `linear-gradient(90deg, ${rgba(color, 0.65)}, ${color})`, boxShadow: `0 0 36px ${rgba(color, 0.35)}`})} />
        <div style={abs({left: X0 + 34, top: top + 62, height: 120, display: 'flex', alignItems: 'center', fontFamily: f.display, fontWeight: 700, fontSize: 80, color: w.p.deep, fontVariantNumeric: 'tabular-nums', opacity: k(t, at, 0.3)})}>{usd(roll(t, at - 0.1, v))}</div>
      </>
    );
  };
  const only = land(t, T.onlyCity);
  return (
    <Win t={t} from={B0 - 0.15} to={C0 - 0.2}>
      <Eyebrow w={w} t={t} at={B0} top={250}>Number 8</Eyebrow>
      <Headline w={w} t={t} at={T.miami - 0.1} top={300} size={120}>Miami</Headline>
      {t > T.rent - 0.5 ? bar(480, 'Rent', MIA.rent, w.p.rent, T.rentFig) : null}
      {t > T.care - 0.5 ? bar(700, 'Daycare · 2 kids', MIA.daycare, w.p.daycare, T.careFig) : null}
      {/* the gap: rent beyond daycare */}
      <div style={abs({left: X0 + (MIA.daycare / max) * (CW - 60), top: 540, width: 4, height: 400, background: rgba(w.p.ink, 0.7), opacity: Math.min(1, only), borderRadius: 2})} />
      <div style={abs({left: 0, width: W, top: 940, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.onlyCity} color={w.p.rent} size={48}>The only city: rent &gt; daycare</Pill>
      </div>
      <Eyebrow w={w} t={t} at={T.left} top={1060} color={w.p.leftText}>Left after tax / month</Eyebrow>
      <Hero w={w} t={t} at={T.leftFig} text={usd(MIA.left)} top={1110} size={150} tint="left" />
    </Win>
  );
};

const SceneC: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  return (
    <Win t={t} from={C0 - 0.15} to={999}>
      <Headline w={w} t={t} at={C0} top={280} size={96}>Two more cities</Headline>
      <Headline w={w} t={t} at={T.flip} top={390} size={96} color={w.p.leftText}>flip everything</Headline>
      {[0, 1].map((i) => {
        const a = land(t, C0 + 0.25 + i * 0.18);
        const glow = 0.5 + 0.5 * Math.sin((t - C0) * 3 + i);
        return (
          <div key={i} style={abs({left: X0 + 40 + i * 460, top: 600, width: 400, height: 540, ...glass(w, w.p.left, 0.12), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, a), transform: `translateY(${(1 - Math.min(1, a)) * 80}px) rotate(${(i ? 4 : -4) * (1 - pulse(t, T.flip, 0.6))}deg) scale(${0.9 + 0.1 * a})`, boxShadow: `0 0 ${30 + 40 * glow}px ${rgba(w.p.left, 0.25)}`})}>
            <span style={{fontFamily: f.display, fontWeight: 700, fontSize: 260, color: w.p.leftText}}>?</span>
          </div>
        );
      })}
    </Win>
  );
};

const Scenes: React.FC<{t: number; w: World}> = ({t, w}) => (
  <>
    <SceneA t={t} w={w} />
    <SceneB t={t} w={w} />
    <SceneC t={t} w={w} />
  </>
);

export const SHORT3: ShortDef = {
  comp: 'PayRanked-Short3-9of10',
  cut,
  tokens,
  hold: 1.8,
  closing: ['Can you guess', 'which two?'],
  source: 'Metro median rent · Labor Dept center daycare prices, infant + 4-year-old · after federal tax, 2026 rules',
  sfx: [
    {at: 0.02, sfx: 'whoosh-soft-1', gain: 0.25},
    {at: T.nine - 0.05, sfx: 'impact-soft-1', gain: 0.4},
    {at: T.daycare - 0.1, sfx: 'tick-1', gain: 0.25},
    {at: T.breaks, sfx: 'swipe-2', gain: 0.35},
    {at: B0 - 0.15, sfx: 'whoosh-soft-2', gain: 0.25},
    {at: T.rentFig, sfx: 'rise-1', gain: 0.25},
    {at: T.careFig, sfx: 'rise-2', gain: 0.25},
    {at: T.onlyCity, sfx: 'pop-2', gain: 0.32},
    {at: T.leftFig, sfx: 'impact-soft-2', gain: 0.4},
    {at: C0 - 0.15, sfx: 'whoosh-soft-3', gain: 0.25},
    {at: T.flip, sfx: 'impact-soft-3', gain: 0.35},
    {at: cut.total + 0.25, sfx: 'pop-1', gain: 0.3},
  ],
  Scenes,
};
