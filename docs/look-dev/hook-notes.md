# LookDev-Hook notes (session 4)

Composition `LookDev-Hook` (src/lookdev/Hook.tsx, registered in Root via src/lookdev/index.tsx): 16:9, 3840x2160, 60 fps, 9.7 s (582 frames),
not used in the final video. Word times: `timing.md` (the "$93,000", "$316" and key-word times are estimated, +/-0.25 s; phrase edges are measured).

## What it does
1. 0.1 s: the title line "This family has" and the brand mark only.
2. "$93,000 a year" lands at ~2.4 s (flat, white). It steps aside at ~3.7 s.
3. A giant lit green "$316" lands at ~4.95 s with "left a month." under it.
4. From 5.75 s one camera spring tilts down (the hero shrinks and rises, the slab surface rises into frame). "After rent. After daycare. After tax."
   arrive one by one on their spoken words (5.98 s, 7.01 s, 8.22 s); each slab takes its colour on its key word (~6.55 s, 7.35 s, 8.52 s).
5. The slabs: rent $2,168 (blue), daycare $4,474 (coral), tax $794 (violet-grey) and the thin green sliver, to scale of the monthly income
   (the render fails if the bands do not sum). A light leader draws from the hero to the sliver, and the sliver turns the hero's green, so they read as one object.

## What changed from B and C
- Hero "$316": the B extrusion (hard offset edge, seam through the "$") is replaced by a lit material: a gradient body along the key light, one soft
  specular, a soft thrown shadow and a glow. No extrusion. Same key-light direction (`lit`, `cast` in shared.tsx) as the slabs.
- "After..." lines: centred as one row under the hero, enlarged (kit `after` style x1.1), colour-coded words kept, inside the title-safe area.
- Slab labels: name 96 px and amount at the kit figure size at 4K (name = 48 px at 1080p, above the 36 px floor).
- Slabs have a surface: dark matte, a soft cast shadow plus a tight contact shadow, a faint reflection of the front face, one light pool, and depth of field
  (per-slab blur by distance from a focus plane at the tax/sliver end, plus blurred near and far strips). Slabs sit in the middle band of the frame with the title and hero above.
- The C headline that spoiled "$316" at 0.1 s is gone: nothing is shown before it is said.
- Motion uses kit springs only (`iosSpring`, `SPRING_PRESETS.hero`); no linear easing.
- Tokens, tabular figures and original art only; no phone frames, iOS-looking UI or Apple assets. A, B and C are untouched.

## Checks (Actions run 47562512007, 8 frames: 0.1, 2.4, 4.95, 5.85, 6.2, 7.3, 9.03, 9.68 s)
- Typecheck (tsc --noEmit): passed in the job.
- Kit safe-area check: 0 findings, everything inside (docs/look-dev/qa/hook/safe-area.json).
- Kit contrast check (4.5:1): 0 findings, 19 text runs checked (docs/look-dev/qa/hook/contrast.json).
- First attempt (run 47562239487) did not run these two: `playwright-core` was missing because the job skipped `npm ci --prefix kit`. Fixed in the workflow, re-run.
- The composition's own data-safe logging also reported SAFE-OK on all 8 stills.
- Motion test: `docs/look-dev/motion/hook_motion_test_720p60.mp4` (0.58 MB, 1280x720, 60 fps, 9.70 s, h264 + aac). ffprobe confirms the streams.
  Narration p1-01 at 0.1 s and p1-02 at 5.94 s. The 1080p60 file is uploaded as an Actions artifact (`lookdev-hook-motion-test`); that upload step is
  continue-on-error and I did not confirm it succeeded.

## Built and checked / Not verified
Built and checked: the composition; 8 stills rendered at 4K in Actions and viewed at 960 px (all eight, via the contact sheet plus full-size views of
$93,000, $316 hit, tilt mid, end of After tax and final); typecheck; kit safe-area and contrast; a 720p60 motion test with narration (stream facts only).

Not verified:
- Motion smoothness, spring feel and sync to the voice by eye (no one has watched the video; word times are estimates).
- The 1080p artifact upload and download.
- Cost and render time at 1080p/4K beyond what the job logs show.
- Tilt realism: the "camera" is a 2D affine squash and rise of a pre-projected slab row, not a re-projected 3D camera; parallax is a small stagger.
- Label size by measurement: sizes are set in code (>= 48 px at 1080p), not measured on pixels.
- 9:16 layout (not designed here).

## Known weaknesses
- At the end the hero, title and "left a month." are tight, and the "After..." row is close under "left a month.".
- The leader line is a thin curve; it reads as a pointer, not as the same object, unless the green shift is noticed.
- Mid-tilt (6.2 s) the slabs are still neutral grey with only "After rent." visible, and the lower half of the frame is mostly empty for ~0.4 s.
