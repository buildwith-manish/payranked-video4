// Phase B absolute-time schedule for ONE countdown world across all 15 `countdown-*` scenes (intro + 10 ranks + 4 interludes).
// Pure functions of absolute film seconds `t` — identical across parallel render workers, still probes and overlapping scenes.
// Everything joins `data.ts` (10 monthly identities + measured city cues), `video.project.json` (exact scene starts/durations
// and verbatim spoken lines) and `voice.ts` (measured word anchors). Build-failing invariants run at module load.
import table from '../../../data/final_table.json';
import project from '../../../video.project.json';
import {SCENE_START} from '../timeline';
import {measuredShare, said} from '../voice';
import {COUNTDOWN_CITIES, type CountdownCity} from './data';

const r3 = (n: number): number => Math.round(n * 1000) / 1000;
const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

function fail(msg: string): never {
  throw new Error(`countdown-world schedule: ${msg}`);
}

type ProjectScene = {id: string; duration: number; lines: string[]; props?: {title?: string}};
const PROJECT_SCENES = project.scenes as unknown as ProjectScene[];
const SCENE_BY_ID = new Map(PROJECT_SCENES.map((s) => [s.id, s]));

/** All 15 countdown scenes in timeline order (5 non-rank scenes + 10 city ranks). */
export const COUNTDOWN_SCENE_IDS: readonly string[] = PROJECT_SCENES.map((s) => s.id).filter((id) => id.startsWith('countdown-'));
if (COUNTDOWN_SCENE_IDS.length !== 15) fail(`expected 15 countdown-* scenes, found ${COUNTDOWN_SCENE_IDS.length}`);

export type BridgeId = 'countdown-intro' | 'countdown-tease' | 'countdown-halfway' | 'countdown-flag' | 'countdown-guess';
export const BRIDGE_IDS: readonly BridgeId[] = ['countdown-intro', 'countdown-tease', 'countdown-halfway', 'countdown-flag', 'countdown-guess'];

export const WORLD_START = SCENE_START['countdown-intro'];
const lastCity = COUNTDOWN_CITIES[COUNTDOWN_CITIES.length - 1];
export const WORLD_END = r3(lastCity.start + lastCity.duration);

const spokenLines = (id: BridgeId): string[] => {
  const sc = SCENE_BY_ID.get(id);
  if (!sc || !sc.props?.title) fail(`${id}: missing project scene / spoken title`);
  if (sc.lines.length === 1) return [sc.props.title];
  // Two-line intro: split at the exact sentence boundary between p1-09 and p1-10 (verified against lines.csv).
  const cut = sc.props.title.indexOf('Miami is the one city');
  if (id !== 'countdown-intro' || cut <= 0) fail(`${id}: unexpected multi-line bridge script`);
  return [sc.props.title.slice(0, cut).trim(), sc.props.title.slice(cut).trim()];
};

const anchor = (id: BridgeId, idx: number, lines: readonly string[], phrase: string): number => {
  const text = lines[idx];
  if (!text || !text.includes(phrase)) fail(`${id} line ${idx}: phrase "${phrase}" not in spoken line`);
  const v = said(id, idx, text, phrase);
  if (!Number.isFinite(v)) fail(`${id}: non-finite anchor for "${phrase}"`);
  return r3(v);
};

export interface BridgeScene<K extends string = string> {
  id: BridgeId;
  start: number;
  duration: number;
  end: number;
  lines: readonly string[];
  /** Scene-local measured VO anchors (seconds). */
  cue: Readonly<Record<K, number>>;
  voMeasuredShare: number;
}

