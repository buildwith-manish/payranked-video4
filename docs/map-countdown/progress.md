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

## Exact next step
Step 2: build `src/redesign/map/{cities.ts,path.ts,projection.ts,MapWorld.tsx}`, `src/redesign/scenes/MapCountdownScene.tsx`,
wire `resolveScene` in `registry.ts` + `RedesignSequence.tsx` behind `MAP_COUNTDOWN`, add `.github/workflows/map-stills.yml`
(fetches baked regions, typechecks, renders 10-pin stills with `MAP_COUNTDOWN=1`, publishes 960 px JPGs + 4K crop artifacts).
View all ten pin stills, fix once if needed, commit as `map: step 2 ...`, update this file.

## Squint test & remove-the-logo test log
(pending first rendered stills in Step 2)
