# Motion audit

Goal: something visibly new (a phrase lighting, a number rolling, an object moving or re-sorting, a camera move) at least every 3 s in every scene.

## How it works (and what was reused from the kit)
- The kit already has a motion audit: `kit/scripts/kit_motion_audit.mjs` renders a whole composition at 10 fps (scale 0.25), diffs neighbouring frames (`diffFrames`: mean difference and share of changed pixels) and reports static stretches over 1.0 s (`findStaticStretches`). It works per composition, not per scene, and any pixel change (a fade, the constant drift) counts as motion, so it cannot enforce a 3 s rule with those exclusions. I did not change it.
- What is reused: the same two measures and the same idea (frames from the real composition at low resolution, neighbour diff). New, in our own workflow (`.github/workflows/redesign.yml`):
  `scripts/redesign_motion_render.mjs` renders every scene at 0.5 s steps of scene-local time as 480x270 JPGs (skipping the 0.5 s dissolve at each end of a scene), and `scripts/redesign_motion_diff.py` diffs neighbours and reports quiet stretches.
- A step is QUIET when fewer than 0.30 % of pixels change by more than 24/255 (max over channels). A scene is flagged where quiet steps run back to back for 3.0 s or more. The constant drift (2 % scale over 14 s) stays below this; a fade does not, see the limit below.
- Run it: Actions > "Redesign stills and checks" > Run workflow with `motion` = `all` or a list of scene ids. On every push the scenes listed in `scripts/redesign_motion.scenes` are audited. Output: branch `redesign-out`, folder `motion/`.
- **Limit:** a pixel diff cannot tell a move from a fade-in or fade-out, so an opacity-only change can pass as motion. Opacity-only beats are not counted in `beats.md`, and stills at beat times are the check. The audit can prove a scene is quiet; it cannot prove a scene is moving.
- Phrase times come from `src/redesign/voice.ts`, which ESTIMATES times inside a clip from character share (no cues.json exists), so beats are placed within about 0.3 s of the words.

## Before (baseline, run 47623606724 on f8d12fb, all 41 scenes)

| scene | length | longest quiet (s) | flagged windows (local s) |
|---|---|---|---|
| hook | 9.7 | 1.5 | none |
| takehome | 3.1 | 0.0 | none |
| budget | 17.1 | 1.0 | none |
| cities-dots | 18.8 | 2.5 | none |
| method | 21.5 | 6.0 | 1.5-5.0 (3.5 s); 7.5-13.0 (5.5 s); 13.5-19.5 (6.0 s) |
| countdown-intro | 13.3 | 1.5 | none |
| countdown-10 | 13.8 | 2.0 | none |
| countdown-9 | 10.7 | 1.5 | none |
| countdown-8 | 14.4 | 4.0 | 8.0-12.0 (4.0 s) |
| countdown-7 | 11.4 | 1.5 | none |
| countdown-6 | 13.0 | 4.0 | 4.5-8.5 (4.0 s) |
| countdown-tease | 5.6 | 1.0 | none |
| countdown-5 | 17.6 | 6.0 | 10.5-16.5 (6.0 s) |
| countdown-4 | 10.2 | 3.5 | 5.5-9.0 (3.5 s) |
| countdown-halfway | 8.5 | 2.0 | none |
| countdown-3 | 14.0 | 4.0 | 9.0-13.0 (4.0 s) |
| countdown-2 | 7.2 | 1.0 | none |
| countdown-flag | 11.2 | 3.5 | 2.5-6.0 (3.5 s); 6.5-10.0 (3.5 s) |
| countdown-guess | 2.6 | 0.0 | none |
| countdown-1 | 13.9 | 4.5 | 8.5-13.0 (4.5 s) |
| twist | 27.9 | 11.5 | 9.0-12.0 (3.0 s); 13.0-24.5 (11.5 s) |
| reality-waterfall | 23.0 | 4.0 | 1.5-5.5 (4.0 s); 11.5-15.0 (3.5 s) |
| reality-check | 8.5 | 2.0 | none |
| income-measure | 15.1 | 6.5 | 4.5-11.0 (6.5 s) |
| home-care | 18.6 | 3.5 | 14.5-18.0 (3.5 s) |
| home-care-dc | 9.5 | 0.5 | none |
| toddler | 17.3 | 3.5 | 6.5-10.0 (3.5 s) |
| toddler-savings | 21.0 | 4.0 | 16.0-20.0 (4.0 s) |
| houston-rank | 6.9 | 0.0 | none |
| subsidy | 11.6 | 2.5 | none |
| copay-cap | 8.0 | 1.5 | none |
| fsa-intro | 13.7 | 2.0 | none |
| fsa-vs-credit | 11.8 | 2.0 | none |
| do-this | 11.3 | 4.5 | 3.0-7.5 (4.5 s) |
| not-advice | 3.0 | 1.0 | none |
| verdict | 6.9 | 0.0 | none |
| income-needed | 40.1 | 5.5 | 8.5-14.0 (5.5 s) |
| calculator | 12.4 | 2.5 | none |
| next | 13.1 | 4.0 | 1.5-5.5 (4.0 s) |
| sources | 5.0 | 2.5 | none |
| end | 5.0 | 1.5 | none |

