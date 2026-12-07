// Countdown-world data: ten ranks (#10 Atlanta -> #1 Washington), joined from read-only data/ files and the locked VO anchors.
// Build-failing invariants (evaluated at module load, so bundling / tsc / CI stills all fail on bad data):
//   1. takeHome - rent - daycare === left (exact integer identity in data/build_wiring_datasets.py)
//   2. rent + daycare + tax + left === income / 12, where tax = (fed_tax_annual + fica_annual) / 12 and
//      income = (rent + daycare + left) * 12 + fed_tax_annual + fica_annual (cross-checked against FICA at 7.65%)
//   3. countdown_cards / money_left_after_tax / twist_ranks / toddler_ranks agree with final_table
//   4. ranks strictly decrease #10 -> #1; Miami is the only rent > daycare city; Houston is cheapest daycare AND lowest
//      take-home yet #5 on money left; Washington is #1 with daycare > 2x rent; spoken 39% / 46% / 71% match the table.
import table from '../../../data/final_table.json';
import cards from '../../../data/countdown_cards.json';
import moneyLeft from '../../../data/money_left_after_tax.json';
import twist from '../../../data/twist_ranks.json';
import toddlerRanks from '../../../data/toddler_ranks.json';
import toddlerLeft from '../../../data/toddler_money_left.json';
import project from '../../../video.project.json';
import {CITY_SCENES} from '../act3';
import {SCENE_START} from '../timeline';
import {measuredShare, said} from '../voice';

const DURATION_BY_ID: Readonly<Record<string, number>> = Object.fromEntries(project.scenes.map((s) => [s.id, s.duration]));
const projectDuration = (id: string): number => DURATION_BY_ID[id] ?? 0;

export const FICA_RATE = 0.0765;
const MONEY_EPS = 1e-6;
/** Rounded fields in final_table.json (takehome_monthly, fica_annual) are whole dollars per month / year. */
const ROUND_TOL_MONTH = 1.01;

// Function declaration (not an unannotated const arrow) so TS control-flow analysis treats `if (!d) fail(...)` as never-returning.
function fail(msg: string): never {
  throw new Error(`countdown-world data: ${msg}`);
}

const slug = (city: string): string => (city === 'Washington' ? 'washington' : city.toLowerCase().replace(/\s+/g, '-'));

export const STATE_CODE: Readonly<Record<string, string>> = {
  Atlanta: 'GA',
  Dallas: 'TX',
  Miami: 'FL',
  Phoenix: 'AZ',
  'Los Angeles': 'CA',
  Houston: 'TX',
  Philadelphia: 'PA',
  Chicago: 'IL',
  'New York': 'NY',
  Washington: 'DC',
};

/** One named camera move per rank (one move family per scene: slow push + focus pull onto the remainder). */
export type MoveName =
  | 'slowPush-focusLeft'
  | 'slowPush-focusRail'
  | 'slowPush-compareRentDaycare'
  | 'slowPush-focusDaycare'
  | 'slowPush-liftTakehome'
  | 'slowPush-exposeTakehome'
  | 'slowPush-settleEarly'
  | 'slowPush-shortfall'
  | 'slowPush-tightenSliver'
  | 'slowPush-holdSliver';

export interface LocalCues {
  num: number;
  name: number;
  rent: number;
  daycare: number;
  tax: number;
  driver: number | null;
  left: number;
  amount: number;
  needed: number | null;
  halfPay: number | null;
  rollStart: number;
  rollDuration: number;
  rollEnd: number;
  handoff: number;
  handoffDuration: number;
  handoffEnd: number;
}

export interface CountdownCity {
  i: number;
  id: string;
  scene: string;
  city: string;
  displayName: string;
  state: string;
  rank: number;
  priceRank: number;
  rent: number;
  daycare: number;
  tax: number;
  taxAnnual: number;
  fedTaxAnnual: number;
  ficaAnnual: number;
  takeHome: number;
  incomeAnnual: number;
  incomeMonth: number;
  left: number;
  /** Previous rank's money left minus this city's (0 for #10 Atlanta). */
  delta: number;
  prevCity: string | null;
  prevDisplayName: string | null;
  neededPct: number;
  share: {rent: number; daycare: number; tax: number; left: number};
  takeHomeShare: number;
  railShare: number;
  rentMinusDaycare: number;
  daycareOverRent: number;
  start: number;
  duration: number;
  end: number;
  voMeasuredShare: number;
  move: MoveName;
  /** Short summary of the ONE thing that differs at this rank (for docs + caption selection). */
  differs: string;
  cue: LocalCues;
}

