import {SYSTEM_DARK, rgba, type Theme} from 'ios-motion-kit';

const parse = (hex: string): [number, number, number] => [0, 2, 4].map((i) => parseInt(hex.replace('#', '').slice(i, i + 2), 16)) as [number, number, number];
const two = (n: number): string => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');
/** Linear mix of two hex colours: 0 = a, 1 = b. Used only to derive shades from theme tokens. */
export const mixHex = (a: string, b: string, t: number): string => {
  const x = parse(a);
  const y = parse(b);
  return `#${[0, 1, 2].map((i) => two(x[i] + (y[i] - x[i]) * t)).join('')}`;
};
const lum = (hex: string): number => {
  const [r, g, b] = parse(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string): number => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** One shared palette for A, B and C. Rent blue, daycare coral, tax violet-grey, money left green (= the theme accent). */
export interface Palette {
  rent: string; daycare: string; tax: string; left: string;
  rentText: string; daycareText: string; taxText: string; leftText: string;
  ink: string; ink2: string; ink3: string;
  deep: string; base: string; lift: string;
  neutral: string; floor: string;
}

export const makePalette = (theme: Theme): Palette => {
  const c = theme.colors;
  const white = c.text.primary;
  const rent = SYSTEM_DARK.blue;
  const daycare = mixHex(SYSTEM_DARK.orange, SYSTEM_DARK.pink, 0.55); // coral
  const tax = mixHex(SYSTEM_DARK.indigo, SYSTEM_DARK.gray, 0.5); // violet-grey
  const left = c.accent;
  return {
    rent, daycare, tax, left,
    rentText: mixHex(rent, white, 0.4), daycareText: mixHex(daycare, white, 0.4), taxText: mixHex(tax, white, 0.4), leftText: c.accentText,
    ink: white, ink2: c.text.secondary, ink3: c.text.tertiary,
    deep: c.background.deep, base: c.background.base, lift: c.background.lift,
    neutral: mixHex(c.background.lift, white, 0.72),
    floor: mixHex(c.background.base, c.background.deep, 0.3),
  };
};

export interface ContrastRow {name: string; fg: string; bg: string; ratio: number; min: number; pass: boolean}
/** Text pairs need 4.5:1 on both the base and the lifted (key-light) backdrop; graphics need 3:1 on deep and base. */
export const contrastRows = (p: Palette): ContrastRow[] => {
  const rows: ContrastRow[] = [];
  const add = (name: string, fg: string, bg: string, min: number) => {
    const ratio = contrast(fg, bg);
    rows.push({name, fg, bg, ratio: Math.round(ratio * 100) / 100, min, pass: ratio >= min});
  };
  for (const [bn, bg] of [['base', p.base], ['lift', p.lift]] as const) {
    add(`ink on ${bn}`, p.ink, bg, 4.5);
    add(`ink2 on ${bn}`, p.ink2, bg, 4.5);
    add(`ink3 on ${bn}`, p.ink3, bg, 4.5);
    add(`rent text on ${bn}`, p.rentText, bg, 4.5);
    add(`daycare text on ${bn}`, p.daycareText, bg, 4.5);
    add(`tax text on ${bn}`, p.taxText, bg, 4.5);
    add(`left text on ${bn}`, p.leftText, bg, 4.5);
  }
  for (const [bn, bg] of [['deep', p.deep], ['base', p.base]] as const) {
    add(`rent band on ${bn}`, p.rent, bg, 3);
    add(`daycare band on ${bn}`, p.daycare, bg, 3);
    add(`tax band on ${bn}`, p.tax, bg, 3);
    add(`left band on ${bn}`, p.left, bg, 3);
  }
  return rows;
};
export const assertContrast = (p: Palette): void => {
  const bad = contrastRows(p).filter((r) => !r.pass);
  if (bad.length) throw new Error(`look-dev contrast failures: ${bad.map((r) => `${r.name} ${r.ratio} < ${r.min}`).join('; ')}`);
};
export {rgba};
