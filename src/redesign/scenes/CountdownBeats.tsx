// The three non-city scenes of the second half of Act 3: halfway, the honest flag (utility) and the guess. All draw the shared Act 3 world underneath (dimmed).
// Phrase times are ESTIMATED (src/redesign/voice.ts). Numbers: data/final_table.json.
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, FamilyMark} from '../pieces';
import {CountdownStage, ROWS} from '../act3';
import {makeWorld, mixHex, rgba, spring, type World} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const usd = (n: number): string => `$${Math.round(n).toLocaleString('en-US')}`;
const byPrice = [...table].sort((a, b) => a.rank_price_2025 - b.rank_price_2025);
const byLeft = [...table].sort((a, b) => a.rank_left_after_tax - b.rank_left_after_tax);
const cheapest = byPrice[byPrice.length - 1];
const fifth = byLeft[4];
if (cheapest.city !== 'Houston' || fifth.city !== 'Houston') throw new Error('countdown: the cheapest daycare is no longer the 5th-least money left');

const centred = (w: World, top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: w.W / 2, top, whiteSpace: 'nowrap', textAlign: 'center', ...extra});

/** Ten dots in a row, one per rank. `hi` is the highlighted index. */
const DotRow: React.FC<{w: World; y: number; caption: string; hi: number; hiColor: string; hiLabel: string; k: number; ghost?: number}> = ({w, y, caption, hi, hiColor, hiLabel, k, ghost = 0}) => {
  const {p, W} = w;
  const pitch = w.px(112);
  const d = w.px(56);
  const x0 = W / 2 - (pitch * 9) / 2;
  return (
    <>
      <div style={{...centred(w, y - w.px(70), {...w.ts.label, lineHeight: 1.1, color: p.ink2, opacity: k * (1 - 0.7 * ghost)})}}>{caption}</div>
      {Array.from({length: 10}, (_, i) => {
        const on = i === hi;
        const kk = Math.min(1, Math.max(0, k * 1.6 - i * 0.06));
        return <div key={i} style={{position: 'absolute', left: x0 + i * pitch - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', opacity: kk * (on ? 1 : 0.55) * (1 - 0.7 * ghost), transform: `scale(${0.7 + 0.3 * kk})`, background: on ? `radial-gradient(circle at 30% 25%, ${mixHex(hiColor, p.ink, 0.35)}, ${hiColor} 50%, ${mixHex(hiColor, p.deep, 0.4)})` : `radial-gradient(circle at 30% 25%, ${mixHex(p.ink2, p.ink, 0.3)}, ${p.ink2} 55%, ${mixHex(p.ink2, p.deep, 0.5)})`}} />;
      })}
      <div data-safe="dot-label" style={{...centred(w, y + w.px(70), {...w.ts.label, lineHeight: 1.1, color: hiColor, opacity: k * (1 - ghost), transform: `translateX(calc(-50% + ${(hi - 4.5) * pitch}px))`})}}>{hiLabel}</div>
    </>
  );
};

const L19 = "Halfway. Here's what surprised me most: the cheapest daycare on this entire list is in the city with the 5th-least money left.";

export const CountdownHalfway: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, H} = w;
  const k = H / 2160;
  const local = t - start;
  const tHalf = said('countdown-halfway', 0, L19, 'Halfway');
  const tCheap = said('countdown-halfway', 0, L19, 'the cheapest daycare');
  const tFifth = said('countdown-halfway', 0, L19, 'the 5th-least');
  const a = spring(local, tHalf, 0.6) * (1 - spring(local, tCheap - 0.3, 0.5));
  const rowA = spring(local, tCheap + 0.2, 0.7);
  const rowB = spring(local, tFifth + 0.1, 0.7);
  return (
    <Backdrop w={w}>
      <CountdownStage w={w} t={t} dim={1} />
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div data-safe="halfway" style={centred(w, H * 0.3, {transform: `translate(-50%, -50%) translateY(${(1 - a) * 40 * k}px)`, ...w.ts.hero(1), opacity: a})}>Halfway</div>
      <div data-safe="surprise" style={centred(w, H * 0.17, {transform: 'translate(-50%, -50%)', ...w.ts.headline, lineHeight: 1.1, opacity: spring(local, tCheap - 0.2, 0.6)})}>What surprised me most</div>
      <DotRow w={w} y={H * 0.5} caption="Daycare price, priciest to cheapest" hi={cheapest.rank_price_2025 - 1} hiColor={p.daycare} hiLabel="cheapest" k={rowA} />
      <DotRow w={w} y={H * 0.76} caption="Money left, least to most" hi={fifth.rank_left_after_tax - 1} hiColor={p.left} hiLabel="5th least" k={rowB} />
    </Backdrop>
  );
};

const L = "One honest flag: in five of these cities, the math shows negative federal tax. That's not an error — the child tax credit exceeds what's owed, so part of it comes back as a refund.";
const negative = table.filter((r) => r.fed_tax_annual < 0).sort((a, b) => a.fed_tax_annual - b.fed_tax_annual);

