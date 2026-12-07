# Countdown world — 10-rank design table (Phase A look-dev)

Scope locked with the user: **15 `countdown-*` scenes only for now**, worked **directly on `main`** behind a new dark flag
**`COUNTDOWN_WORLD` (default `false`)**; `MAP_COUNTDOWN` stays dark and the pre-map countdown scenes in `OWNED` stay the default
render until the Phase B swap gate. Baseline tag: **`pre-countdown-world`** on `979a457`. Stills + measured logs are committed
under `docs/countdown-world/` (≤960 px JPGs) and published as CI artifacts.

## One object, one light, one number system

- **The monolith** is one month of a typical young family's pay (`income / 12`), **identical height (`520` design px ≈ 48% of
  frame height) and width (`264` design px) for every city**, standing on the left over a soft key-light pool (`lookOf` 315°).
- Bottom-up stack: **green remainder** (`left`) on the floor, then **tax** (violet-grey), **daycare** (coral, never red),
  **rent** (blue) on top — so **rent peels first, daycare second, tax third**, each an **opaque key-lit bill** on an iOS spring
  (`response 0.56 s`, `bounce 0.08`, snapped to exact rest) with kit `<MotionBlur>` on that moving bill only.
- **Build-failing identity** (`src/redesign/countdown/data.ts`, evaluated at bundle time and by `scripts/countdown_data_check.mjs`):
  `takeHome − rent − daycare === left` (exact integer identity) **and** `rent + daycare + tax + left === income / 12`,
  where `tax = (fed_tax_annual + fica_annual) / 12` and `income = (rent + daycare + left) * 12 + fed_tax_annual + fica_annual`,
  cross-checked against `fica_annual / 0.0765 / 12` within `$1/mo` rounding. Net monthly tax is displayed rounded to `$1`
  (`−$491` style); slab heights use exact dollars/cents so the four parts always sum to 100%.
- **Two roles, one dollar unit** (no second number system): the monolith shows *where one month's pay goes*; the ranking rail
  compares *dollars left* on **one shared scale (`left / $1,965`)**. Green is the single accent. Future ranks show no `$`
  spoilers before the voice says them.
- **Object continuity**: the green remainder core is **one object** — it sits at the monolith base while bills peel off it,
  then flies via kit `sharedElement` (renormalised spring, exact `1` at window end) into its own ranking-rail row and **is**
  that row's bar. Because the monolith sits inside the slow-push camera wrapper and the rail sits outside it, the flight
  springs in **screen space** from the launch-camera core box to the rail bar and is placed inside the wrapper via the exact
  inverse camera map (`forwardCameraRect` / `inverseCameraRect`, `rotate = 0`), so unseating and rail handoff have zero pop
  (asserted to `< 1e-6` canvas px at 60 fps by `countdown_data_check.mjs`). After it leaves, a faint green footprint stays on
  the monolith base. Eight ranks complete the flight inside
  their scene; **#8 Miami** and **#2 New York** speak `Left` too late for a settled flight and carry across the cut into
  `countdown-halfway` / `countdown-flag` in Phase B's single absolute-time world.
- **Glass discipline**: `liquid` on the remainder core only (`≤1` per frame, `LiquidOptions.strength = 0.55` so midnight's amber
  warm fringe cannot read as coral loss), `card` (or matte) on the one rail panel, `pill` (or matte) on at most one short delta
  tag. Peeling bills are always opaque lit. No glass ever sits inside an ancestor with `opacity < 1` or a CSS filter: focus
  pull blurs **opaque sibling** ghosts only; numerals/captions sit directly on the navy (no black label cards).
