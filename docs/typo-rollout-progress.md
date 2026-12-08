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
| houston-rank | Done; committed locally, on main only once the owner says push (check git log for fix(houston-rank)) |
| subsidy | Done; committed locally, on main only once the owner says push (check git log for fix(subsidy)) |
| copay-cap | Done; committed locally, on main only once the owner says push (check git log for fix(copay-cap)) |
| fsa-intro | Done; committed locally, on main only once the owner says push after the preview (check git log for fix(fsa-intro)) |
| fsa-vs-credit, do-this | Help section, normal scene files (next: fsa-vs-credit) |
| not-advice, verdict, income-needed, calculator, next, sources, end | Close, normal scene files |
| 15 countdown scenes (intro, 10..1, tease, halfway, flag, guess) | One continuous map world; text lives in src/redesign/map/ (MapCallouts, MapNumber, header). Needs owner go-ahead for shared files. CountdownIntro/City/Tease are NOT on screen. |

## Open decisions
- reality-waterfall: big number monthly (current) or yearly (the voice says yearly).
- Weak "something new every 3 s": hook 0-3.7 s, toddler 4-8 s, cities-dots 9-12 s.
- Optional: source lines in method; sizes in hook/takehome are exceptions to "same sizes".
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
