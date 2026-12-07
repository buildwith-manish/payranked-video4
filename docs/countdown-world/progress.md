# Countdown world — progress and phase gates

Supersedes the plain 3D box-on-map direction going forward; map work (`src/redesign/map/*`, `MAP_COUNTDOWN`, `docs/map-countdown/`)
remains in the repo **dark** (`DEFAULT_MAP_COUNTDOWN = false`). The pre-map countdown scenes in `OWNED` remain the default render.

## Locked setup decisions

- **`finish` preflight**: `git log main..origin/finish` was **empty (0 unmerged commits)**. `origin/finish` = `b07f201` (same as
  `pre-map-countdown`); `main` = `979a457` is **18 commits ahead** (Steps 1–4 of the map prototype).
- **Base / branch (user decision)**: work **directly on `main`**, small **`countdown:`** commits, `git pull --rebase origin main`
  before every push, never force-push, STOP on any rebase conflict. Annotated tag **`pre-countdown-world`** points at `979a457`
  (created locally before any code/doc edit; push status tracked below).
- **Flags (user decision)**: map stays dark under `MAP_COUNTDOWN`; new slab world ships dark under **`COUNTDOWN_WORLD`**
  (`DEFAULT_COUNTDOWN_WORLD = false`), opt-in via input props `{"countdownWorld":true,"countdownCore":"liquid"|"opaque","countdownPerf":"none"|"card"|"pill"|"liquid"}`
  or env `COUNTDOWN_WORLD` / `COUNTDOWN_CORE` / `COUNTDOWN_PERF`. Phase A routes only `countdown-10`, `countdown-5`, `countdown-1`
  (`WORLD_SCENE_IDS`); all other scenes keep `OWNED` (or map if someone explicitly enables `MAP_COUNTDOWN`).
- **Stills & logs (user decision)**: curated ≤960 px JPGs + measured perf/QA logs committed under `docs/countdown-world/` with
  `countdown:` commits; full reports in CI artifacts `countdown-stills` (14 d) and `countdown-4k-crops` (7 d, never committed).
- **Scope (user decision)**: 15 `countdown-*` scenes only for now. `twist`, `houston-rank`, `home-care-dc` stay on `OWNED`;
  data/continuity alignment is enforced in `data.ts` and listed in `beat-table.md` for the Phase B gate.
- **Auth note**: sandbox snapshots do not preserve `.git/config` or shell env; pushes / REST dispatches require the user-supplied
  PAT passed per command via `-c http.extraheader=...` / `Authorization` header only (never written to disk or printed).

## Phase A — Look-dev spike (`#10 Atlanta`, `#5 Houston`, `#1 Washington`)

