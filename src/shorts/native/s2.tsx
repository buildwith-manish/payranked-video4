/**
 * Short 2, "Cheapest daycare, 5th worst": Houston has the cheapest daycare of the ten and still ranks 5th worst on money left, because
 * young families earn the least there; and a toddler barely helps (it saves $65, the least), so Houston drops to 3rd worst.
 * Voice: p1-16, p1-17 (cut before the break-even line), p2-06 ("Why? ... lowest here."), p3-01 (two pieces). About 36 s.
 *
 *   A  0 .. 5 s     ten daycare bars, priciest at the top; the shortest one has no name, just "?"
 *   B  5 .. 17 s    #5 Houston: $1,784 (cheapest of 10), a 10-slot rank strip lights slot 5, left $1,237
 *   C  17 .. 21 s   "Why?": typical young-family income, ten bars (no figures), Houston the shortest
 *   D  21 .. 31 s   "relatively worse": toddler instead of infant, monthly saving per city, Houston $65 at the bottom
 *   E  31 .. end    worst-on-money-left ladder: Houston climbs from 5th to 3rd worst, Chicago drops to 5th
 */
import React from 'react';
import {rgba, type World} from '../../redesign/tokens';
import {captionTokens, makeCut} from './cut';
import {CITIES, TODDLER_SAVING, cityOf, impliedIncome, short} from './data';
import type {ShortDef} from './Shell';
import {CW, Eyebrow, Headline, Hero, Pill, W, Win, X0, abs, face, glass, k, land, pulse, roll, usd} from './ui';

const HOU = cityOf('Houston');

export const cut = makeCut([
  {line: 'p1-16', from: 0, to: 4.95, gap: 0, says: 'This city has the cheapest daycare of all 10. Where do you think it lands on money left?'},
  {line: 'p1-17', from: 0, to: 11.2, gap: 0.35, says: 'Number 5: Houston. Cheapest daycare of the 10 — $1,784. Still 5th worst. Left: $1,237.'},
  {line: 'p2-06', from: 8.6, to: 12.4, gap: 0.3, says: 'Why? Incomes for young families are also the lowest here.'},
  {line: 'p3-01', from: 0, to: 10.3, gap: 0.4, says: "But here's the part that surprised me: Houston actually gets RELATIVELY WORSE. It only saves $65 a month moving from infant to toddler — the smallest saving of the 10"},
  {line: 'p3-01', from: 15.55, to: 20.38, gap: 0.3, says: 'Houston drops from 5th-worst to 3rd-worst, even though its own number went up.'},
]);

export const T = {
  cheapest: cut.at('p1-16', 'cheapest'),
  ten: cut.at('p1-16', 'ten'),
  where: cut.toS('p1-16', 2.75),
  moneyLeft: cut.at('p1-16', 'money'),
  houston: cut.at('p1-17', 'houston'),
  cheap2: cut.at('p1-17', 'cheapest'),
  fig: cut.at('p1-17', 'one', 1),
  still: cut.at('p1-17', 'still'),
  fifth: cut.at('p1-17', 'fifth'),
  left: cut.at('p1-17', 'left'),
  leftFig: cut.at('p1-17', 'one', 2),
  why: cut.at('p2-06', 'why'),
  incomes: cut.at('p2-06', 'incomes'),
  lowest: cut.at('p2-06', 'lowest'),
  but: cut.startOf(3),
  relatively: cut.at('p3-01', 'relatively'),
  only: cut.at('p3-01', 'only'),
  s65: cut.at('p3-01', 'sixty'),
  infant: cut.at('p3-01', 'infant'),
  toddler: cut.at('p3-01', 'toddler'),
  smallest: cut.at('p3-01', 'smallest'),
  drops: cut.at('p3-01', 'drops'),
  fifth2: cut.at('p3-01', 'fifth'),
  third: cut.at('p3-01', 'third'),
  even: cut.at('p3-01', 'even'),
};
const B0 = cut.startOf(1), C0 = cut.startOf(2), D0 = cut.startOf(3), E0 = cut.startOf(4);