- **One camera move per city**: one calm `sampleCamera` slow push (`scale ≤ 1.042`, small drift toward the uncovered
  remainder) + one `rackSharpness` focus pull onto the remainder just before `Left`. Each rank names its move below (all one
  move family; `camera_budget.mjs` flags zero multi-move scenes). Rolling figures use `MapNumber` (kit-gap M9 carry fix) with a
  `≤ +3.5%` landing pulse and one light sweep, fully settled before any handoff/hold. After the title/monolith entrance, where
  VO pauses would leave `> 1.2 s` without an object beat, `edgePassesFor` schedules a **bounded** specular pass across the
  exposed slab edge (starts `+0.55 s` after the prior beat, `0.65 s` long, no `%` loop, exact rest; never before the slab
  appears). *Quiet-gap numbers below are static schedule estimates; Phase C's rendered grade-on + finish-off audits are
  authoritative.*

## 10-rank table

Money columns are read from `data/final_table.json`; `tax` is monthly net federal + FICA (rounded to `$1` on screen).
Core height is at `520` design px monolith height (`4K px = 2 × design px`). Cue times are scene-local seconds from measured
`src/redesign/voice.words.json` anchors via `said()`.

| Rank | City (scene, dur) | Remainder state: left · % of month · rail bar · core px · delta pill | The one thing that differs | Named camera move |
|---|---|---|---|---|
| **#10** | **Atlanta** (`countdown-10`, 13.8 s) | **$1,965** · **31.6%** · 100% · **164 dpx** chunky · `Most left of the 10` | Baseline with the most breathing room; green core is ~⅓ of the month (rent $1,813, care $1,947, tax $491; take-home $5,725) | `slowPush-focusLeft` — settle on the chunky baseline core |
| **#9** | **Dallas** (`countdown-9`, 10.7 s) | **$1,882** · **31.7%** · 95.8% · **165 dpx** · `−$83 vs Atlanta` | First step-down: nearly the same share of a smaller month, now read against Atlanta's carried bar above it | `slowPush-focusRail` — push links core to the two-bar step |
| **#8** | **Miami** (`countdown-8`, 14.4 s) | **$1,522** · **25.8%** · 77.5% · **134 dpx** · `−$360 vs Dallas · rent > daycare` | **Only city where blue (rent $2,151, 189 dpx) is thicker than coral (daycare $1,799, 158 dpx)**; `Left` arrives late (12.12 s), so its core carries into `countdown-halfway` | `slowPush-compareRentDaycare` — hold peeled blue/coral brackets, then drop to green |
| **#7** | **Phoenix** (`countdown-7`, 11.4 s) | **$1,474** · **23.6%** · 75.0% · **123 dpx** · `$48 less than Miami` | 4th-priciest daycare ($2,433); first rank read directly against Miami (`$48 less`) rather than only the prior cut | `slowPush-focusDaycare` — coral-heavy peel, then remainder vs Miami bar |
| **#6** | **Los Angeles** (`countdown-6`, 13.0 s) | **$1,393** · **21.2%** · 70.9% · **110 dpx** · `−$81 vs Phoenix` | 3rd-priciest daycare ($2,444) yet only 6th worst: higher pay (take-home $6,007, 2nd highest; tax $561) explains the rank | `slowPush-liftTakehome` — thicker violet/blue top, green rescued by higher pay |
| **#5** | **Houston** (`countdown-5`, 17.6 s) | **$1,237** · **25.9%** · 63.0% · **135 dpx** · `−$156 vs LA · cheapest care` | **Cheapest daycare ($1,784, price #10) + thinnest net tax ($209/mo), but lowest take-home ($4,571)** → still #5; needs **39%** more income (rent + care = 70% of pay) | `slowPush-exposeTakehome` — expose lowest take-home notch, then 39% / half-pay ruler |
| **#4** | **Philadelphia** (`countdown-4`, 10.2 s) | **$1,194** · **21.8%** · 60.8% · **113 dpx** · `−$43 vs Houston` | VO flips order: `Left: $1,194` at 2.32 s *before* the driver — all three peels finish early, then the **2020 PA daycare-price basis** note lands | `slowPush-settleEarly` — early settle, slow push under the 2020 note |
| **#3** | **Chicago** (`countdown-3`, 14.0 s) | **$1,148** · **20.9%** · 58.4% · **109 dpx** · `−$46 vs Philadelphia` | 5th-priciest daycare ($2,370) yet 3rd worst left; **46%** shortfall vs median (rent + care = 73% of pay) | `slowPush-shortfall` — push from green core to the 50%-tick shortfall gap |
| **#2** | **New York** (`countdown-2`, 7.2 s) | **$875** · **14.3%** · 44.5% · **74 dpx** · `−$273 vs Chicago` | 2nd-priciest daycare ($2,833); shortest city scene — `$875` settles ~6.45 s and **completes its flight across the cut into `countdown-flag`** | `slowPush-tightenSliver` — tightest push so far, carried without a camera cut |
| **#1** | **Washington, DC** (`countdown-1`, 13.9 s) | **$316** · **4.1%** · 16.1% · **21 dpx** sliver · `−$559 vs New York` | **Worst on both lists**: daycare **$4,474 > 2× rent $2,168** (300 vs 145 dpx), highest net tax ($793/mo), green sliver ~4%; needs **71%** more than median (rent + care = 86% of pay) | `slowPush-holdSliver` — focus pull lands on the 21 dpx sliver, then 71% / half-pay ruler |

