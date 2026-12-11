/**
 * Short 5, "FSA or the credit?": a Dependent Care FSA (up to $7,500 pre-tax) eats into the child care tax credit; for this family the
 * credit wins by $626; a three-step rule of thumb. Voice: p3-05 .. p3-09, whole lines. About 37.5 s.
 *
 *   A  0 .. 8 s     one real lever: the Dependent Care FSA card, $7,500 pre-tax, "if your employer offers it"
 *   B  8 .. 13.5 s  the catch: the FSA disc slides into the tax-credit disc and the credit shrinks
 *   C  13.5 .. 25 s for this family: FSA saves $1,474, credit saves $2,100; the credit wins by $626
 *   D  25 .. end    the rule of thumb in three rows; "General information. Not tax advice."
 */
import React from 'react';
import {rgba, type World} from '../../redesign/tokens';
import {captionTokens, makeCut} from './cut';
import {HELP} from './data';
import type {ShortDef} from './Shell';
import {CW, Eyebrow, Headline, Hero, Pill, W, Win, X0, abs, face, glass, k, land, roll, usd} from './ui';

export const cut = makeCut([
  {line: 'p3-05', from: 0, to: 7.73, gap: 0, says: 'One real lever: a Dependent Care FSA. Up to $7,500 pre-tax, if your employer offers it.'},
  {line: 'p3-06', from: 0, to: 5.0, gap: 0.3, says: "But there's a catch. Put money in the FSA, and it eats into a separate tax credit."},
  {line: 'p3-07', from: 0, to: 11.05, gap: 0.3, says: 'For this family: FSA saves $1,474. The credit alone saves $2,100. The credit wins here — by $626.'},
  {line: 'p3-08', from: 0, to: 10.5, gap: 0.35, says: 'No FSA at work? Take the credit. FSA available and your tax is near zero already? FSA still saves you payroll tax. Otherwise — do the math, or ask a tax pro.'},
  {line: 'p3-09', from: 0, to: 2.25, gap: 0.3, says: 'General information. Not tax advice.'},
]);

export const T = {
  lever: cut.toS('p3-05', 0.44),
  fsa: cut.at('p3-05', 'dependent'),
  s7500: cut.at('p3-05', 'seven'),
  pretax: cut.at('p3-05', 'pretax'),
  employer: cut.at('p3-05', 'employer'),
  catch: cut.at('p3-06', 'cat'),
  put: cut.at('p3-06', 'put'),
  eats: cut.at('p3-06', 'eats'),
  credit0: cut.at('p3-06', 'credit'),
  family: cut.at('p3-07', 'family'),
  fsaSaves: cut.at('p3-07', 'one'),
  credit: cut.at('p3-07', 'credit'),
  creditFig: cut.at('p3-07', 'two'),
  wins: cut.at('p3-07', 'wins'),
  by: cut.at('p3-07', 'six', 2),
  no: cut.toS('p3-08', 0.03),
  take: cut.at('p3-08', 'take'),
  available: cut.at('p3-08', 'available'),
  still: cut.at('p3-08', 'still'),
  otherwise: cut.at('p3-08', 'otherwise'),
  math: cut.at('p3-08', 'math'),
  general: cut.startOf(4),
};
const B0 = cut.startOf(1), C0 = cut.startOf(2), D0 = cut.startOf(3);

const tokens = captionTokens(cut, [
  [0, 'One real lever:|love a|the Dependent Care FSA.|2.6/ Up|any to|of $7,500|seven pre-tax,|pretax/ if your employer offers it./'],
  [1, "But there's|there a catch.|cat/ Put money in the FSA,|f/ and it eats into a separate tax credit./"],
  [2, 'For this family:|family/ FSA|essay saves $1,474.|one/ The credit alone saves|5.45 $2,100.|two/ The credit wins here_—|here/ by $626.|six/'],
  [3, 'No|know FSA|0.25 at|0.5 work?|work/ Take the credit./ FSA|2.35 available and|3.38 your tax|taxes is|3.9 near|4.0 zero|4.32 already?|already/ FSA|5.58 still saves you payroll tax./ Otherwise_—|otherwise do the math,|math/ or ask a tax pro.|break/'],
  [4, 'General information./ Not tax advice./'],
]);

