# Video 4 script v3: "I Priced Daycare in 10 Cities" (target 10:00, ~1,400 spoken words)

> Spoken lines in this file are superseded by the edited voiceover: `scripts/lines.csv` / `docs/voiceover-v2-parts.md`. Keep this file for timings, sources and the verification log.
Every number below comes from `data/video4/video4_final_table.csv` (2025 prices). The money-left figures are AFTER federal income tax and payroll tax unless marked "before tax". Items marked VERIFY must be checked at the source before recording.

## Title, thumbnail, one idea
- Title (accurate, 60 characters): "Two Kids in Daycare Cost More Than Rent in 9 of 10 US Cities". Alternates: "I Priced Daycare in 10 US Cities. One Family Is Left With $316" (curiosity) and "Cheapest Daycare City, Still Broke: Houston" (twist angle). The claim only holds for two kids (infant + preschooler) in center care, so keep "two kids" in the title.
- Thumbnail: one giant number ("$316"), at most three words ("LEFT / MONTH"), one city ("Washington, DC"), a draining budget bar or a visible reaction. Make 2 to 3 versions and use YouTube's thumbnail test: "$316" vs "9 of 10" vs "$4,474". Put "estimates, illustrative family" in the description so the number is not read as every family's reality.
- Free sheet: `data/video4/free_sheet/PayRanked_Daycare_Calculator.xlsx` (viewer picks a city, types their own income, rent, daycare, gets money left after tax; every default matches this script). Mention it in the hook tease, at #1 and in the close; pin the link. Upload to Google Sheets (File > Import) to share a link.
- One ranking: money left each month after federal and payroll tax, for a renter household WITH A CHILD UNDER 6 (Census PUMS), in center care, after rent and daycare (`rank_left_after_tax`).
- On-screen source corner, every scene: "NDCP 2022 prices adjusted to 2025 (BLS day-care CPI); ACS 2025 rent; Census PUMS 2024 renter-household-with-child-under-6 income, scaled to 2025 with each metro's own ACS income growth; medians; federal and payroll tax estimated, married filing jointly, 2026 rules."
- Limits note, once, at the method: "Renter households with a child under 6 (not the all-renter median). County childcare prices, metro rent and income. Estimates. Excludes the EITC, state and local income tax, and health insurance."

## 0:00-0:40 Hook (budget bar drains)
Open on the number, before any character: "This family earns about $93,000 a year and has $316 a month left. After rent. After daycare. After tax."
- Then: "Meet Jess and Dan in Washington, DC." (On screen: "an illustrative family built from the city's medians", not real people.)
- "Rent: $2,168 a month. Daycare for an infant and a four-year-old: $4,474 a month. Daycare costs twice the rent." (DC: 206% of rent) (bar drains) "What's left, after federal and payroll tax: about $316. Before food, gas, or health insurance."
- "I ran the same family through 10 US cities. In 9 of them, two kids in daycare cost more than rent. Only one city breaks that rule. And two more flip the story once you look at what's actually left. Stay for the last part: what actually helps, and a free sheet where you can run your own city."

## 0:40-1:10 How I measured it (30 s, diagram only)
Diagram: income - tax - rent - daycare = left. A source chip appears with each term, a new element every 2-3 seconds.
- "Income: renter households with a child under 6, from Census PUMS microdata, scaled from 2024 to 2025 with each metro's own income growth. Rent: median rent, ACS 2025. Daycare: infant plus four-year-old, center care, from the Labor Department's childcare price database (county estimates, 2022; Philadelphia 2020), adjusted to 2025 with the BLS day-care price index."
- "Taxes: federal income tax and payroll tax for a married couple with two kids, 2026 rules. No state tax, no health insurance. Treat this as an order, not a budget."
- Guess beat 1 (2 s on screen): "Which city leaves the least? You already know my hook. Which leaves the most?"

## 1:10-5:30 The countdown, #10 to #1 (speeds up)
Open loop at the start: "Miami is the one city where daycare costs less than rent. And two cities on this list flip the story on what's left. Keep watching."
Per city: "#N: City. Rent X, daycare D, left L after tax." One fact. #10-#7 about 14 s each, #6-#4 about 20 s, #3-#1 about 45 s with a budget-bar close-up.