### Measured cue & settle schedule (scene-local s)

| Rank | City | Name | Rent peel | Daycare peel | Tax peel | `Left` | Roll (+dur) | Settled by | Handoff window | Edge passes | Sched. max gap (est.) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| #10 | Atlanta | 1.02 | 1.94 | 4.84 | 7.28 | 7.98 | 8.92 (+0.70) | 9.92 | 12.15 → 13.20 | 2 | ~0.60 s |
| #9 | Dallas | 1.03 | 2.03 | 4.98 | 7.39 | 8.09 | 8.38 (+0.60) | 9.28 | 9.85 → 10.50 | 1 | ~1.18 s |
| #8 | Miami | 1.92 | 2.88 | 5.82 | 11.42 | 12.12 | 12.37 (+0.70) | 13.37 | → `countdown-halfway` | 3 | ~0.77 s |
| #7 | Phoenix | 2.23 | 2.53 | 3.18 | 7.72 | 8.42 | 8.67 (+0.70) | 9.67 | 10.52 → 11.20 | 1 | ~1.08 s |
| #6 | Los Angeles | 1.99 | 2.29 | 3.02 | 8.71 | 9.41 | 9.78 (+0.70) | 10.78 | 11.63 → 12.68 | 2 | ~0.94 s |
| #5 | Houston | 1.11 | 1.41 | 2.03 | 7.53 | 8.23 | 8.65 (+0.70) | 9.65 | 13.42 → 14.47 | 4 | ~0.94 s |
| #4 | Philadelphia | 1.07 | 1.31 | 1.56 | 2.00 | 2.32 | 2.71 (+0.70) | 3.71 | 5.30 → 6.35 | 3 | ~0.55 s |
| #3 | Chicago | 1.03 | 1.33 | 1.86 | 4.79 | 5.49 | 5.90 (+0.70) | 6.90 | 11.12 → 12.17 | 3 | ~0.63 s |
| #2 | New York | 0.96 | 1.26 | 1.71 | 4.47 | 5.17 | 5.70 (+0.45) | 6.45 | → `countdown-flag` | 1 | ~0.55 s |
| #1 | Washington | 1.01 | 1.72 | 2.47 | 4.19 | 4.89 | 5.78 (+0.70) | 6.78 | 10.22 → 11.27 | 1 | ~0.99 s |

