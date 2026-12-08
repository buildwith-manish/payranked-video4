// home-care-dc (9.5 s, restyled per docs/countdown-world/downstream-restyle-notes.md §2):
// ten key-lit green columns in home-care order on ONE after-tax scale (max Atlanta $2,305). Washington grows $316 -> $895
// (hero, column height and column-top tag share kit rollValueAt) and stays shortest; on "better than $316" dashed infant-
// centre ticks appear on the SAME scale for all ten — including Los Angeles, which honestly DROPS $1,393 -> $1,271 (-$122).
// Text: shared system (src/redesign/typo.tsx): one Hero + Detail per spoken beat in a bottom band, plain-count number, labels on Label, shared scene exit.
import React from 'react';
import {cameraTransform, type CameraState} from 'ios-motion-kit';
import table from '../../../data/final_table.json';
import {smoothSpring} from '../countdown/choreo';
import {usd} from '../countdown/data';
import {opaqueLitSurface} from '../countdown/materials';
import {compareChrome} from '../countdown/RankTable';
import {Backdrop} from '../pieces';
import type {RedesignScene} from '../scene';
import {mixHex, rgba, makeWorld, settle} from '../tokens';
import {Detail, Hero, Label, count, roleSizes, sceneExit, stepBack} from '../typo';
import {said} from '../voice';

const L = "And it doesn't fix Washington. Still only $895 left a month — better than $316, but still dead last.";

const rows = [...table]
  .map((r) => ({city: r.city, infant: r.money_left_after_tax, home: r.money_left_home_care_after_tax}))
  .sort((a, b) => a.home - b.home);
const dc = rows[0];
const la = rows[1];
const MAX = Math.max(...rows.map((r) => r.home));
if (dc.city !== 'Washington' || Math.round(dc.home) !== 895 || Math.round(dc.infant) !== 316 || dc.home - dc.infant !== 579) {
  throw new Error('home-care-dc: Washington $316 -> $895 (+$579) drifted');
}
if (la.city !== 'Los Angeles' || la.home - la.infant !== -122 || MAX !== 2305) {
  throw new Error('home-care-dc: LA -$122 home-care drop or $2,305 max drifted');
}

const r3 = (n: number): number => Math.round(n * 1000) / 1000;

