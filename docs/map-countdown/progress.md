# Map countdown — progress log

Branch: `main` only. Old countdown code stays in place; new work renders only when `MAP_COUNTDOWN` is true.

## Step 0 — preconditions (done)
- `src/canvas.ts` exists: `{fps: 60, width: 3840, height: 2160}` (`CANVAS`).
- Tag `pre-map-countdown` created at `b07f201` and pushed to `origin`.
- Kit submodule checked out at pinned `feca840e276ad5fa1b87003d139a90b12aad24b4` (unchanged).
- Read: `docs/redesign/beats.md`, `design-decisions.md`, `docs/premium-pass.md`, `docs/canvas-4k60.md`, `docs/kit-gaps.md`,
  `video.project.json`, `scripts/lines.csv`, `data/*.json`, `src/redesign/*`, all current countdown scenes, hook/budget,
  `kit/src/kit/map/*` + README, `kit/src/kit/camera/*`, `kit/src/kit/text/*`, `clip.yml`, `redesign.yml`, `finish-checks.yml`.
- Missing doc: `kit/docs/studio-direction.md` is absent at this kit pin; read `style-guide.md`, `how-to-build-a-video.md`,
  `repo-rules.md`, `kit-map-progress.md` instead.
- Confirmed from data: order is most → least money left (`rank_left_after_tax` 10 → 1); hero is **Washington, DC #1 ($316)**;
  family is **4 people** (2 adults + infant + 4-year-old).

## Step 1 — beat map + dark flag (done)
- `docs/map-countdown/beat-map.md`: all 10 cities verified against `final_table.json` and kit `cities.json` / `BAKED_CITIES`,
  driving band per city, deltas ($83, $360, $48, $81, $156, $43, $46, $273, $559), 15 scene rows with local & absolute hit
  times (`said()` — measured anchors where matched, character-share estimate inside unmatched spans), camera moves,
  hard cuts at 141.80 s / 173.70 s, crowded-pair label rules, Step 4 prototype range (80.50–141.80 s = frames 4830–8507).
- `src/flags.ts`: `MAP_COUNTDOWN` default `false`; reads `--props '{"mapCountdown":true}'` (for kit QA scripts, which do not
  read `remotion.config.ts`) and env `MAP_COUNTDOWN=1`.
