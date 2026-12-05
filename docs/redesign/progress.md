# Redesign progress

Brief: studio-grade visual redesign of payranked-video4 around the locked voiceover (41 scenes, 527.3 s). The full brief is split into
parts so each session finishes cleanly. Do the first unchecked part. One commit per scene or step (prefix `redesign:`), push after each, update this file.

## Parts (work in this order)
- [x] **Part 1. Setup and safety (P1).** Plan, this file, safety tag check, placeholders check, cleanup log, kit notes.
- [ ] **Part 2. Scene wiring spike and world (P2).** Find how a custom React scene replaces a `takeaway` placeholder (scene type registry in the kit, scenes overlap
  by a 0.5 s transition). Then `src/redesign/tokens.ts` (extends `src/lookdev/shared.tsx`): palette, type scale, key light, materials, spring presets, "settle";
  shared pieces Slab, SlabRow, Sliver, FamilyMark (children count from data), HeroNumber, World, Camera (pure function of absolute time). One proof scene.
- [ ] **Part 3. Hook (P3).** Move LookDev-Hook into the redesign world as the real `hook` scene (fix list in `docs/look-dev/hook-notes.md`: tight end stack,
  empty mid-tilt, leader). Stills, checks.
- [ ] **Part 4. Acts 1 to 2 (P4).** takehome, budget, cities-dots, method. Stills, CI checks.
- [ ] **Part 5. Act 3 camera path and first half (P5a).** Absolute-time path over ten slab rows; countdown-intro, countdown-10 to countdown-6, countdown-tease.
- [ ] **Part 6. Act 3 second half (P5b).** countdown-5 to countdown-1, halfway, flag, guess. Repetition review of the whole act.
- [ ] **Part 7. Acts 4 and 5 (P6a).**
- [ ] **Part 8. Acts 6 and 7 (P6b).** Plus docs/redesign/vertical-notes.md (a layout prop on every scene).
- [ ] **Part 9. Sound plan and wiring (P7).** docs/redesign/sound-plan.md, kit cue tooling if clean, else cue sheet only.
- [ ] **Part 10. Final QA and split preview (P8).** kit:release-check, split preview (120 pieces), length about 527 s with audio, squint and remove-the-logo tests.

**Next step: Part 2.** Start with the scene-wiring spike (read kit/src/kit/scenes and kit/src/kit/project, how `episode.scenes` maps a scene type to a component).

## Checklist (status: placeholder / built / checked)
- [x] Safety tag `legacy-v1` (exists on origin, points at ba3e476)
- [x] Placeholders: all 41 scenes are `takeaway` placeholders with id, duration, lines unchanged
- [ ] World tokens (Part 2)
- [ ] Hook (Part 3; built in look-dev, checked there: safe area and contrast pass, see docs/look-dev/hook-notes.md)
- [ ] 41 scenes (below)
- [ ] Sound plan
- [ ] Final QA

### Act 1
- [ ] `hook` (9.7 s): built in look-dev (not wired as the real scene yet)
- [ ] `takehome` (3.1 s): placeholder
- [ ] `budget` (17.1 s): placeholder

### Act 2
- [ ] `cities-dots` (18.8 s): placeholder
- [ ] `method` (21.5 s): placeholder

### Act 3 (countdown)
- [ ] `countdown-intro` (13.3 s): placeholder
- [ ] `countdown-10` (13.8 s): placeholder
- [ ] `countdown-9` (10.7 s): placeholder
- [ ] `countdown-8` (14.4 s): placeholder
- [ ] `countdown-7` (11.4 s): placeholder
- [ ] `countdown-6` (13.0 s): placeholder
- [ ] `countdown-tease` (5.6 s): placeholder
- [ ] `countdown-5` (17.6 s): placeholder
- [ ] `countdown-4` (10.2 s): placeholder
- [ ] `countdown-halfway` (8.5 s): placeholder
- [ ] `countdown-3` (14.0 s): placeholder
- [ ] `countdown-2` (7.2 s): placeholder
- [ ] `countdown-flag` (11.2 s): placeholder
- [ ] `countdown-guess` (2.6 s): placeholder
- [ ] `countdown-1` (13.9 s): placeholder

### Act 4
- [ ] `twist` (27.9 s): placeholder
- [ ] `reality-waterfall` (23.0 s): placeholder
- [ ] `reality-check` (8.5 s): placeholder
- [ ] `income-measure` (15.1 s): placeholder

### Act 5
- [ ] `home-care` (18.6 s): placeholder
- [ ] `home-care-dc` (9.5 s): placeholder
- [ ] `toddler` (17.3 s): placeholder
- [ ] `toddler-savings` (21.0 s): placeholder
- [ ] `houston-rank` (6.9 s): placeholder

### Act 6
- [ ] `subsidy` (11.6 s): placeholder
- [ ] `copay-cap` (8.0 s): placeholder
- [ ] `fsa-intro` (13.7 s): placeholder
- [ ] `fsa-vs-credit` (11.8 s): placeholder
- [ ] `do-this` (11.3 s): placeholder
- [ ] `not-advice` (3.0 s): placeholder

### Act 7
- [ ] `verdict` (6.9 s): placeholder
- [ ] `income-needed` (40.1 s): placeholder
- [ ] `calculator` (12.4 s): placeholder
- [ ] `next` (13.1 s): placeholder
- [ ] `sources` (5 s): placeholder
- [ ] `end` (5 s): placeholder

## Findings (read in Part 1)
- Scenes overlap: Root uses `SceneSequence` with `transitionDuration: 0.5`, so a scene starts at previous end minus 0.5 s. A continuous camera path
  (Act 3) and pull-through hand-offs must use absolute time, so convert scene-local time to absolute time with the layout from `layoutSceneSequence`.
- `kit/docs/studio-direction.md` and `kit/docs/studio-production-plan.md` do NOT exist at the pinned kit commit (feca840). Used `kit/docs/style-guide.md`, `cues.md` and `docs/look-dev/*` instead. If you have those two files, add them.
- Tension to resolve in Part 2: the kit style guide says "no glow" and "iOS fidelity", the redesign brief wants an original look and uses a soft glow on the hero numeral.
  Keep the glow soft and tokenised; check with `kit:style-check` and `kit:ios-check` before building more scenes.
- Kit pin: feca840e (do not change). Workflows `qa.yml` and `preview-split.yml` must not change; the look-dev workflow `lookdev-hook.yml` is ours.
- Timing: hook word times are partly estimated (docs/look-dev/timing.md). No Whisper cues exist; the kit supports `cues.json` (kit/docs/cues.md). Other scenes have no word times yet.
- Look-dev environment facts: kit QA scripts need `npm ci --prefix kit` first; Actions publishes small outputs to a branch (the look-dev job uses `look-dev-hook-out`).

## Rules reminder
Voiceover, data/, scene ids, durations, lines mapping, kit pin and QA/Preview workflows are not to change. Springs only, tabular numerals, theme tokens only,
original art, one accent per scene, real numbers from data/ only. Render only in Actions; view a rendered still before calling any look good.
