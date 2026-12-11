/** The ten cities, from data/final_table.json (the same table the long video reads). Pure. */
import table from '../../../data/final_table.json';
import toddlerSavings from '../../../data/toddler_savings.json';
import help from '../../../data/childcare_help.json';

export interface City {
  city: string;
  rent: number;
  daycare: number;
  left: number;
  /** 1 = least left after tax */
  rankLeft: number;
  needed: number;
  neededX: number;
}
type Row = {city: string; rent_monthly: number; daycare_monthly_2025: number; money_left_after_tax: number; rank_left_after_tax: number; income_needed_50pct: number; needed_vs_median_x: number};
export const CITIES: City[] = (table as Row[]).map((r) => ({city: r.city, rent: r.rent_monthly, daycare: r.daycare_monthly_2025, left: r.money_left_after_tax, rankLeft: r.rank_left_after_tax, needed: r.income_needed_50pct, neededX: r.needed_vs_median_x}));
export const cityOf = (name: string): City => {
  const c = CITIES.find((x) => x.city === name);
  if (!c) throw new Error(`data: no city ${name}`);
  return c;
};
/** Typical young-family income, implied by the table (income needed / needed-vs-median): used only for ORDER and bar length, never printed. */
export const impliedIncome = (c: City): number => c.needed / c.neededX;
export const TODDLER_SAVING: Array<{city: string; value: number}> = (toddlerSavings as {rows: Array<{label: string; value: number}>}).rows.map((r) => ({city: r.label, value: r.value}));
export const HELP = help as {fsaLimit: number; fsa: {value: number}; credit: {value: number}; creditAdvantage: number};
/** Short city names for tight rows. */
export const short = (name: string): string => (name === 'Washington' ? 'Washington DC' : name);
