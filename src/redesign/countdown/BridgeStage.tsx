// In-world interludes (intro, tease, halfway, honest flag, guess): same monolith slot, figure column, bottom callout line
// and key light as CityStage, driven by measured bridge VO anchors in schedule.ts. NO extra glass/backdrop-filter here (the
// persistent rail is the only card on bridge frames) and NO un-spoken spoilers: intro's "two cities" and tease's unnamed
// cheapest-daycare city never put a dollar value or green bar on screen before their rank scenes speak them.
import React from 'react';
import type {CSSProperties} from 'react';
import {cameraTransform, scaleStyle, type CameraState} from 'ios-motion-kit';
import {mixHex, rgba, type World} from '../tokens';
import {smoothSpring, type LandingPulse} from './choreo';
import {COUNTDOWN_CITIES as CITIES, usd, type CountdownCity} from './data';
import {mixShares, sliceRectsFromShares, type SlabShares, type StageLayout} from './layout';
import {LitRollNumber} from './LitRollNumber';
import {DeltaTag, bandColor, bandTextColor, opaqueLitSurface} from './materials';
import {
  FLAG,
  GUESS,
  HALFWAY,
  INTRO,
  MIAMI_CARE_PCT_OF_RENT,
  NEGATIVE_FED,
  TEASE,
  WORLD_ANCHORS,
  type AnyBridge,
  type BridgeId,
} from './schedule';

const r3 = (n: number): number => Math.round(n * 1000) / 1000;
const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

export interface BridgeStageProps {
  w: World;
  lay: StageLayout;
  id: BridgeId;
  bridge: AnyBridge;
  /** Absolute film seconds. */
  t: number;
  /** Absolute time this bridge takes over the monolith stage (>= prior core landing). */
  enterAt: number;
  cam: CameraState;
  /** Previous city's shares to morph out of on entrance (null before #10 / after a settled ghost). */
  morphFrom?: SlabShares | null;
}

interface HeaderCopy {
  title: string;
  location: string;
}

interface BeatCopy {
  at: number;
  text: string;
}

const activeBeat = (beats: readonly BeatCopy[], local: number): BeatCopy | null => {
  let cur: BeatCopy | null = null;
  for (const b of beats) if (local >= b.at - 0.06) cur = b;
  return cur;
};

const pulseFor = (local: number, rollStart: number, rollDuration: number): LandingPulse => {
  const landAt = rollStart + rollDuration;
  const k = smoothSpring(local, landAt, 0.45);
  const dt = local - landAt;
  const pop = dt > 0 && dt < 0.9 ? Math.sin(Math.PI * clamp01(dt / 0.9)) * 0.025 : 0;
  const rolling = local >= rollStart && local < landAt;
  return {
    scale: (rolling ? 0.97 + 0.03 * smoothSpring(local, rollStart, 0.3) : 1) + pop * k,
    sweep: smoothSpring(local, landAt + 0.05, 0.5),
    settled: dt >= 0.9,
  };
};

const MUTED_SHARES: SlabShares = {rent: 0.3, daycare: 0.3, tax: 0.09, left: 0.31};
const BY_PRICE_DESC: readonly CountdownCity[] = [...CITIES].sort((a, b) => a.priceRank - b.priceRank);

