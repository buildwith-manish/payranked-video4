// The ten countdown cities, joined from data/final_table.json (never edited) to the kit's baked city coordinates and CBSA ids.
// Order is countdown order: rank #10 (most money left) first, rank #1 (Washington, least) last.
import {BAKED_CITIES, type BakedCityId} from 'ios-motion-kit';
import table from '../../../data/final_table.json';
import project from '../../../video.project.json';
import kitCities from '../../../kit/public/kit/map/cities.json';
import {CITY_SCENES} from '../act3';
import {SCENE_START} from '../timeline';
import {said} from '../voice';

const STATE_FIPS: Record<string, string> = {
  Atlanta: '13', Dallas: '48', Miami: '12', Phoenix: '04', 'Los Angeles': '06',
  Houston: '48', Philadelphia: '42', Chicago: '17', 'New York': '36', Washington: '11',
};

export type Band = 'rent' | 'daycare' | 'tax' | 'left';

export interface CityCues {
  /** Absolute seconds on the film timeline. */
  rankHit: number;
  name: number;
  rent: number;
  daycare: number;
  /** The spoken moment that explains this city's result (e.g. "Incomes run higher", "2020 prices"). */
  driver: number;
  left: number;
  amount: number;
  needed: number;
}

export interface MapCity {
  i: number;
  id: BakedCityId;
  scene: string;
  name: string;
  shortName: string;
  spokenName: string;
  stateFips: string;
  cbsa: string;
  lat: number;
  lng: number;
  rank: number;
  priceRank: number;
  rent: number;
  daycare: number;
  tax: number;
  takeHome: number;
  gross: number;
  left: number;
  /** Previous city's money left minus this city's (0 for #10 Atlanta, the baseline). */
  delta: number;
  prevId: BakedCityId | null;
  prevName: string | null;
  neededPct: number;
  fedTaxAnnual: number;
  /** The band the push lands on. */
  driverBand: Band;
  sceneStart: number;
  sceneEnd: number;
  cue: CityCues;
}

const kitById = new Map(kitCities.map((c) => [c.id, c]));
const tableByCity = new Map(table.map((r) => [r.city, r]));
// Durations come from video.project.json (locked); never duplicated here.
const sceneDuration = new Map<string, number>(project.scenes.map((s) => [s.id, s.duration]));

const DRIVER_BAND: Band[] = ['left', 'rent', 'rent', 'daycare', 'tax', 'tax', 'daycare', 'tax', 'daycare', 'daycare'];
// Note: for Los Angeles (#6), Houston (#5) and Chicago (#3) the driver is the COLUMN HEIGHT (take-home vs costs);
// `driverBand` names the column-top / shortfall beat (`tax` = the top-of-column / income-shortfall beat above the costs).