| # | City | Rent | Daycare (2025) | Take-home / mo | Left (after tax) | One fact |
|---|------|------|----------------|----------------|------------------|----------|
| 10 | Atlanta | $1,813 | $1,947 | $5,725 | $1,965 | Most money left of the 10; daycare 107% of rent |
| 9 | Dallas | $1,744 | $1,871 | $5,497 | $1,882 | Daycare 107% of rent |
| 8 | Miami | $2,151 | $1,799 | $5,472 | $1,522 | The only city where daycare is cheaper than rent: rent does the damage |
| 7 | Phoenix | $1,836 | $2,433 | $5,743 | $1,474 | 4th priciest daycare, 7th worst after tax; daycare 133% of rent |
| 6 | Los Angeles | $2,170 | $2,444 | $6,007 | $1,393 | 3rd priciest daycare, only 6th worst: incomes run higher here |
| 5 | Houston | $1,550 | $1,784 | $4,571 | $1,237 | Cheapest daycare of the 10, but still 5th worst on money left |
| 4 | Philadelphia | $1,638 | $2,308 | $5,140 | $1,194 | Uses 2020 prices adjusted to 2025 (no 2021-22 data), say so |
| 3 | Chicago | $1,620 | $2,370 | $5,138 | $1,148 | 5th priciest daycare, 3rd worst left |
| 2 | New York | $1,932 | $2,833 | $5,640 | $875 | 2nd priciest daycare |
| 1 | Washington | $2,168 | $4,474 | $6,958 | $316 | Daycare 206% of rent |

Beats: before #5, guess beat 2 ("This city has the cheapest daycare of all 10. Where do you think it lands on money left?"). At #6, open loop: "Next, the five where it hurts most." Around 4:00 mid-video reset: "Halfway. Here's what surprised me: the cheapest daycare in the whole list is in the city with the 5th-least money left." Before #1, guess beat 3 (last): "Think about what you guessed at the start."
Counterintuitive city in the bottom five: Houston (cheapest daycare of the 10, but still near the bottom on money left, because incomes there are also the lowest of the 10).
Refund note, say once on screen: in five cities (Houston, Chicago, Philadelphia, Miami, Dallas) the estimated federal tax is negative, meaning the child tax credit exceeds the tax owed and part of it arrives as a refund when you file. Label: estimate.

NOTE: ranking source. This countdown uses `rank_left_after_tax` (decided Nov 27, 2026). Versus the before-tax order (`rank_left_2025`, worst first), six cities move: Houston 3rd to 5th, Miami 6th to 8th, Chicago 4th to 3rd, Philadelphia 5th to 4th, Los Angeles 7th to 6th, Phoenix 8th to 7th. Washington, New York, Dallas and Atlanta do not move.

## 5:30-6:40 The twist (lines cross)
Two rankings side by side: by daycare price (priciest first) and by money left after tax (worst first). Lines connect each city and cross.
- Price rank: DC 1, New York 2, Los Angeles 3, Phoenix 4, Chicago 5, Philadelphia 6, Atlanta 7, Dallas 8, Miami 9, Houston 10. (Depends only on daycare cost, not income.)
- Money-left rank, after tax (worst first): DC 1, New York 2, Chicago 3, Philadelphia 4, Houston 5, Los Angeles 6, Phoenix 7, Miami 8, Dallas 9, Atlanta 10.
- VO: "Washington is worst on both lists, so no surprise at the top. But look at Houston: cheapest daycare of all 10 cities, yet 5th worst on money left, because incomes for renter families with young kids are also the lowest of the 10 there. And Los Angeles: 3rd most expensive daycare, but only 6th worst, because incomes run higher."
- "The city with the priciest daycare isn't always the city where it hurts most, and the city with the cheapest daycare isn't automatically the easiest, either. Check what's left, not just the price tag."
- Honest framing: the order depends on the income measure and on taxes. Before tax, the same family ranks Houston 3rd worst; after tax its refundable child tax credit moves it to 5th. Say on screen that the ranking is sensitive to which income measure you use. Philadelphia is still the least certain city on price (older prices).

