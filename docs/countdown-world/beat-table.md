# Countdown world — 15-scene / 10-rank design table (Phase A look-dev + Phase B single world)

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
  (asserted to `< 1e-6` canvas px at 60 fps by `countdown_data_check.mjs` across all 10 launches, including cross-cut flights).
  After it leaves, a faint green footprint stays on the monolith base and fades out as the next city's bills refill bottom-up.
  Eight ranks complete the flight inside their scene; **#8 Miami** launches at `117.90 s` (local `13.90`, `rollEnd + 0.30 s`
  after tightening) and lands at **`118.80 s` inside `countdown-7`**, `1.33 s` before `"Phoenix"` (`120.13 s`); **#2 New York**
  launches at `201.45 s` (local `6.75`) and lands at **`202.35 s` inside `countdown-flag`**, `0.65 s` before `"in five of these"`
  (`203.00 s`). `RedesignSequence` mounts **one** `<CountdownWorld>` across all live `countdown-*` placements (internal `0.5 s`
  overlaps never duplicate glass or put a dissolving `opacity < 1` ancestor over an internal cut); entry fades in once over
  `method` at `67.70 s`, and `twist` (still `OWNED`) dissolves in over `#1` at `227.60 s` (`WORLD_END = 228.10 s`).
- **Material decision (user: "choose that gives better quality")**: 4K60 perf on `abb3ef1` measured `none 3,153.6 ms`,
  **`card` core + `card` rail + matte delta tag `3,521.8 ms`** (`+368.2 ms` net) vs `liquid` `4,271.0 ms` (`+1,117.4 ms`) and
  `card` + `pill` `4,234.4 ms`. Default is therefore **`COUNTDOWN_CORE='card'`** (`liquidCount = 0`; `card` core + `card` rail +
  **matte** delta tag), A/B-checked against **`opaque`** in `scripts/countdown_stills.phaseB.json`; fall back to `opaque` if
  `card` reads dull on ATL/HOU or fails DC's `21.2 dpx` sliver. `liquid` (`LiquidOptions.strength = 0.55`) remains available for
  reference. Peeling bills are always opaque lit; interludes add **no** extra glass. No glass ever sits inside an ancestor with
  `opacity < 1` or a CSS filter: focus pull blurs **opaque sibling** ghosts only; numerals/captions sit directly on the navy.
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
| **#8** | **Miami** (`countdown-8`, 14.4 s) | **$1,522** · **25.8%** · 77.5% · **134 dpx** · `−$360 vs Dallas · rent > daycare` | **Only city where blue (rent $2,151, 189 dpx) is thicker than coral (daycare $1,799, 158 dpx)**; `Left` arrives late (12.12 s), so its core launches before the cut and lands across it into `countdown-7` | `slowPush-compareRentDaycare` — hold peeled blue/coral brackets, then drop to green |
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
| #8 | Miami | 1.92 | 2.88 | 5.82 | 11.42 | 12.12 | 12.37 (+0.70) | 13.37 | **13.90 → 14.80** (`117.90 → 118.80` abs, lands in `#7`) | 3 | ~0.77 s |
| #7 | Phoenix | 2.23 | 2.53 | 3.18 | 7.72 | 8.42 | 8.67 (+0.70) | 9.67 | 10.52 → 11.20 | 1 | ~1.08 s |
| #6 | Los Angeles | 1.99 | 2.29 | 3.02 | 8.71 | 9.41 | 9.78 (+0.70) | 10.78 | 11.63 → 12.68 | 2 | ~0.94 s |
| #5 | Houston | 1.11 | 1.41 | 2.03 | 7.53 | 8.23 | 8.65 (+0.70) | 9.65 | 13.42 → 14.47 | 4 | ~0.94 s |
| #4 | Philadelphia | 1.07 | 1.31 | 1.56 | 2.00 | 2.32 | 2.71 (+0.70) | 3.71 | 5.30 → 6.35 | 3 | ~0.55 s |
| #3 | Chicago | 1.03 | 1.33 | 1.86 | 4.79 | 5.49 | 5.90 (+0.70) | 6.90 | 11.12 → 12.17 | 3 | ~0.63 s |
| #2 | New York | 0.96 | 1.26 | 1.71 | 4.47 | 5.17 | 5.70 (+0.45) | 6.45 | **6.75 → 7.65** (`201.45 → 202.35` abs, lands in `flag`) | 1 | ~0.55 s |
| #1 | Washington | 1.01 | 1.72 | 2.47 | 4.19 | 4.89 | 5.78 (+0.70) | 6.78 | 10.22 → 11.27 | 1 | ~0.99 s |

Exact unrounded handoff starts from `countdown_data_check.mjs`: Atlanta `12.152 → 13.202`, Philadelphia `5.304 → 6.354`.
World stage arrivals (`CITY_ARRIVALS`, abs s → exact spring rest `+0.66 s` = `CITY_MORPH_RESPONSE 0.30 × 2.2`, vs spoken name):
ATL `80.72 → 81.38` (name `81.52`, rest margin `0.14 s`), DAL `93.80 → 94.46` (`94.83`, `0.37 s`), MIA `104.30 → 104.96`
(`105.92`, `0.96 s`, after DAL lands `104.30`), PHX `118.80 → 119.46` (`120.13`, `0.67 s`, after MIA lands `118.80`),
LA `129.10 → 129.76` (`130.79`, `1.03 s`, after PHX lands `129.10`), HOU `146.40 → 147.06` (`147.51`, `0.45 s`),
PHI `163.50 → 164.16` (`164.57`, `0.41 s`), CHI `181.20 → 181.86` (`182.23`, `0.37 s`), NY `194.70 → 195.36` (`195.66`, `0.30 s`),
DC `214.20 → 214.86` (`215.21`, `0.35 s`). `countdown_data_check.mjs` fails if exact rest is later than `name − 0.10 s` or
later than that city's own handoff launch.

