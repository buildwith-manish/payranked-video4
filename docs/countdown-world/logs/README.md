# Countdown world — CI logs index (Phase A)

Full reports stay in CI artifacts (`countdown-stills`, 14 d; `countdown-4k-crops`, 7 d). Only small logs/JSONs are committed here.
`.outcome` step 20 (`Fail if any look-dev gate failed`) was **`skipped`** on both runs below (i.e. no step failed).

| Run | SHA | Purpose | Result |
|---|---|---|---|
| [`47845794025`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47845794025) | `abb3ef1` | Stills round 2/3 + **measured 4K perf** (`perf=true`, 3 reps) | `success` — 28/28 stills (median `4.28 s`), `heroink` 14/14, DOM QA 0 exits ×2; **4K perf** `none 3153.6` / `card 3521.8` / `pill 4234.4` / `liquid 4271.0 ms` → `liquid/card` **`1.21×` gross**, **`3.03×` net** → **`USE_CARD_OR_OPAQUE`** |
| [`47852158976`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47852158976) | `1e6125d` | **Final look-dev** round 3/3 (`checks=true`, `perf=false`) — HOU `take-home` / `%` clearance + `slotCaptionClearanceDpx` gate | `success` — 28/28 stills (median `6.45 s`, source of `../stills/`), `herodom` PASS, `heroink` 14/14, DOM QA 0 exits ×2, `slotCaptionClearanceDpx` HOU `11.50 / 24.18 / 9.09 / 12.50 dpx`, CHI `9.09 / 13.06 dpx`, DC `9.09 / 11.23 dpx` |

## Layout

- `<runId>/summary.md` — step-outcome table + hero-ink / QA exit summary + `countdown_data_check` + `audio:check` tails.
- `<runId>/checks/` — `tsc`, `redesign_check`, `countdown_data_check.{log,json}`, `camera_budget`, `audio_check`,
  `project_check`, `config_check`, `dark-flag`, `hero_ink.{log,json}`, `hero_dom.json`.
- `47852158976/hero-dom.log` + `qa/` — on-canvas hero/loss box probe (`lh=1.12x`, `10/10` + `7/7` base glyph rects in-frame)
  and sequential 4K DOM QA (`safe-area`, `contrast`, `layout` logs + JSONs for `liquid` and `opaque`).
- `47845794025/perf/perf.json` + `perf.log` — 4K `none / card / pill / liquid` timing on `#10 @10.4 s`, `#5 @10.2 s`,
  `#1 @7.4 s` (warm-up + rotated 3 reps), per-frame medians, gross/net ratios and `decision`.
- `47845794025/kit-perf.log` — informational 1080p `kit_glass_perf.mjs` reference (`410.3 / 451.3 / 473.6 ms`, gross `1.05×`,
  net `1.54×`).

## Known non-blocking findings in these logs

- `qa/*-contrast.log`: 4 `transient` large-text (`160 px`) rows while pale-coral loss digits cross the moving coral daycare
  bill (`−$` `2.63:1` at HOU `2.25 s` / DC `2.72 s`; `4` / `,` `3.05–3.56:1` at DC `2.72 s`); overall exit `0`.
- `qa/*-layout.log`: warn-only `::notice` `effects 4/2` (`liquid`) / `3/2` (`opaque`) at `90.9 s` under kit's `strict:false`
  generic budget (real glass + focus pull are not hidden); `hero 0/1` in `budgetDom` counts only `[data-kit-role]`, while
  `lintFrame` checked `data-qa-role="hero"`. Exit `0`.
- `checks/countdown_data_check.log`: comp reports `30439` frames from `Math.ceil(507.3 * 60)` float vs `30438` timeline
  frames (`Math.round`); noted for Phase D chunk planning.