17 of 41 scenes flagged.
## After (this pass, all 41 scenes, same settings)

Rendered on the working branch (`node scripts/redesign_motion_render.mjs --scenes=` then `python3 scripts/redesign_motion_diff.py`), 41 of 41 scenes, 0.5 s steps. **0 of 41 scenes flagged** (baseline: 17 of 41).

| scene | length | longest quiet (s) | flagged windows (local s) |
|---|---|---|---|
| hook | 9.7 | 1.5 | none |
| takehome | 3.1 | 0.0 | none |
| budget | 17.1 | 1.5 | none |
| cities-dots | 18.8 | 2.5 | none |
| method | 21.5 | 1.0 | none |
| countdown-intro | 13.3 | 2.0 | none |
| countdown-10 | 13.8 | 2.0 | none |
| countdown-9 | 10.7 | 2.0 | none |
| countdown-8 | 14.4 | 2.0 | none |
| countdown-7 | 11.4 | 2.0 | none |
| countdown-6 | 13.0 | 2.5 | none |
| countdown-tease | 5.6 | 1.0 | none |
| countdown-5 | 17.6 | 2.0 | none |
| countdown-4 | 10.2 | 1.0 | none |
| countdown-halfway | 8.5 | 2.5 | none |
| countdown-3 | 14.0 | 1.5 | none |
| countdown-2 | 7.2 | 0.5 | none |
| countdown-flag | 11.2 | 2.5 | none |
| countdown-guess | 2.6 | 0.0 | none |
| countdown-1 | 13.9 | 1.5 | none |
| twist | 27.9 | 1.0 | none |
| reality-waterfall | 23.0 | 2.5 | none |
| reality-check | 8.5 | 2.0 | none |
| income-measure | 15.1 | 2.5 | none |
| home-care | 18.6 | 2.0 | none |
| home-care-dc | 9.5 | 0.5 | none |
| toddler | 17.3 | 1.5 | none |
| toddler-savings | 21.0 | 1.5 | none |
| houston-rank | 6.9 | 0.0 | none |
| subsidy | 11.6 | 2.5 | none |
| copay-cap | 8.0 | 2.0 | none |
| fsa-intro | 13.7 | 2.0 | none |
| fsa-vs-credit | 11.8 | 2.0 | none |
| do-this | 11.3 | 1.0 | none |
| not-advice | 3.0 | 1.0 | none |
| verdict | 6.9 | 0.0 | none |
| income-needed | 40.1 | 2.5 | none |
| calculator | 12.4 | 2.0 | none |
| next | 13.1 | 2.0 | none |
| sources | 5.0 | 2.5 | none |
| end | 5.0 | 1.5 | none |

The four scenes that were still flagged mid-pass (twist, reality-waterfall, toddler, toddler-savings) were rebuilt from the beat lists below after the workspace rollback: twist 3.5 -> 1.0, reality-waterfall 4.0 -> 2.5, toddler 3.5 -> 1.5, toddler-savings 4.0 -> 1.5.
, and why: twist (13.5-17.0), reality-waterfall (1.5-5.5), toddler (three windows), toddler-savings (two windows). These four had been reworked earlier in the session (their beat lists and the audit numbers are above), but a workspace rollback during this run reverted their source to the earlier version, so the rework has to be re-applied. Priority for the next pass: re-apply those four from their beat lists, then re-run.

## What the audit cannot judge
- Motion FEEL: whether a spring reads as a settle or a bounce, whether a hand-over is too fast. The audit counts changed pixels; only a human watching the preview can call this.
- Opacity-only beats: as noted above, a pixel diff cannot separate a fade from a move. Every beat listed in beats.md is an object moving, a number rolling or a camera move, and the stills at those times are the check - but the stills are evidence of the state, not of the transition.
- Sound: nothing is wired (see sound-plan.md), so no beat is verified against a cue.

