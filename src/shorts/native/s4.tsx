/**
 * Short 4, "What you'd need to earn": the income a family needs so rent plus daycare is half the paycheck, in all ten cities, worst to
 * best (Washington $159,400 ... Houston $80,000). Voice: p3-11, whole (one piece, about 37.6 s).
 *
 *   A  0 .. 8 s    the rule: a paycheck bar split in half, "rent + daycare" fills one half; "every city, worst to best"
 *   B  8 .. end    the ladder: a row per city lands on its name, its bar and figure roll in on the number; the row being read is lit
 */
import React from 'react';
import {rgba, type World} from '../../redesign/tokens';
import {captionTokens, makeCut} from './cut';
import {cityOf} from './data';
import type {ShortDef} from './Shell';
import {CW, Eyebrow, Headline, Pill, W, Win, X0, abs, face, k, land, pulse, roll, usd} from './ui';

export const cut = makeCut([
  {line: 'p3-11', from: 0, to: 37.6, gap: 0, says: "Here's what you'd need to earn so rent plus daycare is half your paycheck, every city, worst to best: Washington $159,400. ... Houston $80,000."},
]);

/** city, the heard name, the heard first word of its figure (nth in the clip) */
const LADDER: Array<[string, string, string, number]> = [
  ['Washington', 'washington', 'one', 1], ['New York', 'new', 'one', 2], ['Los Angeles', 'los', 'one', 3], ['Phoenix', 'phoenix', 'one', 4],
  ['Chicago', 'chicago', 'ninety', 1], ['Miami', 'miami', 'ninety', 2], ['Philadelphia', 'philadelphia', 'ninety', 3], ['Atlanta', 'atlanta', 'ninety', 4],
  ['Dallas', 'dallas', 'eighty', 1], ['Houston', 'houston', 'eighty', 2],
];
const ROWS = LADDER.map(([city, name, fig, n]) => ({city, at: cut.at('p3-11', name), fig: cut.at('p3-11', fig, n), v: cityOf(city).needed}));

export const T = {
  earn: cut.at('p3-11', 'learn'),
  rent: cut.at('p3-11', 'when'),
  half: cut.at('p3-11', 'half'),
  every: cut.at('p3-11', 'every'),
  worst: cut.at('p3-11', 'worse'),
  best: cut.at('p3-11', 'best'),
  ...Object.fromEntries(ROWS.map((r) => [r.city.replace(' ', ''), r.at])),
};
const B0 = ROWS[0].at - 0.45;

const tokens = captionTokens(cut, [
  [0, "Here's what you'd|you need to earn|learn/ so rent|when plus daycare/ is half your paycheck,|paycheck/ every city,|city worst|worse to|the best:|best/ " +
    'Washington $159,400.|one/ New York $114,400.|one/ Los Angeles $110,700.|one/ Phoenix $102,500.|one/ Chicago $95,800.|ninety/ Miami $94,800.|ninety/ Philadelphia $94,700.|ninety/ Atlanta $90,200.|ninety/ Dallas $86,800.|eighty/ Houston $80,000.|eighty/'],
]);