## 6:40-7:30 The reality check (one city, one slide)
Same Jess and Dan, DC. Assumptions on screen: married filing jointly, 2026 rules, standard deduction $32,200, 10% and 12% brackets, $2,200 child tax credit per child, 7.65% payroll tax, no state or local tax, no EITC, no health insurance.
- Federal income tax about $2,402; payroll tax $7,116; take-home about $6,958 a month.
- "After taxes, rent and daycare: about $316 a month left. Before health insurance, food or transport." Label: estimate.
- Contrast: before tax the same family shows $1,110 left. Taxes take about $794 a month of it. Say which basis you are using if you show both numbers.
- Honesty moment (say once, about 10 seconds, on screen): "One caution. This depends on whose income you use. If I use the median of all renter households in the DC area, about $86,000, instead of renters with a child under 6, the same family has about minus $129 a month left. The order of cities holds up better than any single number, so treat this as a ranking, not a budget." (Checked with the free sheet: DC with $86,366 income gives -$129.)

## 7:30-8:30 Can they cut the bill? (home care)
Center care vs family home care, same data (MFCC columns), 2025 prices.
- Savings per month: Phoenix $651, Washington $579, New York $552, Philadelphia $456, Chicago $424, Atlanta $340, Miami $329, Dallas $188, Houston $177.
- Twist inside the twist: Los Angeles home care costs $122 a month MORE than center care in this data.
- "Home care doesn't fix Washington: still only about $895 left a month after tax, better than center care's $316 but far below the other cities." (money_left_after_tax + home_saving_monthly, DC, 2025)
- After-tax money left with home care, for reference: Atlanta $2,305, Phoenix $2,125, Dallas $2,070, Miami $1,851, Philadelphia $1,650, Chicago $1,572, New York $1,427, Houston $1,414, Los Angeles $1,271, Washington $895. (Before-tax equivalents are in `money_left_home_care_before_tax`; the after-tax figures above are `money_left_home_care_after_tax` and match the calculator workbook, Cities!P.)