type TableRow = (typeof table)[number];
const byCity = new Map<string, TableRow>(table.map((r) => [r.city, r]));
const cardById = new Map(cards.rows.map((r) => [r.id, r]));
const leftById = new Map(moneyLeft.rows.map((r) => [r.id, r]));
const minTakeHome = Math.min(...table.map((r) => r.takehome_monthly));
const maxLeft = Math.max(...table.map((r) => r.money_left_after_tax));

const MOVES: readonly MoveName[] = [
  'slowPush-focusLeft',
  'slowPush-focusRail',
  'slowPush-compareRentDaycare',
  'slowPush-focusDaycare',
  'slowPush-liftTakehome',
  'slowPush-exposeTakehome',
  'slowPush-settleEarly',
  'slowPush-shortfall',
  'slowPush-tightenSliver',
  'slowPush-holdSliver',
];

const DIFFERS: readonly string[] = [
  'Baseline: most left of the 10; green core is ~1/3 of the month',
  'Step-down baseline (−$83 vs Atlanta); first carried bar already sits above it',
  'Only city where blue (rent) is thicker than coral (daycare); late Left carries into countdown-halfway',
  '4th-priciest daycare; first city framed against Miami ($48 less)',
  '3rd-priciest daycare yet only 6th worst: higher take-home carries it',
  'Cheapest daycare + thinnest net tax, but lowest take-home keeps it #5',
  'Left is spoken before the driver; 2020 daycare price basis',
  '5th-priciest daycare yet 3rd worst left; 46% income shortfall',
  '2nd-priciest daycare; shortest scene — bar completes into countdown-flag',
  'Worst on both lists: daycare > 2x rent, green sliver ~4%, 71% shortfall',
];

const r3 = (n: number): number => Math.round(n * 1000) / 1000;
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

const localSaid = (scene: string, text: string, phrase: string | undefined): number | null => {
  if (!phrase || !text.includes(phrase)) return null;
  try {
    const v = said(scene, 0, text, phrase);
    return Number.isFinite(v) ? r3(v) : null;
  } catch {
    return null;
  }
};