const raw: MapCity[] = CITY_SCENES.map((c, i) => {
  const d = tableByCity.get(c.city);
  if (!d) throw new Error(`map/cities: no row in final_table.json for ${c.city}`);
  const id = (c.city === 'Washington' ? 'washington' : c.city.toLowerCase().replace(/\s+/g, '-')) as BakedCityId;
  const kc = kitById.get(id);
  const baked = BAKED_CITIES[id];
  if (!kc || !baked) throw new Error(`map/cities: ${id} missing from kit cities.json / BAKED_CITIES`);
  const rank = d.rank_left_after_tax;
  if (rank !== 10 - i) throw new Error(`map/cities: ${c.city} has rank ${rank}, expected ${10 - i}`);
  const tax = (d.fed_tax_annual + d.fica_annual) / 12;
  const gross = d.rent_monthly + d.daycare_monthly_2025 + tax + d.money_left_after_tax;
  if (Math.abs(d.rent_monthly + d.daycare_monthly_2025 + d.money_left_after_tax - d.takehome_monthly) > 1.01) {
    throw new Error(`map/cities: ${c.city} rent + daycare + left != take-home`);
  }
  const start = SCENE_START[c.scene];
  const dur = sceneDuration.get(c.scene);
  if (dur === undefined) throw new Error(`map/cities: no duration for ${c.scene}`);
  const at = (phrase: string, fallbackLocal: number): number => {
    try {
      const abs = start + said(c.scene, 0, c.text, phrase);
      return Number.isFinite(abs) ? abs : start + fallbackLocal;
    } catch {
      return start + fallbackLocal;
    }
  };
  const neededPhrase = c.city === 'Houston' ? '39%' : c.city === 'Chicago' ? '46%' : c.city === 'Washington' ? '71%' : "You'd need to earn";
  return {
    i,
    id,
    scene: c.scene,
    name: c.city === 'Washington' ? 'Washington, DC' : c.city,
    shortName: c.city === 'Washington' ? 'Washington' : c.city,
    spokenName: c.city,
    stateFips: STATE_FIPS[c.city],
    cbsa: baked.cbsa,
    lat: kc.lat,
    lng: kc.lng,
    rank,
    priceRank: d.rank_price_2025,
    rent: d.rent_monthly,
    daycare: d.daycare_monthly_2025,
    tax,
    takeHome: d.takehome_monthly,
    gross,
    left: d.money_left_after_tax,
    delta: 0,
    prevId: null,
    prevName: null,
    neededPct: Math.round((d.needed_vs_median_x - 1) * 100),
    fedTaxAnnual: d.fed_tax_annual,
    driverBand: DRIVER_BAND[i],
    sceneStart: start,
    sceneEnd: start + dur,
    cue: {
      rankHit: at('Number', 0.13),
      name: at(c.city === 'Washington' ? 'Washington' : c.city === 'New York' ? 'New York' : c.city === 'Los Angeles' ? 'Los' : c.city, 1.0),
      rent: at(c.city === 'Washington' ? 'the rent' : c.rent ?? 'Rent', 2.0),
      daycare: at(c.day ?? 'Daycare', 3.2),
      driver: at(
        c.city === 'Atlanta' ? 'Most breathing room'
          : c.city === 'Miami' ? 'The only city'
            : c.city === 'Phoenix' ? 'the 4th most'
              : c.city === 'Los Angeles' ? 'Incomes run higher'
                : c.city === 'Houston' ? 'Still 5th worst'
                  : c.city === 'Philadelphia' ? "This one's on 2020 prices"
                    : c.city === 'Chicago' ? 'A family here needs'
                      : c.city === 'Washington' ? 'Daycare here runs double'
                        : c.day ?? 'Daycare',
        4.5,
      ),
      left: at(c.left, 5.2),
      amount: at(`$${Math.round(d.money_left_after_tax).toLocaleString('en-US')}`, 5.8),
      needed: at(neededPhrase, 9.4),
    },
  };
});

const joined: MapCity[] = raw.map((c, i) => {
  const prev = i > 0 ? raw[i - 1] : null;
  if (prev && !(prev.left > c.left)) throw new Error(`map/cities: countdown does not decrease at ${c.name}`);
  return {...c, delta: prev ? prev.left - c.left : 0, prevId: prev ? prev.id : null, prevName: prev ? prev.name : null};
});

export const CITIES: readonly MapCity[] = joined;

export const CITY_BY_ID: Readonly<Record<BakedCityId, MapCity>> = Object.fromEntries(CITIES.map((c) => [c.id, c])) as Record<BakedCityId, MapCity>;
export const MAX_LEFT = Math.max(...CITIES.map((c) => c.left));
export const MAX_GROSS = Math.max(...CITIES.map((c) => c.gross));
export const NEGATIVE_FED = table.filter((r) => r.fed_tax_annual < 0).sort((a, b) => a.fed_tax_annual - b.fed_tax_annual);

// Script-vs-data guard: the three "needs N% more" claims in the locked voiceover must match the table.
for (const [city, pct] of [['Houston', 39], ['Chicago', 46], ['Washington', 71]] as const) {
  const c = CITIES.find((x) => x.spokenName === city)!;
  if (c.neededPct !== pct) throw new Error(`map/cities: ${city} data says ${c.neededPct}% more, script says ${pct}%`);
}
if (NEGATIVE_FED.length !== 5) throw new Error(`map/cities: expected 5 negative-federal-tax cities, found ${NEGATIVE_FED.length}`);

export const usd = (n: number): string => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
