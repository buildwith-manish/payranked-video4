/**
 * Short 1, "$316": Jess and Dan in Washington, DC earn about $93,000 and have $316 left a month. Voice: p1-01 .. p1-05, whole lines
 * (the long video's opening, 0:00 to 0:30), about 29 s, then the open loop "Is DC the worst of 10 US cities?".
 *
 *   A  0 .. 6 s     $93,000 a year (count-up), then the $316 hero lands on "three hundred sixteen", "left a month"
 *   B  6 .. 9.5 s   After rent / After daycare / After tax: three strips check in on each "after", $316 stays pinned on top
 *   C  9.5 .. 22 s  Jess & Dan, Washington DC; two tall columns: rent $2,168, daycare $4,474; "2x the rent" on "twice"
 *   D  22 .. end    take-home $6,958 split into rent / daycare / left; $316 hero; before food / gas / health insurance
 */
import React from 'react';
import {rgba, type World} from '../../redesign/tokens';
import {captionTokens, makeCut} from './cut';
import type {ShortDef} from './Shell';
import {CW, Eyebrow, Headline, Hero, Pill, W, Win, X0, abs, face, glass, k, land, lin, pulse, roll, usd} from './ui';

const DC = {income: 93019, rent: 2168, daycare: 4474, takehome: 6958, left: 316}; // data/calculator_example.json, final_table.json

export const cut = makeCut([
  {line: 'p1-01', from: 0, to: 5.84, gap: 0, says: 'This family earns about $93,000 a year. They have $316 left a month.'},
  {line: 'p1-02', from: 0, to: 3.26, gap: 0.2, says: 'After rent. After daycare. After tax.'},
  {line: 'p1-03', from: 0, to: 2.5, gap: 0.25, says: 'Meet Jess and Dan. Washington, DC.'},
  {line: 'p1-04', from: 0, to: 9.26, gap: 0.25, says: 'Rent: $2,168. Daycare for two kids: $4,474. Daycare costs twice the rent.'},
  {line: 'p1-05', from: 0, to: 7.23, gap: 0.3, says: "What's actually left, after tax: $316. Before food. Before gas. Before health insurance."},
]);

export const T = {
  ninety: cut.at('p1-01', 'ninety'),
  s316: cut.at('p1-01', 'three', 2),
  leftMonth: cut.at('p1-01', 'left'),
  after1: cut.toS('p1-02', 0.03),
  after2: cut.toS('p1-02', 0.9),
  after3: cut.toS('p1-02', 2.05),
  meet: cut.startOf(2),
  washington: cut.at('p1-03', 'washington'),
  rent: cut.at('p1-04', 'rent'),
  rentFig: cut.at('p1-04', 'two', 1),
  daycare: cut.at('p1-04', 'daycare'),
  daycareFig: cut.at('p1-04', 'four', 1),
  twice: cut.at('p1-04', 'twice'),
  left: cut.at('p1-05', 'left'),
  tax: cut.at('p1-05', 'tax'),
  s316b: cut.at('p1-05', 'three'),
  food: cut.at('p1-05', 'food'),
  gas: cut.at('p1-05', 'gas'),
  health: cut.at('p1-05', 'health'),
};
const B0 = cut.startOf(1), C0 = cut.startOf(2), D0 = cut.startOf(4);

const tokens = captionTokens(cut, [
  [0, 'This family earns about $93,000|ninety a_year./ They|i have $316|three left a month./'],
  [1, 'After rent.|rents/ After|0.9 daycare./ After|2.05 tax./'],
  [2, 'Meet|0.0 Jess|0.21 and|0.57 Dan.|0.8/ Washington,|washington DC.|dc/'],
  [3, 'Rent: $2,168.|two/ Daycare for two kids: $4,474.|four/ Daycare|day costs twice the rent./'],
  [4, "What's actually left, after tax: $316.|three/ Before food./ Before gas./ Before health insurance./"],
]);