Exact unrounded handoff starts from `countdown_data_check.mjs`: Atlanta `12.152 → 13.202`, Philadelphia `5.304 → 6.354`.
Driver cues: Atlanta `Most breathing room` 11.302 s · Miami `The only city` 7.59 s · Phoenix `the 4th most` 6.29 s ·
LA `Incomes run higher` 7.67 s · Houston `Still 5th worst` 6.58 s / `39%` 12.57 s / `half your pay` 16.08 s ·
Philadelphia `This one's on 2020` 4.454 s · Chicago `but 3rd worst` 3.74 s / `46%` 10.27 s ·
DC `Daycare here runs double` 2.47 s / `71%` 9.37 s / `half your pay` 12.26 s.

## Deliberate variations

### #8 Miami — rent > daycare (not in the 3-city spike; built in Phase B)
- Every other city has coral thicker than blue; Miami inverts it (`$2,151` vs `$1,799`, 189 vs 158 dpx of the monolith).
- After blue peels (2.88 s) and coral peels (5.82 s), their **original-height slot brackets** stay on the slab's right edge.
  On `"The only city…"` (7.59 s) both brackets thicken and the figure column shows `$2,151 rent` above `$1,799 daycare`
  directly on the background while the callout says *"The only city where rent costs more than daycare"* — no invented delta
  number needed. Tax peels at 11.42 s, `$1,522` rolls at 12.37 s, and the core carries into `countdown-halfway`.

### #5 Houston — cheapest daycare, still 5th worst (in Phase A spike)
- **Do not fake a thin coral share**: Houston's `$1,784` is cheapest in *dollars* (37.3% of its small month; 194 dpx), while its
  **violet-grey tax bill is the thinnest** (`$209/mo`, 23 dpx, after `−$1,876` federal credit against `$4,388` FICA).
- Beat 1 (`Cheapest daycare`, 2.03 s): coral peels with caption *"Cheapest daycare of the 10 · $1,784"*.
- Beat 2 (`Still 5th worst`, 6.58 s): a **take-home notch** draws on the monolith's left edge with *"Still 5th worst · lowest
  take-home: $4,571"* — the reason cheap care doesn't rescue the rank (matches `twist`: *"Incomes for young families are also
  the lowest here"*). Tax then peels at 7.53 s; `$1,237` rolls at 8.65 s; pill reads `−$156 vs LA · cheapest care`.