const buildCities = (): CountdownCity[] => {
  const out: CountdownCity[] = [];
  CITY_SCENES.forEach((sc, i) => {
    const d = byCity.get(sc.city);
    if (!d) fail(`no final_table.json row for ${sc.city}`);
    const id = slug(sc.city);
    const rank = d.rank_left_after_tax;
    if (rank !== 10 - i) fail(`${sc.city} rank_left_after_tax=${rank}, expected ${10 - i}`);

    const rent = d.rent_monthly;
    const daycare = d.daycare_monthly_2025;
    const left = d.money_left_after_tax;
    const takeHome = d.takehome_monthly;
    if (Math.abs(takeHome - rent - daycare - left) > MONEY_EPS) {
      fail(`${sc.city}: takeHome (${takeHome}) - rent (${rent}) - daycare (${daycare}) != left (${left})`);
    }
    const taxAnnual = d.fed_tax_annual + d.fica_annual;
    const tax = taxAnnual / 12;
    const incomeAnnual = (rent + daycare + left) * 12 + taxAnnual;
    const incomeMonth = incomeAnnual / 12;
    const fourPartSum = rent + daycare + tax + left;
    if (Math.abs(fourPartSum - incomeMonth) > MONEY_EPS) {
      fail(`${sc.city}: rent + daycare + tax + left (${fourPartSum}) != income/12 (${incomeMonth})`);
    }
    if (Math.abs(incomeMonth - (takeHome + tax)) > ROUND_TOL_MONTH) {
      fail(`${sc.city}: income/12 (${r3(incomeMonth)}) != takeHome + tax (${r3(takeHome + tax)}) beyond $1 rounding`);
    }
    const ficaIncomeMonth = d.fica_annual / FICA_RATE / 12;
    if (Math.abs(ficaIncomeMonth - incomeMonth) > ROUND_TOL_MONTH) {
      fail(`${sc.city}: FICA-implied income/12 (${r3(ficaIncomeMonth)}) disagrees with four-part income/12 (${r3(incomeMonth)})`);
    }
    if (!(tax > 0) || !(left > 0) || !(rent > 0) || !(daycare > 0)) fail(`${sc.city}: every slab part must be positive`);

    const card = cardById.get(id);
    const ml = leftById.get(id);
    if (!card || card.value !== left || card.rent !== rent || card.daycare !== daycare || card.takeHome !== takeHome) {
      fail(`${id}: countdown_cards.json disagrees with final_table.json`);
    }
    if (!ml || ml.value !== left) fail(`${id}: money_left_after_tax.json disagrees with final_table.json`);

    const start = SCENE_START[sc.scene];
    const duration = projectDuration(sc.scene);
    if (!(start >= 0) || !(duration > 0)) fail(`${sc.scene}: missing start/duration on the film timeline`);
    const state = STATE_CODE[sc.city];
    if (!state) fail(`${sc.city}: missing state code`);
    const end = r3(start + duration);
    const text = sc.text;
    const num = localSaid(sc.scene, text, 'Number') ?? 0.13;
    const namePhrase = sc.city === 'Washington' ? 'Washington' : sc.city === 'Los Angeles' ? 'Los' : sc.city === 'New York' ? 'New York' : sc.city;
    const name = localSaid(sc.scene, text, namePhrase) ?? r3(num + 0.85);
    const rentSpoken = localSaid(sc.scene, text, sc.rent);
    const daySpoken = localSaid(sc.scene, text, sc.day);
    const leftSpoken = r3(localSaid(sc.scene, text, sc.left) ?? duration * 0.55);
    const amountPhrase = `$${Math.round(d.money_left_after_tax).toLocaleString('en-US')}`;
    const amount = r3(localSaid(sc.scene, text, amountPhrase) ?? Math.min(duration - 0.9, leftSpoken + 0.45));
    const neededPhrase = sc.city === 'Houston' ? '39%' : sc.city === 'Chicago' ? '46%' : sc.city === 'Washington' ? '71%' : null;
    const needed = localSaid(sc.scene, text, neededPhrase ?? undefined);
    const halfPay = localSaid(sc.scene, text, 'half your pay');
    const driverPhrase =
      sc.city === 'Atlanta' ? 'Most breathing room'
      : sc.city === 'Miami' ? 'The only city'
      : sc.city === 'Phoenix' ? 'the 4th most'
      : sc.city === 'Los Angeles' ? 'Incomes run higher'
      : sc.city === 'Houston' ? 'Still 5th worst'
      : sc.city === 'Philadelphia' ? "This one's on 2020"
      : sc.city === 'Chicago' ? 'but 3rd worst'
      : sc.city === 'Washington' ? 'Daycare here runs double'
      : undefined;
    const driver = localSaid(sc.scene, text, driverPhrase);

    // Peel order is always rent -> daycare -> tax. Cues follow the locked VO where spoken, compressed ahead of an early "Left".
    let rentAt = rentSpoken ?? (daySpoken !== null ? Math.max(name + 0.3, daySpoken - 0.75) : name + 0.3);
    let dayAt = daySpoken ?? rentAt + 0.3;
    let taxAt = Math.max(dayAt + 0.5, leftSpoken - 0.7);
    // If the line says "Left" early (Philadelphia, or an unspoken rent in LA/Philly/NY), finish all three peels before `leftSpoken`.
    if (taxAt > leftSpoken - 0.25) {
      const span = Math.max(0.45, leftSpoken - 0.35 - (name + 0.15));
      rentAt = r3(name + 0.15 + span * 0.12);
      dayAt = daySpoken !== null && daySpoken < leftSpoken - 0.45 ? daySpoken : r3(name + 0.15 + span * 0.45);
      taxAt = r3(Math.max(dayAt + 0.18, leftSpoken - 0.32));
    }
    rentAt = r3(rentAt);
    dayAt = r3(dayAt);
    taxAt = r3(taxAt);
    if (!(name < rentAt && rentAt < dayAt && dayAt < taxAt && taxAt < leftSpoken)) {
      fail(`${sc.scene}: peel cues out of order (name ${name}, rent ${rentAt}, daycare ${dayAt}, tax ${taxAt}, left ${leftSpoken})`);
    }
    const desiredRoll = sc.city === 'Dallas' || sc.city === 'New York' ? 0.6 : 0.7;
    const rollStart = r3(clamp(amount - 0.18, leftSpoken + 0.05, Math.max(leftSpoken + 0.05, duration - 1.5)));
    const rollDuration = r3(clamp(duration - rollStart - 1.05, 0.45, desiredRoll));
    const rollEnd = r3(rollStart + rollDuration + 0.3); // includes the landing scale pulse
    const lastBeat = Math.max(rollEnd, ...([driver, needed].filter((x): x is number => x !== null)));
    // Raw per-scene handoff cue. Miami (#8, $1,522 at ~12.55/14.4 s) and New York (#2, $875 at ~6.02/7.2 s) cannot fit a
    // full in-scene flight, so their raw `handoff > duration`: schedule.ts HANDOFF_BY_SCENE tightens launch to rollEnd+0.30s
    // so BOTH still launch before their cut and land across it (#8 Miami -> countdown-7; #2 New York -> countdown-flag).
    const canHandoffInScene = rollEnd + 0.45 <= duration - 0.7;
    const handoff = canHandoffInScene ? r3(Math.min(duration - 0.85, Math.max(rollEnd + 0.45, lastBeat + 0.85))) : r3(duration + 0.1);
    const handoffDuration = canHandoffInScene ? r3(clamp(duration - 0.2 - handoff, 0.6, 1.05)) : 0.9;
    const handoffEnd = r3(handoff + handoffDuration);

    const neededPct = Math.round((d.needed_vs_median_x - 1) * 100);
    out.push({
      i,
      id,
      scene: sc.scene,
      city: sc.city,
      displayName: sc.city === 'Washington' ? 'Washington, DC' : sc.city,
      state,
      rank,
      priceRank: d.rank_price_2025,
      rent,
      daycare,
      tax: r3(tax),
      taxAnnual,
      fedTaxAnnual: d.fed_tax_annual,
      ficaAnnual: d.fica_annual,
      takeHome,
      incomeAnnual,
      incomeMonth: r3(incomeMonth),
      left,
      delta: 0,
      prevCity: null,
      prevDisplayName: null,
      neededPct,
      share: {rent: rent / incomeMonth, daycare: daycare / incomeMonth, tax: tax / incomeMonth, left: left / incomeMonth},
      takeHomeShare: takeHome / incomeMonth,
      railShare: left / maxLeft,
      rentMinusDaycare: rent - daycare,
      daycareOverRent: daycare / rent,
      start,
      duration,
      end,
      voMeasuredShare: r3(measuredShare(sc.scene, 0)),
      move: MOVES[i] ?? 'slowPush-focusLeft',
      differs: DIFFERS[i] ?? '',
      cue: {num, name, rent: rentAt, daycare: dayAt, tax: taxAt, driver, left: leftSpoken, amount, needed, halfPay, rollStart, rollDuration, rollEnd, handoff, handoffDuration, handoffEnd},
    });
  });

  return out.map((c, i) => {
    const prev = i > 0 ? out[i - 1] : null;
    if (prev && !(prev.left > c.left)) fail(`money left must strictly fall each rank: ${prev.displayName} -> ${c.displayName}`);
    return {...c, delta: prev ? prev.left - c.left : 0, prevCity: prev ? prev.city : null, prevDisplayName: prev ? prev.displayName : null};
  });
};