Design + 10-rank table + Miami/Houston/DC variations + kit reuse/gaps: [`beat-table.md`](./beat-table.md) and
[`../kit-gaps.md`](../kit-gaps.md#countdown-world-gaps-phase-a-peeling-slab-look-dev-pin-feca840).

What is built for the spike:
- `src/redesign/countdown/data.ts` — 10-city join + **build-failing** `rent + daycare + tax + left === income/12` guard,
  FICA cross-check, `countdown_cards` / `money_left_after_tax` / `twist_ranks` / `toddler_ranks` agreement, measured VO cues.
- `layout.ts`, `choreo.ts`, `copy.ts` — pure monolith/rail/hero geometry; finite-snapped peel springs + per-frame velocity;
  one `sampleCamera` slow push + `rackSharpness` sibling focus pull per rank; `sharedElement` remainder→rail handoff;
  bounded exposed-edge light passes (`≤ +3.5%` numeral landing pulse; exact rest).
- `materials.tsx`, `LitRollNumber.tsx`, `Rail.tsx`, `CityStage.tsx`, `scenes/CountdownWorldScene.tsx` — **liquid core**
  (`liquidStyle` strength `0.55`, ≤1 liquid/frame) vs **lit-opaque core** A/B variants; opaque motion-blurred peel bills;
  `card`/matte rail on one `$` scale; at most one `pill`/matte delta tag; direct-on-background tabular figures + captions.
- `scripts/countdown_data_check.mjs` — headless esbuild gate (M7 case shim inside `kit/` only): identity, cue order,
  `liquidCount <= 1` across all flag combos, title-safe / hero-zone geometry, 60 fps finite/rest checks, handoff landing,
  static quiet-gap estimate.
- `scripts/countdown_stills.mjs` + `countdown_stills.phaseA.json` — **28 full-4K stills** (14 per variant across #10/#5/#1:
  full month, mid-peel, settled remainder, handoff/landed), ≤960 px JPGs, 1:1 4K crops; 18 DOM-QA frames (9 per variant).
- `scripts/countdown_glass_perf.mjs` — **4K** `none / card / pill / liquid` timing on the same `#10 @10.4 s`, `#5 @10.2 s`,
  `#1 @7.4 s` frames (warm-up, rotated order, 3 reps), gross + net-of-none ratios, rule **liquid > 1.5× card → use card /
  lit-opaque core and report**; plus `kit_glass_perf.mjs` 1080p reference.
- `.github/workflows/countdown-stills.yml` — manual targeted CI: `tsc`, `redesign_check`, `countdown_data_check`,
  `camera_budget`, `audio:check` (8.3 ms @60 fps), `kit_project_check`, `config_check`, dark-flag assertion → 4K stills →
  4K perf + kit perf → sequential DOM QA (M8) → artifacts + `.outcome` final gate.

### Built and checked (measured)

_CI run log so far (auto `QA gate` / `Redesign` / `Finish checks` runs cancelled on every push):_
- Push `5611fab` + `96b1cf3` + `b00dad7` (tag `pre-countdown-world` pushed on `979a457` first). Run
  [`47830901803`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47830901803) (`b00dad7`): failed fast at
  **`tsc` (13 × TS18048)** — `const fail = (msg): never => …` arrow did not narrow `if (!d) fail(...)`. Fixed in `f26c624` by
  declaring `function fail(msg: string): never` (tsc fix round 1/3). Auto runs `47830848899`, `47830848137`, `47830848055` cancelled.
- Run [`47831360018`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47831360018) (`f26c624`):
  **`tsc --noEmit` PASS** (empty log), **`redesign_check` PASS**. `countdown_data_check.mjs` passed accounting, cue order,
  `liquidCount ∈ {0,1}` across all 10 flag/perf combos, safe/heroZone geometry, 60 fps finite/rest, `maxLandingScale = 1.035`,
  `cameraRectRoundTripMaxPx = 0`, and pre-launch/landed continuity `= 0`; it failed **only** the new launch assertion, which
  sampled `handoff + 1/60 s` (first-frame travel of a ~2,300 px spring, not a boundary discontinuity). Also measured PHX static
  estimate `1.83 s`. Fix: assert C0 at `t = handoff` plus per-frame `forwardCameraRect(localRect, cam) === rect` throughout
  flight (`<1e-6 px`), bridge post-entrance gaps `>1.2 s` (never pre-entrance; `appear` gates the hairline), and start
  monolith/title entrance at `name − 0.8 / − 0.6` s so all 10 static schedule estimates are `0.55–1.18 s` (data-check fix
  round 1/3). Auto runs `47831340701`, `47831339923`, `47831339857` cancelled.
- Run [`47832603476`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47832603476) (`879989a`): `tsc` PASS,
  `redesign_check` PASS, all 10 static gaps now **`0.55–1.18 s`**, zero pre-entrance passes, `landedScreenErr = 0` on every
  rendered frame. Single failure: LA off-grid test point `140.43 s × 60 = 8425.8` rounded `+0.0033 s` into the spring
  (`p ≈ 0.0005` = `1.22 px`); real frames `8425` (pre-launch, exact slab) → `8426` (`1.22 px`) are continuous. Launch test now
  checks integer frames `ceil(start·fps) − 1` and `ceil(start·fps)` (same launch-test problem, round 2/3). Auto runs
  `47832586265`, `47832585875`, `47832585798` cancelled.
- Run [`47833073234`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47833073234) (`40ebec5`): **all early
  gates GREEN** (`tsc`, `redesign_check`, `countdown_data_check`, `camera_budget` 32 files / 0 multi-move, `audio:check`
  **49 clips / 41 scenes / 507.30 s / max start rounding 8.3 ms ≤ 8.3 ms**, `kit_project_check`, `config_check`, dark-flag
  gate). All **14 `liquid` 4K stills** rendered in **3.0–5.5 s each** (canvas `3840×2160 @60`, `30439` comp frames from float
  `Math.ceil` vs `30438` timeline), then `countdown_stills.mjs` hit `ENOENT` writing `qa-times/liquid.json` (missing `mkdir`),
  so `opaque`, `report.json`, 4K perf and DOM QA did not run; `kit-perf` needed `--entry kit/src/kit/demo/entry.tsx`.
  **Viewed all 14 `liquid` JPGs + a 1:1 crop** and found: (1) **every settled hero `$X,XXX` numeral was invisible** (initially
  attributed to nested `background-clip:text` over odometer drums → hardened in **C8** to solid-glyph copies + `maskImage`
  lighting and added `countdown_hero_ink_check.py`; see `47835562625` below for the corrected diagnosis); (2) DC's top
  rent bill at `1.9 s` flew up into `#1 Washington, DC` (upward peel capped to `≤80 dpx`, more rightward + 60 fps
  header-clearance gate); (3) un-peeled parts looked like 4 separate buttons (flush internal corners + zero cast shadow at
  rest, easing in on unseat); (4) upper-slot `historyBars` read as stray dashes (moved low behind the core/pool only) and the
  liquid core read dark slate (stronger key-lit mint body, same paint on `card`/`liquid`); (5) rail `#6 Los Angel…` ellipsis
  (fixed `108 dpx` value column); (6) ruler/notch hairlines unlabelled (in-slot `take-home line`, `50%`, `70%`/`86%` direct
  captions); (7) still plan moved mid-peel frames onto the spring (`2.2 / 2.25 / 2.72 s`), DC full month to `1.6 s`, and ATL
  landed to `13.25 s` (after `13.202 s` landing, before `countdown-9`'s `13.30 s` cross-fade). Stills fix round 1/3. Auto runs
  `47833056493`, `47833056247` cancelled.
- Run [`47835562625`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47835562625) (`2ecefb3`): `tsc`,
  static/data/audio/camera/project/config gates and the new 60 fps peel-vs-header check **PASS**; all **28 / 28 4K stills**
  rendered cleanly (median **6.16 s**). **`heroink` FAILED 14 / 14** (`mint=0, lit=78` — the `78` lit pixels are the top edge
  of `left a month, after tax` at the bottom of the probe box). Viewed ATL `10.4 s` full + 1:1 crop, ATL `2.2 s` and HOU
  `7.4 s`: `#6 Los Angeles` now fits without ellipsis, ATL `2.2 s` `−$1,813` loss figure paints cleanly through the same
  `LitRollNumber` solid + `maskImage` path, HOU `take-home line` + low history echoes read as intended, and HOU `7.4 s` no
  longer shows a stray dash. Because DC `3.1 s` loss digits in `47833073234` also painted (`max RGB [255,253,255]`) under the
  old `background-clip:text` code, **C8 was hardening, not the confirmed hero root cause**: something specific to the hero
  path still yields zero glyph pixels (hero box max `RGB [6,20,53]` on the 960 px JPG). Added informational CI step
  `scripts/countdown_hero_dom_probe.mjs` (`herodom`, dumps element + text-`Range` rects and computed paint styles on loss
  `82.7 s`, mid-roll `89.8 s`, settled ATL `90.9 s` / HOU `156.6 s` / DC `221.6 s`) right after `stills`, and unblocked
  `perf4k` + `domqa` once `stills` succeeds (final gate still checks `.outcome`, so a `heroink` failure still fails the run).
  Kit 1080p reference (`perfkit`, informational, now finds `--entry kit/src/kit/demo/entry.tsx`): `none 474.7 ms`,
  `card 523.6 ms` (`+48.9`), `liquid 557.4 ms` (`+82.8`) → gross `1.06×`, **net `1.69×`** (`>1.5×` warning on 3 kit hero
  cards at 1080p; NOT our 4K single-core budget, which `perf4k` measures). Auto runs `47835543789`, `47835543128`,
  `47835542991` cancelled. Stills fix round 2/3: diagnose from `hero_dom.json` before touching hero paint again.
- Run [`47839422708`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47839422708) (`f7a004f`): early gates +
  28 / 28 stills (**median 4.33 s**) green; `herodom` **found the real blank-hero cause**:
  `CityStage.tsx` set `lineHeight: lay.figure.heroSize * 1.12` (`340.48`) as a **number**, and React serialises `lineHeight`
  **unitless** → computed `line-height: 103506px` (`340.48 × 304px`), outer hero box `h=103,505.92`, and every glyph copy
  (including solid base `rgb(80,242,177)` and `$` / `,` inline spans) laid out at **`y=52,653.36`**, clipped by `Backdrop`.
  Loss figures painted under both fill styles because their wrapper set no numeric `lineHeight`. Safe-area reported **0
  findings** in both variants (off-canvas text has no in-frame ink for `inkBox`), contrast exited **0** in both variants
  (only `transient` ~3.5:1 rows as 160px coral loss glyphs cross the moving coral bill at `216.92 s`), and `layout-lint`
  exited **1** on two hard findings both caused by the same line box: `hero-zone` (`leaves the hero zone by 51319 px`) and
  `strip-overlap` (`overlaps the footer strip by 544x34 px`). `layout-lint` also emitted warn-level (`strict:false`) budget
  notices (`effects 4/2` at `90.9 s`, `textBlocks 9/6` at `148.65 s`) — multi-copy `MapNumber` lighting layers each carry
  `data-kit-role="number"` (kit gap **C9**). `perf4k` crashed at startup on `const fps = 60; fps = c.fps`
  (`TypeError: Assignment to constant variable`, `countdown_glass_perf.mjs:57`) — never previously reached.
  **Viewed** DC `12.8 s`, ATL `13.25 s`, HOU `14.8 s`, opaque ATL `2.2 s`: ATL `13.25 s` core lands cleanly in rail row `#10`;
  opaque core reads bright key-lit mint vs liquid's deeper refracting teal; DC bottom callout actually keeps ~42 dpx (84 px
  @4K) clear of the rail border (left unchanged to avoid an orphan wrap); HOU `14.8 s` right-aligned `take-home line` sat
  just above `70%` and the `50%` hairline ended ~8 dpx from `50%`.
  **Fixes (stills round 2/3)**: (1) `` lineHeight: `${lay.figure.heroSize * 1.12}px` `` + a dependency-free `lineHeight` unit
  guard in `redesign_check.mjs` (negative control caught `CityStage.tsx:273` before the fix; 5/5 unit cases pass); (2)
  `herodom` promoted from info to a real gate (`lineHeight/fontSize ≤ 2`, box `≤25%` canvas height / `≤60%` width, box fully
  inside `3840×2160`, base-copy text `Range` rects in-frame whenever ancestor opacity `≥0.5`) wired into the final `.outcome`
  gate; (3) `data-qa-ignore=""` on all `aria-hidden` lighting/extrusion copies in `LitRollNumber` so lint counts ONE numeral
  block and no decorative sibling overlaps (real glass effects are NOT hidden; budget notices remain reported); (4)
  `let fps = 60` in `countdown_glass_perf.mjs`; (5) `HERO_BOX` bottom `716 → 704` dpx so caption ascenders (`≥708 dpx`) no
  longer add `78` "lit" pixels (old blank ATL negative control now `mint=0, lit=0, maxG=20`); (6) `take-home line`
  left-aligned inside the slab and the `50%` hairline stopped `80 dpx` before the slab's right edge (~26 dpx clear of `50%`).
  Auto runs `47839424610` (`QA gate`) and `47839424083` (`Finish checks`) cancelled.
- Run [`47845794025`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47845794025) (`abb3ef1`): **ALL GATES
  GREEN** (`job=success`, final `.outcome` fail-step `skipped`). `tsc`, `redesign_check` (incl. `lineHeight` guard),
  `countdown_data_check`, `camera_budget` **32 / 0**, `audio:check` **49 clips / 41 scenes / 507.30 s / max rounding 8.3 ms**,
  `kit_project_check`, `config_check`, dark-flag gate all exit **0**. **28 / 28** 4K stills rendered (**median 4.28 s**).
  `herodom` **PASS**: `lh=1.12x`, hero `952,1079 1088x340` (DC `813x340`), `10/10` (`7/7` DC) base glyph `Range` rects in-frame.
  `heroink` **14 / 14 PASS**: `mint 83,906–111,185` (`≥4,000`), `lit 63,369–82,533` (`≥2,200`), `maxG 253–254` (`≥170`).
  DOM QA both variants: safe-area **0 findings / 9 frames**; layout-lint **clean (exit 0)**, `textBlocks 6/6` (was `9/6`),
  one warn-only budget notice (`effects 4/2 liquid`, `3/2 opaque` at `90.9 s`; `hero 0/1` in the budget table is a `budgetDom`
  `[data-kit-role]`-only counting quirk — `lintFrame` validated `data-qa-role="hero"` at `152 dpx` inside `heroZone`);
  contrast **exit 0** with 4 `transient` large-text (`160 px`) rows as pale-coral loss digits cross the moving coral peel bill
  (`−$` `2.63:1` at HOU `2.25 s` / DC `2.72 s`; `4` / `,` `3.05–3.56:1` at DC `2.72 s`).
  **4K perf (`perf.json`, 3 frames × 3 reps, rotated after warm-up)**: `none 3153.6 ms`, `card 3521.8 ms` (`+368.2 net`),
  `pill 4234.4 ms` (`+1080.8 net`, `1.20x` gross vs card), `liquid 4271.0 ms` (`+1117.4 net`) → **`liquid/card = 1.21x gross`
  (`≤1.5x`) / `3.03x net` (`>1.5x`)** → harness decision **`USE_CARD_OR_OPAQUE`** (`netOverTarget=true`). Runner noise is high:
  per-frame medians are ATL `1828 / 3522 / 4228 / 4271`, HOU `4331 / 4245 / 4250 / 3622` (non-monotonic), DC
  `3186 / 2985 / 4234 / 4482` (paired `liquid/card` ≈ `1.21x / 0.85x / 1.50x`), and `pill → liquid` adds only `+36.6 ms`
  median while `card → pill` adds `+712.6 ms`. Kit 1080p reference (3 hero cards, info): `410.3 / 451.3 / 473.6 ms`,
  gross `1.05x`, **net `1.54x`** (`>1.5x`). Auto runs `47845663483`, `47845662671`, `47845662455` cancelled (dispatch
  `47845658294` was also cancelled by a whitespace-split bug in the cancel loop and immediately re-dispatched as `47845794025`).
  **Viewed all 28 JPGs** (two 14-frame sheets) **+ 1:1 crops** (ATL `10.4 s`, DC `7.4 s`): `$1,965 / $1,237 / $316` paint
  brightly with top-left key light, short cast extrusion and square settled drums; rest monoliths read as ONE 4-part stack;
  peels clear title/location; handoffs land in rail rows; liquid core shows subtle rim/refraction with no warm-yellow fringe,
  while lit-opaque core is brighter mint and matches the landed rail bar more literally. **One settled defect remained**:
  HOU `take-home line` (`tax.y − 8 dpx`) box overlapped `70%` by **−8.50 dpx** (HOU's 70% cost line ≈ `tax.y`), visibly
  touching `line` → `70%` at `14.8 s`; `%` hairlines also sat within ~0–2 dpx of `%` text boxes once `30 dpx` caption advance
  + tracking were measured.
- **Stills fix round 3/3** (caption geometry only; `perf:false` because no glass surface changed — `47845794025` stays the
  measured 4K perf run): HOU `take-home line` lifted to `tax.y − 28 dpx` (left-aligned), `50%` / cost-share hairlines stop
  `90 / 92 dpx` before slab right edge; `countdown_data_check.mjs` now measures kit `caption` (`30 dpx`, Inter 500, `0.01em`
  tracking) and asserts `take-home → % ≥ 4 dpx` vertical box gap and hairline → `%` label `≥ 6 dpx` horizontal gap. Local
  exact-metrics mirror: HOU `take-home → 70%` **`+11.50 dpx`** (was `−8.50`), `→ 50%` **`+24.18 dpx`**, `50%` line gap
  **`9.09 dpx`**, cost-share line gap **HOU `12.50` / CHI `13.06` / DC `11.22 dpx`**.
- Run [`47852158976`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47852158976) (`1e6125d`,
  `checks=true, perf=false`): **ALL GATES GREEN** (`job=success`, step 20 `.outcome` fail-step `skipped`; `perf4k` / `perfkit`
  intentionally `skipped`). `tsc`, `redesign_check`, `countdown_data_check` (including the new `slotCaptionClearanceDpx` gate:
  CI reports HOU `11.50 / 24.18 / 9.09 / 12.50 dpx`, CHI `9.09 / 13.06 dpx`, DC `9.09 / 11.23 dpx`, `problems: []`),
  `camera_budget`, `audio:check`, `kit_project_check`, `config_check`, dark-flag gate all exit **0**. **28 / 28** 4K stills
  (**median 6.45 s**), `herodom` **PASS** (`lh=1.12x`, `10/10` + `7/7` base glyph rects in-frame), `heroink` **14 / 14 PASS**
  (`mint 83,906–111,185`, `lit 63,369–82,533`, `maxG 253–254` — identical to `47845794025` because the caption/hairline
  edits sit outside `HERO_BOX`), DOM QA `0` exits on both variants (same 4 transient
  coral-cross contrast rows; same warn-only `effects 4/2` liquid / `3/2` opaque notice). **Re-viewed** HOU `14.8 s`
  (liquid), HOU `10.2 s` (opaque) and DC `12.8 s` (liquid): `take-home line` now clears `70%`, both hairlines stop cleanly
  before `%` labels, and handoffs land in rail. Auto runs `47852163121`, `47852163047`, `47852163777` cancelled.

### Phase A measured summary (look-dev gate)

- **Code / flags**: `main` @ `1e6125d` (+ docs/evidence commit) == `origin/main`; rollback tag `pre-countdown-world`
  (`979a457`). `MAP_COUNTDOWN=false`, `COUNTDOWN_WORLD=false` by default; `kit/` untouched at `feca840e`;
  `docs/map-countdown/*` untouched; only `countdown-10`, `countdown-5`, `countdown-1` route to `CountdownWorldScene` when
  `countdownWorld:true`.
- **Measured exits (green runs `47845794025` / `abb3ef1` with 4K perf, and `47852158976` / `1e6125d` final look-dev)**:
  `tsc` 0, `redesign_check` 0, `countdown_data_check` 0 (accounting
  residual 0, ≤1 liquid surface across all flag/perf combos, `maxLandingScale ≤ 1.035`, camera round-trip `0`, handoff screen
  continuity `<1e-6 px`, C0 launch on integer 60 fps grid, 0 peel header intrusions, in-slot caption clearances
  `≥ 9.09 dpx` horizontal / `≥ 11.50 dpx` vertical, static quiet-gap estimate `≤1.18 s`),
  `camera_budget` 32 files / 0 multi-move, `audio:check` 0 (`49` clips / `41` scenes / `507.300 s` / `8.3 ms` max rounding),
  `kit_project_check` 0, `config_check` 0, `herodom` 0, `heroink` 14/14, safe-area 0/0, contrast 0/0 (4 transient coral-cross
  rows), layout-lint 0/0 (1 warn-only `effects` notice per variant).
- **Material call**: per the pre-agreed conservative rule (`liquid ≤ 1.5× card`, treating either gross or net `>1.5×` as over),
  **do not default to `liquid` core**: harness decision is **`USE_CARD_OR_OPAQUE`** (`1.21×` gross passes, `3.03×` net trips,
  with high shared-runner variance). Note `countdownPerf: 'pill'` (`card` core + `card` rail + `pill` tag, `4234.4 ms`) costs
  almost as much as `liquid` (`4271.0 ms`), whereas **`countdownPerf: 'card'`** (`card` core + `card` rail + `matte` tag,
  **`3521.8 ms`**, `+368.2 ms` over `none`) is the cheap glass tier — its core keeps the same `mintWash` over kit
  `glassStyle('card')`, **timed but not yet rendered as stills**. The two rendered A/B variants are **`liquid`** (subtle rim /
  refraction) and **lit-`opaque`** (`countdownCore: 'opaque'`, default perf: opaque core + `card` rail + `pill` tag): brightest
  saturated mint, closest match to the landed rail bar, zero core `backdrop-filter`. User picks at this gate (optionally with a
  `card`-core still pass first); `COUNTDOWN_WORLD` stays dark regardless.
- **Squint / remove-logo check (stills only)**: `#10 / #5 / #1` + mint remainder + falling rail carry the ranking story without
  `PayRanked`; cost colours (blue rent / coral care / violet tax) stay separable; peeled empty upper slot is intentionally
  recessed with direct `%` / `take-home` captions.
- **Known polish carried forward (non-blocking at look-dev gate)**: (1) transient ~0.4 s pale-coral loss digits crossing in
  front of the moving coral daycare bill (`−$` `2.63:1`, HOU `2.25 s` / DC `2.72 s`) — keep on Phase B/C list (peel arc vs loss
  slot separation or deeper cast edge), no black label card; (2) warn-only `effects 4/2` (`liquid`) / `3/2` (`opaque`) from
  counting core + rail + pill `backdrop-filter` + sibling focus pull against kit's generic `2` default (C9); (3) comma descender
  sits ~8–12 px @4K above caption ascenders.
- **Committed evidence**: `docs/countdown-world/stills/{liquid,opaque}/countdown-{10,5,1}/*.jpg` (**28 × `960×540` JPGs**
  from green run **`47852158976`** / `1e6125d`, index in `stills/README.md`), `docs/countdown-world/logs/47852158976/`
  (`summary.md`, `hero-dom.log`, `checks/*` incl. `countdown_data_check.{log,json}` with `slotCaptionClearanceDpx`,
  `hero_ink.{log,json}`, `hero_dom.json`, static / `audio:check` / `camera_budget` / `tsc` / project / config / dark-flag logs,
  `qa/*` safe-area + contrast + layout-lint logs & JSONs for both variants) and `docs/countdown-world/logs/47845794025/`
  (measured **`perf/perf.json` + `perf.log`**, `kit-perf.log`, `summary.md`, `checks/*`). Index: `logs/README.md`.
  4K 1:1 crops remain CI-artifact-only (`countdown-4k-crops`, run `47852158976` artifact `16075667975`; run `47845794025`
  artifact `16073692353`).

Local dependency-free checks run before push (sandbox has no `node_modules` / `tsc` / Chromium / ffmpeg — no local install):
- `node scripts/redesign_check.mjs` — **PASS** (41 scenes owned, `527.300 s` sum, `507.300 s` / `30,438` frames timeline).
- `node scripts/camera_budget.mjs` — **PASS** (32 scene files scanned, 0 over one camera move).
- `node --check` on `countdown_data_check.mjs`, `countdown_stills.mjs`, `countdown_glass_perf.mjs`, `countdown_hero_dom_probe.mjs` — **PASS**; workflow YAML parses.
- Raw hex / raw px scan of `src/redesign/countdown/**` + `CountdownWorldScene.tsx` — **0** raw hex colours; sizes via `w.px` / scale.
- Python arithmetic mirror of `data.ts` + `edgePassesFor` across all 10 ranks — **0** ordering/handoff problems; 8 in-scene
  handoffs land ≤ `duration − 0.15 s`, #8 Miami and #2 NY defer to the next scene; schedule quiet-gap **estimate** ~0.55–1.18 s
  after tightening post-entrance edge passes to `>1.2 s` gaps (see run `47831360018` notes below).
- Pre-CI read-through against real kit sources caught and fixed before any push: (a) duplicate block-scoped `const left`
  (`TS2451` + wrong `share.left`) → cue renamed `leftSpoken`; (b) rail panel double-offset by `(panel.x, panel.y)` inside the
  already-offset `data-safe="rail"` wrapper → panel-local `{x:0,y:0}` surface; (c) `countdown_glass_perf.mjs` imported
  `appendFileSync` from `node:module` instead of `node:fs` (ESM startup `SyntaxError`); (d) camera-wrapped core vs un-pushed
  rail would pop ~40 px at handoff → screen-space `sharedElement` + inverse-camera `localRect` + 60 fps `<1e-6 px` continuity
  gate; (e) `ease:'ios'` moved onto the `t:0` keyframe `sampleCamera` actually reads (its default is also `iosEase`).

### Not verified

- **`card` core visual stills**: `countdownPerf: 'card'` (`card` core + `card` rail + `matte` tag) is timing-measured
  (`3521.8 ms` median) in `47845794025` and type/data-checked, but only `liquid` and `opaque` were rendered/viewed as stills.
- **4K perf repeatability**: `47845794025` is one 3-rep pass on a shared GitHub runner with non-monotonic per-frame medians
  (HOU `liquid` faster than `card`; `card → pill` `+712.6 ms` vs `pill → liquid` `+36.6 ms`). Gross `1.21×` passes; net `3.03×`
  trips `>1.5×`. Treat `USE_CARD_OR_OPAQUE` as conservative, not a precise per-effect breakdown.
- **Dark-gradient banding on real encoded frames**: `kit_banding_check.mjs --enforce` + `rowStats` luma runs on encoded
  countdown frames (C7) are deferred to Phase C; JPG stills are lossy and do not prove encode banding.
- **Rendered motion audit** in **both** grade-on and finish-off modes (`finish:'off'`, dither excluded) — Phase C; 60 fps rest /
  finite / velocity checks so far are analytic (`countdown_data_check`) plus stills.
- **City-to-city morphs, cross-cut #8 Miami / #2 NY handoffs, the 5 bridge scenes and the 7 non-spike ranks** — Phase B.
- **Real-time feel, how motion reads at 60 fps playback, and audio by ear** — **always Not verified** from stills/logs alone.

**GATE: STOP after Phase A report for go-ahead before Phase B.**

## Phase B — all 10 ranks + continuity (not started)

Waiting on Phase A approval + material decision. Planned: expand to one absolute-time world across all 15 `countdown-*` scenes
behind `COUNTDOWN_WORLD` (including `countdown-intro`, `countdown-tease`, `countdown-halfway`, `countdown-flag`,
`countdown-guess`), carry #8 Miami → `countdown-halfway` and #2 NY → `countdown-flag` remainders across cuts, morph slab
city-to-city without flying an empty map, keep old scenes + `MAP_COUNTDOWN` intact, and report `twist` / `houston-rank` /
`home-care-dc` restyle impact before any swap on `main`.

## Phase C — full Actions verification (not started)

Planned: `tsc`, `redesign_check`, `countdown_data_check`, project/config checks, `audio:check` (≤8.3 ms), `camera_budget`,
contrast + safe area + layout lint, rendered motion audit in **grade-on AND finish-off** modes (dither never counts as motion),
1:1 4K crops of moving elements, and dark-gradient banding (`kit_banding_check.mjs --enforce` + real-frame `rowStats` luma runs).

## Phase D — `master-split.yml` (not started)

Planned per brief (modelled on read-only `preview-split.yml`, audio via `scripts/mix_wav.mjs`): smoke `pieces=4, parallel=4,
frames=0-599` + size/minutes projection & quota gate → STOP → full `pieces=120, parallel=40, concurrency=4` (no pushes during
the run) → repeat `concurrency=2` and compare speed/OOM safety → merge exact N chunks (`sort -V`, `ffmpeg -f concat -safe 0 -c copy`),
mux AAC 320 kbps 48 kHz, verify 3840×2160 @60 fps, `30,438 frames ±1` against plan `total`, `507.300 s ±1 frame` (note
`Math.ceil(507.3*60)` float vs `Math.round` = 30,438), audio alignment → `master.mp4` → cleanup **only** this run's
`master-chunk-*` after merge success (`permissions: actions: write`), keeping `master` + `master-audio`, printing freed bytes.

---

## Status update — Phase B + approved downstream restyles + grouped delivery (2026-12-07 UTC)

- **Material A/B (`card` vs `opaque`, run `47872681700` @ `729e551`)**: **keep `card`** (default `card` core + matte delta tag).
  `card` gives visible key-light shading across the remainder core vs `opaque`'s flat mint fill and avoids the extra pill
  outline on the delta tag, at the measured `3,521.8 ms` 4K budget (vs `liquid` `4,271.0 ms`). 62/62 4K stills rendered;
  `herodom` PASS (11/11 frames, `lh=1.12x`, all base glyph rects in-frame); `heroink` **20/20 PASS** (`card` 10/10,
  `opaque` 10/10; `mint 83,906–111,185 px`, `maxG 253–254`); `card` safe-area **15 frames, 0 findings**. `card` contrast
  caught one settled failure in `countdown-flag` (`FICA $4,388/yr`, `3.62:1` over the `+36%`-lifted periwinkle stop) plus one
  `transient` mid-fade fed-tag sample; fixed in **`14b05ea`** (deeper violet FICA base `36%` toward `deep`, restrained `12%`
  top stop → `≥5.5:1` worst stop / `~7.5:1` mid; FICA tag rides `ficaH*inK`; fed/credit tag clears raised hatch and swaps at
  a zero-opacity notch). Full DOM QA re-run: **`47878538410`** (`14b05ea`). Note: `47872681700` DOM QA was auto-cancelled by
  the old single `countdown-stills` concurrency group when downstream QA was dispatched; `14b05ea` scopes concurrency by
  `ref + plan` (same plan still supersedes stale runs; distinct plans run side by side).
- **Approved downstream restyles — one small commit each, all `OWNED` literals intact**:
  - **`47adbf2` `twist`** (+ shared `src/redesign/countdown/RankTable.tsx`, typed-cam recognition in `camera_budget.mjs`,
    five `BridgeStage` slab tags raised to `28 dpx` lint floor): enters on landed money-left rail (`left / $1,965`), re-keys
    to coral daycare (`daycare / $4,474`) with green remainder footprints on "But Houston", springs back to green on "yet 5th
    worst", adds take-home hairlines (max DC `$6,958`) for HOU `$4,571` (lowest) and LA `$6,007` (2nd), closes on one green
    scale + care-rank ticks.
  - **`ce6c35f` `home-care-dc`**: ten key-lit columns on one after-tax scale (max ATL `$2,305`); DC grows `$316 → $895`
    (`hero` + column + top tag share kit `rollValueAt`); dashed infant-centre ticks appear on all ten from "better than $316",
    honestly showing LA `$1,393 → $1,271` (`−$122`).
  - **`71a397a` `houston-rank`** (+ `scripts/countdown_stills.downstream.json`, optional per-scene `heroBoxes` in
    `countdown_hero_ink_check.py`; countdown `HERO_BOX` unchanged): starts on exact infant rail, keeps `$1,965` dashed
    reference with `+6%` headroom so ATL `$2,053` extends `+4.48%`; only true movers re-sort (HOU `#5→#3`, CHI `#3→#5`,
    MIA `#8→#7`, PHX `#7→#8`); closes on `$516` vs `$2,053` = `3.98×` (infants `6.22×`).
  - **Targeted CI `47876745819` (`71a397a`) → `success`**: `tsc` ✓, static/data/audio/camera guards ✓, 14/14 4K stills ✓,
    `herodom` ✓, `heroink` 2/2 ✓ (`home-care-dc`), safe-area **13 frames / 0 findings**, contrast **262 text runs / 0
    findings** (`exit 0`), layout lint **13 frames / 0 findings (`clean`)** (`exit 0`; only warn-only scene-budget notices).
- **Grouped delivery (`countdown-deliver.yml`)** — canvas is natively `3840×2160@60`, so `scale=0.25` = 540p, `0.5` = 1080p,
  `1` = 4K; plan/chunks/audio share exact `{"countdownWorld":true,"mapCountdown":false,"countdownCore":"card"}`:
  - **`47872686476` `cw-preview-540p-g1`** (`729e551`, pre-restyle full-film preview): `gates` + `plan` green; 31/32 chunks
    green; `audio` + last chunk + `merge` tracked on the live board.
  - **`8b12dde`**: quoted matrix `name:` (unquoted `#` truncated job names) → dispatched
    **`payranked-v4-1080p60-upload`** (`scale=0.5`, `crf=17`, `veryfast`, 32 chunks / 2×16 waves — fastest uploadable HD)
    and **`payranked-v4-4k60-master`** (`scale=1`, `crf=17`, `fast`, 64 chunks / 4×16 waves — ~476 fr/chunk keeps every 4K
    job well under the 75-min timeout).
  - Audio-only `--codec=wav` still steps all 30,438 browser frames: `timeout-minutes` raised `35 → 70` + `--concurrency=2`
    + workflow `run-name` on `main` (in-flight dispatches keep their pinned workflow; any resume run gets the headroom).
- **Still not verified from stills alone**: real-time 60 fps feel, merged soundtrack by ear (`-14 LUFS / -1.5 dBTP` target,
  exact `30,438` decoded frames probed by `merge`), Phase C motion audit (grade-on + `finish:'off'`) and encoded-frame
  `kit_banding_check.mjs --enforce` / `rowStats` luma runs.