// ---------------------------------------------------------------------------------------------------------------------------
const SceneA: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const fill = k(t, T.rent - 0.1, 0.8);
  return (
    <Win t={t} from={0} to={B0}>
      <Eyebrow w={w} t={t} at={0} top={280}>Rent + daycare = half your pay</Eyebrow>
      <Headline w={w} t={t} at={0.05} top={350} size={104}>What you’d</Headline>
      <Headline w={w} t={t} at={T.earn - 0.1} top={465} size={104} color={w.p.leftText}>need to earn</Headline>
      {/* the paycheck, split in half */}
      <div style={abs({left: X0, top: 680, width: CW, height: 170, borderRadius: 30, background: rgba(w.p.ink, 0.07), border: `1.5px solid ${rgba(w.p.ink, 0.2)}`, overflow: 'hidden', opacity: k(t, 0.3)})}>
        <div style={abs({left: 0, top: 0, width: (CW / 2) * fill * 0.47, height: '100%', background: w.p.rent})} />
        <div style={abs({left: (CW / 2) * fill * 0.47, top: 0, width: (CW / 2) * fill * 0.53, height: '100%', background: w.p.daycare})} />
        <div style={abs({left: CW / 2 - 2, top: 0, width: 4, height: '100%', background: w.p.ink, opacity: k(t, T.half - 0.1)})} />
        <div style={abs({left: CW / 2, width: CW / 2, top: 0, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: f.text, fontWeight: 700, fontSize: 44, color: w.p.ink2, opacity: k(t, T.half)})}>everything else</div>
      </div>
      <div style={abs({left: X0, width: CW / 2, top: 870, textAlign: 'center', fontFamily: f.display, fontWeight: 700, fontSize: 64, color: w.p.ink, opacity: k(t, T.half)})}>50%</div>
      <div style={abs({left: 0, width: W, top: 1010, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.every} color={w.p.ink2} size={48}>Every city · worst → best</Pill>
      </div>
    </Win>
  );
};

const SceneB: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const top = 330, pitch = 92, nameW = 290, barX = X0 + nameW + 18, barMax = CW - nameW - 18 - 200;
  const max = ROWS[0].v;
  const current = ROWS.reduce((n, r, i) => (t >= r.at - 0.1 ? i : n), -1);
  return (
    <Win t={t} from={B0} to={999}>
      <Eyebrow w={w} t={t} at={B0} top={250}>Income needed · per year</Eyebrow>
      {ROWS.map((r, i) => {
        if (t < r.at - 0.25) return null;
        const a = land(t, r.at - 0.1);
        const g = k(t, r.fig - 0.1, 0.7);
        const on = i === current;
        const y = top + i * pitch;
        const c = i === 0 ? w.p.tax : i === ROWS.length - 1 ? w.p.left : w.p.daycare;
        const dim = on ? 1 : 0.62;
        return (
          <React.Fragment key={r.city}>
            <div style={abs({left: X0, width: nameW, top: y, height: pitch - 16, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontFamily: f.display, fontWeight: 700, fontSize: 44, color: on ? w.p.ink : w.p.ink2, opacity: Math.min(1, a) * (on ? 1 : 0.85), transform: `translateX(${(1 - Math.min(1, a)) * -40}px)`, whiteSpace: 'nowrap'})}>{r.city}</div>
            <div style={abs({left: barX, top: y, width: (r.v / max) * barMax * g, height: pitch - 16, borderRadius: 16, background: `linear-gradient(90deg, ${rgba(c, 0.5 * dim)}, ${rgba(c, dim)})`, boxShadow: on ? `0 0 ${24 + 30 * pulse(t, r.fig, 0.5)}px ${rgba(c, 0.55)}` : 'none'})} />
            <div style={abs({left: barX + (r.v / max) * barMax * g + 14, top: y, height: pitch - 16, display: 'flex', alignItems: 'center', fontFamily: f.display, fontWeight: 700, fontSize: 46, color: on ? w.p.ink : w.p.ink2, fontVariantNumeric: 'tabular-nums', opacity: k(t, r.fig - 0.1, 0.3)})}>{usd(Math.round(roll(t, r.fig - 0.1, r.v) / 100) * 100)}</div>
          </React.Fragment>
        );
      })}
      <div style={abs({left: X0, width: CW, top: top + 10 * pitch + 6, display: 'flex', justifyContent: 'space-between', fontFamily: f.text, fontWeight: 700, fontSize: 36, color: w.p.ink3, opacity: k(t, ROWS[9].fig + 0.4)})}>
        <span style={{color: w.p.taxText}}>↑ hardest</span>
        <span style={{color: w.p.leftText}}>easiest ↓</span>
      </div>
    </Win>
  );
};

const Scenes: React.FC<{t: number; w: World}> = ({t, w}) => (
  <>
    <SceneA t={t} w={w} />
    <SceneB t={t} w={w} />
  </>
);

export const SHORT4: ShortDef = {
  comp: 'PayRanked-Short4-Earn',
  cut,
  tokens,
  hold: 1.8,
  closing: ['What would', 'your city need?'],
  source: 'Metro median rent · Labor Dept center daycare prices · rent + daycare = 50% of pre-tax pay',
  sfx: [
    {at: 0.02, sfx: 'whoosh-soft-1', gain: 0.25},
    {at: T.rent - 0.1, sfx: 'slide-1', gain: 0.25},
    {at: T.half, sfx: 'pop-1', gain: 0.28},
    {at: B0, sfx: 'whoosh-soft-2', gain: 0.25},
    ...ROWS.map((r, i) => ({at: r.fig, sfx: (i === 0 ? 'impact-soft-2' : i === 9 ? 'chime-success-1' : (['tap-1', 'tap-2'] as const)[i % 2]), gain: i === 0 || i === 9 ? 0.38 : 0.22} as const)),
    {at: cut.total + 0.25, sfx: 'pop-1', gain: 0.3},
  ],
  Scenes,
};