const makeBridge = <K extends string>(id: BridgeId, specs: ReadonlyArray<readonly [K, number, string]>): BridgeScene<K> => {
  const sc = SCENE_BY_ID.get(id)!;
  const start = SCENE_START[id];
  const duration = sc.duration;
  const lines = spokenLines(id);
  const cue = Object.fromEntries(specs.map(([k, idx, phrase]) => [k, anchor(id, idx, lines, phrase)])) as Record<K, number>;
  const ordered = specs.map(([k]) => cue[k]);
  for (let i = 0; i < ordered.length; i++) {
    if (!(ordered[i] >= 0 && ordered[i] < duration - 0.1)) fail(`${id}: cue ${specs[i][0]}=${ordered[i]} outside scene (${duration}s)`);
    if (i > 0 && !(ordered[i - 1] < ordered[i])) fail(`${id}: cue ${specs[i - 1][0]} -> ${specs[i][0]} out of order`);
  }
  const share = sc.lines.reduce((a, _l, idx) => a + measuredShare(id, idx), 0) / Math.max(1, sc.lines.length);
  return {id, start, duration, end: r3(start + duration), lines, cue, voMeasuredShare: r3(share)};
};

export const INTRO = makeBridge('countdown-intro', [
  ['least', 0, 'Which city leaves the least'],
  ['know', 0, 'You already know'],
  ['most', 0, 'Which leaves the most'],
  ['miami', 1, 'Miami is the one city'],
  ['lessThan', 1, 'daycare costs less'],
  ['two', 1, 'Two cities on this list'],
  ['flip', 1, 'flip everything'],
  ['keep', 1, 'Keep watching'],
] as const);

export const TEASE = makeBridge('countdown-tease', [
  ['thisCity', 0, 'This city has'],
  ['cheapest', 0, 'cheapest daycare'],
  ['where', 0, 'Where do you think'],
  ['moneyLeft', 0, 'money left?'],
] as const);

export const HALFWAY = makeBridge('countdown-halfway', [
  ['halfway', 0, 'Halfway'],
  ['surprised', 0, "Here's what surprised"],
  ['cheapest', 0, 'the cheapest daycare'],
  ['fifth', 0, 'the 5th-least'],
] as const);

export const FLAG = makeBridge('countdown-flag', [
  ['flag', 0, 'One honest flag'],
  ['five', 0, 'in five of these'],
  ['negative', 0, 'negative federal tax'],
  ['notError', 0, "That's not an error"],
  ['credit', 0, 'the child tax credit'],
  ['exceeds', 0, "exceeds what's owed"],
  ['refund', 0, 'comes back as a refund'],
] as const);

export const GUESS = makeBridge('countdown-guess', [
  ['think', 0, 'Think about'],
  ['guessed', 0, 'what you guessed'],
  ['atStart', 0, 'at the start'],
] as const);

export const BRIDGES = {intro: INTRO, tease: TEASE, halfway: HALFWAY, flag: FLAG, guess: GUESS} as const;
export type AnyBridge = typeof INTRO | typeof TEASE | typeof HALFWAY | typeof FLAG | typeof GUESS;

const miami = COUNTDOWN_CITIES.find((c) => c.city === 'Miami')!;
const houston = COUNTDOWN_CITIES.find((c) => c.city === 'Houston')!;
const atlanta = COUNTDOWN_CITIES[0];
const dc = lastCity;
const miamiRow = table.find((r) => r.city === 'Miami')!;
/** Miami daycare as a whole % of Miami rent (83.6% -> 84%, same rounding as OWNED CountdownIntro). */
export const MIAMI_CARE_PCT_OF_RENT = Math.round(miamiRow.daycare_pct_of_rent_2025);
if (!(miami.daycare < miami.rent) || MIAMI_CARE_PCT_OF_RENT !== 84) fail('Miami intro fact drifted');

export const MIN_DAYCARE_CITY: CountdownCity = COUNTDOWN_CITIES.reduce((a, b) => (b.daycare < a.daycare ? b : a));
if (MIN_DAYCARE_CITY.city !== 'Houston') fail('cheapest daycare must be Houston');

export interface NegativeFedCity {
  city: CountdownCity;
  /** Annual federal income tax (< 0: child tax credit exceeds federal tax owed). */
  fedAnnual: number;
  fedMonth: number;
  ficaAnnual: number;
  ficaMonth: number;
  netTaxMonth: number;
  /** 0..1 magnitude vs the largest negative federal bill (Houston). */
  mag: number;
}

