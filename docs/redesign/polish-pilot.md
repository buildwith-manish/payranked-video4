# Polish pilot: type, chrome, light, defocus (4 scenes)

Scope agreed: a craft pass on the iOS-ad axis, piloted on four scenes — `hook` (act 1), `countdown-6` (countdown),
`toddler-savings` (act 4 rows), `do-this` (act 5). Rendered stills at the same scene-local times before and after:
`out/before/jpg` vs `out/after_st/jpg`, contact sheet `out/after/ba-pilot.jpg`.

**Not touched:** scene ids, durations, the lines mapping (`voice.ts`), the palette/materials meanings, geometry,
any `kit/` file, `qa.yml`, `preview-split.yml`.

## What changed

1. **Type is now routed entirely through the kit.** `src/lookdev/shared.tsx` drops its one hand-set
   `letterSpacing: '0.02em'` and takes tracking from `iosTracking(size, face, weight)` per role — labels open up
   (text face), display roles tighten as they grow. `hero` now uses `scaleStyle(..., {autoTracking: true})`, so the
   hero/number/figure roles ride the kit's own optical table. Every scene inherits this through `w.ts`; no scene sets
   tracking by hand.
2. **Light instead of borders** (`LitBar`): a specular edge along the key light (`inset 0 2px` white 0.34), an inner
   shade at the foot of the slab, a *tight* contact shadow on the surface and one soft thrown shadow. The fill gradient
   was pulled up (0.30 → 0.34 key mix) so the top face reads lit rather than outlined.
3. **Chrome:** the wordmark now opens an act and nothing else — `Chrome` takes `brand`, set on Hook (its own wordmark),
   `home-care`, `twist`, `next`. Every mid-act scene lost the permanent top-left logo; the centred title and the family
   mark (act starts only) carry identity. Scene-local geometry unchanged.
4. **The kit's own finish is now on our path.** `RedesignSequence` wrapped the owned scenes in `ThemeProvider` +
   `Finish` (`level` from the episode, `dither="banding-safe"`, `frame` in). The design system had a finish stage and our
   scenes were skipping it: the background gradient was the only thing dithering. Grain and the banding-safe dither are
   the kit's module, not hand-rolled.
5. **Defocus instead of dimming** (`RankRows`): a row away from the one being talked about takes depth-of-field blur
   (`dofBlur2d`, the flat-row form of the existing `dofBlur`: distance from the focus plane × `maxPx`, clamped) with the
   opacity drop cut from 0.6/0.22 to 0.3/0.16. The subject is sharp; the rest recedes in depth, not in contrast.

## Two regressions the audit caught, and the fix

Weaker dimming and the grade lift both lower local contrast, and two scenes that had been passing on faint motion fell
back under the threshold:

| scene | after the first cut | fix | now |
|---|---|---|---|
| `next` | 3.0 s quiet (2.5–5.5) | ghost slot fill 0.16/0.08 → 0.22/0.12 | **0.5 s** |
| `home-care` | 3.5 s quiet (14.5–18.0) | board recede 16 % → 24 % | **2.0 s** |

## Result

`node scripts/redesign_motion_render.mjs --scenes= --out=out/motion-p` → `python3 scripts/redesign_motion_diff.py`
→ **0 of 41 scenes flagged** (`out/after/p.md`, `out/after/p.json`). Quietest: `next` 0.5, `twist` 1.0, `do-this` 1.0,
`hook` 1.5, `toddler-savings` 1.5, `end` 1.5, `sources` 2.5, `countdown-6` 2.5.

## Still open

- Rollout of the same rules to the scenes not in the pilot: the type scale step (one bigger hero, less text per frame)
  is only partly applied — `hero` auto-tracking is global, but no scene has had its copy cut yet.
- Sound design (`docs/redesign/sound-plan.md`, `sound-cues.csv`): unwired, deferred until after the visual pass.
- Match cuts: read `kit/src/kit/transitions/Matched.tsx`, check that each carry's two scenes are adjacent in
  `video.project.json`, classify the six carries as true cuts vs echoes, build only the true cuts.
