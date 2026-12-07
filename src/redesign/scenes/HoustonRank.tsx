// houston-rank (6.9 s, restyled per docs/countdown-world/downstream-restyle-notes.md §3):
// starts on the countdown's exact infant rail (infant === left, #10 Atlanta $1,965 -> #1 Washington $316) with $1,965 kept as
// a dashed reference and +6% lane headroom so Atlanta's toddler $2,053 extends +4.48% past it instead of silently shrinking
// every infant bar. On "doesn't fix the ranking" only the true movers re-sort: Houston #5 -> #3, Chicago #3 -> #5,
// Phoenix #7 <-> Miami #8. Values and bar widths share kit rollValueAt; endpoints close on $516 vs $2,053 (3.98x; was 6.22x).
import React from 'react';
import {buildRollSegments, cameraTransform, rollValueAt, type CameraState} from 'ios-motion-kit';
import ranks from '../../../data/toddler_ranks.json';
import leftT from '../../../data/toddler_money_left.json';
import {smoothSpring} from '../countdown/choreo';
import {COUNTDOWN_CITIES, usd} from '../countdown/data';
import {LitRollNumber} from '../countdown/LitRollNumber';
import {compareChrome, compareTableLayout, RankTable, type CompareRow} from '../countdown/RankTable';
import {Backdrop} from '../pieces';
import type {RedesignScene} from '../scene';
import {makeWorld} from '../tokens';
import {said} from '../voice';

const L = "Getting older doesn't fix the ranking the same way in every city. The gap between cities is still the real story.";
const INFANT_MAX = 1965;
const HEADROOM = 1.06;

interface TodItem {id: string; city: string; careRank: number; rankA: number; rankB: number; infant: number; toddler: number; order: number}

const byId = new Map(COUNTDOWN_CITIES.map((c) => [c.id, c]));
const items: TodItem[] = leftT.rows.map((m, order) => {
  const c = byId.get(m.id);
  const rk = ranks.items.find((x) => x.id === m.id);
  if (!c || !rk) throw new Error(`houston-rank: missing city ${m.id}`);
  if (m.infant !== c.left || rk.ranks[0] !== c.rank) throw new Error(`houston-rank: infant baseline drift for ${m.id}`);
  return {id: m.id, city: c.city, careRank: c.priceRank, rankA: rk.ranks[0], rankB: rk.ranks[1], infant: m.infant, toddler: m.value, order};
});
const hou = items.find((i) => i.id === 'houston');
const atl = items.find((i) => i.id === 'atlanta');
const dc = items.find((i) => i.id === 'washington');
const movers = items.filter((i) => i.rankA !== i.rankB).map((i) => `${i.id}:${i.rankA}->${i.rankB}`).sort();
if (!hou || !atl || !dc || hou.rankA !== 5 || hou.rankB !== 3) throw new Error('houston-rank: Houston 5 -> 3 drifted');
if (JSON.stringify(movers) !== JSON.stringify(['chicago:3->5', 'houston:5->3', 'miami:8->7', 'phoenix:7->8'])) throw new Error(`houston-rank: movers drifted: ${movers.join(', ')}`);
if (atl.toddler !== 2053 || dc.toddler !== 516 || atl.infant !== INFANT_MAX) throw new Error('houston-rank: endpoint dollars drifted');
const gapInfant = atl.infant / dc.infant;
const gapToddler = atl.toddler / dc.toddler;