const negRows = COUNTDOWN_CITIES.filter((c) => c.fedTaxAnnual < 0).sort((a, b) => a.fedTaxAnnual - b.fedTaxAnnual);
const maxNeg = Math.max(...negRows.map((c) => -c.fedTaxAnnual));
/** The five cities named by countdown-flag's VO ("in five of these cities ... negative federal tax"). */
export const NEGATIVE_FED: readonly NegativeFedCity[] = negRows.map((city) => ({
  city,
  fedAnnual: city.fedTaxAnnual,
  fedMonth: r3(city.fedTaxAnnual / 12),
  ficaAnnual: city.ficaAnnual,
  ficaMonth: r3(city.ficaAnnual / 12),
  netTaxMonth: city.tax,
  mag: -city.fedTaxAnnual / maxNeg,
}));
if (NEGATIVE_FED.length !== 5) fail(`script says five negative-fed cities; data has ${NEGATIVE_FED.length}`);
if (NEGATIVE_FED[0].city.city !== 'Houston') fail('Houston must be the largest federal-tax credit case');
for (const n of NEGATIVE_FED) {
  if (!(n.netTaxMonth > 0) || !(n.ficaAnnual + n.fedAnnual > 0)) fail(`${n.city.city}: net tax must stay positive after FICA`);
}
export const NEGATIVE_FED_IDS: readonly string[] = NEGATIVE_FED.map((n) => n.city.id);

/** Absolute launch -> landing window of a city's ONE remainder object. */
export interface HandoffWindow {
  start: number;
  duration: number;
  end: number;
  localStart: number;
  localEnd: number;
  /** True when the flight continues past `city.start + city.duration` into the following scene's window. */
  crossScene: boolean;
}

export const handoffWindowFor = (c: CountdownCity): HandoffWindow => {
  if (c.cue.handoff <= c.duration) {
    return {
      start: r3(c.start + c.cue.handoff),
      duration: c.cue.handoffDuration,
      end: r3(c.start + c.cue.handoffEnd),
      localStart: c.cue.handoff,
      localEnd: c.cue.handoffEnd,
      crossScene: false,
    };
  }
  // #8 Miami and #2 New York speak Left too late for a full in-scene flight (Phase A deferred them). In the absolute world
  // they launch once the roll + landing pulse have read (>= rollEnd + 0.30s), no earlier than the 0.5s overlap into the next
  // scene, and fly 0.90s into their rail row while the world hands over: Miami #8 across into countdown-7 (before "Phoenix"),
  // New York #2 across into countdown-flag (before "in five of these cities").
  const localStart = r3(Math.max(c.cue.rollEnd + 0.3, c.duration - 0.5));
  const duration = 0.9;
  const start = r3(c.start + localStart);
  return {start, duration, end: r3(start + duration), localStart, localEnd: r3(localStart + duration), crossScene: true};
};

export const HANDOFF_BY_SCENE: Readonly<Record<string, HandoffWindow>> = Object.fromEntries(
  COUNTDOWN_CITIES.map((c) => [c.scene, handoffWindowFor(c)]),
);

export const CITY_MORPH_S = 0.45;
export const CITY_MORPH_RESPONSE = 0.3;

export interface CityArrival {
  city: CountdownCity;
  /** Absolute time the slab/title switches to this city: never before the previous city's core has landed in the rail. */
  at: number;
  prev: CountdownCity | null;
}