// ---------------------------------------------------------------------------------------------------------------------------
const SceneA: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const inc = roll(t, T.ninety - 0.1, DC.income, 60000, 0.6);
  return (
    <Win t={t} from={0} to={B0 - 0.2}>
      <Eyebrow w={w} t={t} at={0} top={250}>One family · two kids</Eyebrow>
      <div style={abs({left: X0 + 90, width: CW - 180, top: 330, height: 220, ...glass(w), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: k(t, 0.02, 0.4)})}>
        <div style={{fontFamily: f.text, fontWeight: 700, fontSize: 40, color: w.p.ink2, letterSpacing: '0.06em'}}>EARNS</div>
        <div style={{fontFamily: f.display, fontWeight: 700, fontSize: 112, lineHeight: 1.05, color: w.p.ink, fontVariantNumeric: 'tabular-nums'}}>
          {usd(Math.round(inc / 1000) * 1000)}<span style={{fontSize: 52, color: w.p.ink2}}> /yr</span>
        </div>
      </div>
      {/* the drop from the paycheck to what is left */}
      <div style={abs({left: W / 2 - 2, top: 570, width: 4, height: 150 * lin(t, 1.4, T.s316), background: `linear-gradient(${rgba(w.p.ink2, 0.5)}, ${rgba(w.p.left, 0.9)})`, borderRadius: 2})} />
      <Hero w={w} t={t} at={T.s316} text={usd(DC.left)} top={700} size={330} tint="left" />
      <div style={abs({left: 0, width: W, top: 1070, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.leftMonth} color={w.p.left} size={50}>left a month</Pill>
      </div>
    </Win>
  );
};

const STRIPS: Array<{label: string; key: 'rent' | 'daycare' | 'tax'; at: () => number}> = [
  {label: 'After rent', key: 'rent', at: () => T.after1},
  {label: 'After daycare', key: 'daycare', at: () => T.after2},
  {label: 'After tax', key: 'tax', at: () => T.after3},
];
const SceneB: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  return (
    <Win t={t} from={B0 - 0.15} to={C0 - 0.2}>
      <Hero w={w} t={t} at={B0 - 0.15} text={usd(DC.left)} top={260} size={190} tint="left" />
      <div style={abs({left: 0, width: W, top: 470, textAlign: 'center', fontFamily: f.text, fontWeight: 700, fontSize: 44, color: w.p.ink2})}>left a month…</div>
      {STRIPS.map((s, i) => {
        const at = s.at();
        const a = land(t, at);
        const c = w.p[s.key];
        return (
          <div key={s.key} style={abs({left: X0 + 40, width: CW - 80, top: 600 + i * 200, height: 160, ...glass(w, c), display: 'flex', alignItems: 'center', gap: 34, paddingLeft: 50, opacity: Math.min(1, (t - at + 0.05) / 0.12), transform: `translateX(${(1 - a) * 120}px) scale(${0.94 + 0.06 * a})`})}>
            <div style={{width: 70, height: 70, borderRadius: 35, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: f.display, fontWeight: 800, fontSize: 44, color: w.p.deep, boxShadow: `0 0 ${30 * pulse(t, at, 0.5) + 10}px ${rgba(c, 0.7)}`}}>✓</div>
            <div style={{fontFamily: f.display, fontWeight: 700, fontSize: 76, color: w.p.ink}}>{s.label}</div>
          </div>
        );
      })}
    </Win>
  );
};