## 8:30-9:20 What helps (keep it short)
- Real-world fact (10 s): "Help exists, but it doesn't reach most families. HHS estimated that in fiscal 2022, only 16 percent of children eligible under federal rules, about 1.8 million of 11.8 million, actually received a subsidy." Say "fiscal 2022" on screen. (Under stricter state rules it is 20 percent.) Source: HHS ASPE, "Estimates of Child Care Subsidy Eligibility & Receipt for Fiscal Year 2022" (Rendon and Swenson, July 2026), checked Nov 27, 2026; newest release on the ASPE page.
- News beat (15 s): "Washington dropped the federal requirement that states cap childcare copays at 7% of income in 2026. States now set their own copay rules." (Verified against Federal Register 2026-09382, effective July 13, 2026. Do NOT say "federal law caps copays at 7%". HHS says it will not recommend a replacement benchmark and calls the old 7% figure, based on 2011 data, outdated, so do not call 7% a federal benchmark either. As of March 2026, 31 states and DC limit copays to 7% of income or less under their own plans (Federal Register summary), so "some states keep their own cap" is accurate.)
- Dependent Care FSA: up to $7,500 for 2026 if the employer's plan allows it (employers are not required to adopt the higher limit; $3,750 if married filing separately; this is the dependent care FSA, not the $3,400 health FSA) (limit confirmed Nov 27 from several law-firm, HR and tax sources). Pre-tax, and exempt from payroll tax (standard rule, recorded in the Nov 27 IRS re-check below). Formula on screen: 7,500 x (12% + 7.65%) = $1,474 a year for Jess and Dan. Hypothetical higher earner in the 22% bracket: 7,500 x (22% + 7.65%) = $2,224.
- Catch: the Child and Dependent Care Credit counts expenses up to $6,000 for two kids, and FSA dollars reduce them, so a $7,500 FSA uses up the credit. 2026 credit rate (confirmed Nov 27: IRS OBBBA page and several tax sources): 50% of those expenses at the lowest incomes, stepping down to 35% by roughly $45,000 of joint income, staying at 35% until $150,000, then phasing toward 20%. For a household near $93,000 that is 35% of $6,000 = $2,100 (nonrefundable), versus $1,474 from the FSA, so for a household like Jess and Dan the credit is the bigger saving, because every dollar moved into the FSA cuts the credit base by a dollar. Say "for a household like this one", never "always".
- Decision tree on screen (3 questions, keep to 20 s): 1) Does your employer offer a dependent care FSA? No: claim the child and dependent care credit (Form 2441). Yes: go to 2. 2) Is your income tax already near zero after the child tax credit (like Houston and Miami in this video)? Yes: the FSA still saves the 7.65% payroll tax, and the credit is nonrefundable so it may give you little. No: go to 3. 3) Compare: the FSA saves (your tax bracket + 7.65%) on up to $7,500, while the credit is a percentage of up to $6,000 and FSA dollars reduce those expenses. For Jess and Dan the credit wins ($2,100 vs $1,474), but it depends on income and on how much tax you owe, so check Form 2441 or ask a tax professional. Always: look up your state's subsidy program, your plan's sign-up window, and what happens to unused money. (General information, not tax advice. Credit rates by income are now confirmed, but don't read a table on screen; say "about 35% for many middle-income families".)
- On screen for 3 s: "General information, not tax advice."

## 9:20-10:00 Close
- Final ranking frame held. "Washington leaves the least. Atlanta leaves the most. The number to check is what's left, not just the daycare bill."
- "To earn enough that rent plus daycare is half your pay, a family needs about $159,400 in Washington, $114,400 in New York, $86,800 in Dallas. Put your city in the comments and I'll reply with your number." (pin the sources and sheet link yourself the minute you publish)
- Free sheet (10 s): "I put every number from this video into a free sheet. Pick your city, type your own income, rent and daycare, and see what's left. Link is pinned and in the description."
- One subscribe ask, then the series hook: "This is part of the PayRanked series. Next video: I take what a salary really buys in each metro, the rent gap from my last video, and the daycare numbers from this one, and put all ten cities into a single ranking, with state tax and the other costs this video leaves out. Subscribe so you see where your city ends up." (No date and no result promised in the line, so it stays true if the release moves. Do not say "video 4 of N". If the combined video slips past the week of December 16, keep this line anyway.)

## Salary needed (rent + daycare = 50% of gross), 2025 prices
Washington $159,400 (1.71x the PUMS renter-with-young-child median income) · New York $114,400 (1.56x) · Los Angeles $110,700 (1.40x) · Phoenix $102,500 (1.37x) · Chicago $95,800 (1.46x) · Miami $94,800 (1.34x) · Philadelphia $94,700 (1.44x) · Atlanta $90,200 (1.21x) · Dallas $86,800 (1.22x) · Houston $80,000 (1.39x). The 50% line is my assumption: say so on screen. These dollar thresholds are unchanged from earlier drafts (they depend only on rent + daycare), but the "x median income" multiples are recomputed against the new PUMS income basis.

## Open loops and where they close
- Hook "9 of 10 cities" closes in the countdown (Miami is the one exception) and at the twist. The free-sheet promise closes in the last 40 seconds.
- 1:10 "two more flip the story" closes at the twist (Houston: cheapest daycare, 5th worst left; Los Angeles: 3rd priciest daycare, only 6th worst) and the home-care LA result.
- "What actually helps" closes at 8:30.
- Each guess beat closes within 15 seconds. Drop any tease the final data cannot pay off.

## Verify before recording
1. DONE (Nov 26, 2026): BLS day-care CPI checked against series CUUR0000SEEB03 and all dollar figures recomputed (see verification log).
2. DONE (Nov 27, 2026): IRS 2026 figures: standard deduction $32,200 and brackets confirmed from IRS; child tax credit $2,200 and $1,700 refundable per child confirmed.
3. DONE (Nov 27, 2026): FSA $7,500 limit (plan must adopt it), credit overlap and 2026 credit rates (35% at about $93,000 joint income) confirmed; payroll-tax exemption per the earlier re-check.
4. DONE (Nov 27, 2026): 7% copay cap removal confirmed in the Federal Register text (91 FR 25796, effective July 13, 2026). HHS will not recommend a replacement benchmark.
5. Philadelphia: 2020 prices, and why. New York: all five boroughs share one state-level estimate. DONE (Nov 27, 2026): NDCP rows and imputation flags checked against the DOL file, see the source-check entry below. On screen call the daycare figures "estimates", not "reported prices".
6. DONE (Nov 27, 2026): income basis switched from all-renter median to Census PUMS renter households with a child under 6, scaled from 2024 to 2025 with each metro's own ACS income growth. See verification log below.
7. DONE (Nov 27, 2026): countdown, twist, hook, thumbnail, home-care line and close now run on after-tax money left (`rank_left_after_tax`). Houston's federal tax line independently recomputed and confirmed, see the full verification pass below.

## Verification log (Nov 26, 2026)
Confirmed against IRS and secondary sources:
- 2026 standard deduction, married filing jointly: $32,200 (IRS inflation-adjustment release).
- 2026 MFJ brackets: 10% up to $24,800, 12% above that, 22% above $100,800 (IRS release). (Nov 27 update: the DC tax is now $2,402 on the PUMS income basis; the $1,604 and $6,607 figures in the next bullet are from the old all-renter basis and are superseded.)
- Dependent Care FSA limit: $7,500 per household, $3,750 if married filing separately (KPMG, Ramsey/IRS summaries). Still quote the IRS wording on screen.
- Child tax credit: $2,200 per qualifying child (several sources; check IRS wording).
- Recomputed by hand from the table (old all-renter basis, superseded): DC federal tax $1,604, payroll $6,607, 50% income-needed $159,400, and the quoted gaps (Phoenix vs Houston $649, Chicago vs Phoenix $104, Philadelphia vs New York $5), all recomputed after the BLS CPI update.

Confirmed in a second pass (Nov 26, 2026):
- 7% copay cap removal: HHS/ACF final rule "Restoring Flexibility in the CCDF", Federal Register 2026-09382, published May 12, 2026 (91 FR 25796), effective July 13, 2026. It repeals the federal requirement that states cap CCDF family copayments at 7% of income; states now set their own structures. Say "states are no longer required to cap copays at 7%", not "the cap is gone everywhere" (many states kept it). https://www.federalregister.gov/documents/2026/05/12/2026-09382/restoring-flexibility-in-the-child-care-and-development-fund-ccdf
- Credit/FSA overlap: IRS Topic 602 says care expenses must be reduced by employer dependent care benefits excluded from income. Cap is $6,000 for two or more children (2026), so a $7,500 FSA wipes out the credit base entirely. For 2026 the credit rate ranges 20% to 50% (top rate raised from 35% by the 2025 tax law); expense caps unchanged; credit is nonrefundable. Use a single line on screen: "With two kids, a $7,500 FSA uses up the $6,000 credit limit, so you take one or the other." https://www.irs.gov/taxtopics/tc602
- Negative federal tax in the table is valid, not an error: the child tax credit is $2,200 per child, of which up to $1,700 per child is refundable (15% of earnings above $2,500). CORRECTED Nov 27 (this said "nine cities" and Houston $1,823, both from the old income basis): five cities have a negative number (Houston, Chicago, Philadelphia, Miami, Dallas) and the largest unused credit is Houston, $1,877. In all five the unused credit is below the refundable limit for two kids ($3,400) and below 15% of earnings above $2,500, so the full amount is refunded. Wording on screen: "net federal tax after child tax credit; the refund part arrives when you file (or sooner if you adjust withholding)". It is a yearly refund, so show it as an estimate.

Still open:
- (BLS day-care CPI: closed, see verification log.)
- (Family income from Census PUMS: closed, see Nov 27 entry below.)
- Before-tax vs after-tax countdown order: CLOSED Nov 27, after-tax chosen.
- Houston's -$1,876 federal tax figure: CLOSED Nov 27, recomputed independently (see below).
- IRS items re-checked Nov 27: $1,700 refundable limit holds for 2025 (IRS page) and 2026 (IRS draft instructions as reported by CBPP and Kiplinger); dependent care FSA contributions are exempt from federal income tax, Social Security and Medicare tax (employer and university benefit pages, $7,500 limit for 2026, plan permitting); the child and dependent care credit rate rises to a 50% maximum from 2026 on $3,000 (one child) or $6,000 (two or more) of expenses (IRS One Big Beautiful Bill provisions page). Still not read directly: Pub 503 and Form 2441 themselves, so keep any on-screen credit figure to these headline numbers. The $2,200 CTC, the $7,500 FSA limit (with the employer-plan caveat) and the 7% copay repeal were re-checked on Nov 27 against secondary sources and the Federal Register; see the source-check entry below.

## Verification log (Nov 27, 2026) — income basis switch
- Source: `data/video4/pums_renter_kids_income.csv`, built by `scripts/fetch_pums_renter_kids.py` via GitHub Actions. ACS PUMS fell back to 2024 microdata (2025 PUMS not yet published); say so on screen.
- Cross-check against the ACS 2025 all-renter table passed for all 10 metros, worst gap Phoenix at 2.9% (threshold 5%). All 10 metros had 1,000+ sampled households with a child under 6; none flagged noisy (minimum sample Phoenix, n=1,000).
- Methodology (Option C, growth-adjusted): rather than substituting the raw 2024 PUMS child-under-6 income directly (which would mix data vintages with the 2025 rent/price figures and overstate how bad Houston looks, since ACS showed an ~11% one-year renter-income jump there), each metro's 2024 PUMS child-under-6 income was scaled to 2025 using that metro's own ACS 2025-vs-2024 all-renter income growth — the same logic already used for the BLS CPI daycare adjustment.
- Effect: Washington's before-tax hook moves from $555 to $1,110 (all-renter basis to PUMS-with-young-child basis); the after-tax figure for Washington flips from about -$129 to about +$316. Houston moves from 7th-worst to 3rd-worst on before-tax money left; this is a real effect of using the correct population (renter households with young kids), not a vintage artifact — the raw/unadjusted 2024 substitution would have pushed Houston to 2nd-worst, which the growth adjustment avoids.
- `video4_final_table.csv` regenerated with this basis; added a `rank_left_after_tax` column so the countdown can be ordered either way.

## Retention checks
Something new on screen every 2-3 seconds (method section is the risk). Three guess beats, one mid-video reset, one recap at the end only. Count spoken words after filling the numbers; publish at the length it lands. Listen at 1.5x and cut anything boring. After upload, fix the biggest drop on the retention graph in the next video.

## BLS CPI check (Nov 26, 2026)
- Source: BLS series CUUR0000SEEB03 (Day care and preschool, U.S. city average, CPI-U, not seasonally adjusted), monthly data downloaded from data.bls.gov.
- Annual averages computed from the monthly values: 2020 311.887, 2022 330.305, 2025 386.417. BLS did not collect October 2025 (funding lapse), so the 2025 average uses 11 months.
- Annual changes: 2021 +1.88%, 2022 +3.95%, 2023 +5.64%, 2024 +5.35%, 2025 +5.12%. The first four matched the values used before; 2025 was +5.32% before and is +5.12% now.
- Factors: 2022 to 2025 = 1.1699 (was 1.1721); 2020 to 2025 = 1.2390 (was 1.2413). Dec-to-Dec 2022 to 2025 is 1.1603, shown only as a cross-check.
- Effect: no ranking changes; no dollar figure moves by more than $8. All tables, the CSVs and the numbers above were regenerated with scripts/video4_recompute.py.
- On screen, say "2022 prices adjusted to 2025 with the BLS day-care index (+17%)". Philadelphia: "2020 prices adjusted (+24%)".

## Full verification pass (Nov 27, 2026): after-tax switch
Recomputed from the repo files only (CSV, PUMS file, ACS 2025 JSON, NDCP CSV, BLS workbook); the table's income column was backed out as (money left + rent + daycare) x 12.
- Income: PUMS 2024 child-under-6 median x (ACS 2025 renter median / ACS 2024 renter median) reproduces the income used in all 10 cities within $8 a year (rounding). Houston $57,360.
- Rent: matches ACS 2025 median gross rent in all 10 cities, exact.
- Daycare: NDCP infant + preschool center weekly x 52/12 x CPI factor reproduces the CSV within $1 in all 10 cities (Philadelphia on 2020 prices). Home-care savings within $1.
- BLS CPI annual averages recomputed from the workbook: 2020 311.888, 2022 330.305, 2025 386.417 (11 months). Factors 1.1699 (2022 to 2025) and 1.2390 (2020 to 2025).
- Taxes, all 10 cities: married filing jointly, standard deduction $32,200, 10% to $24,800 taxable, 12% to $100,800, 22% above, minus $4,400 child tax credit, plus 7.65% payroll. Federal tax, take-home and after-tax money left each reproduce the CSV within $1 in every city.
- Refundable credit check: in the five negative-tax cities the unused credit is below both $3,400 (2 x $1,700) and 15% of earnings above $2,500. Houston: taxable $25,160, tax $2,523, credit $4,400, unused $1,877, cap $3,400 and 15% test $8,229, so the full amount is refundable.
- Ranks recomputed: `rank_left_2025`, `rank_left_after_tax`, `rank_price_2025` all match. Daycare exceeds rent in 9 of 10 cities (Miami is the exception at 83.6%).
- Not modeled, state on screen: EITC (a family with two kids at these incomes would likely receive some in the lower-income cities, so after-tax money left is if anything understated there, most for Houston), state and local income tax (would lower the after-tax figure most in New York, DC, Chicago, Philadelphia and Los Angeles), health insurance.
- Superseded by the source-check entry below: the PUMS run and the NDCP rows have now been checked.

## Source check (Nov 27, 2026): PUMS run, NDCP file, flags
- PUMS run: confirmed from the repo and the GitHub Actions history. Workflow `fetch-pums-renter-kids.yml` calls the Census API (`api.census.gov/data/<year>/acs/acs1/pums`) with the `CENSUS_API_KEY` repo secret, state by state, variables SERIALNO, SPORDER, HINCP, ADJINC, WGTP, TEN, HUPAC, TYPEHUGQ, filtered to SPORDER=1, TEN=3 (renters), TYPEHUGQ=1. The 2025 request returned HTTP 404 and the script fell back to 2024 (`data/video4/pums_run.log`). The last two successful runs (workflow_dispatch on video-4, Nov 26) produced the committed CSV; earlier runs failed and were fixed. All-renter medians match the ACS table within 3% in all 10 metros (worst Phoenix 2.9%). Record: method = Census API with key, vintage 2024, variable list above.
- 2025 PUMS: not published as of the last Census schedule check (Oct 13, 2026 update showed the 1-year PUMS as "TBD"). On screen say "2024 Census microdata, adjusted to 2025 with ACS metro income growth". Do not call it "2025 PUMS". When it is released, rerun the workflow with year 2025 and compare the ranking.
- NDCP rows: the repo file `ndcp_10_metros_2018_2022.csv` matches the DOL NDCP2022 workbook for the 2022 center infant, toddler and preschool prices in all 9 cities that have 2022 data (DC, New York, Chicago, Houston, Los Angeles, Phoenix, Miami, Dallas, Atlanta), exact to the cent. Philadelphia has no 2021 or 2022 values; the 2020 row (infant $235, preschool $195, flag 3) is what the script uses. Not yet checked: the family-home (MFCC) columns behind the home-care savings, because they were not in the comparison table.
- NDCP family-home columns (MFCC): checked against the DOL workbook (cell-by-cell diff of the repo CSV: all 630 price and flag cells match). Home-care savings recomputed from the DOL family-home prices (infant plus preschool, weekly to monthly, same CPI factors) and match the table within $1 in all 10 cities; DC "$895 left with home care" confirmed (Atlanta 2,305, Phoenix 2,125, Dallas 2,070, Miami 1,852, Philadelphia 1,651, Chicago 1,572, New York 1,428, Houston 1,414, Los Angeles 1,270; Miami, Philadelphia, New York and Los Angeles differ from the table by $1 from rounding). Los Angeles home care costs MORE than center care in the DOL data (saving about minus $123), so do not claim home care saves money in every city.
- Flags 1/2/3 (MCInfant_flag etc.): CORRECTION to the earlier note. These are not imputation flags. Tested against the six-month price columns in the workbook (70 rows): 1 = all six-month prices in the age group are identical, 2 = one price clearly most common, 3 = tie or weak majority, highest price used. This matches the technical report's rule (broader age-group price = most common six-month price, ties go to the highest) and its statement that an indicator shows how the value was derived. The data dictionary (Appendix C/D) itself was not reachable, so this is inferred from the data, not read from the definition.
- Imputation flags (five digits, per the DOL report: 1 age-group imputation, 2 weekly conversion, 3 county from statewide data, 4 percentile imputation, 5 estimated for a year between survey years): DC, Dallas, Houston, Miami, Phoenix are 01000 (converted to weekly prices only); New York is 00000 (none); Los Angeles and Atlanta are 00001 (2022 estimated between survey years); Chicago and Philadelphia (2020) are 01001 (both). So 4 of 10 prices are estimated from other survey years and the rest are converted survey prices. Keep the on-screen label "estimates".
- DC: CORRECTION to the earlier caution. DC's 2022 price is flagged 01000, so it was not carried over from 2021 under the 25% cap. The file has DC only for 2022, and DC replaced its market survey with a cost model (the DOL report says DC is the one place that published market rates alongside its cost study). DC infant $490, toddler $450.60 and preschool $392.50 are the most common six-month prices per age group, ties going to the higher price (infant six-month center prices: {'MCBto5': '490', 'MC6to11': '490', 'MC12to17': '450.6', 'MC18to23': '450.6'}).
- CPI: unchanged. 2025 is an 11-month average (October 2025 not collected). BLS now has 2026 data through October (about 399.6, roughly 3% above the 2025 average). Prices are scaled to 2025 to match the 2025 ACS rent; scaling to 2026 would raise every daycare figure by about 3%. Decision: keep 2025 for consistency with rent and income, and say so.
- IRS and copay items: $2,200 CTC and $32,200 standard deduction confirmed; $7,500 dependent care FSA applies only if the employer adopts it; the 7% copay is no longer a federal requirement (Federal Register 2026-09382) and HHS says it will not recommend a replacement benchmark (the old 7% figure rested on outdated 2011 data). CORRECTION Nov 27: an earlier note here called 7% "still the federal affordability benchmark"; that was wrong.

## Publish checklist
- Title, 2 to 3 thumbnails (use the thumbnail test), chapters from the section times above, description with sources (NDCP/DOL, BLS CPI, Census PUMS 2024 and ACS 2025, IRS, HHS ASPE) and the line "estimates; illustrative family; excludes EITC, state and local tax, health insurance".
- Pinned comment with the free-sheet link. Reply to city comments with the number from the sheet.
- Upload `PayRanked_Daycare_Calculator.xlsx` to Google Sheets and set it to view-only, or share the .xlsx.

## Added Nov 27, 2026: free sheet, honesty moment, real-world fact
- The sheet's formulas reproduce `video4_final_table.csv` exactly for all 10 cities (rank, tax, take-home, money left, income needed, home-care money left). `scripts/video4_build_table.py` now matches the committed table exactly too; the committed table had used each metro's income growth rounded to four decimals, which the script now does.
- DC with the all-renter median income ($86,366, ACS 2025) gives -$129 in the sheet, confirming the honesty-moment number.
- Real-world fact: HHS ASPE fiscal 2022 fact sheet (July 2026): 11.8 million children eligible under federal rules, 1.8 million received subsidies = 16 percent (20 percent under state rules). Replaces the older fiscal 2018 figure (15 percent).