export const CITY_ARRIVALS: readonly CityArrival[] = COUNTDOWN_CITIES.map((city, i) => {
  const prev = i > 0 ? COUNTDOWN_CITIES[i - 1] : null;
  const at = prev ? r3(Math.max(city.start, HANDOFF_BY_SCENE[prev.scene].end)) : r3(city.start + Math.max(0, city.cue.name - 0.8));
  // Morph + title must be fully in place before the city's name is spoken; first peel is always later still.
  if (at + CITY_MORPH_S > city.start + city.cue.name - 0.15) {
    fail(`${city.scene}: slab arrival ${at} + morph ${CITY_MORPH_S} crowds name cue ${r3(city.start + city.cue.name)}`);
  }
  if (prev) {
    const ph = HANDOFF_BY_SCENE[prev.scene];
    if (at < ph.end - 1e-6) fail(`${city.scene}: arrives at ${at} before ${prev.scene} core lands at ${ph.end}`);
    // Previous city's own object schedule (peels, roll, handoff) must also leave no >1.25s quiet tail up to handoff end.
    if (ph.localStart < prev.cue.rollEnd) fail(`${prev.scene}: handoff launches before rollEnd`);
  }
  return {city, at, prev};
});

// Cross-scene landing deadlines (VO-locked):
const phoenix = COUNTDOWN_CITIES.find((c) => c.city === 'Phoenix')!;
const ny = COUNTDOWN_CITIES.find((c) => c.city === 'New York')!;
if (HANDOFF_BY_SCENE[miami.scene].end > phoenix.start + phoenix.cue.name - 0.4) fail('Miami cross-cut handoff must land before Phoenix is named');
if (HANDOFF_BY_SCENE[ny.scene].end > FLAG.start + FLAG.cue.five - 0.3) fail('New York cross-cut handoff must land before "in five of these"');
for (const c of COUNTDOWN_CITIES) {
  if (HANDOFF_BY_SCENE[c.scene].end > WORLD_END - 0.3) fail(`${c.scene}: handoff does not settle before world end`);
}

export type StageSpec =
  | {kind: 'bridge'; id: BridgeId; bridge: AnyBridge; /** Entrance time on the monolith stage (>= prior core landing). */ enterAt: number; city?: never; morphFrom?: never}
  | {kind: 'city'; id: string; city: CountdownCity; enterAt: number; morphFrom: CountdownCity | null; bridge?: never};

/**
 * Which stage owns the monolith + figure column at absolute `t`.
 * A city keeps the stage until its core has landed AND its scene window has begun handing over; only then does the next
 * city (or interlude) enter. Interludes keep their OWN `bridge.start` for VO anchors (`local = t - bridge.start`) and use
 * `enterAt` only for their visual entrance spring.
 */
export const stageAt = (absT: number): StageSpec => {
  const t = Number.isFinite(absT) ? absT : WORLD_START;
  const first = CITY_ARRIVALS[0];
  if (t < first.at) return {kind: 'bridge', id: 'countdown-intro', bridge: INTRO, enterAt: INTRO.start};

  for (let i = 0; i < CITY_ARRIVALS.length; i++) {
    const cur = CITY_ARRIVALS[i];
    const nextAt = i + 1 < CITY_ARRIVALS.length ? CITY_ARRIVALS[i + 1].at : WORLD_END + 1;
    if (t < cur.at || t >= nextAt) continue;
    const c = cur.city;
    const landed = HANDOFF_BY_SCENE[c.scene].end;
    if (c.city === 'Los Angeles') {
      const enterAt = r3(Math.max(TEASE.start, landed));
      if (t >= enterAt && t < nextAt) return {kind: 'bridge', id: 'countdown-tease', bridge: TEASE, enterAt};
    } else if (c.city === 'Philadelphia') {
      const enterAt = r3(Math.max(HALFWAY.start, landed));
      if (t >= enterAt && t < nextAt) return {kind: 'bridge', id: 'countdown-halfway', bridge: HALFWAY, enterAt};
    } else if (c.city === 'New York') {
      const flagEnter = r3(Math.max(FLAG.start, landed));
      const guessEnter = r3(Math.max(GUESS.start, flagEnter + 0.5));
      if (t >= guessEnter && t < nextAt) return {kind: 'bridge', id: 'countdown-guess', bridge: GUESS, enterAt: guessEnter};
      if (t >= flagEnter && t < guessEnter) return {kind: 'bridge', id: 'countdown-flag', bridge: FLAG, enterAt: flagEnter};
    }
    return {kind: 'city', id: c.scene, city: c, enterAt: cur.at, morphFrom: cur.prev};
  }
  return {kind: 'city', id: lastCity.scene, city: lastCity, enterAt: CITY_ARRIVALS[CITY_ARRIVALS.length - 1].at, morphFrom: ny};
};

