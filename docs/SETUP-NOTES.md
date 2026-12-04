# Setup notes: PayRanked Video 4 (daycare), built on ios-motion-kit

Scaffolded with `npm run kit:episode -- new` / `kit:new-video`, kit added as git submodule at `kit/`.

## What was copied in from payranked-video3, branch video-4
- `data/final_table.json` <- `src/video4/data/final_table.json` (raw combined table, all 10 cities)
- `docs/script-v3.md` <- `docs/video4/script-v3.md` (full script, timings, verification log — source of truth for scene text and on-screen caveats)
- `docs/video4-data-source-notes.md` <- `data/video4/README.md` (feeds `data.manifest.json`'s source fields)
- `data/PayRanked_Daycare_Calculator.xlsx` <- `data/video4/free_sheet/PayRanked_Daycare_Calculator.xlsx` (for the pinned-comment/description link)

Left behind on purpose: `src/video4/HookScene.tsx`, `components/`, `motion4.ts`, `tokens4.ts`, `clock4.ts` — that's the video-3-style visual layer; this repo uses the kit's own scene types instead.

## Derived from final_table.json (data/*.json), registered in data.manifest.json
- `money_left_after_tax.json` — rows `{id, label, value}` in `rank_left_after_tax` order (rank 1 = Washington = worst), feeds the `countdown-short` preset.
- `twist_ranks.json` — `{items: [{id, label, ranks: [priceRank, afterTaxRank]}]}`, feeds the `rankChange` scene (the twist).
- `dc_reality.json` — `{left: {label, value}, right: {label, value}}` (before-tax vs after-tax, DC), feeds the `comparison` scene.
- `home_saving_monthly.json` — rows sorted by saving (LA is negative), feeds `longRanking`.

## video.project.json
6 authored scenes (hook, countdown-short preset [expands to 10 + hook + closing], rankChange twist, comparison reality-check,
longRanking home-care, endCard) -> compiles to 18 scenes via `npm run kit:project-check` (OK, 4 datasets, format long).
A `sources` scene was auto-added before the end card from the manifest's source lines.

Not yet built from the script: the 8:30-9:20 "what helps" section (HHS subsidy stat, FSA/credit decision tree — no kit scene type
fits a decision tree well; closest is `method` with bullets) and the close's per-city "income needed" figures. Script and voiceover
lines for those are in docs/script-v3.md and the emotion-tagged voiceover file already sent; still need scenes added for them.

## Still open before this is render-ready
1. `scripts/lines.csv` only has 6 placeholder line ids (s01-s06), one per authored scene before preset expansion — the full
   emotion-tagged voiceover script (sent separately) has far more lines than that; expand lines.csv to match once VO is recorded,
   then re-run the 8-step pipeline (kit/docs/pipeline.md) for real shot timings instead of the flat durations above.
2. `npm run dev` / any render needs Chromium, which this sandbox doesn't have — open `npm run dev` on your machine (or push and
   let kit-main-ci / the reusable workflows render) to actually see it.
3. Pick a `look`/skin deliberately (currently `"graphite"`, a safe neutral default) — see kit/docs/style-guide.md for the full set.
4. This repo lives only in this sandbox right now; it has not been pushed anywhere. `git remote add origin <your new GitHub repo>`
   when you're ready, plus the kit's private-repo CI secret (KIT_TOKEN) per kit/docs/ci-reuse.md if the kit repo is private.
