# Map countdown beat map (Steps 1–7 design source of truth)

Locked voiceover first. Nothing here changes scene ids, durations, line mapping, voice clips, `data/`, or the kit pin.
All 15 countdown scenes render the **same** `<MapWorld t={absoluteSeconds} />`; inside `MapWorld` the clock is re-rooted at
`t0 = 0` so every `KLine` / `KNumber` / `HeroNumeral` receives absolute film frames. During each 0.5 s scene overlap both
scenes therefore draw pixel-identical map, columns, pins, arcs and text, so the layout's spring dissolve is invisible.

## Confirmations from `data/` and the locked script (no invented figures)

- **Order**: `rank_left_after_tax` 10 → 1 = **most money left first → least money left last** (Atlanta $1,965 down to
  Washington $316). Confirmed against `data/final_table.json`, `data/countdown_cards.json` and `scripts/lines.csv`.
- **Main city / hero**: **Washington, DC, rank #1**, money left **$316**/month (`countdown-1`, scene 214.20–228.10 s).
  Daycare $4,474 is **206.4 %** of rent $2,168 ("double the rent"); income needed for 50 % is $159,400 = **1.71×** median
  ("71% more"). Calls back to the hook's `$316` lit numeral, green sliver and rent/daycare/tax bands.
- **Family**: **4 people** — married couple (2 adults) + two kids (infant + four-year-old), center care
  (`docs/video4-data-source-notes.md`, `method`, `reality-waterfall`). Mark = `FamilyMark` (2 large + 2 small dots).
- **Column grammar**: gross monthly income = `takehome_monthly + (fed_tax_annual + fica_annual)/12`
  = `rent + daycare + tax + money_left` (checked in code for all 10 rows to within $1 rounding). Bottom → top:
  **rent blue → daycare coral → tax violet-grey → money-left green cap**. Total column top = gross month, so Houston's and
  Chicago's low take-home read directly as a lower column top even where daycare is cheap.
- **One shared dollar scale**: at every frame `t` all ten columns use one `unitsPerDollar(zoom) = 0.02 * 2^(-0.45 * zoom)`
  plane units of height per dollar (`projection.ts`, perspective `D = 1.8 * max(W,H)`). The zoom compensation is one global
  scalar read identically by all ten cities, so relative band and column heights are exact everywhere; net screen height
  grows from ~24 % of frame height at #10 to ~50 % at #1 (squeeze escalation) while keeping DC's $7,751 top inside the
  safe area. (Higher `pitch` = lower oblique camera = taller vertical columns on screen via `sin(pitch)`.)
- **Negative federal tax (5 cities, `countdown-flag`)**: Houston −$1,876/yr, Chicago −$861, Philadelphia −$856,
  Miami −$262, Dallas −$216 (`fed_tax_annual < 0` in `final_table.json`).

### City data, deltas and the band that drives each result