## Five interludes (Phase B `BridgeStage` — same monolith + figure + one callout, no added glass)

All anchors are scene-local seconds from measured `voice.words.json` (`onset 0.10 s`). A stage never takes over the monolith
before the prior rank's core lands; interlude VO keeps its own `bridge.start` (`local = t − bridge.start`) while `enterAt`
drives the visual morph. Spoiler rule: unrevealed tracks may lift **together** (`RailView.pulseAheadK`, track tint only — no
name tick / `$`), never singling out `#5` / `#6` before their rank scenes; `#1` stays unnamed until `countdown-1`.

| Interlude | Abs start (dur) | Stage takes over | Measured local VO anchors | On-stage beat & rail behaviour |
|---|---|---|---|---|
| `countdown-intro` | `67.70` (13.3 s) | `67.70` (world entry over `method`) | `least 0.44` · `know 2.17` · `most 3.27` · `Miami 4.67` · `lessThan 6.41` · `Two cities 8.62` · `flip 10.19` · `Keep watching 12.07` | Muted 4-part month → pulse `#1` track (`least`) then `#10` (`most`); on `Miami` morph to Miami shares, roll **`84%`** care÷rent (`1,799 / 2,151 = 83.6%`) with care&lt;rent bracket + spotlight `miami`; on `Two cities… flip` lift unrevealed tracks together (no `#5`/`#6` reveal); ATL enters `80.72` |
| `countdown-tease` | `141.30` (5.6 s) | `141.48` (once LA core lands) | `This city 0.13` · `cheapest 0.94` · `Where 2.71` · `money left 4.21` | LA shares morph into an **unnamed Houston-proportioned** mystery slab (coral lifted, care price-rank ticks, no name or `$1,237`); on `Where` unrevealed `#5…#1` tracks lift together; HOU enters at `146.40` |
| `countdown-halfway` | `173.20` (8.5 s) | `173.20` (PHI landed `169.85`) | `Halfway 0.46` · `surprised 1.02` · `cheapest 2.73` · `5th-least 6.12` | Pulse `#5` track → ghost stack + **take-home line** notch → on `cheapest` spotlight landed Houston row → roll **`#5 $1,237`** + matte `#10 care price · lowest take-home $4,571` tag |
| `countdown-flag` | `201.40` (11.2 s) | `202.35` (once NY core lands; VO `local 0.95`) | `honest flag 0.14` · `in five 1.60` (`203.00 abs`) · `negative 3.66` · `not an error 5.32` · `credit 6.42` · `exceeds 7.50` · `refund 9.33` | NY core lands at `202.35` before the bridge takes over. Tax split: solid FICA `$4,388/yr` + hatched federal **`−$1,876/yr` · `credit back`**, net `#5 net tax $209/mo` (> $0); five rows sorted by federal tax: **HOU `−$1,876` · CHI `−$861` · PHI `−$856` · MIA `−$262` · DAL `−$216`** (FICA `+$4,388…+$5,447/yr`), note on `not an error / child tax credit / refund`; `negativeFedK` tints those five rail rows |
| `countdown-guess` | `212.10` (2.6 s) | `212.10` | `think 0.13` · `guessed 0.60` · `at the start 1.22` | Landed **`#10 $1,965`** anchor vs outlined **`#1 · next`** (no `$316` spoiler); `#1` track pulses; DC enters at `214.20` (`1.0 s` before `"Washington"` at `215.21`) |
Driver cues: Atlanta `Most breathing room` 11.302 s · Miami `The only city` 7.59 s · Phoenix `the 4th most` 6.29 s ·
LA `Incomes run higher` 7.67 s · Houston `Still 5th worst` 6.58 s / `39%` 12.57 s / `half your pay` 16.08 s ·
Philadelphia `This one's on 2020` 4.454 s · Chicago `but 3rd worst` 3.74 s / `46%` 10.27 s ·
DC `Daycare here runs double` 2.47 s / `71%` 9.37 s / `half your pay` 12.26 s.

## Deliberate variations

### #8 Miami — rent > daycare (built in Phase B)
- Every other city has coral thicker than blue; Miami inverts it (`$2,151` vs `$1,799`, 189 vs 158 dpx of the monolith).
- After blue peels (2.88 s) and coral peels (5.82 s), their **original-height slot brackets** stay on the slab's right edge.
  On `"The only city…"` (7.59 s) both brackets thicken and the figure column shows `$2,151 rent` above `$1,799 daycare`
  directly on the background while the callout says *"The only city where rent costs more than daycare"* — no invented delta
  number needed. Tax peels at 11.42 s, `$1,522` rolls at 12.37 s (settled `13.37 s`), the core launches at `13.90 s`
  (`117.90 s` abs) and lands in rail row `#8` at `118.80 s` abs (`0.90 s` into `countdown-7`) before Phoenix morphs in from
  Miami's shares (`118.80 → 119.25 s`) and `"Phoenix"` is spoken at `120.13 s`.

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