export const BridgeStage: React.FC<BridgeStageProps> = ({w, lay, id, bridge, t, enterAt, cam, morphFrom = null}) => {
  const {p} = w;
  const px = w.px;
  const local = t - bridge.start;
  const enterK = smoothSpring(t, enterAt, 0.45);
  const slab = lay.slab;
  const pool = slab.pool;
  const fig = lay.figure;

  const titleStyle = scaleStyle(w.theme, 'title', {scale: 1.1, color: p.ink, weight: 'bold'});
  const locStyle = scaleStyle(w.theme, 'caption', {color: p.ink2, weight: 'regular'});
  const capStyle = scaleStyle(w.theme, 'label', {color: p.ink2, weight: 'regular'});
  const slotCap = scaleStyle(w.theme, 'caption', {color: p.ink2, weight: 'medium'});
  const beatStyle = scaleStyle(w.theme, 'title', {scale: 0.8, color: p.ink, weight: 'bold'});
  const supportStyle = scaleStyle(w.theme, 'title', {scale: 1.35, color: p.ink, weight: 'bold'});
  const centreBox = (x: number, y: number): CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translateY(-50%)'});

  let header: HeaderCopy = {title: '', location: ''};
  let beats: BeatCopy[] = [];
  let shares: SlabShares = MUTED_SHARES;
  let morphK = enterK;
  let slabMode: 'muted' | 'miami' | 'mystery' | 'houston-ghost' | 'tax-split' | 'anchors' = 'muted';
  let careLift = 0;
  let notchK = 0;
  let greenK = 0;
  let refundK = 0;
  let figure: React.ReactNode = null;

  if (id === 'countdown-intro') {
    const q = INTRO.cue;
    if (local < q.miami - 0.15) {
      header = {title: 'Ten cities, one month of pay', location: 'Rent · daycare · tax · money left'};
      const knowK = smoothSpring(local, q.know, 0.45);
      const most = local >= q.most - 0.1;
      figure = (
        <div data-safe="bridge-figure" data-qa-role="support" style={{...centreBox(fig.x, fig.y - px(10)), width: fig.maxWidth, opacity: enterK}}>
          <div style={{...supportStyle, lineHeight: 1.12}}>{most ? 'Which leaves the most?' : 'Which city leaves the least?'}</div>
          <div style={{...capStyle, lineHeight: 1.2, marginTop: px(18), color: most ? p.leftText : p.ink2, opacity: most ? smoothSpring(local, q.most, 0.45) : knowK}}>
            {most ? 'Counted down #10 → #1 on one dollar scale' : 'You already know. Now see the month behind it.'}
          </div>
        </div>
      );
      beats = [
        {at: q.least, text: 'One gross month · four parts on every rank'},
        {at: q.most, text: 'Most left starts at #10 · least left ends at #1'},
      ];
    } else if (local < q.two - 0.15) {
      header = {title: 'Miami breaks the rule', location: 'FL · the one city where daycare < rent'};
      slabMode = 'miami';
      morphK = smoothSpring(local, q.miami - 0.05, 0.5);
      shares = mixShares(MUTED_SHARES, WORLD_ANCHORS.miami.share, morphK);
      careLift = smoothSpring(local, q.lessThan, 0.5);
      const rollAt = r3(q.lessThan - 0.1);
      const rollDur = 0.7;
      const pl = pulseFor(local, rollAt, rollDur);
      figure = (
        <>
          <div
            data-safe="hero-left"
            data-qa-role="hero"
            style={{position: 'absolute', left: fig.x, top: fig.y - fig.heroSize * 0.56, fontSize: fig.heroSize, lineHeight: `${fig.heroSize * 1.12}px`, opacity: smoothSpring(local, q.miami + 0.2, 0.45)}}
          >
            <div style={{transform: `scale(${r3(pl.scale)})`, transformOrigin: '0% 50%'}}>
              <LitRollNumber w={w} value={MIAMI_CARE_PCT_OF_RENT} from={0} at={rollAt} duration={rollDur} suffix="%" fontSize={fig.heroSize} color={p.daycare} sweep={pl.sweep} />
            </div>
          </div>
          <div data-safe="hero-caption" style={{...centreBox(fig.x, fig.captionY), ...capStyle, lineHeight: 1.15, opacity: smoothSpring(local, rollAt, 0.45), whiteSpace: 'nowrap'}}>
            of Miami rent goes to daycare
          </div>
          <div data-safe="bridge-sub" style={{...centreBox(fig.x, lay.deltaPill.y + lay.deltaPill.height * 0.5), ...slotCap, lineHeight: 1.15, opacity: careLift}}>
            <span style={{color: p.daycareText}}>coral care</span>
            <span style={{color: p.ink3}}>{'  <  '}</span>
            <span style={{color: p.rentText}}>blue rent</span>
          </div>
        </>
      );
      beats = [{at: q.miami, text: 'Every other city on the list pays more for daycare than rent'}];
    } else {
      header = {title: 'Two cities flip the pattern', location: 'Daycare price rank ≠ money-left rank'};
      slabMode = 'miami';
      shares = WORLD_ANCHORS.miami.share;
      careLift = 0.35;
      const keepK = smoothSpring(local, q.keep, 0.45);
      figure = (
        <div data-safe="bridge-figure" data-qa-role="support" style={{...centreBox(fig.x, fig.y - px(10)), width: fig.maxWidth, opacity: enterK}}>
          <div style={{...supportStyle, fontSize: px(56), lineHeight: 1.15}}>Two cities flip everything you’d expect.</div>
          <div style={{...capStyle, fontSize: px(32), lineHeight: 1.2, marginTop: px(20), color: keepK > 0.2 ? p.leftText : p.ink2, opacity: smoothSpring(local, q.flip, 0.45)}}>
            {keepK > 0.35 ? 'Keep watching.' : 'Watch what peels off — and what stays green.'}
          </div>
        </div>
      );
      beats = [
        {at: q.two, text: 'Price order and money-left order do not agree'},
        {at: q.keep, text: 'Keep watching · #10 starts the countdown'},
      ];
    }
  } else if (id === 'countdown-tease') {
    const q = TEASE.cue;
    const where = local >= q.where - 0.08;
    header = {title: 'This city', location: 'Unnamed until #5 · one month of family pay'};
    slabMode = 'mystery';
    shares = morphFrom && enterK < 1 ? mixShares(morphFrom, WORLD_ANCHORS.houston.share, enterK) : WORLD_ANCHORS.houston.share;
    careLift = smoothSpring(local, q.cheapest, 0.5);
    figure = where ? (
      <div data-safe="bridge-figure" data-qa-role="support" style={{...centreBox(fig.x, fig.y - px(8)), width: fig.maxWidth, opacity: smoothSpring(local, q.where, 0.45)}}>
        <div style={{...supportStyle, fontSize: px(60), lineHeight: 1.15}}>Where do you think it lands on money left?</div>
        <div style={{...capStyle, fontSize: px(30), lineHeight: 1.2, marginTop: px(18), opacity: smoothSpring(local, q.moneyLeft, 0.45)}}>
          Pick a row on the right.
        </div>
      </div>
    ) : (
      <div data-safe="bridge-figure" data-qa-role="support" style={{...centreBox(fig.x, fig.y - px(8)), width: fig.maxWidth, opacity: careLift}}>
        <div style={{...supportStyle, fontSize: px(66), lineHeight: 1.12, color: p.daycareText}}>Cheapest daycare</div>
        <div style={{...capStyle, fontSize: px(30), lineHeight: 1.2, marginTop: px(18)}}>Thinnest coral bill of all 10 cities</div>
      </div>
    );
    beats = where
      ? [{at: q.where, text: 'Cheapest care · where on the money-left rail?'}]
      : [{at: q.cheapest, text: 'Lowest daycare bill of the 10 · city revealed next'}];
  } else if (id === 'countdown-halfway') {
    const q = HALFWAY.cue;
    const hou = WORLD_ANCHORS.houston;
    const fifth = local >= q.fifth - 0.08;
    const cheap = local >= q.cheapest - 0.15;
    header = cheap
      ? {title: 'The cheapest care is #5 on what’s left', location: 'Halfway · Houston revisited from #5'}
      : {title: 'Halfway', location: '#10 through #4 landed · #3 to #1 ahead'};
    slabMode = 'houston-ghost';
    shares = hou.share;
    careLift = smoothSpring(local, q.cheapest, 0.5);
    notchK = smoothSpring(local, q.cheapest + 0.25, 0.55);
    greenK = smoothSpring(local, q.fifth, 0.55);
    if (fifth) {
      const rollAt = r3(q.fifth - 0.05);
      const rollDur = 0.6;
      const pl = pulseFor(local, rollAt, rollDur);
      figure = (
        <>
          <div
            data-safe="hero-left"
            data-qa-role="hero"
            style={{position: 'absolute', left: fig.x, top: fig.y - fig.heroSize * 0.56, fontSize: fig.heroSize, lineHeight: `${fig.heroSize * 1.12}px`, opacity: greenK}}
          >
            <div style={{transform: `scale(${r3(pl.scale)})`, transformOrigin: '0% 50%'}}>
              <LitRollNumber w={w} value={hou.left} from={0} at={rollAt} duration={rollDur} prefix="$" fontSize={fig.heroSize} color={p.left} sweep={pl.sweep} />
            </div>
          </div>
          <div data-safe="hero-caption" style={{...centreBox(fig.x, fig.captionY), ...capStyle, lineHeight: 1.15, opacity: greenK, whiteSpace: 'nowrap'}}>
            5th-least money left · #5 Houston
          </div>
          <DeltaTag w={w} x={fig.x} y={lay.deltaPill.y} height={lay.deltaPill.height} kind="matte" present={greenK > 0.02} opacity={greenK}>
            <span data-safe="delta-pill" style={{...slotCap, color: p.taxText, lineHeight: 1.1}}>{`#10 care price · lowest take-home ${usd(hou.takeHome)}`}</span>
          </DeltaTag>
        </>
      );
    } else {
      figure = (
        <div data-safe="bridge-figure" data-qa-role="support" style={{...centreBox(fig.x, fig.y - px(8)), width: fig.maxWidth, opacity: enterK}}>
          <div style={{...supportStyle, fontSize: cheap ? px(64) : px(84), lineHeight: 1.12, color: cheap ? p.daycareText : p.ink}}>
            {cheap ? 'Cheapest daycare of all 10' : local >= q.surprised - 0.1 ? 'What surprised me most' : 'Halfway'}
          </div>
          <div style={{...capStyle, fontSize: px(30), lineHeight: 1.2, marginTop: px(18), opacity: cheap ? careLift : smoothSpring(local, q.surprised, 0.45)}}>
            {cheap ? `Houston · ${usd(hou.daycare)} care · #10 on price` : 'Six ranks landed · four still ahead'}
          </div>
        </div>
      );
    }
    beats = cheap
      ? [{at: q.cheapest, text: 'Cheapest daycare (#10 price)…'}, {at: q.fifth, text: '…lands at #5 on money left · lowest take-home pay'}]
      : [{at: q.halfway, text: 'Halfway through the 10'}];
  } else if (id === 'countdown-flag') {
    const q = FLAG.cue;
    const hou = NEGATIVE_FED[0];
    header = {title: 'One honest flag', location: '5 of 10 cities: federal tax < 0 · net tax still > $0'};
    slabMode = 'tax-split';
    shares = hou.city.share;
    refundK = smoothSpring(local, q.credit + 0.35, 0.6);
    const fiveK = smoothSpring(local, Math.max(q.five - 0.1, enterAt - bridge.start), 0.5);
    const whyK = smoothSpring(local, q.notError, 0.5);
    const listTop = fig.y - px(120);
    const rowPitch = px(42);
    figure = (
      <div data-safe="bridge-figure" style={{position: 'absolute', left: fig.x, top: listTop, width: fig.maxWidth, opacity: fiveK}}>
        <div data-qa-role="support" style={{...scaleStyle(w.theme, 'title', {scale: 1.0, color: p.ink, weight: 'bold'}), fontSize: px(44), lineHeight: 1.15}}>
          Negative federal tax in 5 cities
        </div>
        {NEGATIVE_FED.map((n, i) => {
          const rk = smoothSpring(local, q.five + 0.12 + i * 0.1, 0.45);
          const back = smoothSpring(local, q.credit + 0.25 + i * 0.18, 0.45) * (1 - smoothSpring(local, q.credit + 0.95 + i * 0.18, 0.45));
          const y = px(58) + i * rowPitch;
          const trackW = px(170);
          return (
            <div key={n.city.id} data-safe={`neg-row-${i}`} style={{position: 'absolute', left: 0, top: y, width: px(760), height: rowPitch, display: 'flex', alignItems: 'center', opacity: rk, transform: `translateX(${-r3(back * px(10))}px)`, ...slotCap, lineHeight: 1.1}}>
              <span style={{width: px(250), color: p.ink, whiteSpace: 'nowrap'}}>{`#${n.city.rank} ${n.city.city}`}</span>
              <span aria-hidden style={{position: 'relative', width: trackW, height: px(12), marginRight: px(18), borderRadius: px(6), background: rgba(p.tax, 0.14), overflow: 'hidden'}}>
                <span style={{position: 'absolute', left: 0, top: 0, width: trackW * n.mag * rk, height: '100%', borderRadius: px(6), background: `linear-gradient(${w.lit}deg, ${mixHex(p.tax, p.ink, 0.25)}, ${p.tax})`}} />
              </span>
              <span style={{width: px(220), color: p.taxText, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{`−${usd(-n.fedAnnual)} / yr`}</span>
            </div>
          );
        })}
        <div data-safe="flag-note" style={{position: 'absolute', left: 0, top: px(58) + 5 * rowPitch + px(8), width: px(800), ...capStyle, fontSize: px(28), lineHeight: 1.22, color: p.ink2, opacity: whyK}}>
          Not an error: child tax credit exceeds federal tax owed; FICA keeps net tax &gt; $0.
        </div>
      </div>
    );
    beats = [
      {at: q.five, text: 'Houston · Chicago · Philadelphia · Miami · Dallas'},
      {at: q.notError, text: 'That’s not an error — federal tax is after the child tax credit'},
      {at: q.credit, text: 'Child tax credit > federal tax owed'},
      {at: q.refund, text: 'Part of the credit comes back as a refund'},
    ];
  } else {
    const q = GUESS.cue;
    header = {title: 'What did you guess?', location: 'Think back to the start · #1 is next'};
    slabMode = 'anchors';
    const startK = smoothSpring(local, q.atStart, 0.45);
    figure = (
      <div data-safe="bridge-figure" data-qa-role="support" style={{...centreBox(fig.x, fig.y - px(8)), width: fig.maxWidth, opacity: enterK}}>
        <div style={{...supportStyle, fontSize: px(60), lineHeight: 1.15}}>Think about what you guessed at the start.</div>
        <div style={{...capStyle, fontSize: px(30), lineHeight: 1.2, marginTop: px(18), opacity: startK}}>
          Most left: <span style={{color: p.leftText}}>{`#10 Atlanta ${usd(WORLD_ANCHORS.atlanta.left)}`}</span>
          <span style={{color: p.ink3}}>{'   ·   Least left: #1 next'}</span>
        </div>
      </div>
    );
    beats = [{at: q.think, text: 'Nine ranks landed · one city left'}];
  }

  const callout = activeBeat(beats, local);
  const calloutIn = callout ? smoothSpring(local, callout.at - 0.06, 0.5) * enterK : 0;
  const rects = sliceRectsFromShares(w, lay, shares);
  const showStack = slabMode === 'muted' || slabMode === 'miami' || slabMode === 'mystery';
  const muted = slabMode === 'muted';

  return (
    <>
      <div data-safe="title" style={{...centreBox(lay.title.x, lay.title.y), ...titleStyle, lineHeight: 1.05, whiteSpace: 'nowrap', opacity: enterK, transform: `translateY(calc(-50% + ${(1 - enterK) * px(12)}px))`}}>
        {header.title}
      </div>
      <div data-safe="location" style={{...centreBox(lay.location.x, lay.location.y), ...locStyle, lineHeight: 1.15, whiteSpace: 'nowrap', opacity: enterK}}>
        {header.location}
      </div>

      <div data-camera-move={`bridge-${id}`} style={{position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: cameraTransform(cam)}}>
        <div
          aria-hidden
          style={{
            position: 'absolute', left: pool.cx - pool.rx, top: pool.cy - pool.ry, width: pool.rx * 2, height: pool.ry * 2,
            background: `radial-gradient(closest-side, ${rgba(p.lift, 0.65 * enterK)} 0%, ${rgba(p.lift, 0.24 * enterK)} 48%, ${rgba(p.lift, 0)} 100%)`,
          }}
        />
        <div
          aria-hidden
          style={{
            position: 'absolute', left: slab.x - px(36) + w.cast.x * px(24), top: slab.floorY - px(14) + w.cast.y * px(10),
            width: slab.width + px(96), height: px(44), opacity: enterK,
            background: `radial-gradient(closest-side, ${rgba(p.deep, 0.82)} 0%, ${rgba(p.deep, 0.35)} 55%, ${rgba(p.deep, 0)} 100%)`,
          }}
        />
        <div
          aria-hidden
          style={{
            position: 'absolute', left: slab.x, top: slab.top, width: slab.width, height: slab.height, borderRadius: slab.radius,
            boxShadow: `inset 0 0 0 ${px(1)} ${rgba(p.ink, 0.14 * enterK)}`, background: rgba(p.deep, 0.24 * enterK),
          }}
        />

        {showStack ? (
          <>
            {(['left', 'tax', 'daycare', 'rent'] as const).map((k) => {
              const r = rects[k];
              const col = bandColor(w, k);
              const isCare = k === 'daycare';
              const isLeft = k === 'left';
              const rad = k === 'rent' ? Math.min(slab.radius, r.height * 0.45) : isLeft ? Math.min(slab.radius, r.height * 0.45) : 0;
              const botRad = isLeft || k === 'tax' ? Math.min(slab.radius, r.height * 0.45) : 0;
              const alpha = muted ? 0.28 : isLeft && slabMode !== 'miami' ? 0.16 : 1;
              const lit = opaqueLitSurface(w, muted ? mixHex(col, p.lift, 0.55) : col, rad, isCare ? careLift * 0.6 : 0);
              return (
                <div
                  key={k}
                  aria-hidden
                  style={{
                    position: 'absolute', left: r.x, top: r.y, width: r.width, height: r.height,
                    ...(isLeft && !muted && slabMode !== 'miami'
                      ? {background: rgba(p.left, 0.1), boxShadow: `inset 0 0 0 ${px(1)} ${rgba(p.left, 0.22)}`}
                      : {background: lit.background, boxShadow: isCare && careLift > 0.05 ? `${lit.boxShadow}, 0 0 ${px(22 * careLift)}px ${rgba(p.daycare, 0.3 * careLift)}` : `inset 0 ${px(1)}px 0 ${rgba(p.ink, 0.18)}, inset 0 ${-px(1)}px 0 ${rgba(p.deep, 0.28)}`}),
                    borderRadius: `${rad}px ${rad}px ${botRad}px ${botRad}px`,
                    opacity: alpha * enterK,
                    transform: isCare ? `translateX(${r3(careLift * px(8))}px)` : undefined,
                  }}
                />
              );
            })}
            {slabMode === 'miami' && careLift > 0.02 ? (
              <>
                <div aria-hidden style={{position: 'absolute', left: rects.rent.x + rects.rent.width + px(14), top: rects.rent.y + px(2), width: px(4), height: Math.max(px(4), rects.rent.height - px(4)), borderRadius: px(2), background: rgba(p.rentText, 0.8 * enterK)}} />
                <div aria-hidden style={{position: 'absolute', left: rects.daycare.x + rects.daycare.width + px(14) + px(8) * careLift, top: rects.daycare.y + px(2), width: px(4 + 2 * careLift), height: Math.max(px(4), rects.daycare.height * (0.35 + 0.65 * careLift) - px(4)), borderRadius: px(3), background: rgba(p.daycareText, 0.9)}} />
              </>
            ) : null}
            {slabMode === 'mystery' && careLift > 0.02 ? (
              <div data-safe="care-rank-ticks" style={{position: 'absolute', left: slab.x + slab.width + px(24), top: slab.top + px(24), width: px(28), height: slab.height - px(90), opacity: careLift}}>
                {BY_PRICE_DESC.map((c, i) => {
                  const cheapest = c.city === 'Houston';
                  const yy = i * ((slab.height - px(100)) / 10);
                  return (
                    <div
                      key={c.id}
                      aria-hidden
                      style={{
                        position: 'absolute', left: 0, top: yy, width: cheapest ? px(24) : px(12 + 10 * (1 - c.daycare / 4474)), height: px(8),
                        borderRadius: px(4), background: cheapest ? p.daycareText : rgba(p.daycare, 0.35),
                        boxShadow: cheapest ? `0 0 ${px(12)}px ${rgba(p.daycare, 0.45)}` : undefined,
                      }}
                    />
                  );
                })}
              </div>
            ) : null}
          </>
        ) : null}

        {slabMode === 'houston-ghost' ? (
          <>
            {(['rent', 'daycare', 'tax'] as const).map((k) => {
              const r = rects[k];
              const col = bandColor(w, k);
              const emph = k === 'daycare' ? careLift : 0;
              return (
                <React.Fragment key={k}>
                  <div aria-hidden style={{position: 'absolute', left: r.x, top: r.y, width: r.width, height: Math.max(px(2), r.height - px(1.5)), background: rgba(col, (0.06 + 0.12 * emph) * enterK)}} />
                  <div aria-hidden style={{position: 'absolute', left: r.x + r.width + px(10), top: r.y, width: px(3 + 2 * emph), height: r.height, borderRadius: px(2.5), background: rgba(bandTextColor(w, k), (0.35 + 0.6 * emph) * enterK)}} />
                </React.Fragment>
              );
            })}
            <div aria-hidden style={{position: 'absolute', left: rects.left.x, top: rects.left.y, width: rects.left.width, height: rects.left.height, borderRadius: rects.left.radius ?? slab.radius, background: rgba(p.left, (0.14 + 0.22 * greenK) * enterK), boxShadow: `inset 0 0 0 ${px(1)} ${rgba(p.left, (0.3 + 0.35 * greenK) * enterK)}`}} />
            {notchK > 0 ? (
              <>
                <div aria-hidden style={{position: 'absolute', left: slab.x - px(10) * notchK, top: rects.left.y - px(1), width: (slab.width + px(20)) * notchK, height: px(2), borderRadius: px(1), background: rgba(p.taxText, 0.85)}} />
                <div data-safe="takehome-tag" style={{position: 'absolute', left: slab.x + px(2), top: rects.tax.y - px(28), width: slab.width - px(16), textAlign: 'left', transform: 'translateY(-100%)', ...scaleStyle(w.theme, 'caption', {color: p.taxText, weight: 'medium'}), lineHeight: 1.1, opacity: notchK}}>
                  take-home line
                </div>
              </>
            ) : null}
          </>
        ) : null}

        {slabMode === 'tax-split' ? (() => {
          const n = NEGATIVE_FED[0];
          const ficaH = slab.height * (n.ficaAnnual / (n.ficaAnnual + -n.fedAnnual)) * 0.72;
          const fedH = slab.height * (-n.fedAnnual / (n.ficaAnnual + -n.fedAnnual)) * 0.72;
          const bx = slab.x + px(18);
          const bw = slab.width - px(36);
          const baseY = slab.bottom - px(64);
          const ficaAt = Math.max(FLAG.cue.five - 0.2, enterAt - bridge.start);
          const inK = smoothSpring(local, ficaAt, 0.55);
          // Restrained key-light lift + deeper violet base: white FICA tag stays >=5.5:1 even at the top gradient stop
          // (run 47872681700 card contrast: generic +36% white stop measured #6565cd = 3.62:1 at 10th percentile).
          const ficaBase = mixHex(p.tax, p.deep, 0.36);
          const fica: CSSProperties = {
            background: `linear-gradient(${w.lit}deg, ${mixHex(ficaBase, p.ink, 0.12)} 0%, ${ficaBase} 46%, ${mixHex(ficaBase, p.deep, 0.38)} 100%)`,
            boxShadow: `inset 0 ${px(1)}px 0 ${rgba(p.ink, 0.18)}, 0 ${px(10)}px ${px(18)}px ${rgba(p.deep, 0.5)}`,
          };
          return (
            <>
              <div aria-hidden style={{position: 'absolute', left: bx, top: baseY - ficaH * inK, width: bw, height: ficaH * inK, borderRadius: `${px(8)}px ${px(8)}px ${px(3)}px ${px(3)}px`, background: fica.background, boxShadow: fica.boxShadow}} />
              <div
                aria-hidden
                style={{
                  position: 'absolute', left: bx - refundK * px(6), top: baseY - ficaH * inK - fedH * inK - px(4) - refundK * px(10),
                  width: bw, height: Math.max(px(4), fedH * inK), borderRadius: px(8),
                  background: `repeating-linear-gradient(135deg, ${rgba(p.taxText, 0.5 + 0.25 * refundK)} 0 ${px(6)}px, ${rgba(p.tax, 0.2)} ${px(6)}px ${px(12)}px)`,
                  boxShadow: `inset 0 0 0 ${px(1.5)} ${rgba(p.taxText, 0.7)}, 0 ${px(8)}px ${px(18)}px ${rgba(p.deep, 0.4)}`,
                }}
              />
              <div data-safe="tax-fica-tag" style={{position: 'absolute', left: bx + px(8), top: baseY - ficaH * inK * 0.5, transform: 'translateY(-50%)', ...slotCap, fontSize: px(28), color: p.ink, lineHeight: 1.15, opacity: smoothSpring(local, ficaAt + 0.22, 0.35), whiteSpace: 'nowrap'}}>
                {`FICA ${usd(n.ficaAnnual)}/yr`}
              </div>
              <div data-safe="tax-fed-tag" style={{position: 'absolute', left: slab.x, top: baseY - (ficaH + fedH) - px(38) - refundK * px(10), width: slab.width, textAlign: 'center', ...slotCap, fontSize: px(28), color: p.taxText, lineHeight: 1.15, opacity: inK * Math.min(1, Math.abs(refundK - 0.5) * 4)}}>
                {refundK > 0.5 ? 'credit back' : `fed −${usd(-n.fedAnnual)}/yr`}
              </div>
              <div data-safe="tax-net-tag" style={{position: 'absolute', left: slab.x - px(8), top: slab.bottom - px(34), width: slab.width + px(16), textAlign: 'center', ...slotCap, fontSize: px(28), color: p.ink2, lineHeight: 1.15, opacity: inK, whiteSpace: 'nowrap'}}>
                {`#5 net tax ${usd(n.netTaxMonth)}/mo`}
              </div>
            </>
          );
        })() : null}

        {slabMode === 'anchors' ? (() => {
          const bx = slab.x + px(16);
          const bw = slab.width - px(32);
          const topY = slab.top + slab.height * 0.36;
          const botY = slab.top + slab.height * 0.66;
          const k1 = smoothSpring(local, GUESS.cue.guessed, 0.5);
          return (
            <>
              <div aria-hidden style={{position: 'absolute', left: bx, top: topY, width: bw * enterK, height: px(22), borderRadius: px(11), background: `linear-gradient(${w.lit}deg, ${mixHex(p.left, p.ink, 0.3)}, ${p.left} 60%, ${mixHex(p.left, p.deep, 0.35)})`}} />
              <div data-safe="anchor-most" style={{position: 'absolute', left: bx, top: topY - px(20), ...slotCap, fontSize: px(28), color: p.leftText, lineHeight: 1.1, opacity: enterK, whiteSpace: 'nowrap'}}>
                {`#10 ${usd(WORLD_ANCHORS.atlanta.left)}`}
              </div>
              <div aria-hidden style={{position: 'absolute', left: bx, top: botY, width: bw, height: px(22), borderRadius: px(11), background: rgba(p.left, 0.08 + 0.06 * k1), boxShadow: `inset 0 0 0 ${px(1.5)} ${rgba(p.leftText, 0.25 + 0.4 * k1)}`}} />
              <div data-safe="anchor-least" style={{position: 'absolute', left: bx, top: botY - px(20), ...slotCap, fontSize: px(28), color: p.ink2, lineHeight: 1.1, opacity: enterK, whiteSpace: 'nowrap'}}>
                #1 · next
              </div>
            </>
          );
        })() : null}
      </div>

      {figure}

      {callout ? (
        <div
          key={callout.at}
          data-safe="callout"
          style={{
            ...centreBox(lay.callout.x, lay.callout.y),
            width: lay.callout.maxWidth,
            ...beatStyle,
            lineHeight: 1.18,
            color: p.ink,
            opacity: calloutIn,
            transform: `translateY(calc(-50% + ${(1 - calloutIn) * px(12)}px))`,
          }}
        >
          {callout.text}
        </div>
      ) : null}
    </>
  );
};
