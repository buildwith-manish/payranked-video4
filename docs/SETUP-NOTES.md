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

## Voiceover (v2, retention pass, Dec 4 2026)
`scripts/lines.csv` now holds the edited emotion-tagged voiceover: 49 lines, ids `p1-01`..`p3-14` (p3-12 and p3-13 merged into p3-12) (part, line). The same text split for TTS
(each part under 2,500 characters including tags) is in `docs/voiceover-v2-parts.md`. `video.config.json` has three sections
(`part1`..`part3`, matched by id prefix) so `npm run kit:tts-prep` writes one text file per part. `docs/script-v3.md` stays as the
planning and verification log (timings, sources, number checks); its spoken lines are superseded by the voiceover.
Line ids are mapped to the 6 authored scenes in `video.project.json` (hook p1-01..06; countdown p1-09..p2-05; twist p2-06..07;
reality-check p2-08..12; home-care p2-13..15; end p3-10..14).

Not yet built from the voiceover (lines exist in lines.csv but no scene uses them yet):
- method (p1-07, p1-08)
- toddler vs infant (p2-16, p2-17, p3-01, p3-02)
- what helps: subsidy stat, copay rule, FSA vs credit (p3-03..p3-09). No kit scene type fits a decision tree well; closest is `method` with bullets.
- the close's per-city "income needed" figures (inside p3-11, which the end scene currently shares only as voice).

## Still open before this is render-ready
1. Record the voiceover (parts in `docs/voiceover-v2-parts.md`), then run the 8-step pipeline (kit/docs/pipeline.md) for real shot
   timings instead of the flat durations above, and add scenes for the unassigned lines listed above.
2. `npm run dev` / any render needs Chromium, which this sandbox doesn't have — open `npm run dev` on your machine (or push and
   let kit-main-ci / the reusable workflows render) to actually see it.
3. Pick a `look`/skin deliberately (currently `"graphite"`, a safe neutral default) — see kit/docs/style-guide.md for the full set.
4. This repo lives only in this sandbox right now; it has not been pushed anywhere. `git remote add origin <your new GitHub repo>`
   when you're ready, plus the kit's private-repo CI secret (KIT_TOKEN) per kit/docs/ci-reuse.md if the kit repo is private.
