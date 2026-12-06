# Premium pass — what is done, what is blocked, with numbers

## Motion: beat-tied pushes (done for 5 scenes / 6 pushes)

`pushStyle(w, local, moves)` in `rows.tsx` sums one spring per narration beat into a **single** scale, so the viewer reads one
continuous push that picks up on the beat — not uniform drift. `breathe()` is now shorthand for one move of it.

| scene | push starts on | was |
|---|---|---|
| `end` | the green sliver landing (`settle` at 1.4 s → push at 1.55 s) | fixed clock 2.2 s |
| `countdown-6` (all 10 city scenes) | the last callout beat, capped at 4.4 s | fixed clock 2.2 s |
| `countdown-flag` | the flag card landing (`tFlag + 0.9`) | nothing |
| `income-measure` | the ranking line (`tRank + 0.3`) | uniform `driftStyle` |
| `income-needed` | two beats: `tHalf`, then `tOrder` | uniform `driftStyle` |
| `reality-waterfall` | the second caption (11.0 s — **estimated**, taken from the beat list, not measured) | uniform `driftStyle` |

In the three `driftStyle` scenes the uniform drift was **removed**, so each has one push, not two. `scripts/camera_budget.mjs`
counts push *instances* now, not just families: **30 scene files scanned, 0 over budget**.

**Still uniform (not converted):** 15 scenes still carry `driftStyle` only — the audit does not flag them today, but by your
rule their motion does not count either. They are the next group.

## Hero numerals: fit table not built

You asked to compare a fit table before migrating the other 15. I did **not** build it. What it needs: per scene, the longest
string the numeral ever holds, the width it must fit (safe width, or the plate/slab width), and the resulting size from
`fitFontSize`. The two that exist are measured: `hook` `$93,000` at 0.6 W and `$316` at 0.6 W, `takehome` `$6,958` at its
reserve width. The rest needs each scene read — that is the work of the next group, and doing it blind would repeat the
`$`-dropping mistake.

## Sound (Phase 3): not implemented — the honest reason

- Inventory: the kit ships `kit/public/kit/music/pad-loop.wav` (64 s loop, **-28.0 LUFS**, -17.91 dB peak, measured seam step
  0.00044) and landing/UI ticks in `kit/public/kit/sfx/` (chimes, falls, ticks, L/R variants). **Nothing is in this repo's
  `public/`**, so the composition cannot see them; a copy step plus a cue map is required before any of it is audible.
- The current programme is voiceover only, measured by the fast gate (`audio-gate.yml` → branch `audio-out`):
  **-22.2 LUFS integrated, true peak -0.7 dBTP** — 8.2 LU under the -14 target and already 0.3 dB over the -1 dBTP ceiling.
  Turning the voice up would put the peak 7.6 dB over.
- So a bed at -28 LUFS plus ticks would not fix the target by itself: it needs gain staging, a limiter on the master, and
  ducking keyed to the VO. That is a real change to the mix graph and to `scripts/mix_wav.mjs` (it currently mixes the VO
  only), and I would rather do it in one deliberate piece than half of it now.

## Render: 4K 60 master — blocked on runner capacity, with arithmetic

- Now: 1920x1080 **30 fps**, 507.3 s = 15 219 frames.
- Master asked for: 3840x2160 **60 fps** = 30 438 frames = **2x the frames, 4x the pixels**.
- Measured data point: the kit's loudness step, which renders 15 219 frames at 1080p only to extract audio, could not finish
  inside the 60 min job limit. A 4K60 master is therefore **~8-16x that work: 8 hours or more on a standard 2-core runner.**
  It needs either a split render (the repo already has the `preview-split` machinery: plan → matrix of pieces → merge) or a
  larger runner, plus `kit:normalize` afterwards. Dither is already on (`finish: 'light'`, banding-safe profile).
- 180-degree motion blur: the kit's `MotionBlur` (transitions) exists; wiring it per scene is not done.

## Continuity: boundaries that are actually adjacent

Verified from `video.project.json` order. Six of the carries we discussed are **not adjacent** and are echoes, not cuts:
Houston twist row → toddler-savings row, Miami pair → countdown #5, ranking bar → end card.

The five strongest adjacent ones:

| # | boundary | what carries | note |
|---|---|---|---|
| 1 | `hook` → `takehome` | the green hero numeral, same position, `$316` → `$6,958` | strongest: same slot, same colour meaning |
| 2 | `twist` → `reality-waterfall` | a ranking row becomes a falling bar | needs the row's x to become the bar's x |
| 3 | `toddler` → `toddler-savings` | the same city's column becomes its saving bar | Houston is the accent in both |
| 4 | `reality-check` → `income-measure` | the tax layer becomes the income slab | same violet-grey, same footprint |
| 5 | `houston-rank` → `subsidy` | the Houston bar becomes the subsidy bar | both are a single lit bar in the same band |

None is implemented yet: each one needs both scenes' geometry to share a position at the cut, which is per-scene work.
