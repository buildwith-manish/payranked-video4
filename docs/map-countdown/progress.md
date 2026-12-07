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

## Exact next step
Download the Step 2 fix-pass `map-stills` artifact (11 JPGs + camera report + safe-area/contrast/layout-lint logs), view all 11
fixed stills, commit curated 960 px JPGs to `docs/map-countdown/stills/step2/` with squint / remove-logo results below, then
start Step 3 (columns on shared scale, NumberText callouts, delta arcs, 10-slot ranking ladder, squeeze escalation).

## Squint test & remove-the-logo test log
- Step 2 pass 1 (`countdown-10` 10.2 s): squinting, the active green pin head is the single brightest point, but the map itself
  was absent → **failed**, root cause fixed above. Re-test on fix-pass stills.