Monthly tax = `(fed_tax_annual + fica_annual) / 12`. Delta = previous city's `money_left_after_tax` − this city's
(computed in code from data only; #10 is the baseline and has no delta arc).

| countdown | rank | city (kit id / CBSA / state FIPS) | lat, lng (`kit/public/kit/map/cities.json`) | rent | daycare (price rank) | tax/mo | take-home | gross/mo | money left | delta vs prev | band that drives it (from script + data) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| countdown-10 | #10 | Atlanta (`atlanta` / 12060 / GA 13) | 33.7490, −84.3880 | $1,813 | $1,947 (#7) | $491 | $5,725 | $6,216 | **$1,965** | baseline | **Green money-left**: moderate rent + mid daycare on solid pay → "Most breathing room of the 10"; needs only 1.21× |
| countdown-9 | #9 | Dallas (`dallas` / 19100 / TX 48) | 32.7767, −96.7970 | $1,744 | $1,871 (#8) | $436 | $5,497 | $5,933 | **$1,882** | **$83** less than Atlanta | **Blue rent + low coral**: 2nd-lowest rent, 2nd-cheapest daycare, small fed refund (−$216/yr) |
| countdown-8 | #8 | Miami (`miami` / 33100 / FL 12) | 25.7617, −80.1918 | $2,151 | $1,799 (#9) | $430 | $5,472 | $5,902 | **$1,522** | **$360** less than Dallas | **Blue rent**: the only city where rent > daycare (daycare 83.6 % of rent); blue band overtakes coral |
| countdown-7 | #7 | Phoenix (`phoenix` / 38060 / AZ 04) | 33.4484, −112.0740 | $1,836 | $2,433 (#4) | $496 | $5,743 | $6,239 | **$1,474** | **$48** less than Miami | **Coral daycare**: "$2,433 — the 4th most expensive of the 10" on moderate rent ($1,836) |
| countdown-6 | #6 | Los Angeles (`los-angeles` / 31080 / CA 06) | 34.0522, −118.2437 | $2,170 | $2,444 (#3) | $561 | $6,007 | $6,568 | **$1,393** | **$81** less than Phoenix | **Column height (take-home $6,007)**: 3rd priciest daycare + highest rent, rescued by "Incomes run higher here" (2nd-highest take-home) |
| countdown-5 | #5 | Houston (`houston` / 26420 / TX 48) | 29.7604, −95.3698 | $1,550 | $1,784 (#10) | $209 | $4,571 | $4,780 | **$1,237** | **$156** less than Los Angeles | **Low column top (lowest take-home $4,571)**: cheapest daycare + lowest rent still 5th worst; needs 39 % more (1.39×) |
| countdown-4 | #4 | Philadelphia (`philadelphia` / 37980 / PA 42) | 39.9526, −75.1652 | $1,638 | $2,308 (#6) | $349 | $5,140 | $5,489 | **$1,194** | **$43** less than Houston | **Coral daycare (2020 vintage)**: "on 2020 prices — Pennsylvania just never published newer numbers" |
| countdown-3 | #3 | Chicago (`chicago` / 16980 / IL 17) | 41.8781, −87.6298 | $1,620 | $2,370 (#5) | $348 | $5,138 | $5,486 | **$1,148** | **$46** less than Philadelphia | **Low column top vs coral**: 5th priciest daycare on 2nd-lowest take-home ($5,138); needs 46 % more (1.46×) |
| countdown-2 | #2 | New York (`new-york` / 35620 / NY 36) | 40.7128, −74.0060 | $1,932 | $2,833 (#2) | $471 | $5,640 | $6,111 | **$875** | **$273** less than Chicago | **Coral daycare**: "2nd priciest daycare on the list" ($2,833) + $1,932 rent |
| countdown-1 | #1 | Washington, DC (`washington` / 47900 / DC 11) | 38.9072, −77.0369 | $2,168 | $4,474 (#1) | $793 | $6,958 | $7,751 | **$316** | **$559** less than New York | **Coral daycare = 2× blue rent**: highest take-home ($6,958) and highest tax ($793/mo) carved to $316; needs 71 % more (1.71×) |

Coordinate check: all ten cities exist in `kit/public/kit/map/cities.json`, `cities/alignment.json` and
`BAKED_CITIES` (`kit/src/kit/scenes/regionData.ts`). `cities.json` and `BAKED_CITIES` agree to ≤0.005° except Chicago
(`BAKED_CITIES` 41.882, −87.635 vs `cities.json` 41.8781, −87.6298 ≈ 0.6 km — downtown vs city-centre point). We use
`cities.json` lat/lng everywhere so pins and alignments agree; no city needs a manual coordinate fallback.

## Timing provenance (measured vs estimated — stated explicitly)

- Scene starts: **exact** from `video.project.json` (`sum(previous durations) − 0.5 s × index`).
- Clip starts inside a scene: **exact** (`onset = 0.1 s`, `gap = 0`).
- Phrase times: `said()` from `src/redesign/voice.ts`, which reads `src/redesign/voice.words.json` (offline kit word timer
  over the locked WAVs). Word boundaries matched by the recogniser are **measured**; spans the recogniser did not match
  (mostly spoken dollar figures, e.g. `countdown-2` matched 7/15 words, `countdown-4` 13/24) are **estimated** by
  character-share interpolation between neighbouring measured anchors (`voice.ts` header). Matched shares per line are
  listed below. `path.ts` calls `said()` directly, so re-timing the word anchors moves the path with the voice.

## Screen layout, safe area and geography traps

- **Safe area** (`safeRect(theme, 'title')` at 3840×2160): x ∈ [192, 3648], y ∈ [108, 2052] (5 % inset).
- **Persistent ranking ladder**: left column inside safe area, x 192..1016 px (96..508 design px), y 320..1872 px
  (10 slots, 160 px = 80 design px pitch; clears the top-left brand at y 108..190 and the bottom footer strip).
  Each slot is one 36 design px (72 px at 4K) line: `#10  Atlanta  $1,965`; unrevealed slots show `#N  —`. Slot fills on
  the city's spoken rank/name and its `$` rolls on the spoken money-left word. Active slot gets a spring lift + green rule.
- **Map focal zone**: camera look-at is shifted right to **60 % of canvas width** (x = 2304 px at 4K) so pins, columns and
  callouts live in x ∈ [1060, 3648], never under the ladder. Labels are placed inside
  `{x: 1060, y: 230, w: 2560, h: 1680}` with kit `layoutCallouts` / `leaderEnd`, avoiding pin heads, column shafts, the hero
  numeral box and the ladder. All text is upright in screen space (never inside a 3D-tilted transform).
- **Type floor**: every label, ladder row and callout title ≥ **36 design px = 72 px at 4K = 36 px at 1080p**. Numbers use
  `KNumber` / `HeroNumeral` (`NumberText`, tabular, motion blur). Labels sit on a matte `rgba(p.deep, 0.86)` scrim (no glass,
  no backdrop blur) so contrast ≥ 4.5:1 holds over coastlines and columns. Glass (`<Glass tier="card">`) only on
  `countdown-flag` (utility).
- **Geography trap 1 — NY / Philadelphia / DC** (~81 mi NY–Philly, ~124 mi Philly–DC, ~204 mi NY–DC; 42 / 64 / 106 plane
  units, i.e. 90 / 138 / 228 px at 4K national zoom):
  - At **national zoom** (intro, halfway, guess, finale): no city text labels on the NE pins — only pins/columns, with names
    and values in the ladder (plus at most one active callout).
  - At **regional zoom** (≥ 2.7; Philly–DC ≥ 1,270 px and NY–Philly ≥ 830 px at 4K): all three can sit in one corridor
    frame with fixed non-crossing leader sides — **New York → NE (up-right)**, **Philadelphia → E/SE (right) or W when NY
    is right**, **Washington → SW (down-left)**. Unrevealed cities show no label.
- **Geography trap 2 — Dallas / Houston** (~225 mi; 117 plane units = 254 px at 4K national zoom):
  - National zoom: no text labels on TX pins (ladder carries them).
  - Texas two-city frame (`countdown-tease`, `countdown-5`, zoom ~1.9–2.7): **Dallas → NW (up-left)**,
    **Houston → SE (down-right)**, leaders diverge away from the shared column baseline.

## Escalation (#10 → #1)

- **Framing tightens**: resting zoom 2.55 (#10) → 2.65 (#9) → 2.75 (#8) → 2.90 (#7) → 3.00 (#6) → 2.75 (#5, keeps Dallas
  in frame) → 2.95 (#4, corridor) → 3.10 (#3) → 3.30 (#2) → 3.60 (#1 hero).
- **Light cools**: land/edge key-light tint mixes from `p.base`/`p.lift` toward cool graphite (`mixHex` with
  `theme.colors.tint.a` at low share, 0 → 0.18) as rank approaches #1; text tokens never change.
- **Green glow tracks money left**: sliver glow alpha scales with `0.35 + 0.65 * (left / maxLeft)` — widest halo at
  Atlanta $1,965, thinnest at DC $316, where the drama moves into the one lit `HeroNumeral`.
- **Move lengths vary**: long floats early (2.3–2.9 s) → short hops mid/late (1.5–1.9 s) → two hard cuts (tease 141.80 s,
  halfway 173.70 s, executed on the exact first frame after the outgoing scene unmounts so both overlapping scenes still
  match on every frame before the cut) → the one expensive DC descent (2.2 s) + finale pull-back (2.3 s).
- **Sound-ready hit points** (visual accents ready for SFX cues later, no audio changes now): pin-drop landing on city
  name, band carve on rent/daycare, delta arc arrival, sliver + NumberText landing on `$X`, hard cuts, hero `$316` land,
  final ten-city light-up.

## Scene-by-scene beat map (all 15 scenes; times = local s / absolute s)

| scene (abs start–end, dur) | rank / city / money left | band that drives it | spoken hit words: local s (abs s) [matched words] | camera move (depart → land, dur, zoom / pitch / bearing) | label placement & crowded pairs |
|---|---|---|---|---|---|
| `countdown-intro` (67.70–81.00, 13.3 s) | setup; Miami preview (84 % of rent); → #10 | national → Miami blue rent > coral → approach Atlanta | "least?" 1.31 (69.01); "most?" 3.85 (71.55); "Miami" 4.67 (72.37); "rent." 8.02 (75.72); "Two cities" 8.62 (76.32); "Keep watching" 12.07 (79.77) [12/12; 24/25] | 67.7–71.6 national hold z0.15 / p18° / b−6°, 10 ghost pins; **wide SE flyby** 71.6→74.2 (2.6 s) to Miami z1.7 / p24° / b8°; **tilted approach** 77.6→81.2 (3.6 s) to Atlanta z2.55 / p32° / b−14° | Ladder enters empty (67.9). National: pins only. Miami: single callout SE over water ("Rent 84% ← daycare" → rent $2,151 vs daycare $1,799). |
| `countdown-10` (80.50–94.30, 13.8 s) | **#10 Atlanta · $1,965** | green money-left (most breathing room); rent & daycare spoken first | "Number" 0.13 (80.63); "Atlanta" 1.02 (81.52); "Rent" 1.94 (82.44); "Daycare" 4.84 (85.34); "Left" 7.98 (88.48); "$1,965" 9.10 (89.60, est.); "Most breathing" 11.30 (91.80) [28/32] | Already arriving; settle z2.55 / p32° / b−14° by 81.4; **gentle orbital tighten** 88.4→92.9 (4.5 s) z2.55→2.80, b−14°→−6° on green cap | Atlanta label NE of green cap, clear of column; no crowded pair in frame. |
| `countdown-9` (93.80–104.50, 10.7 s) | **#9 Dallas · $1,882** (−$83 vs Atlanta) | blue rent ($1,744) + low coral ($1,871) → green | "Dallas" 1.03 (94.83); "Rent" 2.03 (95.83); "Daycare" 4.98 (98.78); "Left:" 8.09 (101.89); "$1,882" 8.56 (102.36, est.) [18/24] | **long westward low flyby** 92.9→95.2 (2.3 s, rho 1.35) Atlanta→Dallas z2.65 / p22° / b16°; slow settle push 101.8→103.2 z2.65→2.75 | Arc Atlanta→Dallas draws 93.0→95.0 with delta "$83 less than Atlanta" above arc apex. Dallas label **NW** (Houston unrevealed, quiet). |
| `countdown-8` (104.00–118.40, 14.4 s) | **#8 Miami · $1,522** (−$360 vs Dallas) | **blue rent** ($2,151 > $1,799 daycare) | "Miami" 1.92 (105.92); "Rent" 2.88 (106.88); "Daycare" 5.82 (109.82); "The only city" 7.59 (111.59); "rent costs more" 9.81 (113.81); "Left:" 12.12 (116.12); "$1,522" 12.55 (116.55, est.) [20/33] | **long Gulf flyby** 103.2→105.8 (2.6 s) Dallas→Miami z2.75 / p36° / b−20°; **low tilted side pass** 111.4→114.8 (3.4 s) p36°→46°, b−20°→12°, z2.75→3.00 to compare blue vs coral band heights | Arc Dallas→Miami over Gulf, delta "$360 less than Dallas". Miami callout sits **E over Atlantic** so land/keys stay clear. |
| `countdown-7` (117.90–129.30, 11.4 s) | **#7 Phoenix · $1,474** (−$48 vs Miami) | **coral daycare** ($2,433, 4th priciest) | "Number" 1.40 (119.30); "Phoenix" 2.23 (120.13); "Daycare" 3.18 (121.08); "4th most expensive" 6.55 (124.45); "Left:" 8.42 (126.32); "$1,474" 8.85 (126.75, est.) [19/25] | **long cross-country swoop** 116.9→119.8 (2.9 s, rho 1.8) Miami→Phoenix z2.90 / p28° / b10°; **coral-band push** 123.9→126.3 (2.4 s) z2.90→3.20, p28°→38° | Arc Miami→Phoenix across continent (seen during high swoop) + "$48 less than Miami" tag carried into Phoenix callout. Phoenix label NW over open land. |
| `countdown-6` (128.80–141.80, 13.0 s) | **#6 Los Angeles · $1,393** (−$81 vs Phoenix) | **column height / take-home $6,007** ("Incomes run higher here") after coral $2,444 | "Los Angeles" 1.99 (130.79); "3rd priciest" 3.02 (131.81); "6th worst" 5.99 (134.79); "Incomes run higher" 7.67 (136.47); "Left:" 9.41 (138.21); "$1,393" 9.96 (138.76, est.) [23/29] | **short basin hop** 128.5→130.0 (1.5 s, rho 0.9) Phoenix→LA z3.00 / p34° / b−24°; **low oblique crane along the tall column** 136.2→138.4 (2.2 s) p34°→48°, z2.98→3.12 (ground flattens, vertical gross top rises above costs) | Arc Phoenix→LA "$81 less than Phoenix". LA callout W over Pacific; Phoenix stays lit NE at frame edge without text if tight. **End of Step 4 prototype clip at 141.80.** |
| `countdown-tease` (141.30–146.90, 5.6 s) | unnamed Houston (cheapest daycare $1,784); money left "?" | coral daycare ($1,784, cheapest) with hidden green cap | "cheapest daycare" 0.94 (142.24); "Where do you think" 2.71 (144.01); "lands" 3.79 (145.09); "money left?" 4.21 (145.51) [15/18] | **HARD CUT at 141.80** LA close-up → Texas two-city frame z1.90 / p24° / b4°; **inquisitive push** 142.0→146.4 (4.4 s) z1.90→2.25 toward Houston | **Texas pair**: Dallas #9 label **NW**, Houston unlabelled ("?") SE coral band glowing; ghost rank pill near #10 on ladder ("cheapest → #10?"). Arc LA→Houston "$156 less than Los Angeles" queued for #5 reveal. |
| `countdown-5` (146.40–164.00, 17.6 s) | **#5 Houston · $1,237** (−$156 vs LA) | **low column top** (take-home $4,571, lowest of 10) vs cheapest daycare | "Houston" 1.11 (147.51); "Cheapest daycare" 2.03 (148.43); "Still 5th worst" 6.58 (152.98); "Left:" 8.23 (154.63); "$1,237" 8.83 (155.23, est.); "39%" 12.57 (158.97); "break even" 15.26 (161.66) [32/45] | Settle Texas pair z2.45 / p32° / b12° by 147.6 (Dallas in NW frame); **drop to low oblique** 152.8→155.0 (2.2 s) p32°→46°, z2.45→2.55 + level reference line from Dallas top → Houston short top; 39% bracket beat 158.9 | **Texas pair**: Dallas **NW** (leader up-left), Houston **SE** (leader down-right), ghost ladder pill springs #10 → #5 on "Still 5th worst". |
| `countdown-4` (163.50–173.70, 10.2 s) | **#4 Philadelphia · $1,194** (−$43 vs Houston) | coral daycare flagged **2020 prices** | "Philadelphia" 1.07 (164.57); "Left:" 2.32 (165.82); "$1,194" 2.89 (166.39, est.); "2020 prices" 5.65 (169.15); "Pennsylvania" 6.85 (170.35) [13/24] | **long NE corridor flight** 162.6→165.0 (2.4 s) Houston→Philly z2.95 / p30° / b−16°; small push on coral 168.9→171.0 (2.1 s) z2.95→3.10 | NE corridor at z2.95: Philly label **E/SE** (leader right), NY unrevealed pin NE (no text), DC unrevealed SW (no text). Arc Houston→Philly "$43 less than Houston". |
| `countdown-halfway` (173.20–181.70, 8.5 s) | recap: 7 revealed (#10..#4); Houston cheapest daycare = #5 left | Houston flip: coral price #10 ↔ green left #5 | "Halfway." 0.46 (173.66); "surprised me most" 1.47 (174.67); "cheapest daycare" 2.90 (176.10); "5th-least" 6.40 (179.60); "money left." 7.10 (180.30) [20/22] | **HARD CUT at 173.70** Philly → high national z0.35 / p30° / b−4°, then **pull-back** 173.7→177.3 (3.6 s) z0.35→0.10, p30°→14° showing revealed states GA, TX, FL, AZ, CA, PA + arc chain #10→#4; Houston emphasis 175.9 & 179.5 | National zoom: **no NE or TX text collisions** — names/values in ladder (#10..#4 lit); only Houston gets a callout ("cheapest daycare → 5th-least left") + dotted ladder connector #10 → #5. |
| `countdown-3` (181.20–195.20, 14.0 s) | **#3 Chicago · $1,148** (−$46 vs Philly) | **low column top** ($5,138 take-home) + coral $2,370 → 46 % shortfall | "Chicago" 1.03 (182.23); "5th priciest" 1.86 (183.06); "3rd worst" 4.03 (185.22); "Left:" 5.49 (186.69); "$1,148" 6.08 (187.28, est.); "46%" 10.27 (191.47); "stay even" 12.59 (193.79) [25/33] | **lakefront tilted pass** 180.4→182.3 (1.9 s) Philly→Chicago z3.10 / p38° / b20°; **cool squeeze push** 190.8→193.2 (2.4 s) z3.10→3.45, p38°→44° | Arc Philly→Chicago "$46 less than Philadelphia". Chicago label E over Lake Michigan, shortfall bracket above column. |
| `countdown-2` (194.70–201.90, 7.2 s) | **#2 New York · $875** (−$273 vs Chicago) | **coral daycare** ($2,833, 2nd priciest) | "New York" 0.96 (195.66); "2nd priciest" 1.71 (196.41); "Left:" 5.17 (199.87); "$875" 6.02 (200.72, est.) [7/15] | **fast east hop** 194.0→195.7 (1.7 s) Chicago→NYC z3.30 / p34° / b−22°; tight settle creep 199.8→201.4 z3.30→3.40 | **NE pair**: New York label **NE**, Philadelphia #4 label **SW/W** with leader left (diverging leaders); DC unrevealed (pin only). Arc Chicago→NY "$273 less than Chicago". |
| `countdown-flag` (201.40–212.60, 11.2 s) | utility: 5 cities with negative federal tax | violet-grey tax band (refund from child tax credit) | "One honest flag" 0.14 (201.54); "in five" 1.73 (203.13); "negative federal tax" 3.66 (205.06); "not an error" 5.52 (206.92); "child tax credit" 6.52 (207.92); "refund" 10.05 (211.45) [32/35] | Ease out 201.2→203.0 (1.8 s) to dimmed wide z1.20 / p16° / b0° behind one plain **Glass utility card**; bars fill 203.4+, credit ripple 208.4+ keeps motion alive | Five city rows inside safe-area Glass card with `KLine`/`KNumber` (−$1,876 … −$216/yr); map behind matte-dimmed, no map text labels. |
| `countdown-guess` (212.10–214.70, 2.6 s) | expectation (daycare price order) → real ranking #10..#2; #1 hidden | ghost coral price ranks → real green money-left ranks | "guessed" 0.86 (212.96); "at the start" 1.22 (213.32) [8/8] | Pull to national z0.20 / p18° / b0° by 212.5; **ghost → real spring re-rank** on ladder & map arcs 212.7→214.2 (1.5 s) | Ghost `#price-rank` markers on ladder (Houston #10, Miami #9 … LA #3) spring to real `#left-rank`; #1 slot stays `?`. No NE/TX map text at national zoom. |
| `countdown-1` (214.20–228.10, 13.9 s) | **#1 Washington, DC · $316** (−$559 vs NY) — **HERO** | **coral daycare $4,474 = 2.06× blue rent $2,168** + violet tax $793 → green $316 sliver | "Washington, DC." 1.01–1.60 (215.21–215.80); "Daycare" 2.47 (216.67); "double" 3.58 (217.78); "rent." 4.18 (218.38); "Left after tax" 4.89 (219.09); "$316" 5.96 (220.16, est.); "71%" 9.37 (223.57); "half your pay" 12.26 (226.46) [31/37] | **HERO descent** 214.0→216.2 (2.2 s) high NE z1.6/p12°/b−8° → DC metro z3.60 / p44° / b14°; family mark lands 216.0; column rises 216.1→216.9; bands carve 216.7→219.1; `$316` lit `HeroNumeral` lands 220.16 + **~1.0 s hold** (220.9–222.0); 71% bracket 223.5; **finale pull-back** 225.8→228.1 (2.3 s) → full US z0.25 / p16° / b0°, all 10 cities light #10→#1 | NE trio at z3.6: **DC SW/down-left**, **Philadelphia E/right**, **New York NE/up-right** (non-crossing leaders). Lit `$316` sits in upper map zone (inside hero-safe bounds), leader to green sliver — same composition grammar as hook. Finale: ladder complete #10→#1, map pins/slivers only (no national label collisions). |

## Prototype clip (Step 4)

Range: `countdown-10` start **80.50 s** → `countdown-6` end **141.80 s** = **61.30 s** (frames **4830–8507** at 60 fps),
rendered at `--scale=0.5` (**1920×1080 @ 60 fps**) with the locked voiceover, H.264 + AAC sized **< 8 MB**
(video ~880 kbps + audio 96 kbps ≈ 7.5 MB for 61.3 s). Workflow: `.github/workflows/map-clip.yml` (mirrors `clip.yml`,
adds `kit:fetch-data` for the baked regions and `MAP_COUNTDOWN=1`, neither of which `clip.yml` sets).
