// Pure copy selection for the countdown world: every figure comes from data.ts (never invented), losses carry a minus sign,
// deltas name the comparison city, and Miami / Houston / Washington get their deliberate beats on their measured VO cues.
import {COUNTDOWN_CITIES, usd, type CountdownCity} from './data';
import type {PeelKey} from './layout';

const miami = COUNTDOWN_CITIES.find((c) => c.city === 'Miami')!;
const la = COUNTDOWN_CITIES.find((c) => c.city === 'Los Angeles')!;

/** Short delta pill (<=1 on screen), e.g. "$48 less than Miami". */
export const deltaTagFor = (c: CountdownCity): string => {
  if (c.i === 0) return 'Most left of the 10';
  if (c.city === 'Phoenix') return `${usd(miami.left - c.left)} less than Miami`;
  if (c.city === 'Miami') return `−${usd(c.delta)} vs ${c.prevDisplayName} · rent > daycare`;
  if (c.city === 'Houston') return `−${usd(c.delta)} vs LA · cheapest care`;
  return `−${usd(c.delta)} vs ${c.prevDisplayName}`;
};

export interface CalloutLine {
  at: number;
  text: string;
}

/** Ordered direct-on-background caption beats for one city (one visible at a time). */
export const calloutsFor = (c: CountdownCity): CalloutLine[] => {
  const q = c.cue;
  const costShare = Math.round(((c.rent + c.daycare) / c.incomeMonth) * 100);
  const lines: CalloutLine[] = [];
  switch (c.city) {
    case 'Atlanta':
      if (q.driver !== null) lines.push({at: q.driver, text: 'Most breathing room of the 10'});
      break;
    case 'Dallas':
      lines.push({at: q.amount + 0.3, text: `${usd(c.delta)} less left than Atlanta`});
      break;
    case 'Miami':
      if (q.driver !== null) lines.push({at: q.driver, text: 'The only city where rent costs more than daycare'});
      break;
    case 'Phoenix':
      if (q.driver !== null) lines.push({at: q.driver, text: `4th-priciest daycare · ${usd(miami.left - c.left)} less left than Miami`});
      break;
    case 'Los Angeles':
      if (q.driver !== null) lines.push({at: q.driver, text: `3rd-priciest care, only 6th worst · take-home ${usd(c.takeHome)}`});
      break;
    case 'Houston':
      lines.push({at: q.daycare + 0.1, text: `Cheapest daycare of the 10 · ${usd(c.daycare)}`});
      if (q.driver !== null) lines.push({at: q.driver, text: `Still 5th worst · lowest take-home: ${usd(c.takeHome)}`});
      if (q.needed !== null) lines.push({at: q.needed, text: `Needs ${c.neededPct}% more income · rent + care = ${costShare}% of pay`});
      break;
    case 'Philadelphia':
      if (q.driver !== null) lines.push({at: q.driver, text: 'Daycare priced from 2020 Pennsylvania data'});
      break;
    case 'Chicago':
      if (q.driver !== null) lines.push({at: q.driver, text: '5th-priciest daycare · 3rd worst left'});
      if (q.needed !== null) lines.push({at: q.needed, text: `Needs ${c.neededPct}% more than median · rent + care = ${costShare}% of pay`});
      break;
    case 'New York':
      lines.push({at: q.daycare + 0.1, text: '2nd-priciest daycare on the list'});
      break;
    case 'Washington':
      if (q.driver !== null) lines.push({at: q.driver, text: `Daycare ${usd(c.daycare)} · more than double ${usd(c.rent)} rent`});
      if (q.needed !== null) lines.push({at: q.needed, text: `Needs ${c.neededPct}% more than median · rent + care = ${costShare}% of pay`});
      break;
    default:
      break;
  }
  return lines.filter((l) => l.at < c.duration - 0.2).sort((a, b) => a.at - b.at);
};

export const activeCallout = (c: CountdownCity, local: number): CalloutLine | null => {
  const all = calloutsFor(c);
  let cur: CalloutLine | null = null;
  for (const l of all) if (local >= l.at - 0.08) cur = l;
  return cur;
};

/** Latest peel loss currently being named (before "Left"). */
export const activeLoss = (c: CountdownCity, local: number): {key: PeelKey; amount: number; label: string; at: number} | null => {
  if (local < c.cue.rent - 0.06 || local >= c.cue.left - 0.06) return null;
  const opts: Array<{key: PeelKey; amount: number; label: string; at: number}> = [
    {key: 'rent', amount: c.rent, label: 'rent peels off', at: c.cue.rent},
    {key: 'daycare', amount: c.daycare, label: 'daycare peels off', at: c.cue.daycare},
    {key: 'tax', amount: c.tax, label: 'tax peels off · fed + FICA', at: c.cue.tax},
  ];
  // Miami holds its blue-vs-coral comparison after the daycare peel until tax peels.
  if (c.city === 'Miami' && c.cue.driver !== null && local >= c.cue.driver && local < c.cue.tax) return null;
  let cur = opts[0];
  for (const o of opts) if (local >= o.at - 0.06) cur = o;
  if (local > cur.at + 2.6 && c.city !== 'Miami') return null;
  return cur;
};

export const laTakeHome = la.takeHome;
