# Shorts (9:16) — plan and status

Goal: every short ends on a question the long video answers, so viewers go on to watch the long video.

| Short | Composition id (+ `-youtube`, `-facebook`, `-instagram`) | Film window | Length | Hook | Ends on |
|---|---|---|---|---|---|
| "$316 left" | `PayRanked-Short-316` | hook → takehome → budget (0 – 28.9 s) | ~32 s | the film's own first line ($93,000 a year, $316 left) | "Which US city is the worst for this?" |
| Map countdown | `PayRanked-Short-Map` | countdown-intro → countdown-9, cut on the start of countdown-8 (67.7 – 104.0 s) | ~42 s | silent text card, then the map flight | "Next up: #8… then #1" (the DC reveal is left for the long video) |
| "9 of 10 cities" | `PayRanked-Short-9of10` | cities-dots (28.4 – 47.2 s) | ~25 s | silent text card "In 9 of 10 US cities, daycare costs more than rent." | "Want all 10 ranked?" |

Held back on purpose (their payoffs are mid-video; use them for later shorts): `twist` (Houston), `reality-check` + `income-measure` ($316 → -$129).

## End card (the kit's, one per platform)
Every short ends on the kit's 4 s end card (`kit/src/kit/shorts/EndCard.tsx`), copied to `src/shorts/endcard/` so the Video 4 text can be set without touching `kit/`. It is a tap demo that ends on the long video's thumbnail, one version per platform, so each short renders 3 times (9 compositions: `PayRanked-Short-<316|Map|9of10>-<youtube|facebook|instagram>`):
- **youtube**: the "Related video" button under the Short, tapped, opening the thumbnail.
- **facebook** (`'social'` in the kit): the pinned comment with the link, tapped, opening the thumbnail. The link text on the card is `FB_LINK_TEXT` in `src/shorts/endcard/EndCard.tsx` (`youtu.be/26YBys3BVDk`).
- **instagram**: the bio link and the link page.
Where to change things: title on the card = `LONG_VIDEO_TITLE`; thumbnail = `public/kit/shorts/thumbnail-video4.jpg` (1280x720); length label on the thumbnail = `VIDEO_FRAMES` in `src/shorts/endcard/config.ts` (15310 = 8:30). Avatar, link-page poster, sounds and fonts are the kit's own, in `public/kit/shorts/`. The card fades in over the last 0.4 s of the window (`CTA_LEAD_SECONDS`) and replaced the old text-only `CtaCard`.

## How it works
- A short is a window on the long film's clock (`src/shorts/config.ts`), rendered by the same `RedesignSequence` with `layout="vertical"` on a 1080×1920 theme. The map scenes and the SFX plan read absolute film seconds from `SCENE_START`, so a re-laid-out subset of scenes would move the camera path and the sound cues; a window does not.
- Voiceover and sound design are the long film's own, shifted with one `<Sequence from={preFrames - startFrame}>`. No re-recording.
- Cut points sit on scene starts (a scene's first clip starts 0.1 s in), so no line is cut mid-word. Re-check after any edit to `video.project.json` durations (the config reads them, so windows follow).
- `TextHookCard` is silent and fades out over 0.5 s; the fade also hides the 0.5 s dissolve from the previous scene when a window starts on a scene start. `CtaCard` fades in over the last 0.4 s of the window.
- `src/shorts/config.ts` `SHORT_SAFE` holds the platform overlay margins (top 150, bottom 200, right 180 at 1080×1920); the two cards stay inside it.

## NOT done yet (needs a render, so it needs the private `kit/` submodule)
1. Not type-checked or rendered: the `kit` submodule (ios-motion-kit) is private and was not available when this branch was written. Run `git submodule update --init`, `npm ci`, `npm run typecheck`, then `npx remotion still src/index.ts PayRanked-Short-316 out/s316.png --frame=300` for each short.
2. Per-scene vertical passes. The scenes already take `layout`, but several were sized for landscape (they scale from `H / 2160`). Likely needs, per scene:
   - hook: slab row → one vertical stacked bar under the $316 numeral.
   - budget: the draining bar as a central spine, labels as chips beside it.
   - cities-dots: 10 city pairs in a 2×5 grid.
   - map scenes (`src/redesign/map/layout.ts`): ranking ladder becomes a thin strip at the top; map and pay ring use the full width, lower centre.
   - takehome: already centred (see `docs/redesign/vertical-notes.md`).
3. Burned-in word-by-word captions (bottom third) for the vertical comps; the word timings are in `src/redesign/voice.words.json`.
4. Map short: confirm the cut at the start of countdown-8 looks right (the camera starts leaving for Miami), and that the 2.5 s silent hook card before the intro feels right.