export const HomeCareDc: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p} = w;
  const px = w.px;
  const local = t - start;
  const tFix = said('home-care-dc', 0, L, "doesn't fix Washington");
  const tStill = said('home-care-dc', 0, L, 'Still only');
  const tBetter = said('home-care-dc', 0, L, 'better than $316');
  const tLast = said('home-care-dc', 0, L, 'still dead last');
  const rollDur = 0.9;
  // plain count-up (whole $5 steps), shared by the hero, the column and its tag
  const dcVal = count(local, dc.home, tStill, rollDur, 5, dc.infant);
  const landAt = tStill + rollDur;
  const land = local >= landAt ? settle(local, landAt) : {k: 0, sweep: 1};
  const landClamped = Math.max(0, Math.min(1.035, land.k));

  const ch = compareChrome(w);
  const enter = smoothSpring(local, 0.05, 0.5);
  const heroIn = smoothSpring(local, Math.max(0.1, tStill - 0.35), 0.5);
  const wasK = smoothSpring(local, tBetter - 0.05, 0.55);
  const lastK = smoothSpring(local, tLast - 0.05, 0.55);

  // One calm camera family (<=1.015); the bounded [data-safe] column box is inset 32 dpx so no corner leaves title-safe.
  const cam: CameraState = {x: 0, y: 0, scale: 1 + 0.008 * smoothSpring(local, tStill, 1.8) + 0.007 * smoothSpring(local, tLast, 1.8), rotate: 0};

  const inset = px(32);
  const xL = w.safe.left + inset;
  const xR = w.safe.left + w.safe.width - inset;
  const span = xR - xL;
  const pitch = span / rows.length;
  const bw = Math.min(px(80), pitch * 0.5);
  // chart sits higher so the bottom band can carry one Hero + Detail per beat
  const yb = px(724);
  const maxColH = px(400);
  const u = maxColH / MAX;
  const colBox = {x: xL, y: yb - maxColH - px(42), width: span, height: maxColH + px(42) + px(96)};

  const sizes = roleSizes(w);
  const labelFs = (w.ts.label as {fontSize: number}).fontSize;
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(w.H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - w.H * 0.086;
  type Beat = {at: number; hero: {text: string} | {value: number; from: number; prefix: string; color: string}; detail: string};
  const beats: Beat[] = [
    {at: tFix, hero: {text: "Doesn't fix Washington"}, detail: 'even with home care'},
    {at: tStill, hero: {value: Math.round(dc.home), from: Math.round(dc.infant), prefix: '$', color: p.leftText}, detail: 'Washington · left a month with home care'},
    {at: tBetter, hero: {text: `Better than ${usd(dc.infant)}`}, detail: `Washington was ${usd(dc.infant)} a month without home care`},
    {at: tLast, hero: {text: 'Still dead last'}, detail: `lowest of all ${rows.length} cities`},
  ];
  const exit = sceneExit(local, 9.5);

  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div data-safe="brand" style={{...ch.brand, opacity: enter}}>PayRanked</div>
      <div data-safe="title" style={{...ch.title, opacity: enter}}>Money left with home care</div>
      <div data-camera-move="home-care-push" style={{position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: cameraTransform(cam)}}>
        <div data-safe="home-columns" style={{position: 'absolute', left: colBox.x, top: colBox.y, width: colBox.width, height: colBox.height}}>
          {/* Floor line (panel-local). */}
          <div aria-hidden style={{position: 'absolute', left: -px(8), top: yb - colBox.y, width: span + px(16), height: px(2), background: `linear-gradient(90deg, ${rgba(p.ink, 0.35)}, ${rgba(p.ink, 0.16)})`}} />
          {rows.map((r, i) => {
            const isDc = i === 0;
            const isLa = i === 1;
            const a = smoothSpring(local, 0.15 + i * 0.06, 0.55);
            const val = isDc ? dcVal : r.home;
            const h = Math.max(px(6), val * u * a);
            const cx = pitch * (i + 0.5);
            const colTop = yb - colBox.y - h;
            const wasY = yb - colBox.y - r.infant * u;
            const emph = isDc ? Math.max(heroIn * 0.65, lastK) : isLa ? wasK * 0.55 : 0;
            const base = isDc ? p.left : mixHex(p.left, p.neutral, 0.5);
            const rad = Math.min(px(10), h * 0.45);
            const lit = opaqueLitSurface(w, base, rad, 0.2 + 0.3 * emph);
            return (
              <React.Fragment key={r.city}>
                <div
                  aria-hidden
                  style={{
                    position: 'absolute', left: cx - bw / 2, top: colTop, width: bw, height: h,
                    borderRadius: `${rad}px ${rad}px ${px(3)}px ${px(3)}px`,
                    background: lit.background,
                    boxShadow: isDc && landClamped > 0.2 ? `${lit.boxShadow}, 0 0 ${r3(px(26 * landClamped))}px ${rgba(p.left, 0.28 * landClamped)}` : lit.boxShadow,
                    opacity: isDc ? 1 : 0.86 - 0.56 * lastK,
                  }}
                />
                {wasK > 0.01 && isDc ? (
                  <div aria-hidden style={{position: 'absolute', left: cx - bw / 2 - px(5), top: wasY, width: bw + px(10), height: 0, borderTop: `${px(5)}px dashed ${rgba(p.ink, 0.95 * wasK)}`}} />
                ) : null}
                <div
                  style={{
                    position: 'absolute', left: cx - pitch / 2, top: colTop - px(8), width: pitch, textAlign: 'center', transform: 'translateY(-100%)',
                    ...w.ts.label, fontSize: labelFs, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
                    color: isDc ? p.leftText : p.ink2, opacity: a * (isDc ? 1 : stepBack(1 - lastK)),
                  }}
                >
                  {usd(val)}
                </div>
                <div
                  style={{
                    position: 'absolute', left: cx - pitch / 2, top: yb - colBox.y + px(22) + (i % 2) * px(36), width: pitch, textAlign: 'center',
                    ...w.ts.label, fontSize: labelFs, lineHeight: 1.1, whiteSpace: 'nowrap',
                    color: isDc ? p.ink : isLa ? mixHex(p.ink2, p.ink, wasK * 0.7) : p.ink2, opacity: a * (isDc ? 1 : stepBack(1 - lastK)),
                  }}
                >
                  {r.city}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {beats.map((b, i) => {
        const next = beats[i + 1];
        const out = next ? smoothSpring(local, next.at - 0.05, 0.18) : 0;
        if (local < b.at - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={b.at}>
            {'text' in b.hero
              ? <Hero w={w} local={local} at={b.at} out={out} text={b.hero.text} left={w.W / 2} top={heroY} color={p.ink} maxWidth={w.safe.width} lines={[b.hero.text]} safe={`hero-${i}`} />
              : <Hero w={w} local={local} at={b.at} out={out} value={b.hero.value} from={b.hero.from} prefix={b.hero.prefix} step={5} dur={rollDur} left={w.W / 2} top={heroY} color={b.hero.color} safe={`hero-${i}`} />}
            <Detail w={w} local={local} at={b.at + 0.25} out={out} left={w.W / 2} top={detailY} safe={`detail-${i}`}>{b.detail}</Detail>
          </React.Fragment>
        );
      })}
      </div>
    </Backdrop>
  );
};