/** 0..1 slab/title morph progress into a stage (`enterAt`), snapped to exact 1 after the spring settles. */
export const stageMorphK = (smooth: (t: number, at: number, response?: number) => number, t: number, enterAt: number): number =>
  clamp01(smooth(t, enterAt, CITY_MORPH_RESPONSE));

export interface RailView {
  t: number;
  /** Scene id of the row highlighted as current, or null during interludes that spotlight other rows. */
  activeScene: string | null;
  /** City ids emphasised by an interlude ONLY once already named (Miami in intro; Houston at halfway). */
  spotlightIds: readonly string[];
  /** Lift unrevealed tracks without naming which city flips (intro "two cities") or where cheapest care lands (tease). */
  pulseAheadK: number;
  /** Highlight the five negative-federal-tax rows during countdown-flag. */
  negativeFedK: number;
  /** Pulse #1's unrevealed track during countdown-guess (and #1 / #10 anchors in intro). */
  pulseRank: number | null;
  pulseK: number;
}

export const railViewAt = (absT: number, smooth: (t: number, at: number, response?: number) => number): RailView => {
  const t = Number.isFinite(absT) ? absT : WORLD_START;
  const st = stageAt(t);
  const base: RailView = {t, activeScene: null, spotlightIds: [], pulseAheadK: 0, negativeFedK: 0, pulseRank: null, pulseK: 0};
  if (st.kind === 'city') {
    return {...base, activeScene: st.city.scene};
  }
  const local = t - st.bridge.start;
  const enterK = smooth(t, st.enterAt, 0.45);
  if (st.id === 'countdown-intro') {
    const q = INTRO.cue;
    if (local < q.miami - 0.2) {
      const rank = local < q.know ? 1 : local < q.most ? null : 10;
      return {...base, pulseRank: rank, pulseK: rank === null ? 0 : enterK};
    }
    // Miami is named in this line; the "two cities ... flip" pair is deliberately NOT revealed before #5 / #6 speak.
    if (local >= q.two - 0.15) return {...base, pulseAheadK: smooth(local, q.two, 0.5) * enterK};
    return {...base, spotlightIds: [miami.id], pulseK: smooth(local, q.miami, 0.5) * enterK};
  }
  if (st.id === 'countdown-tease') {
    const q = TEASE.cue;
    // Unnamed city: lift the still-unrevealed rows (#5..#1) together, never #5 alone.
    return {...base, pulseAheadK: local >= q.where - 0.1 ? smooth(local, q.where, 0.5) * enterK : 0};
  }
  if (st.id === 'countdown-halfway') {
    const q = HALFWAY.cue;
    return {...base, spotlightIds: local >= q.cheapest - 0.2 ? [houston.id] : [], pulseRank: local < q.cheapest - 0.2 ? 5 : null, pulseK: enterK};
  }
  if (st.id === 'countdown-flag') {
    const q = FLAG.cue;
    return {...base, negativeFedK: smooth(local, q.five, 0.55) * enterK};
  }
  return {...base, pulseRank: 1, pulseK: enterK};
};

/** True once a row's dollar amount may be read (spoken cue, or already carried). Bars draw only after the core lands. */
export const railValueCueAbs = (c: CountdownCity): number => r3(c.start + c.cue.amount - 0.1);
export const railLandedAbs = (c: CountdownCity): number => HANDOFF_BY_SCENE[c.scene].end;
export const isRailLanded = (c: CountdownCity, absT: number): boolean => absT >= railLandedAbs(c) - 1e-6;

export const WORLD_ANCHORS = {atlanta, miami, houston, dc} as const;