const COL = {base: 1230, max: 620, w: 340, gap: 120};
const SceneC: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const leftX = W / 2 - COL.gap / 2 - COL.w, rightX = W / 2 + COL.gap / 2;
  const hR = (DC.rent / DC.daycare) * COL.max * k(t, T.rentFig - 0.1, 0.7);
  const hD = COL.max * k(t, T.daycareFig - 0.1, 0.8);
  const two = land(t, T.twice);
  const col = (x: number, h: number, color: string, label: string, value: number, at: number) => (
    <>
      <div style={abs({left: x, top: COL.base - h, width: COL.w, height: h, borderRadius: '28px 28px 10px 10px', background: `linear-gradient(${w.lit}deg, ${color} 0%, ${rgba(color, 0.55)} 100%)`, boxShadow: `0 0 40px ${rgba(color, 0.3)}`})} />
      <div style={abs({left: x, width: COL.w, top: COL.base + 14, textAlign: 'center', fontFamily: f.text, fontWeight: 700, fontSize: 44, color: w.p.ink2, opacity: k(t, at - 0.4)})}>{label}</div>
      <div style={abs({left: x, width: COL.w, top: COL.base - h - 100, textAlign: 'center', fontFamily: f.display, fontWeight: 700, fontSize: 82, color: w.p.ink, fontVariantNumeric: 'tabular-nums', opacity: k(t, at, 0.3)})}>{usd(roll(t, at - 0.1, value))}</div>
    </>
  );
  return (
    <Win t={t} from={C0 - 0.15} to={D0 - 0.2}>
      <Headline w={w} t={t} at={C0} top={250} size={80}>Jess &amp; Dan</Headline>
      <div style={abs({left: 0, width: W, top: 350, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.washington} color={w.p.ink2} size={44}>📍 Washington, DC</Pill>
      </div>
      {t >= T.rent - 0.3 ? col(leftX, hR, w.p.rent, 'Rent', DC.rent, T.rentFig) : null}
      {t >= T.daycare - 0.3 ? col(rightX, hD, w.p.daycare, 'Daycare · 2 kids', DC.daycare, T.daycareFig) : null}
      {/* 2x: the rent column's height marked twice on the daycare column */}
      <div style={abs({left: rightX - 12, top: COL.base - (DC.rent / DC.daycare) * COL.max, width: COL.w + 24, height: 4, background: rgba(w.p.ink, 0.85), opacity: two, borderRadius: 2})} />
      <div style={abs({left: leftX, width: COL.w, top: COL.base - COL.max + 10, textAlign: 'center', opacity: Math.min(1, two)})}>
        <Pill w={w} t={t} at={T.twice} color={w.p.daycare} size={60}>2× the rent</Pill>
      </div>
    </Win>
  );
};

const BAR = {top: 330, h: 130};
const SceneD: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const g = k(t, D0 + 0.05, 0.6);
  const segs = [
    {v: DC.rent, c: w.p.rent, at: D0 + 0.2, label: 'Rent'},
    {v: DC.daycare, c: w.p.daycare, at: D0 + 0.45, label: 'Daycare'},
  ];
  let x = 0;
  const chips: Array<[string, number]> = [['Food', T.food], ['Gas', T.gas], ['Health insurance', T.health]];
  return (
    <Win t={t} from={D0 - 0.15} to={999}>
      <div style={abs({left: X0, width: CW, top: 250, display: 'flex', justifyContent: 'space-between', fontFamily: f.text, fontWeight: 700, fontSize: 40, color: w.p.ink2, opacity: g})}>
        <span>TAKE-HOME / MONTH</span>
        <span style={{color: w.p.ink, fontVariantNumeric: 'tabular-nums'}}>{usd(DC.takehome)}</span>
      </div>
      <div style={abs({left: X0, top: BAR.top, width: CW, height: BAR.h, borderRadius: 26, overflow: 'hidden', background: rgba(w.p.ink, 0.08), border: `1.5px solid ${rgba(w.p.ink, 0.18)}`, opacity: g})}>
        {segs.map((s) => {
          const wpx = (s.v / DC.takehome) * CW * k(t, s.at, 0.55);
          const el = <div key={s.label} style={abs({left: x, top: 0, width: wpx, height: '100%', background: s.c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: f.text, fontWeight: 800, fontSize: 40, color: w.p.deep, overflow: 'hidden', whiteSpace: 'nowrap'})}>{s.label}</div>;
          x += (s.v / DC.takehome) * CW;
          return el;
        })}
        <div style={abs({left: CW - (DC.left / DC.takehome) * CW, top: 0, width: (DC.left / DC.takehome) * CW, height: '100%', background: w.p.left, opacity: k(t, T.left, 0.3), boxShadow: `0 0 ${24 + 40 * pulse(t, T.s316b, 0.6)}px ${w.p.left}`})} />
      </div>
      {/* pointer from the green sliver down to the hero */}
      <div style={abs({left: X0 + CW - 22, top: BAR.top + BAR.h + 10, width: 4, height: 120 * k(t, T.left, 0.4), background: w.p.left, borderRadius: 2})} />
      <Eyebrow w={w} t={t} at={T.tax} top={520} color={w.p.leftText}>Left after tax</Eyebrow>
      <Hero w={w} t={t} at={T.s316b} text={usd(DC.left)} top={590} size={300} tint="left" />
      <Eyebrow w={w} t={t} at={T.food - 0.15} top={950}>Still to pay</Eyebrow>
      <div style={abs({left: X0, width: CW, top: 1020, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22})}>
        {chips.map(([label, at]) => (t >= at - 0.05 ? (
          <Pill key={label} w={w} t={t} at={at} color={w.p.tax} size={48}>– {label}</Pill>
        ) : null))}
      </div>
    </Win>
  );
};

const Scenes: React.FC<{t: number; w: World}> = ({t, w}) => (
  <>
    <SceneA t={t} w={w} />
    <SceneB t={t} w={w} />
    <SceneC t={t} w={w} />
    <SceneD t={t} w={w} />
  </>
);

export const SHORT1: ShortDef = {
  comp: 'PayRanked-Short1-316',
  cut,
  tokens,
  hold: 1.9,
  closing: ['Is DC the worst', 'of 10 US cities?'],
  source: 'Census income · metro median rent · Labor Dept daycare prices · federal tax, 2026 rules',
  sfx: [
    {at: 0.02, sfx: 'whoosh-soft-1', gain: 0.25},
    {at: T.ninety, sfx: 'number-tick-1', gain: 0.25},
    {at: T.s316, sfx: 'impact-soft-2', gain: 0.45},
    {at: T.after1, sfx: 'tick-1'}, {at: T.after2, sfx: 'tick-2'}, {at: T.after3, sfx: 'tick-3'},
    {at: C0 - 0.15, sfx: 'whoosh-soft-2', gain: 0.25},
    {at: T.rentFig, sfx: 'rise-1', gain: 0.25}, {at: T.daycareFig, sfx: 'rise-2', gain: 0.3},
    {at: T.twice, sfx: 'pop-2', gain: 0.35},
    {at: D0 - 0.15, sfx: 'whoosh-soft-3', gain: 0.25},
    {at: T.s316b, sfx: 'impact-soft-1', gain: 0.45},
    {at: T.food, sfx: 'soft-warn-1', gain: 0.22}, {at: T.gas, sfx: 'soft-warn-1', gain: 0.22}, {at: T.health, sfx: 'soft-warn-2', gain: 0.24},
    {at: cut.total + 0.25, sfx: 'pop-1', gain: 0.3},
  ],
  Scenes,
};
