// Real numbers only: everything here is read from data/budget_bar.json and data/dc_waterfall.json and cross-checked.
import budget from '../../data/budget_bar.json';
import waterfall from '../../data/dc_waterfall.json';

const rent = budget.rent;
const daycare = budget.daycare;
const left = budget.left;
const tax = Math.abs(waterfall.steps[0].delta);
const total = rent + daycare + tax + left;

// Cross-checks: a mismatch means a number on screen would be wrong, so fail the render instead of drawing it.
if (total !== Math.round(budget.annualIncome / 12)) throw new Error(`look-dev data: bands sum to ${total}, annual income / 12 is ${budget.annualIncome / 12}`);
if (waterfall.start.value !== left + tax) throw new Error('look-dev data: dc_waterfall start does not equal left + tax');
if (budget.takeHomeMonthly - rent - daycare !== left) throw new Error('look-dev data: take-home minus rent minus daycare is not the left figure');

export const DATA = {rent, daycare, tax, left, total, annualStated: budget.annualIncomeStated} as const;
export const usd = (n: number): string => `$${n.toLocaleString('en-US')}`;
export const MINUS = '\u2212';