export const COUNTDOWN_CITIES: readonly CountdownCity[] = buildCities();
export const CITY_BY_SCENE: Readonly<Record<string, CountdownCity>> = Object.fromEntries(COUNTDOWN_CITIES.map((c) => [c.scene, c]));
export const MAX_LEFT = maxLeft;
export const MIN_TAKE_HOME = minTakeHome;

// Cross-scene twist guards (twist, houston-rank, home-care-dc stay on OWNED for now; their numbers must agree).
const miami = COUNTDOWN_CITIES.filter((c) => c.rent > c.daycare);
if (miami.length !== 1 || miami[0].city !== 'Miami') fail('Miami must be the only city where rent > daycare');
const houston = COUNTDOWN_CITIES.find((c) => c.city === 'Houston')!;
const dc = COUNTDOWN_CITIES.find((c) => c.city === 'Washington')!;
if (houston.priceRank !== 10 || houston.rank !== 5 || houston.takeHome !== minTakeHome) fail('Houston cheapest-daycare / lowest-take-home / #5 invariant broke');
if (dc.rank !== 1 || dc.priceRank !== 1 || !(dc.daycare > 2 * dc.rent)) fail('Washington #1 / double-rent invariant broke');
for (const [city, pct] of [['Houston', 39], ['Chicago', 46], ['Washington', 71]] as const) {
  const c = COUNTDOWN_CITIES.find((x) => x.city === city)!;
  if (c.neededPct !== pct || c.cue.needed === null) fail(`${city}: table says ${c.neededPct}% more, locked script/anchors say ${pct}%`);
}
for (const it of twist.items) {
  const c = COUNTDOWN_CITIES.find((x) => x.id === it.id);
  if (!c || it.ranks[0] !== c.priceRank || it.ranks[1] !== c.rank) fail(`twist_ranks.json disagrees at ${it.id}`);
}
for (const it of toddlerRanks.items) {
  const c = COUNTDOWN_CITIES.find((x) => x.id === it.id);
  const tl = toddlerLeft.rows.find((r) => r.id === it.id);
  if (!c || !tl || it.ranks[0] !== c.rank || tl.infant !== c.left) fail(`toddler_ranks / toddler_money_left infant baseline disagrees at ${it.id}`);
}

export const usd = (n: number): string => `$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
export const signedUsd = (n: number): string => `${n < 0 ? '−' : n > 0 ? '+' : ''}${usd(n)}`;