- `remotion.config.ts`: inlines `process.env.MAP_COUNTDOWN` via webpack `DefinePlugin` (`createRequire` rooted at
  `package.json`, safe under Remotion's CJS config compile).
- `docs/kit-gaps.md`: appended map gaps M1–M6.
- Local non-Chromium checks: `node scripts/redesign_check.mjs` OK (41 scenes, 507.300 s / 30438 frames);
  `node scripts/camera_budget.mjs` OK (0 over budget). `tsc` runs in CI on push (no `npm install` in sandbox).

- Step 1 CI (`Finish checks` run `47701615116`, `guards` job `146246711663`): **tsc, redesign_check, kit project-check,
  kit config-check, camera_budget, audio:check all SUCCESS** on `fcde3ec`. Automatic `QA gate` run `47701615524` was
  cancelled so the slow loudness gate did not rerun.

## Step 2 — MapWorld skeleton, absolute-time path and ten pins (code pushed; stills pending)
- `src/redesign/map/cities.ts`: joins `final_table.json` ↔ kit `cities.json` / `BAKED_CITIES`, monthly bands, deltas,
  `said()` cues, script-vs-data assertions (39 % / 46 % / 71 %, 5 negative-fed-tax cities).
- `src/redesign/map/projection.ts`: `makeGroundView` — CSS `perspective(D) rotateX(pitch) rotateZ(bearing)` ground SVG
  matched analytically by `projectPlane(px, py, z)` / `toScreen3(lat, lng, z)`; one shared `unitsPerDollar(zoom)`.
- `src/redesign/map/path.ts`: 28 camera segments from kit `smoothZoomPath` + `resolveEase('spring')` + `flightOrientationPlan`;
  1-frame hard cuts at 141.80 s and 173.70 s; right-of-ladder screen anchor.
- `MapStage.tsx` (graphite states, concentric coastline glow, counties at regional zoom, CBSA ring, zero streets),
  `MapPins.tsx` (kit `pinDropAt`, non-glass head, single landing ripple), `MapWorld.tsx` (`ClockProvider t0=0`).
- `MapCountdownScene.tsx` + `resolveScene` in `registry.ts` / `RedesignSequence.tsx` behind `MAP_COUNTDOWN` (default false).
- CI: `.github/workflows/map-stills.yml` + `scripts/{map_stills,map_camera_report,map_motion_render,map_motion_peaks}.mjs`.
  Artifacts only (no output branches). Local `redesign_check` and `camera_budget` pass.

### Step 2 CI pass 1 (run `47767617071`, `47767811592` on `6b2f70d`)
- `47767617071` (`d69f509`): `tsc` failed on `clamp01` imported from `../tokens` instead of `./projection` → fixed in `6b2f70d`.
- `47767811592` (`6b2f70d`, `checks=true`): **tsc PASS, all guardrails + audio:check + kit project/config PASS, canvas check PASS
  (3840×2160 @ 60 fps, 30,439 frames), 11/11 stills rendered.** Safe-area found 6 words of the 2-line intro headline 52 design px
  above title-safe top. Contrast & layout lint did not run because `pipefail` aborted after safe-area exited 1; camera report
  failed silently on kit barrel case-sensitivity (kit gap **M7**).
- **Viewed all 11 first-pass stills**: the flag dispatch works (only `MapWorld` rendered), pins land and accumulate in countdown
  order, BUT the ground plane was invisible/off-frame because (a) `flatViewBox` used unscaled canvas `W H` instead of
  `W*factor/k H*factor/k` (shrunk the land by `k`), (b) `poseOfPlaneAnchored` shifted `pose.x/y` *and* `makeGroundView` anchored
  at `(ax, ay)` (double anchor shift pushed ground contact to y≈98 %), and (c) national zoom -0.18 was wider than the map zone.
- **Step 2 fix pass**: exact scaled-plane `viewBox` + anchor-aware `cull`, single anchor in `makeGroundView`, national zoom
  `-0.40` + `anchorAt` (US spans x ≈ 1090..3610, right of ladder), constant-screen-width strokes, headline safe-top offsets,
  `scripts/map_kit_shim.ts` leaf imports for esbuild, DOM QA runs all three checks unconditionally.

### Step 2 CI pass 2 (run `47771282123` on `e62d802`) — ALL 11 fixed stills viewed + 4K 1:1 crop viewed
- **Passed**: `tsc`, `redesign_check`, `camera_budget`, `audio:check`, kit `project-check`, kit `config-check`, canvas check
  (3840×2160 @ 60 fps), 11/11 stills, **contrast check (0 findings, 6 text runs)**.
- **Safe area: 1 finding** — `map-title` on all 10 city scenes overshoots title-safe top by **7 design px** (single-line
  headline `top = safe.top + 38 px` with 75.6 design px type). Fix (in Step 3 commit): `top = safe.top + 50 px`.
- **Layout lint: 2 findings** — both caused by tagging the top headline `data-qa-role="label"`: (1) `KLine` positioning
  wrapper has no `fontSize` of its own → `label-min` (8 px inherited root size); (2) headline box overlaps lint's top-right
  `rail` strip (y 54..118 design px). Scene budget was **within budget (0 warnings, 2/6 text blocks, 0/2 effects)**. Fix (in
  Step 3 commit): drop `data-qa-role` from `map-title` (same as all existing redesign titles; still checked by safe area,
  contrast and the 28 px text floor).
- **Camera report**: esbuild bundling fixed (exact-case `.ts` first); runtime import then failed because `react` was external
  and `path.mjs` was written to `/tmp` outside `node_modules` resolution. Fix (in Step 3 commit): temp bundle inside
  `node_modules/.cache/map-cam/`.
- **All 11 fixed stills viewed** (`docs/map-countdown/stills/step2/`, 960×540 JPGs, 521 KiB total) + 4K 1:1 crop of
  `countdown-1` viewed:
  - `countdown-intro` 2.5 s: contiguous US spans x ≈ 1090..3610, fully right of the ladder zone; headline clear above it.
  - `#10 Atlanta`, `#9 Dallas`, `#8 Miami`, `#7 Phoenix`, `#6 LA`, `#5 Houston`, `#4 Philadelphia`, `#3 Chicago`,
    `#2 New York`, `#1 Washington`: every active pin sits inside its true dashed CBSA ring at the kit `cities.json` lat/lng;
    past pins stay lit in place (Atlanta visible from Miami; Dallas NW + Houston SE in one Texas frame; NY + Philly in the
    #2 frame; NY + Philly + DC diamond all in true relative positions in the #1 frame).
  - Visual issue noted for Step 3: state/county borders occasionally pass behind `PayRanked` (LA) and `#8 Miami` / `#4
    Philadelphia`. Fix: matte top gradient scrim over y 0..380 canvas px behind brand + headline.

## Step 3 — Columns, callouts, delta arcs, ranking ladder, squeeze escalation (pushed; CI pending)
- `columnGeometry.ts` + `MapColumns.tsx`: all revealed cities extrude 4-band slabs (`rent` blue → `daycare` coral → `tax`
  violet-grey → `left` green cap; top = gross, top of tax = take-home) on ONE shared `unitsPerDollar(zoom) =
  0.02 * 2^(-0.45*zoom)`. Every prism corner goes through `gv.projectPlane`; side faces culled against the exact
  perspective eye point, key-lit from top-left; ground cast shadows; SVG radial green halo dims with escalation.
- `RankingLadder.tsx`: 10 persistent slots inside safe area (x 192..1032, y 236..1856 canvas px), 36 design px (72 px at 4K)
  type throughout, `KLine` rank/name reveals, `KNumber` rolls down from previous city's money left, proportional green bars
  on `MAX_LEFT`, spring active plate. Tagged `data-qa-role="rail"` (1 persistent rail; excluded from strip false-positives).
- `DeltaArcs.tsx`: 3D altitude arcs when both cities are on screen (`toScreen3` + kit `polylineHead`); when previous city
  is off-screen, arc enters from map-zone edge along its true screen bearing (`arcControl`/`quadAt`).
- `MapCallouts.tsx`: money-left `KNumber` callout, timed rent/daycare/take-home driver callouts, data-only
  `"$X less than <prev city>"` delta callout, verified 39 % / 46 % / 71 % shortfall callouts (Houston / Chicago / DC only).
  Kit geometry solver (`leaderEnd`, `rectOverlap`, `segmentsCross`, `segmentHitsRect`) inside x ≥ 1100, y 400..1900,
  avoiding column boxes + headline; preferred sides NY→NE, Philly→SE/W, DC→SW, Dallas→NW, Houston→SE, Miami→E, LA→W, Chicago→E.
- `path.ts`: re-timed 36 moves to `said()` cues so NO 60 fps stretch in 67.70–228.10 s is frozen > 1.8 s (both motion audits
  flag *quiet/static* scenes: ≥ 3.0 s in `redesign_motion_diff.py`, > 2.0 s in `kit_motion_audit --min-static 2`). Hard cuts
  unchanged at 141.80 s and 173.70 s. Tighter #3 (z3.12→3.44), #2 (z3.30→3.44), #1 (z3.50→3.64) framing.
- Step 2 follow-ups folded in: `map-title` top `safe.top + 50 px` (fixes 7 px overshoot), `data-qa-role` removed from
  `map-title` (fixes `label-min` + `strip-overlap`), matte top & left scrims behind brand/headline/ladder, camera-report temp
  bundle in `node_modules/.cache/`, parallel DOM QA in `map-stills.yml`.
- Local: `redesign_check` OK; `camera_budget` 31 files, 0 over budget.
- **Pass 1 CI (`5a53e63`, run [47776112289](https://github.com/buildwith-manish/payranked-video4/actions/runs/47776112289))**:
  `tsc` PASS; guardrails + `audio:check` + `kit:check` + `project` + `config` PASS; `map_camera_report` ran (40 moves: 10 fly,
  28 spring, 2 hard cuts; peak non-cut 146.6 px/f @4K = **73.3 px/f @1080p** on `c2:chicago-to-ny` 193.80–195.60 s; hard cuts
  7035.3 px/f @1080p at 141.80 s and 2796.5 at 173.70 s).
  Rendered stills **FAILED** on 5/15 frames (`countdown-8` 4.6/10.8 s, `countdown-2` 2.8/6.2/6.9 s) and motion render failed on
  late scenes with `RangeError: iosSpring: time must be finite` in `MapCallouts`: `spring(t, Infinity, …)` was called for
  `goneK` on the last city and `outK` on held bands (Miami rent/daycare, NY/Phoenix/Philly driver band). DOM QA exited 2 because 3 concurrent 4K Playwright instances starved the 4-vCPU runner
  past the kit's 30 s `page.screenshot` timeout (reverted to sequential, ~15 min for 11–15 frames, as in Step 2). `map-stills.yml` also masked `domqa`/`motion` failure (`continue-on-error` + step 18 only checked
  `stills`) and skipped JPG conversion when one frame failed. Fixed all of these + `map_camera_report` >1 px/f sample floor
  (now `>1e-4` and records exact `peakT`, used by `map_motion_peaks`). Pass 2 (`2e539b8`) cancelled before step 14 to revert parallel DOM QA.
- **Pass 3 CI (`e94d167`, run [47778298457](https://github.com/buildwith-manish/payranked-video4/actions/runs/47778298457), 39 min)**:
  - `tsc`, guardrails, `audio:check`, kit/project/config checks: **PASS**.
  - Stills + canvas check: **PASS** (15/15 rendered; 3840×2160 @ 60 fps, 30,439 frames).
  - Contrast: **PASS** (`CONTRAST_EXIT=0`, 0 findings). Layout lint: **PASS** (`LAYOUT_EXIT=0`, 0 findings).
  - Safe area: **FAIL** (`SAFE_AREA_EXIT=1`, 1 unique finding): `callout-money` right **3 canvas px** overshoot at 201.60 s
    (`borderLeft: 3px` added outside `width` under `content-box`).
  - `redesign_motion_diff.py` (≥ 3.0 s quiet): **0 of 15 scenes flagged** (longest quiet ≤ 2.0 s; 10 scenes ≤ 1.5 s).
  - `kit_motion_audit` (5 fps, 803 samples, > 2.0 s static): **PASS — 0 static stretches**.
  - `map_motion_peaks` (60 fps rendered @ 480×270): non-cut max mean **7.674/255** (`c2:chicago-to-ny`), max changed
    **10.785%** (`c4:houston-to-philly` @ 162.217 s); intentional hard cuts 20.35% (141.80 s) and 18.71% (173.70 s).
  - Scene budget (warn-only, `strict: false`): `effects 6/2`, `text blocks 26/6`, `rail 0/1` (`budgetDom` reads `data-kit-role`,
    not `data-qa-role`; kit `NumberText`/`RevealText` don't put `data-kit-role` on an ancestor of text nodes).
  - **All 15 stills viewed** → 8 defects fixed in pass 4:
    1. Settled `$1,965` / `$1,393` / `$1,194` / `$1,932` split between two glyphs forever → kit gap **M9** (`columnPosition`
       100-unit carry on thousands); added `MapNumber` from kit public roll/blur primitives with 1-unit carry per drum.
    2. `$  892` / `$  875` prefix hole from `layout="reserve"` → `MapNumber` default `layout="collapse"` (spring width).
    3. `"take-home pay"` & `"above typical income"` wrapped to 2 lines and spilled outside plates; `39 %` wide gap →
       single-word `"take-home"`, wider plates (money 304, take-home 260, delta 370/480, needed 460 design px), tight `%`.
    4. `#10Atlanta` missing space in ladder → `RANK_W` 112→140 canvas px, `LADDER_RIGHT` 1032→1048.
    5. Safe-area 3 px right miss → `boxSizing: 'border-box'` + 8 design px right buffer + all candidates clamped to bounds.
    6. 201.60 s framing: `flag:ease-out` started 201.10 s (before NY scene end) aiming at Illinois → starts **201.95 s**
       over the East Coast (`lng -80.5`); `spokenCityIndexAt` ends NY title/callouts at `sceneEnd` (spring fade).
    7. Inactive columns muddy brown at #2 → hue-soften toward neutral `p.tax` (0.14) instead of dark `p.lift` (0.22),
       lighter shadow mix (`0.28 - 0.22*lit`), tax top face lift 0.13→0.04.
    8. Camera composition: regional `ax` 0.56→0.50, `ay` 0.72→0.70 (opens right side for callouts); Houston look-at lifted
       (`lat 30.75→30.35`, base was at 90% frame height); NY look-at centred (`40.52, -74.35`). Budget tagging: `data-kit-role`
       added on ladder (`rail`), callout plates (`label`), `map-title` (`title`) and `MapNumber` (`number`).

- **Pass 4–7 CI**: `ceee077` / `db3eeb4` / `b94652d` caught 3 adapter-only `tsc` errors in `MapNumber` (optional `w`,
  `rollValueAt` import, `family: 'display'|'body'` narrowing, `csstype` `(string & {})` `FontWeight` literal narrowing) —
  fixed in `f4b0e8c`. Also gated steps 14/15 on `steps.stills.outcome == 'success'` and ordered dispatch *after* the push
  run registers so the `motion=true` dispatch wins the `map-stills` concurrency group.
- **Final Step 3 CI (`f4b0e8c`, run [47792354039](https://github.com/buildwith-manish/payranked-video4/actions/runs/47792354039), `completed/success`, step 18 skipped = no masked failures)**:

  | Check | Result |
  |---|---|
  | `tsc --noEmit` | **PASS** |
  | Guardrails + `redesign_check` + `audio:check` + `kit:check` + `project` + `config` + `camera_budget` | **PASS** |
  | Stills render + canvas check (3840×2160 @ 60 fps, 30,439 frames) | **PASS — 16/16 rendered** |
  | Safe area (`kit_safe_area_check`, 16 frames) | **PASS — 0 findings (`SAFE_AREA_EXIT=0`)** |
  | Contrast (`kit_contrast_check`, 16 frames) | **PASS — 0 findings (`CONTRAST_EXIT=0`)** |
  | Layout lint (`kit_layout_lint`, 16 frames) | **PASS — 0 findings (`LAYOUT_EXIT=0`)** |
  | `redesign_motion_diff.py` (0.5 s step, ≥ 3.0 s quiet) | **PASS — 0 of 15 scenes flagged** (max quiet 2.0 s on `countdown-9`, all others ≤ 1.5 s) |
  | `kit_motion_audit` (5 fps, 803 samples, > 2.0 s static) | **PASS — 0 static stretches** |
  | `map_camera_report` (40 moves: 10 fly, 28 spring, 2 hard cuts) | Peak non-cut **74.65 px/f @1080p** (149.3 @4K) @ 194.117 s (`c2:chicago-to-ny`); hard cuts 7035.31 (141.80 s) & 2796.5 (173.70 s) px/f @1080p |
  | `map_motion_peaks` (60 fps rendered @ 480×270) | Non-cut max mean **7.837/255**, max changed **11.618%** @ 194.000 s; intentional hard cuts **14.82%** (141.80 s) & **13.93%** (173.70 s) |
  | Scene budget (warn-only, `strict: false`) | `rail 2/1`, `effects 6/2`, `text blocks 34/6`; untagged 26 → 1 (`PayRanked`). Heuristic counts per-number blocks + camera/vignette layers on a 3D map flight; no lint rule failed. |

- **All 16 stills viewed + 1 4K 1:1 crop viewed** (`docs/map-countdown/stills/step3/`, 960×540 JPGs, 984 KiB; 27 stills total
  with step2 = 1.5 MiB < 5 MB cap; 4K crops CI artifact only):
  - `#10 Atlanta` (3.4 / 10.4 / 12.6 s): `#10 Atlanta` spaced; `$1,965` crisp in ladder & callout; blue→coral→violet-grey→green
    stack reads bottom-up; callout right of column.
  - `#8 Miami` (4.6 / 10.8 / 13.6 s): Rent E over Atlantic, Daycare NW (both held while VO compares rent > daycare);
    13.6 s pull-back shows Dallas + Atlanta + Miami columns + converging arcs, no map text collision.
  - `#6 Los Angeles` (4.4 / 8.8 / 11.8 s): `$6,007 / take-home` single line inside plate; `$1,393` crisp; `$81 less than Phoenix`
    on arc entering from true eastern bearing.
  - `#5 Houston` (3.2 / 10.4 / 14.2 s): Houston lifted off bottom edge, Dallas kept above; `$1,237`, `$4,571 take-home`,
    `$156 less than Los Angeles`, `39% / above typical income` all single-line inside plates (39% plate bottom padding snug, no overflow).
  - `#2 New York` (2.8 / 6.2 / 6.9 s): settled `$875` crisp with no prefix hole (6.2 s `$ 892` is mid-collapse spring);
    6.9 s (201.60 s) keeps NY centred while `#2 New York` spring-fades out; lower column is Philadelphia (shade face at −20° bearing).
  - `countdown-flag` (1.2 s = 202.60 s): headline & callouts handed off; East Coast pull-back frames NY + Philly columns cleanly.
  - **Squint test (`countdown-2_6p9s.jpg`)**: PASS — three clear luminance masses at thumbnail scale: bright headline top-left
    of map zone, luminous green-capped NY prism at frame centre, two high-contrast plates to its right; ladder recedes to a
    quiet left column; no competing hotspot.
  - **Remove-logo test (`countdown-2_6p9s.jpg` mentally masking `PayRanked`)**: PASS — frame remains balanced and self-explanatory
    without the brand wordmark (headline + ranking ladder + hero column carry the composition; top-left corner does not collapse).

## Step 4 — Prototype clip `countdown-10` → `countdown-6` (DONE — STOPPING FOR APPROVAL)
- Workflow `.github/workflows/map-clip.yml` committed in `5635d2d`; run
  [47800099015](https://github.com/buildwith-manish/payranked-video4/actions/runs/47800099015) **`completed/success`** (~71 min wall:
  ~67.5 min Remotion render of 3,678 frames @ `--scale=0.5 --concurrency=2`, ~2 min 2-pass encode + ffprobe + 3 encoded JPGs).
- Deliverable: `docs/map-countdown/clips/countdown-10-to-6-prototype.mp4` (+ `.report.json`).
  - Range: frames **4830–8507** = 80.50–141.80 s (`countdown-10` start → `countdown-6` end).
  - Size: **7,415,609 bytes = 7.072 MiB (7.416 MB) < 8 MB** (2-pass H.264 860 kbps target + AAC 96 kbps).
  - Verified by ffprobe + hard CI assertions: H.264 yuv420p **1920×1080 @ 60/1 fps**, **3,678 frames**, **61.312 s**;
    audio **AAC-LC 48,000 Hz stereo, 2,875 frames, 93,966 bps** (`start_time 0.000000`).
  - Render log: `Encoded 3678/3678`, 0 browser retries, 0 errors.
  - Viewed all 3 stills decoded from the **encoded MP4** (CI artifact only): start +1.0 s (abs 81.50 s — #10 Atlanta title +
    pin landing ripple before rent slab), mid 30.65 s (abs 111.15 s — #8 Miami rent + daycare plates), end −0.5 s
    (abs 141.30 s — #6 LA settled `$1,393` / `$6,007 take-home` / `$81 less than Phoenix` before the 141.80 s cut).
- **Planning note for Step 7**: ~1.1 s/frame at 1080p on 2 CI tabs means a full 160.4 s countdown clip would take ~3 hours and
  the full 507.3 s film ~9 hours on `ubuntu-latest`. Step 7 must verify via 3 stills/scene (`map-stills`) + short boundary
  clips around scene cuts, NOT a full-film CI render.
- Flag still dark: `src/flags.ts` `DEFAULT_MAP_COUNTDOWN = false`; old countdown scenes untouched and active by default;
  `kit/` submodule unmodified at `feca840e`; `data/`, voiceover, scene ids, durations and line mappings unchanged.

## Exact next step — WAITING FOR USER APPROVAL (do not start until approved)
**STOP.** Present the Step 1–4 report (built / checked / not verified, links, kit gaps M1–M9, what cannot be judged, exact
flip change, next step) and wait for the user's review of the Step 4 clip + Step 3 stills. Only after approval:
**Step 5** — remaining cities (#9 Dallas, #7 Phoenix, #4 Philadelphia, #3 Chicago) polish + wire `countdown-tease`,
`countdown-halfway`, `countdown-flag` (one plain Glass utility card) and `countdown-guess` over `MapWorld` using existing
`CountdownTease` / `CountdownHalfway` / `CountdownFlag` / `CountdownGuess` typography adapters with unchanged timings, then
**Step 6** — the ONE hero moment on `countdown-1` (Washington, DC, $316: descent, 4-person `FamilyMark` lands, slab rises,
3 costs carve, thin green $316 sliver glows, ~1 s hold on lit `HeroNumeral`, pull-back to all 10 cities lit).

## Squint test & remove-the-logo test log
- Step 2 pass 1 (`countdown-10` 10.2 s): squinting, the active green pin head was the single brightest point, but the map itself
  was absent → **failed**, root cause fixed in `6bef41b`.
- **Step 2 pass 2 — squint test** (`countdown-intro` 2.5 s, `countdown-10` 10.2 s, `countdown-1` 6.8 s): at thumbnail/squint
  size the headline and the active mint-green pin read first, the graphite landmass/coastline silhouette reads second, and
  county hairlines disappear into texture as intended. On `countdown-1` the three NE-corridor pins stay individually
  distinguishable without overlapping. **Pass** (with the caveat that columns/ladder arrive in Step 3 to carry the data).
- **Step 2 pass 2 — remove-the-logo test** (mentally removing `PayRanked` at top-left on `countdown-10` and `countdown-1`):
  the dark-graphite US silhouette, tilted state grid, dashed metro ring and key-lit green pin still read unmistakably as a
  PayRanked data scene rather than stock map imagery; no Apple maps tiles, no phone chrome, no kit glass pin heads. **Pass**,
  except removing the logo would expose a state line crossing that spot on LA — top matte scrim added in Step 3.

## Pay rings replace the 3D slab columns (map countdown)
- Request: remove the static 3D boxes from the map scenes and put something there; the CountdownWorld slab + sidebar metaphor is dropped.
- `columnGeometry.ts`: stacked slabs -> flat pay ring per city. Outer radius = `RING_SCALE (2.6) * slabHalfWidth * gross / MAX_GROSS`
  (one shared scale, so ring size = paycheck); inner radius `RING_INNER` 0.68; arcs clockwise from 12 o'clock rent -> daycare -> tax
  -> green money-left, closing the ring. Arc slots fixed at final angles, springs only fill them (no overlap mid-move).
- `MapColumns.tsx`: renders the rings (matte disc, faint track, band arcs, green halo gradient). No box-shadow glow.
- `MapCallouts.tsx`: band callouts anchor to arc midpoints; take-home callout sits on the tax arc. `DeltaArcs.tsx` unchanged (reads
  `bandAnchor.left`, band z = 0).
- NOT verified: no render/tsc run in the sandbox. Ring size constants (`RING_SCALE`, `RING_INNER`, `RING_GAP`) are untested against the
  NE-corridor pins (Philadelphia / New York / DC) and need a look at CI stills before the flag is flipped.
- Flag unchanged: `DEFAULT_MAP_COUNTDOWN = false`.
