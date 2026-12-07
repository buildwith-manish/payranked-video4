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

## Exact next step
Finish Step 3: wire `MapColumns`, `RankingLadder`, `DeltaArcs`, `MapCallouts` into `MapWorld`, apply the three Step 2 DOM/report
fixes + top matte scrim + parallel DOM QA in `map-stills.yml`, add `scripts/map_stills.step3.json` (3 key moments × 5 cities:
#10 Atlanta, #8 Miami, #6 LA, #5 Houston, #2 New York = 15 stills), push `map: step 3 ...`, run `map-stills` with
`checks=true, motion=true`, view all 15 stills, fix once if needed, and report every check result.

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