const tokens = captionTokens(cut, [
  [0, 'This city has the cheapest daycare|day of all 10.|ten/ Where|2.75 do|3.05 you think it lands on money left?|left/'],
  [1, 'Number 5:|five Houston./ Cheapest daycare|day of the 10_—|ten $1,784.|one/ Still 5th|fifth worst./ Left: $1,237.|one/'],
  [2, 'Why?/ Incomes for young families are also the lowest here./'],
  [3, "But here's the part that surprised me:|me/ Houston actually gets|get RELATIVELY|relatively WORSE.|worse/ It|the only saves|save $65|sixty a month/ moving from infant to|the toddler_—|toddler/ the smallest saving of the 10.|ten/"],
  [4, 'Houston drops from 5th-worst|fifth to|17.5 3rd-worst,|third/ even though|18.75 its|18.91 own number went|19.7 up.|19.93/'],
]);

// ---------------------------------------------------------------------------------------------------------------------------
/** Ten horizontal bars, one per city, sorted, the highlighted row last. Rows at y top..top+10*pitch. */
const Bars: React.FC<{w: World; t: number; at: number; rows: Array<{name: string; v: number; hi?: boolean; label?: string}>; top: number; pitch: number; color: string; hiColor: string; showValue?: boolean; hideHiName?: number}> = ({w, t, at, rows, top, pitch, color, hiColor, showValue = true, hideHiName}) => {
  const f = face(w);
  const max = Math.max(...rows.map((r) => r.v));
  const nameW = 300, barX = X0 + nameW + 16, barMax = CW - nameW - 16 - (showValue ? 170 : 10);
  return (
    <>
      {rows.map((r, i) => {
        const a = k(t, at + i * 0.06, 0.5);
        const len = (r.v / max) * barMax * a;
        const c = r.hi ? hiColor : color;
        const hideName = r.hi && hideHiName !== undefined && t < hideHiName;
        return (
          <React.Fragment key={r.name}>
            <div style={abs({left: X0, width: nameW, top: top + i * pitch, height: pitch - 18, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontFamily: f.text, fontWeight: 700, fontSize: 40, color: r.hi ? w.p.ink : w.p.ink2, opacity: a, whiteSpace: 'nowrap'})}>{hideName ? '???' : r.name}</div>
            <div style={abs({left: barX, top: top + i * pitch, width: len, height: pitch - 18, borderRadius: 14, background: r.hi ? c : rgba(c, 0.55), boxShadow: r.hi ? `0 0 30px ${rgba(c, 0.6)}` : 'none'})} />
            {showValue ? <div style={abs({left: barX + len + 14, top: top + i * pitch, height: pitch - 18, display: 'flex', alignItems: 'center', fontFamily: f.display, fontWeight: 700, fontSize: 40, color: r.hi ? w.p.ink : w.p.ink2, fontVariantNumeric: 'tabular-nums', opacity: a})}>{r.label ?? usd(r.v)}</div> : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

const SceneA: React.FC<{t: number; w: World}> = ({t, w}) => {
  const rows = [...CITIES].sort((a, b) => b.daycare - a.daycare).map((c) => ({name: short(c.city).replace('Washington DC', 'Wash. DC'), v: c.daycare, hi: c.city === 'Houston'}));
  return (
    <Win t={t} from={0} to={B0 - 0.2}>
      <Eyebrow w={w} t={t} at={0} top={250}>Daycare · 2 kids · per month</Eyebrow>
      <Bars w={w} t={t} at={0.05} rows={rows} top={330} pitch={78} color={w.p.daycare} hiColor={w.p.left} hideHiName={99} />
      <div style={abs({left: 0, width: W, top: 1135, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.where} color={w.p.left} size={54}>Money left: where does it land?</Pill>
      </div>
    </Win>
  );
};

const SceneB: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  return (
    <Win t={t} from={B0 - 0.15} to={C0 - 0.2}>
      <Eyebrow w={w} t={t} at={B0} top={250}>Number 5</Eyebrow>
      <Headline w={w} t={t} at={T.houston - 0.1} top={300} size={120}>Houston</Headline>
      <div style={abs({left: X0, width: CW, top: 470, height: 170, ...glass(w, w.p.daycare), display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px', opacity: k(t, T.cheap2 - 0.1)})}>
        <div style={{fontFamily: f.text, fontWeight: 700, fontSize: 44, color: w.p.ink2}}>Daycare</div>
        <div style={{fontFamily: f.display, fontWeight: 700, fontSize: 92, color: w.p.ink, fontVariantNumeric: 'tabular-nums'}}>{usd(roll(t, T.fig - 0.1, HOU.daycare))}</div>
      </div>
      <div style={abs({left: 0, width: W, top: 662, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.cheap2 + 0.2} color={w.p.left} size={44}>Cheapest of the 10</Pill>
      </div>
      {/* worst-on-money-left strip: slot 1 = least left */}
      <Eyebrow w={w} t={t} at={T.still - 0.1} top={790}>Least money left → most</Eyebrow>
      <div style={abs({left: X0, width: CW, top: 860, display: 'flex', gap: 10, opacity: k(t, T.still - 0.1)})}>
        {Array.from({length: 10}, (_, i) => {
          const me = i === 4;
          const a = me ? land(t, T.fifth) : 0;
          return (
            <div key={i} style={{flex: 1, height: 110, borderRadius: 18, background: me ? rgba(w.p.tax, 0.25 + 0.6 * Math.min(1, a)) : rgba(w.p.ink, 0.07), border: `2px solid ${me ? w.p.tax : rgba(w.p.ink, 0.14)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: f.display, fontWeight: 700, fontSize: 46, color: me ? w.p.ink : w.p.ink3, transform: `scale(${me ? 1 + 0.12 * Math.min(1, a) : 1})`}}>{i + 1}</div>
          );
        })}
      </div>
      <div style={abs({left: X0 + 4 * 98 - 40, width: 180, top: 990, textAlign: 'center', fontFamily: f.text, fontWeight: 800, fontSize: 40, color: w.p.taxText, opacity: k(t, T.fifth + 0.1)})}>5th worst</div>
      <Eyebrow w={w} t={t} at={T.left} top={1060} color={w.p.leftText}>Left after tax / month</Eyebrow>
      <Hero w={w} t={t} at={T.leftFig} text={usd(HOU.left)} top={1110} size={150} tint="left" />
    </Win>
  );
};

const SceneC: React.FC<{t: number; w: World}> = ({t, w}) => {
  const rows = [...CITIES].sort((a, b) => impliedIncome(b) - impliedIncome(a)).map((c) => ({name: short(c.city).replace('Washington DC', 'Wash. DC'), v: impliedIncome(c), hi: c.city === 'Houston'}));
  return (
    <Win t={t} from={C0 - 0.15} to={D0 - 0.2}>
      <Headline w={w} t={t} at={T.why - 0.05} top={240} size={110} color={w.p.leftText}>Why?</Headline>
      <Eyebrow w={w} t={t} at={T.incomes} top={380}>Typical young-family income</Eyebrow>
      <Bars w={w} t={t} at={T.incomes} rows={rows} top={450} pitch={76} color={w.p.ink2} hiColor={w.p.tax} showValue={false} />
      <div style={abs({left: 0, width: W, top: 1215, textAlign: 'center', opacity: k(t, T.lowest)})}>
        <Pill w={w} t={t} at={T.lowest} color={w.p.tax} size={46}>Lowest of the 10</Pill>
      </div>
    </Win>
  );
};

const SceneD: React.FC<{t: number; w: World}> = ({t, w}) => {
  const rows = TODDLER_SAVING.map((r) => ({name: short(r.city).replace('Washington DC', 'Wash. DC'), v: r.value, hi: r.city === 'Houston'}));
  const head = k(t, D0, 0.45) * (1 - k(t, T.only - 0.2, 0.4));
  return (
    <Win t={t} from={D0 - 0.15} to={E0 - 0.2}>
      {/* the headline, then the chart takes its place */}
      <div style={abs({left: X0, width: CW, top: 520, textAlign: 'center', opacity: head})}>
        <div style={{fontFamily: face(w).text, fontWeight: 700, fontSize: 44, color: w.p.ink2, letterSpacing: '0.08em'}}>HOUSTON GETS</div>
        <div style={{fontFamily: face(w).display, fontWeight: 800, fontSize: 124, lineHeight: 1.05, color: w.p.taxText, transform: `scale(${1 + 0.06 * pulse(t, T.relatively, 0.5)})`, opacity: k(t, T.relatively - 0.1, 0.3)}}>RELATIVELY<br />WORSE</div>
      </div>
      {t > T.only - 0.4 ? (
        <>
          <Eyebrow w={w} t={t} at={T.only - 0.2} top={250}>Toddler instead of infant</Eyebrow>
          <Eyebrow w={w} t={t} at={T.only} top={305} size={36}>Saving per month</Eyebrow>
          <Bars w={w} t={t} at={T.infant} rows={rows} top={380} pitch={78} color={w.p.left} hiColor={w.p.tax} />
          <div style={abs({left: 0, width: W, top: 1185, textAlign: 'center'})}>
            <Pill w={w} t={t} at={T.smallest} color={w.p.tax} size={46}>Smallest saving of the 10</Pill>
          </div>
        </>
      ) : null}
    </Win>
  );
};

const BEFORE = ['Washington', 'New York', 'Chicago', 'Philadelphia', 'Houston'];
const AFTER = ['Washington', 'New York', 'Houston', 'Philadelphia', 'Chicago'];
const SceneE: React.FC<{t: number; w: World}> = ({t, w}) => {
  const f = face(w);
  const m = k(t, T.third - 0.15, 0.8);
  const top = 400, pitch = 150;
  return (
    <Win t={t} from={E0 - 0.15} to={999}>
      <Eyebrow w={w} t={t} at={E0} top={250}>Worst on money left · toddler</Eyebrow>
      {Array.from({length: 5}, (_, i) => (
        <div key={i} style={abs({left: X0, top: top + i * pitch, width: 110, height: pitch - 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: f.display, fontWeight: 700, fontSize: 64, color: w.p.ink3, opacity: k(t, E0 + i * 0.05)})}>{i + 1}</div>
      ))}
      {BEFORE.map((name, i) => {
        const j = AFTER.indexOf(name);
        const y = top + (i + (j - i) * m) * pitch;
        const hou = name === 'Houston';
        const chi = name === 'Chicago';
        const c = hou ? w.p.tax : chi ? w.p.ink2 : w.p.ink3;
        return (
          <div key={name} style={abs({left: X0 + 130, width: CW - 130, top: y, height: pitch - 22, ...glass(w, hou ? w.p.tax : undefined), display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', zIndex: hou ? 2 : 1, opacity: k(t, E0 + 0.1 + i * 0.06), transform: hou ? `scale(${1 + 0.05 * Math.sin(Math.PI * m)})` : undefined})}>
            <span style={{fontFamily: f.display, fontWeight: 700, fontSize: 60, color: hou ? w.p.ink : rgba(w.p.ink, 0.8)}}>{name}</span>
            {hou ? <span style={{fontFamily: f.text, fontWeight: 800, fontSize: 40, color: w.p.taxText}}>{m < 0.5 ? '5th worst' : '3rd worst ↑'}</span> : chi ? <span style={{fontFamily: f.text, fontWeight: 700, fontSize: 36, color: c, opacity: m}}>↓</span> : null}
          </div>
        );
      })}
      <div style={abs({left: 0, width: W, top: 1180, textAlign: 'center'})}>
        <Pill w={w} t={t} at={T.even} color={w.p.left} size={42}>…even though its own number went up</Pill>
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
    <SceneE t={t} w={w} />
  </>
);

export const SHORT2: ShortDef = {
  comp: 'PayRanked-Short2-Houston',
  cut,
  tokens,
  hold: 1.8,
  closing: ['So what actually', 'helps families?'],
  source: 'Labor Dept daycare prices · Census income · metro rent · after federal tax, 2026 rules',
  sfx: [
    {at: 0.02, sfx: 'whoosh-soft-1', gain: 0.25},
    {at: T.cheapest, sfx: 'pop-1', gain: 0.25},
    {at: T.where, sfx: 'pop-2', gain: 0.3},
    {at: B0 - 0.15, sfx: 'whoosh-soft-2', gain: 0.25},
    {at: T.fig, sfx: 'number-tick-1', gain: 0.25},
    {at: T.fifth, sfx: 'soft-warn-1', gain: 0.3},
    {at: T.leftFig, sfx: 'impact-soft-2', gain: 0.4},
    {at: C0 - 0.15, sfx: 'whoosh-soft-3', gain: 0.25},
    {at: T.lowest, sfx: 'fall-1', gain: 0.3},
    {at: T.relatively, sfx: 'impact-soft-3', gain: 0.4},
    {at: T.only - 0.2, sfx: 'swipe-1', gain: 0.25},
    {at: T.smallest, sfx: 'soft-warn-2', gain: 0.28},
    {at: E0 - 0.15, sfx: 'whoosh-soft-1', gain: 0.25},
    {at: T.third - 0.15, sfx: 'slide-1', gain: 0.35},
    {at: cut.total + 0.25, sfx: 'pop-1', gain: 0.3},
  ],
  Scenes,
};