// ---------------------------------------------------------------------------------------------------------------------------
const SceneA: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  return (
    <Win t={t} from={0} to={B0 - 0.2}>
      <Eyebrow w={w} t={t} at={0} top={260}>One real lever</Eyebrow>
      <div style={abs({left: X0 + 30, width: CW - 60, top: 340, height: 720, ...glass(w, w.p.left, 0.15), opacity: k(t, 0.05, 0.45), transform: `translateY(${(1 - k(t, 0.05, 0.45)) * 40}px)`})}>
        <div style={abs({left: 0, width: CW - 60, top: 60, textAlign: 'center', fontFamily: f.text, fontWeight: 700, fontSize: 44, color: w.p.ink2, letterSpacing: '0.06em', opacity: k(t, T.fsa - 0.2)})}>DEPENDENT CARE</div>
        <div style={abs({left: 0, width: CW - 60, top: 115, textAlign: 'center', fontFamily: f.display, fontWeight: 800, fontSize: 170, lineHeight: 1, color: w.p.ink, opacity: k(t, T.fsa)})}>FSA</div>
        <div style={abs({left: 0, width: CW - 60, top: 330, textAlign: 'center', fontFamily: f.text, fontWeight: 700, fontSize: 40, color: w.p.ink2, opacity: k(t, T.s7500 - 0.3)})}>UP TO</div>
      </div>
      <Hero w={w} t={t} at={T.s7500} text={usd(HELP.fsaLimit)} top={720} size={180} tint="left" />
      <div style={abs({left: 0, width: W, top: 920, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.pretax} color={w.p.left} size={48}>pre-tax, per year</Pill>
      </div>
      <div style={abs({left: 0, width: W, top: 1110, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.employer} color={w.p.ink2} size={44}>if your employer offers it</Pill>
      </div>
    </Win>
  );
};

const SceneB: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const slide = k(t, T.put, 0.9);
  const eat = k(t, T.eats - 0.1, 0.7);
  const R = 220;
  const disc = (cx: number, r: number, color: string, label: string, sub: string, op = 1) => (
    <div style={abs({left: cx - r, top: 760 - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${rgba(color, 0.85)}, ${rgba(color, 0.4)})`, border: `2px solid ${rgba(color, 0.9)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: op, boxShadow: `0 0 50px ${rgba(color, 0.35)}`})}>
      <div style={{fontFamily: f.display, fontWeight: 800, fontSize: 64, color: w.p.deep}}>{label}</div>
      <div style={{fontFamily: f.text, fontWeight: 700, fontSize: 34, color: rgba(w.p.deep, 0.8)}}>{sub}</div>
    </div>
  );
  return (
    <Win t={t} from={B0 - 0.15} to={C0 - 0.2}>
      <Headline w={w} t={t} at={B0} top={270} size={104}>But there’s</Headline>
      <Headline w={w} t={t} at={T.catch} top={385} size={104} color={w.p.taxText}>a catch</Headline>
      {disc(W / 2 + 190, R * (1 - 0.35 * eat), w.p.left, 'Credit', 'tax credit', k(t, B0 + 0.2))}
      {disc(W / 2 - 330 + 250 * slide, R * 0.72, w.p.daycare, 'FSA', 'pre-tax', k(t, T.put - 0.2))}
      <div style={abs({left: 0, width: W, top: 1050, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.eats} color={w.p.tax} size={48}>it eats into the credit</Pill>
      </div>
    </Win>
  );
};

const SceneC: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const base = 1120, max = 560, cw = 340;
  const max$ = HELP.credit.value;
  const col = (x: number, label: string, v: number, at: number, color: string) => {
    const h = (v / max$) * max * k(t, at - 0.1, 0.7);
    return (
      <>
        <div style={abs({left: x, top: base - h, width: cw, height: h, borderRadius: '26px 26px 10px 10px', background: `linear-gradient(${w.lit}deg, ${color}, ${rgba(color, 0.5)})`})} />
        <div style={abs({left: x, width: cw, top: base + 16, textAlign: 'center', fontFamily: f.text, fontWeight: 700, fontSize: 44, color: w.p.ink2, opacity: k(t, at - 0.3)})}>{label}</div>
        <div style={abs({left: x, width: cw, top: base - h - 100, textAlign: 'center', fontFamily: f.display, fontWeight: 700, fontSize: 80, color: w.p.ink, fontVariantNumeric: 'tabular-nums', opacity: k(t, at, 0.3)})}>{usd(roll(t, at - 0.1, v))}</div>
      </>
    );
  };
  const win = land(t, T.wins);
  return (
    <Win t={t} from={C0 - 0.15} to={D0 - 0.2}>
      <Eyebrow w={w} t={t} at={C0} top={250}>This family saves / year</Eyebrow>
      {t > T.fsaSaves - 0.6 ? col(W / 2 - 60 - cw, 'FSA', HELP.fsa.value, T.fsaSaves, w.p.daycare) : null}
      {t > T.credit - 0.4 ? col(W / 2 + 60, 'Tax credit', HELP.credit.value, T.creditFig, w.p.left) : null}
      <div style={abs({left: 0, width: W, top: 330, textAlign: 'center', opacity: Math.min(1, win)})}>
        <Pill w={w} t={t} at={T.wins} color={w.p.left} size={54}>{t < T.by - 0.05 ? 'The credit wins' : `The credit wins by ${usd(HELP.creditAdvantage)}`}</Pill>
      </div>
    </Win>
  );
};

const RULES: Array<{q: string; a: string; at: () => number; aAt: () => number}> = [
  {q: 'No FSA at work?', a: 'Take the credit', at: () => T.no, aAt: () => T.take},
  {q: 'Tax near zero already?', a: 'FSA still saves payroll tax', at: () => T.available, aAt: () => T.still},
  {q: 'Otherwise', a: 'Do the math, or ask a tax pro', at: () => T.otherwise, aAt: () => T.math},
];
const SceneD: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  return (
    <Win t={t} from={D0 - 0.15} to={999}>
      <Eyebrow w={w} t={t} at={D0} top={250}>Rule of thumb</Eyebrow>
      {RULES.map((r, i) => {
        const a = land(t, r.at() - 0.05);
        const b = k(t, r.aAt() - 0.05, 0.35);
        return (
          <div key={r.q} style={abs({left: X0, width: CW, top: 330 + i * 270, height: 240, ...glass(w, b > 0.5 ? w.p.left : undefined, 0.14), padding: '34px 44px', opacity: Math.min(1, (t - r.at() + 0.1) / 0.15), transform: `translateX(${(1 - Math.min(1, a)) * 100}px)`})}>
            <div style={{fontFamily: f.text, fontWeight: 700, fontSize: 46, color: w.p.ink2}}>{r.q}</div>
            <div style={{fontFamily: f.display, fontWeight: 700, fontSize: 62, lineHeight: 1.1, marginTop: 16, color: w.p.ink, opacity: b, transform: `translateY(${(1 - b) * 12}px)`}}>→ {r.a}</div>
          </div>
        );
      })}
      <div style={abs({left: 0, width: W, top: 1165, textAlign: 'center', fontFamily: f.text, fontWeight: 700, fontSize: 40, color: w.p.ink2, opacity: k(t, T.general)})}>General information. Not tax advice.</div>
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

export const SHORT5: ShortDef = {
  comp: 'PayRanked-Short5-FSA',
  cut,
  tokens,
  hold: 1.6,
  closing: ['FSA or credit:', 'which wins for you?'],
  source: 'Federal rules for 2026 · the Washington DC family from the video · our calculation',
  sfx: [
    {at: 0.02, sfx: 'whoosh-soft-1', gain: 0.25},
    {at: T.fsa, sfx: 'pop-1', gain: 0.28},
    {at: T.s7500, sfx: 'impact-soft-2', gain: 0.4},
    {at: B0 - 0.15, sfx: 'whoosh-soft-2', gain: 0.25},
    {at: T.catch, sfx: 'soft-warn-1', gain: 0.3},
    {at: T.put, sfx: 'slide-2', gain: 0.3},
    {at: T.eats, sfx: 'fall-1', gain: 0.3},
    {at: C0 - 0.15, sfx: 'whoosh-soft-3', gain: 0.25},
    {at: T.fsaSaves, sfx: 'rise-1', gain: 0.25},
    {at: T.creditFig, sfx: 'rise-2', gain: 0.28},
    {at: T.wins, sfx: 'chime-success-1', gain: 0.32},
    {at: D0 - 0.15, sfx: 'whoosh-soft-1', gain: 0.25},
    {at: T.take, sfx: 'tick-1', gain: 0.25}, {at: T.still, sfx: 'tick-2', gain: 0.25}, {at: T.math, sfx: 'tick-3', gain: 0.25},
    {at: cut.total + 0.25, sfx: 'pop-1', gain: 0.3},
  ],
  Scenes,
};
