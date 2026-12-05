# Video 4 data (childcare)

Household: one infant + one preschooler, center-based care, same in every city.

## Files
- `ndcp_10_metros_2018_2022.csv` – raw rows from DOL NDCP2022.xlsx for the 10 principal counties (2018–2022). Columns kept: median center-based weekly price (MC*) and family-home price (MFCC*) for infant/toddler/preschool, plus NDCP flag columns (not interpreted here; see the NDCP technical guide).
- `video4_money_left.csv` – money left per month = renter median household income/12 (ACS 2025, from `src/data/acs_extras_2025.json`) − median gross rent (ACS 2025) − daycare. Daycare = (infant + preschool weekly center price) × 52 / 12. Before taxes. SUPERSEDED: this describes the early all-renter, before-tax file; the video uses the PUMS renter-with-child-under-6 income and after-tax money left (see `video4_final_table.csv`).

## Counties used
New York = Bronx, Kings, New York, Queens, Richmond (NDCP gives all five the same values) · Los Angeles = Los Angeles · Chicago = Cook · Dallas = Dallas · Houston = Harris · Washington = District of Columbia · Philadelphia = Philadelphia · Atlanta = Fulton · Miami = Miami-Dade · Phoenix = Maricopa.

## Known gaps and mismatches (say on screen)
1. **Philadelphia has no NDCP value for 2021 or 2022** (Pennsylvania is blank both years). 2020 is used (infant $235, preschool $195 per week). Other cities use 2022.
2. Childcare is 2022 (county); rent and income are ACS 2025 (metro area). Year and geography differ. Optionally inflate with BLS CPI "Day care and preschool".
3. (Superseded Nov 27, 2026.) The early files used the median of all renter households. The video now uses renter households with a child under 6 (Census PUMS); the all-renter median appears only in the one-line caution (-$129).
4. NDCP county values are partly estimated; the five NYC counties are identical.

## Final tables (added later)
- `video4_money_left_cpi2025.csv`: prices adjusted to 2025 with the day-care CPI (BLS CUUR0000SEEB03, verified). STALE: this file uses the earlier all-renter income basis and is no longer used by script v3.
- `video4_final_table.csv`: everything for script v3 in one place. Money left 2025 (before tax; the video uses the after-tax columns), home-care prices and savings (home-care money left is given both before and after tax), income needed so rent+daycare is 50% of gross, estimated federal tax and payroll tax (married filing jointly, 2026 rules, two children, no state tax), after-tax money left, and the Dependent Care FSA saving on $7,500.
- Countdown order (Nov 27, 2026): script v3 ranks cities by `rank_left_after_tax` (federal + payroll tax, married filing jointly, 2026 rules, two children; no EITC, no state tax). `rank_left_2025` is the before-tax order. All columns were independently recomputed on Nov 27 (see the verification pass at the end of docs/video4/script-v3.md).

## Reproducing the final table
`python3 scripts/video4_build_table.py` rebuilds `video4_final_table.csv` from the raw files in this folder (NDCP rows, BLS CPI export, PUMS medians) and `src/data/acs_extras_2025.json`, including the income scaling and the 2026 tax chain, and checks it against the committed table (money columns within $1, ranks exact). Use `--write` to overwrite the table. This replaces `scripts/video4_recompute.py`, which read an input table that no longer exists and has been removed.

## Toddler prices (added Dec 5, 2026)
- `data/ndcp_center_prices.json`: weekly median center prices (infant, toddler, preschool) for the 10 counties from NDCP2022.xlsx, plus the BLS day-care CPI annual averages. Rebuild with `python3 data/extract_ndcp_center_prices.py NDCP2022.xlsx`. Rule: round((age + preschool weekly) x 52/12) x CPI(2025) / CPI(study year), rounded; it reproduces all 10 infant figures in final_table.json.