export const CountdownFlag: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  if (negative.length !== 5) throw new Error(`countdown-flag: data shows ${negative.length} cities with negative federal tax, the script says five`);
  const tFlag = said('countdown-flag', 0, L, 'One honest flag');
  const tFive = said('countdown-flag', 0, L, 'in five of these');
  const tErr = said('countdown-flag', 0, L, "That's not an error");
  const tCredit = said('countdown-flag', 0, L, 'the child tax credit');
  const card = spring(local, tFlag, 0.8);
  const five = spring(local, tFive, 0.6);
  const why = spring(local, tCredit, 0.6);
  const rowH = w.px(70);
  return (
    <Backdrop w={w}>
      <CountdownStage w={w} t={t} dim={1} />
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      {/* utility panel (glass allowed): the flag, the five cities, the reason */}
      <div style={{position: 'absolute', left: W / 2 - w.px(560), width: w.px(1120), top: H * 0.15, height: H * 0.72, borderRadius: w.px(40), opacity: card, transform: `translateY(${(1 - card) * w.px(40)}px) scale(${1 + 0.022 * spring(local, tFlag + 0.9, 3.2)})`, background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.6)}, ${rgba(p.base, 0.4)})`, border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.16)}`, boxShadow: `0 ${w.px(30)}px ${w.px(70)}px ${rgba(p.deep, 0.6)}`, backdropFilter: `blur(${w.px(20)}px)`}}>
        <div data-safe="flag-title" style={{position: 'absolute', left: 0, right: 0, top: w.px(34), textAlign: 'center', ...w.ts.headline, lineHeight: 1.1}}>One honest flag</div>
        <div data-safe="flag-five" style={{position: 'absolute', left: 0, right: 0, top: w.px(118), textAlign: 'center', ...w.ts.label, lineHeight: 1.2, color: p.ink2, opacity: five}}>{`${negative.length} of 10 cities show negative federal tax`}</div>
        {negative.map((r, i) => {
          const kk = spring(local, tFive + 0.3 + i * 0.12, 0.5);
          // the size of each hole, then the part that comes back: two moves per row, one on the list, one on the credit
          const fill = spring(local, tFive + 1.5 + i * 0.14, 0.7);
          const back = spring(local, tCredit + 0.8 + i * 0.55, 0.5) * (1 - spring(local, tCredit + 1.5 + i * 0.55, 0.55));
          const mag = -r.fed_tax_annual / Math.max(...negative.map((o) => -o.fed_tax_annual));
          return (
            <div key={r.city} data-safe={`neg-${i}`} style={{position: 'absolute', left: w.px(120), right: w.px(120), top: w.px(190) + i * rowH, height: rowH, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: kk, transform: `translateY(${(1 - kk) * 20 * k}px) translateX(${-back * w.px(14)}px)`, ...w.ts.label, lineHeight: 1.1, color: p.ink}}>
              <span style={{width: w.px(300)}}>{r.city}</span>
              <div style={{position: 'absolute', left: w.px(310), width: w.px(260), height: rowH * 0.34, borderRadius: w.px(6), overflow: 'hidden'}}>
                <div style={{width: w.px(260) * mag * fill * (1 - 0.62 * back), height: '100%', borderRadius: w.px(6), background: `linear-gradient(${w.lit}deg, ${p.tax}, ${rgba(p.tax, 0.55)})`, boxShadow: `0 0 ${w.px(18)}px ${rgba(p.tax, 0.5)}`}} />
              </div>
              <span style={{...w.ts.figure, fontSize: (w.ts.label as {fontSize: number}).fontSize, color: p.taxText}}>{`−${usd(-r.fed_tax_annual)} a year`}</span>
            </div>
          );
        })}
        <div data-safe="flag-why" style={{position: 'absolute', left: w.px(90), right: w.px(90), top: w.px(190) + 5 * rowH + w.px(36), textAlign: 'center', ...w.ts.label, lineHeight: 1.3, color: p.ink, opacity: Math.max(why, 0.0) }}>
          <span style={{opacity: spring(local, tErr, 0.5)}}>Not an error: </span>the child tax credit is bigger than the tax owed, so part of it comes back as a refund.
        </div>
      </div>
    </Backdrop>
  );
};

const LG = 'Think about what you guessed at the start.';

export const CountdownGuess: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const ask = spring(local, 0.1, 0.5);
  const list = spring(local, said('countdown-guess', 0, LG, 'at the start') - 0.4, 0.5);
  const ranking = [...ROWS].sort((a, b) => b.rank - a.rank); // 10 first, as counted down; #1 stays hidden until the next scene
  const rowH = w.px(68);
  return (
    <Backdrop w={w}>
      <CountdownStage w={w} t={t} dim={1} />
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={0.1} size={w.px(26)} /></div>
      <div data-safe="guess" style={centred(w, H * 0.13, {transform: 'translate(-50%, -50%)', ...w.ts.headline, lineHeight: 1.1, opacity: ask})}>What did you guess?</div>
      {ranking.map((r, i) => {
        const kk = spring(local, 0.5 + i * 0.07, 0.4) * list;
        const hidden = r.rank === 1;
        return (
          <div key={r.city} data-safe={`rank-${r.rank}`} style={{position: 'absolute', left: W / 2 - w.px(400), width: w.px(800), top: H * 0.2 + i * rowH, height: rowH, display: 'flex', alignItems: 'center', gap: w.px(24), opacity: kk, ...w.ts.label, lineHeight: 1.1}}>
            <span style={{width: w.px(80), color: p.ink2}}>{`#${r.rank}`}</span>
            <span style={{flex: 1, color: hidden ? p.ink2 : p.ink}}>{hidden ? '?' : r.city}</span>
            <span style={{...w.ts.figure, fontSize: (w.ts.label as {fontSize: number}).fontSize, color: hidden ? p.ink2 : p.leftText}}>{hidden ? '—' : usd(r.left)}</span>
          </div>
        );
      })}
    </Backdrop>
  );
};
