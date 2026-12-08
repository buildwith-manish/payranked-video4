# Text-motion rollout: progress and how to continue

Goal: one premium iOS-ad text system (src/redesign/typo.tsx: Hero / Label / Detail, sceneExit, stepBack, count) in every scene.
Voice, ids, durations, voice.ts, data/ and numbers are locked. Shared files (rows.tsx, RankTable, compareChrome, pieces, tokens, src/redesign/map/*)
are NOT edited without the owner's go-ahead.

## Status (41 scenes)
| Scene | Status |
|---|---|
| toddler-savings, reality-waterfall, toddler, cities-dots, hook, takehome, budget, method, twist, reality-check | Done, on main |
| income-measure | Done, on main (3396816) |
| home-care, home-care-dc | Done, on main |
| houston-rank | Done, on main |
| subsidy | Done, on main |
| copay-cap | Done, on main |
| fsa-intro | Done, on main |
| fsa-vs-credit | Done, on main |
| do-this | Done, on main (f1536ac) |
| not-advice | Done, on main (bf8dc67) |
| verdict | Done, on main (e26c6fe) |
| income-needed | Done, on main (fbb9fff) |
| calculator | Done (fix(calculator)), pushed |
| next | Done (fix(next)), pushed |
| sources | Done (fix(sources)), pushed; no narration, so Label + Detail on plates, no Hero |
| end | Done (fix(end)), pushed; no narration, final line is the Hero |
| 15 countdown scenes (intro, 10..1, tease, halfway, flag, guess) | One continuous map world; text lives in src/redesign/map/ (MapCallouts, MapNumber, header). Needs owner go-ahead for shared files. CountdownIntro/City/Tease are NOT on screen. |

## Remaining work (5 items, map countdown scenes excluded by the owner)
The 15 map countdown scenes stay as they are (no text over the map). Do these in order, one commit per item, scene file only.
| # | Scene | What to do | Status |
|---|---|---|---|
| 1 | reality-waterfall | Tax Heroes are shown monthly but the voice says yearly. Make the Heroes yearly ($2,402 and $7,116 from the data) and move the monthly figure into the Detail ("$200 a month", "$593 a month"). Take-home stays monthly (the voice says "a month"). Owner may instead choose to keep monthly: ask before changing. | Done, pushed (owner chose yearly) |
| 2 | method | Optional: add source lines as Detail text only. Wording comes from what the script already says or an existing source name in data/. No new facts or numbers. List the new wording in the commit message. | Done, pushed |
| 3 | hook | "Something new every 3 s": quiet stretch 0-3.7 s. Add ONE real change tied to a spoken word via said(). | Done: 'a year' beside $93,000 rises and unblurs on the spoken 'a year' (~2.55 s) |
| 4 | toddler | Same rule, quiet stretch 4-8 s. | Done: on 'Washington jumps' (~5.3 s) Washington's $316 settles with a light sweep and its green sliver glows |
| 5 | cities-dots | Same rule, quiet stretch 9-12 s (e.g. the Miami pair lights, or its two heights count up as the Miami beat starts). Also keep the Rent/Daycare key visible for the whole scene at full opacity, colours = p.rent / p.daycare, inside the safe area and not covered by city names or bars. Do NOT add a "Left" key (this scene has no left bars). | Done: sub 'once you look at what's left' waits for its phrase (~10.8 s); key static, full opacity, swatches p.rent / p.daycare |

"Something new every 3 s" means: a change the viewer notices at least every 3 seconds (a new word or number, a bar growing, a row lighting, a count-up, an item moving into its plate). Opacity-only changes and constant camera drift do not count. Add no new text, numbers or facts.

After the 5 items, still open (owner decisions or checks): keep or remove the faint glow on Hero numbers; whether hook/takehome sizes stay as exceptions; run kit:release-check in CI; check sound sync by ear, motion feel and the last 0.5 s exit.

## Rules for a scene (learned on home-care-dc, fsa-vs-credit, do-this, not-advice; follow these)
- One static title per scene (Chrome title, or the PayRanked brand label for the short disclaimer scene). It never animates after it lands.
- One Hero + one Detail per spoken beat, in a bottom band tied to the bottom safe edge: `detailY = min(H*0.948, safe bottom - detail*0.6)`, `heroY = detailY - H*0.086`. Hero is the short spoken takeaway (2-4 words or one number), Detail is a few small words under it.
- Each spoken text is on screen ONCE. While spoken it is the Hero; when the next beat starts it leaves the band (`out` = smoothSpring(local, end - 0.05, 0.18)) and moves into its plate/row as a Label. The last beat stays in the band until the scene exit.
- Plates only exist when they have something to hold: no empty plate or lit green rule before its text arrives (plate arrives 0.3 s before its text lands, not at the start of the scene).
- Rows/plates that are not being talked about recede with `stepBack(1 - gone)` (about 58 % opacity, never blurred, still readable). One accent only: the green rule (`LitBar`) on the beat being said; Hero text uses `p.leftText`.
- Times come from `said(sceneId, lineIdx, LINE, 'phrase')` only, never hand-typed seconds. Detail follows its Hero by `at + 0.25`; a Detail that belongs to a later phrase waits for that phrase.
- Scene end: `sceneExit(local, duration)` on the scene root (gone 0.5 s before the scene ends, before the next one dissolves in).
- No new numbers, ids, durations or voice changes. Detail wording must not add facts; keep it to what the script already says or a plain pointer to it. List new Detail wording in the commit message so the owner can change it.
- Every phrase wider than the safe panel gets `lines=[...]` (forced breaks), checked at the vertical layout too.
- Do not edit shared files (rows.tsx, pieces, tokens, compareChrome, RankTable, src/redesign/map/*) without the owner's go-ahead; only the scene file and this progress file.
- Never write the access token into files, git remotes or notes. Push with a one-off `-c http.extraheader=...` header, then check `git config --get-regexp url` shows no token.

## Repo rules for whoever does this work (from CLAUDE.md; follow them)
- Start cheaply: read CLAUDE.md, this file, then only the files the task names. Use `grep -n` and `sed -n` ranges, cap output with `| tail -40`; never cat docs/redesign/motion-audit-before.json.
- Do not edit `kit/` (a submodule); kit changes belong in the kit repo. Kit imports go through the package alias, never `npm install` inside `kit/`.
- Time is in seconds. Components are pure functions of frame; theme tokens only, no hard-coded colours.
- Edit only the scene file and this progress file. Shared files (rows.tsx, pieces, tokens, compareChrome, RankTable, src/redesign/map/*) need the owner's go-ahead.
- CI-first: renders, stills and QA run in CI; `kit:scene-stills` and `kit:contact-sheet` render, so run them in CI. Local single stills (see Workflow below) are only for the before/after sheet. Push to main without force-push; watch with `gh run watch --exit-status`; on failure `gh run view --log-failed | tail -60`; at most 3 fix rounds, then report.
- Review CI artifacts yourself; do not view images.
- Never write the access token into files, git remotes or notes. Use a one-off `-c http.extraheader=...` for clone, submodule init and push, then check `git config --get-regexp url` shows no token.
- One commit per scene (`fix(<scene-id>): ...`, new Detail/Hero wording listed in the message), then a `docs:` commit that updates the Status table. Do not commit before/after sheets into the repo (about 2-3 MB each); hand them over outside git.

## Per-scene checklist (repeat for every remaining scene)
1. `git pull`, read this file, read ONLY the scene file, `voice.ts`, and the scene's entry in `video.project.json` (use `| cut -c1-200`; docs/redesign/motion-audit-before.json is huge, never cat it).
2. Frame = round(scene start x 60). `npx remotion still ... --scale=0.3` before (git stash) and after, at least 3 frames: the first beat, a middle beat, just before the exit.
3. ONE before/after sheet (before left, after right, time labels) + a .patch of the commits (`git format-patch -N`). `npx tsc --noEmit` must show 0 errors.
4. Commit `fix(<scene-id>): ...`, then a separate `docs:` commit that updates the Status table above. Push only on the owner's "push".

## Open decisions
- reality-waterfall: decided, yearly.
- Weak "something new every 3 s" (hook, toddler, cities-dots): done; confirm by eye in the CI stills/preview.
- Optional: Sizes in hook/takehome are exceptions to "same sizes".
- Hero has an optional `scale` prop for payoff numbers (used in reality-check at 1.25).
- Kit iOS check lists "no glow"; Hero numbers have a faint glow (requested). Remove if the owner says so.
- "Audit-flagged" scene list was never sent.

## Workflow per scene
1. Frame = round(scene start seconds x 60); scene start = sum of (duration - 0.5) of earlier scenes in video.project.json.
2. Stills: `npx remotion still src/index.ts PayRanked-Video4 out.png --frame=N --scale=0.3 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` (one at a time).
3. Before stills from the committed file (git stash), after stills from the edit; ONE before/after sheet (before left, after right) + a .patch backup.
4. Fix only that scene file. `npx tsc --noEmit` = 0 errors. Commit `fix(<scene-id>): ...`. Push only on "push".
5. Not checked so far for any scene: motion feel, sound sync (voice timings ESTIMATED), last 0.5 s exit. kit:release-check still to run in CI.
Never write the access token into files, git remotes or notes.

Note: voice.ts times come from src/redesign/voice.words.json (measured word anchors from the clips), not pure estimates; still confirm sync by ear.
Home-care pattern: rows tighten, a bottom band (tied to the safe edge) carries one Hero + Detail per spoken beat, rows recede with stepBack.
Typo: Hero value takes an optional `from` (count up from a start value, e.g. $316 -> $895).
