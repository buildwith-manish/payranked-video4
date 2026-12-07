// home-care-dc (9.5 s, restyled per docs/countdown-world/downstream-restyle-notes.md §2):
// ten key-lit green columns in home-care order on ONE after-tax scale (max Atlanta $2,305). Washington grows $316 -> $895
// (hero, column height and column-top tag share kit rollValueAt) and stays shortest; on "better than $316" dashed infant-
// centre ticks appear on the SAME scale for all ten — including Los Angeles, which honestly DROPS $1,393 -> $1,271 (-$122).
import React from 'react';
import {buildRollSegments, cameraTransform, rollValueAt, type CameraState} from 'ios-motion-kit';
import table from '../../../data/final_table.json';
import {smoothSpring} from '../countdown/choreo';
import {usd} from '../countdown/data';
import {LitRollNumber} from '../countdown/LitRollNumber';
import {opaqueLitSurface} from '../countdown/materials';
import {compareChrome} from '../countdown/RankTable';
import {Backdrop} from '../pieces';
import type {RedesignScene} from '../scene';
import {mixHex, rgba, makeWorld, settle} from '../tokens';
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
  const tStill = said('home-care-dc', 0, L, 'Still only');
  const tBetter = said('home-care-dc', 0, L, 'better than $316');
  const tLast = said('home-care-dc', 0, L, 'still dead last');
  const rollDur = 0.9;
  const segs = buildRollSegments({from: dc.infant, to: dc.home, start: tStill, duration: rollDur});
  const dcVal = rollValueAt(local, segs);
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
  const yb = px(812);
  const maxColH = px(348);
  const u = maxColH / MAX;
  const colBox = {x: xL, y: yb - maxColH - px(42), width: span, height: maxColH + px(42) + px(96)};

  const calls = [
    {at: 0.25, text: `Home care after tax · shortest to tallest on one scale (max ${usd(MAX)})`},
    {at: tStill, text: `Washington grows ${usd(dc.infant)} → ${usd(dc.home)} on the same dollar scale`},
    {at: tBetter, text: `Better than $316 (+$579) · dashed = infant centre (LA slips −$122)`},
    {at: tLast, text: `Still dead last: ${usd(dc.home)} in Washington vs ${usd(la.home)} in Los Angeles`},
  ];
  const active = [...calls].reverse().find((c) => local >= c.at - 0.08) ?? calls[0];
  const calloutIn = smoothSpring(local, Math.max(0, active.at - 0.05), 0.5);
  const heroSize = px(140);

  return (
    <Backdrop w={w}>
      <div data-safe="brand" style={{...ch.brand, opacity: enter}}>PayRanked</div>
      <div data-safe="title" style={{...ch.title, opacity: enter}}>Money left with home care</div>
      <div data-safe="location" style={{...ch.location, opacity: enter}}>
        {local >= tBetter - 0.1
          ? 'After tax · one scale (max $2,305) · dashed tick = infant-centre left'
          : 'After tax · ten cities, shortest first · Washington starts from its infant $316'}
      </div>

      {/* Hero + captions sit over the short left columns; tallest columns (top 464 dpx) stay on the right below y=412. */}
      <div
        data-safe="hero-left"
        data-qa-role="hero"
        style={{position: 'absolute', left: w.safe.left + px(4), top: px(224), fontSize: heroSize, lineHeight: `${heroSize * 1.12}px`, opacity: heroIn}}
      >
        <div style={{transform: `scale(${r3(0.94 + 0.06 * landClamped)})`, transformOrigin: '0% 50%'}}>
          <LitRollNumber w={w} value={dc.home} from={dc.infant} at={tStill} duration={rollDur} prefix="$" fontSize={heroSize} color={p.left} sweep={land.sweep} />
        </div>
      </div>
      <div data-safe="hero-caption" style={{position: 'absolute', left: w.safe.left + px(6), top: px(406), ...w.ts.label, fontSize: px(28), lineHeight: 1.15, color: p.ink2, whiteSpace: 'nowrap', opacity: heroIn}}>
        left a month in Washington · home care, after tax
      </div>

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
                    opacity: isDc ? 1 : 0.86,
                  }}
                />
                {wasK > 0.01 ? (
                  <div aria-hidden style={{position: 'absolute', left: cx - bw / 2 - px(5), top: wasY, width: bw + px(10), height: 0, borderTop: `${px(2)}px dashed ${rgba(p.ink, (isLa ? 0.9 : 0.62) * wasK)}`}} />
                ) : null}
                <div
                  style={{
                    position: 'absolute', left: cx - pitch / 2, top: colTop - px(8), width: pitch, textAlign: 'center', transform: 'translateY(-100%)',
                    ...w.ts.label, fontSize: px(28), lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
                    color: isDc ? p.leftText : p.ink2, opacity: a * (isDc ? heroIn : 1),
                  }}
                >
                  {usd(val)}
                </div>
                <div
                  style={{
                    position: 'absolute', left: cx - pitch / 2, top: yb - colBox.y + px(22) + (i % 2) * px(36), width: pitch, textAlign: 'center',
                    ...w.ts.label, fontSize: px(28), lineHeight: 1.1, whiteSpace: 'nowrap',
                    color: isDc ? p.ink : isLa ? mixHex(p.ink2, p.ink, wasK * 0.7) : p.ink2, opacity: a,
                  }}
                >
                  {r.city}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div
        key={active.at}
        data-safe="callout"
        data-qa-role="support"
        style={{...ch.callout, opacity: calloutIn, transform: `translateY(calc(-50% + ${(1 - calloutIn) * px(10)}px))`}}
      >
        {active.text}
      </div>
    </Backdrop>
  );
};