export const HoustonRank: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p} = w;
  const px = w.px;
  const local = t - start;
  const tMove = said('houston-rank', 0, L, "doesn't fix the ranking");
  const tGap = said('houston-rank', 0, L, 'The gap between');
  const tStory = said('houston-rank', 0, L, 'real story');

  const tl = compareTableLayout(w);
  const ch = compareChrome(w);
  const enter = smoothSpring(local, 0.05, 0.45);
  const gapK = smoothSpring(local, tGap - 0.05, 0.55);
  const houK = smoothSpring(local, Math.max(0.2, tMove - 0.15), 0.45) * (1 - smoothSpring(local, tGap - 0.1, 0.45));
  const passK = smoothSpring(local, tStory + 0.05, 0.3) * (1 - smoothSpring(local, tStory + 0.65, 0.3));
  const passX = Math.min(1, Math.max(0, (local - (tStory + 0.05)) / 0.7));
  const pass = passK > 0.01 ? {x: passX, opacity: passK} : null;

  const cam: CameraState = {x: 0, y: 0, scale: 1 + 0.01 * smoothSpring(local, tMove, 1.8) + 0.008 * smoothSpring(local, tGap, 1.8), rotate: 0};

  const rows: CompareRow[] = items.map((it) => {
    const stag = (10 - it.rankA) * 0.04;
    const at = tMove + stag;
    const mv = smoothSpring(local, at, 0.85);
    const rollAt = at;
    const v = rollValueAt(local, buildRollSegments({from: it.infant, to: it.toddler, start: rollAt, duration: 0.7}));
    const isHou = it.id === 'houston';
    const isEnd = it.id === 'atlanta' || it.id === 'washington';
    const hi = Math.max(isHou ? houK : 0, isEnd ? gapK * 0.9 : 0);
    const slotA = 10 - it.rankA;
    const slotB = 10 - it.rankB;
    const slot = slotA + (slotB - slotA) * mv;
    const moved = mv >= 0.5;
    const delta = it.toddler - it.infant;
    return {
      id: it.id,
      badge: `#${moved ? it.rankB : it.rankA}`,
      city: it.city,
      slot,
      appear: Math.max(0.85, smoothSpring(local, -0.15 + slotA * 0.02, 0.4)),
      hi,
      careRank: it.careRank,
      careW: (byId.get(it.id)?.daycare ?? 0) / 4474,
      leftW: v / INFANT_MAX,
      careModeK: 0,
      careText: isHou && local >= tMove - 0.1 && local < tGap ? `#5 → #3 · +${usd(delta)}` : null,
      careHot: isHou ? 0 : hi,
      value: usd(v),
      valueNode: (
        <span style={{display: 'inline-flex', justifyContent: 'flex-end', width: '100%'}}>
          <LitRollNumber w={w} value={it.toddler} from={it.infant} at={rollAt} duration={0.7} prefix="$" fontSize={tl.font} color={hi > 0.25 ? p.leftText : p.ink} flat />
        </span>
      ),
      valueColor: hi > 0.25 ? p.leftText : p.ink,
      pass: isEnd ? pass : null,
    };
  });

  const calls = [
    {at: 0.25, text: 'Infant → toddler · dashed line = infant max $1,965'},
    {at: tMove + 0.1, text: `Houston: #5 → #3 worst · ${usd(hou.infant)} → ${usd(hou.toddler)} (+${usd(hou.toddler - hou.infant)})`},
    {at: tGap, text: `${usd(dc.toddler)} in Washington vs ${usd(atl.toddler)} in Atlanta · ${gapToddler.toFixed(2)}× gap (${gapInfant.toFixed(2)}× infants)`},
  ];
  const active = [...calls].reverse().find((c) => local >= c.at - 0.08) ?? calls[0];
  const calloutIn = smoothSpring(local, Math.max(0, active.at - 0.05), 0.5);

  return (
    <Backdrop w={w}>
      <div data-safe="brand" style={{...ch.brand, opacity: enter}}>PayRanked</div>
      <div data-safe="title" style={{...ch.title, opacity: enter}}>Infant → toddler: money left, least first</div>
      <div data-safe="location" style={{...ch.location, opacity: enter}}>
        Green $ = money left after tax · $1,965 infant reference + 6% headroom · care # = infant price rank
      </div>
      <div data-camera-move="houston-rank-push" style={{position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: cameraTransform(cam)}}>
        <RankTable w={w} lay={tl} rows={rows} headroom={HEADROOM} refW={1} refK={enter} />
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