- Beat 3 (`39%`, 12.57 s): top-down shortfall ruler draws to **70%** of pay vs the **50%** tick (*"Needs 39% more income · rent
  + care = 70% of pay"*); remainder flies to rail row #5 at 13.42 → 14.47 s; the 50% tick pulses once on `half your pay`
  (16.08 s) so the closing hold is never dead.

### #1 Washington — the sliver (in Phase A spike)
- Coral is `300 dpx` against blue `145 dpx` (`> 2×`), tax `53 dpx`, green **21 dpx** (`4.1%` of pay; `16.1%` of Atlanta's bar).
- Core corner radius clamps to `≤ 45%` of height (~9.5 dpx) in **both** materials so the liquid rim / opaque specular ring
  never self-intersects on the sliver; `$316` rolls at 5.78 s and settles by 6.78 s; `71%` ruler draws to **86%** vs 50% at
  9.37 s; sliver flies into rail row #1 at 10.22 → 11.27 s; 50% tick pulses at `half your pay` (12.26 s).

## Alignment with `twist`, `houston-rank`, `home-care-dc` (restyle deferred to Phase B gate)

`data.ts` fails the build if any of these drift from `final_table.json`:
- **`twist`**: `twist_ranks.json` `[priceRank, leftRank]` equals `[priceRank, rank]` for all 10 — DC `[1,1]`, Houston `[10,5]`,
  LA `[3,6]`; Houston `takeHome === min(takeHome)` ($4,571). Our #5 Houston take-home notch and #6 LA higher-pay caption are the
  same story `twist` re-tells, so `twist` won't contradict the countdown.
- **`houston-rank`**: `toddler_ranks.json` infant rank equals our `rank` for all 10 (Houston `5 → 3` toddler) and
  `toddler_money_left.json` `infant === left` ($1,237). Rail bars stay infant-care dollars; nothing here pre-empts the toddler re-sort.
- **`home-care-dc`**: DC grows `$316 → $895` (`money_left_home_care_after_tax`, still #1). Our #1 scene leaves `$316` settled in
  the rail so `$895` later reads as the home-care alternative, not a retcon.
- **Phase B report** will list exact continuity notes for restyling those three scenes (shared rail scale, coral→green morph in
  `twist`, infant→toddler re-sort in `houston-rank`, `$316 → $895` column in `home-care-dc`) and wait for approval.

## Kit reuse vs missing (full details in `docs/kit-gaps.md` #C1–#C7, #M8, #M9)

Reused from `ios-motion-kit` @ `feca840e` (verified paths): `motion` (`iosSpring`), `transitions/MotionBlur` (7-tap directional
SVG blur, 0 at rest, ≤20 px cap), `glass/liquid.ts` (`liquidStyle`, `tintFor`, `LIQUID_LIGHT_DEG`), `glass/Glass.tsx` +
`glassStyle.ts` (`card`, `pill`), `tokens` (`lookOf`, `glassAngleDeg`, `shadowOffset`, `scaleStyle`, `safeRect`, `px`/`unit`,
`createTheme`), `camera` (`sampleCamera`, `cameraTransform`, `cameraMotionDelta`, `rackSharpness`, `FocusKeyframe`),
`morph` (`sharedElement`, renormalised `transitionProgress`), `text` roll primitives via repo `MapNumber`
(`buildRollSegments`, `rollValueAt`, `digitPresence`, `metricsForTheme`, `textStyle`), `finish` (`Finish`, `finish:'off'` QA prop
in `Root.tsx` / `RedesignSequence`), plus repo `src/canvas.ts` (`CANVAS` 4K60), `makeWorld` / `makePalette` / `assertContrast`,
`Backdrop`, `ClockProvider`, `said()` / `voice.words.json`, and CI scripts `kit_ci_plan.mjs`, `kit_glass_perf.mjs`,
`kit_safe_area_check.mjs`, `kit_contrast_check.mjs`, `kit_layout_lint.mjs`, `kit_motion_audit.mjs`, `kit_banding_check.mjs`,
`scripts/mix_wav.mjs`, `scripts/redesign_{check.mjs,jpg.py,crop.py}`.

Worked around in `src/redesign/countdown/` (never in `kit/`): **C1** `Glass` omits `LiquidOptions.strength` → call `liquidStyle`
directly at `0.55`; **C2** `kit_glass_perf.mjs` is 1080p / 3-card / no `pill` → `scripts/countdown_glass_perf.mjs` times
`none/card/pill/liquid` at 4K on the real composition; **C3** `RackFocus` / `CameraRig` motion blur put a CSS filter on an
ancestor of glass → pure `rackSharpness` on opaque siblings + `sampleCamera` transform only; **C4** `RedesignSequence` ancestor
`opacity: kin` during scene entry → core sits under opaque bills during entry; single absolute-time world in Phase B;
**C5** `cameraMovePlan` splits `slowPush` and `rackFocus` → one combined `sampleCamera` + `rackSharpness` plan per rank;
**C6** `hero3d` / `charts` have no 4-part peelable monolith under `lookOf` → `materials.tsx` + `layout.ts` + `sharedElement`;
**C7** `kit_banding_check.mjs` only tests `Kit-Banding-Gradient` → Phase C also runs its `rowStats` luma-run method on real
encoded countdown frames; **M8** sequential 4K DOM QA; **M9** higher-drum odometer carry fix reused via `MapNumber`.
Inspected and intentionally not used: `map/*` as a stage (location = soft key-light pool + state caption, no region fetch),
`hero3d/Hero3D` (three/WebGL cost in software-GL CI; `HeroCss` presets don't peel), `reveal/RankCard` (card-per-row would add
10 glass surfaces), `dataviz/Delta` / `charts/RankChange` (chip styling below our direct-type / single-pill grammar).
