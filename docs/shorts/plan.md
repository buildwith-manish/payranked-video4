# Shorts (9:16) — plan and status

Goal: every short ends on a question the long video answers, so viewers go on to watch the long video.

| Short | Composition id (+ `-youtube`, `-facebook`, `-instagram`) | Film window | Length | Hook | Ends on |
|---|---|---|---|---|---|
| "$316 left" | `PayRanked-Short-316` | hook → takehome → budget (0 – 28.4 s voice, held to 31.2 s) | ~35 s | the film's own first line ($93,000 a year, $316 left) | "Which US city is the worst for this?" on screen |
| Map countdown | `PayRanked-Short-Map` | countdown-intro → countdown-9 (67.7 – 103.95 s voice; picture held on the settled Dallas frame from 103.1 s) | ~44 s | silent text card, then the map flight | "Next up: #8… then #1" on screen (the DC reveal is left for the long video) |
| "9 of 10 cities" | `PayRanked-Short-9of10` | cities-dots (28.4 – 46.74 s voice, held to 47.9 s) | ~27 s | silent text card "In 9 of 10 US cities, daycare costs more than rent." | "Want all 10 ranked?" on screen |

Held back on purpose (their payoffs are mid-video; use them for later shorts): `twist` (Houston), `reality-check` + `income-measure` ($316 → -$129).

## End card (the kit's, one per platform)
Every short ends on the kit's 4 s end card (`kit/src/kit/shorts/EndCard.tsx`), copied to `src/shorts/endcard/` so the Video 4 text can be set without touching `kit/`. It is a tap demo that ends on the long video's thumbnail, one version per platform, so each short renders 3 times (9 compositions: `PayRanked-Short-<316|Map|9of10>-<youtube|facebook|instagram>`):
- **youtube**: the "Related video" button under the Short, tapped, opening the thumbnail.
- **facebook** (`'social'` in the kit): the pinned comment with the link, tapped, opening the thumbnail. The link text on the card is `FB_LINK_TEXT` in `src/shorts/endcard/EndCard.tsx` (`youtu.be/26YBys3BVDk`).
- **instagram**: the bio link and the link page.
Where to change things: title on the card = `LONG_VIDEO_TITLE`; thumbnail = `public/kit/shorts/thumbnail-video4.jpg` (1280x720); length label on the thumbnail = `VIDEO_FRAMES` in `src/shorts/endcard/config.ts` (15310 = 8:30). Avatar, link-page poster, sounds and fonts are the kit's own, in `public/kit/shorts/`. The card crossfades in over the last 0.5 s of the window (`CTA_LEAD_SECONDS`) and replaced the old text-only `CtaCard`.

## Layout: stacked, no crop (1080×1920)
The `$316` and `9of10` shorts (all 3 platforms) no longer use this: they render natively at 1080x1920 (`ShortFilmVertical`, `src/shorts/verticalComps.ts`). Only Map is still stacked.

The film is rendered as the full landscape film (`FILM_CANVAS`, 1920×1080 theme, `layout="landscape"`) inside a scaled container (`src/shorts/stack.tsx`, `FilmBand`), so no scene is re-laid-out and nothing is cropped. Geometry is `STACK` in `src/shorts/config.ts`:
- **Film band**: x 60–1020, y 690–1230 (960×540, exactly 0.5×), rounded corners, soft shadow, hairline edge, over the film's navy backdrop.
- **Top zone** (under `SHORT_SAFE.top` 150): PayRanked mark at y 168, then a headline (Clash Display, 1–2 balanced lines, never an orphaned word) from the per-short `headlines` list in `config.ts`, keyed by film time (`sayAt()` ties a headline to the spoken word). A change fades the old one out, then the new one in: never two at once.
- **Caption zone** (y 1280–1700, above `SHORT_SAFE.bottom` 200): word-by-word captions, Satoshi 800 at 60 px, max width 840, white with the spoken word in the accent colour, on a soft dark pill, two lines at most. Built by `src/shorts/captions.ts` from `src/redesign/voice.words.json` + `src/shorts/lines.text.json` (written from `scripts/lines.csv` by `node scripts/shorts_line_text.mjs`), on the same film clock as the audio. Pages are chosen by dynamic programming (end on sentence/clause breaks, no stop-word endings, no lone words, never opening on a sentence tail).
- In-scene `PayRanked` labels and the tiny source line are hidden inside the band by CSS (`HIDE_IN_SCENE`), so nothing overlaps.
- `cities-dots` city labels: row step raised 56 → 72 (4K px) so the three stagger rows no longer touch.
- Hook cards (`cards.tsx`): one size for all lines, tight line height, lines written balanced, inside `SHORT_SAFE`.

## Endings
Each window ends on a finished beat (`ShortSpec.voiceEnd` = the last line spoken in full, plus `hold`):
- The picture (`freezeAt`) is held on a settled frame before the scene's exit fade or the next camera flight (Map: the camera leaves Dallas at 103.40 s, so the picture holds from 103.1 s while "Left: $1,882" finishes). Captions, headlines and sound keep following the real film clock.
- The closing line (`closing`) shows big in the caption zone 0.35 s after the voice ends and holds until the end card.
- The end card crossfades in over 0.5 s; the film's sound (`src/shorts/ShortSound.tsx`: voice, music bed, kit SFX, recorded layer) fades out over the last 0.4 s. Voice clips and SFX from the scenes after the window are left out, so nothing from the next scene leaks into the hold.
- `shortTiming()` derives all frame counts (total = preroll + window − 0.5 s crossfade + 4 s end card).

Checks: `node scripts/shorts_captions_check.mjs` (pages ≤ 2 lines, no lone word, words vs the raw word timer); `node scripts/shorts_stills.mjs out/stills <comp>:<frames>` renders stills in one bundle (`BROWSER=/usr/bin/google-chrome`).

## How it works
- A short is a window on the long film's clock (`src/shorts/config.ts`), rendered by the same `RedesignSequence` (landscape, scaled into the band). The map scenes and the SFX plan read absolute film seconds from `SCENE_START`, so a re-laid-out subset of scenes would move the camera path and the sound cues; a window does not.
- Voiceover and sound design are the long film's own, shifted with one `<Sequence from={preFrames - startFrame}>`. No re-recording.
- Cut points sit on scene starts (a scene's first clip starts 0.1 s in), so no line is cut mid-word. Re-check after any edit to `video.project.json` durations (the config reads them, so windows follow).
- `TextHookCard` is silent and fades out over 0.5 s; the fade also hides the 0.5 s dissolve from the previous scene when a window starts on a scene start.
- `src/shorts/config.ts` `SHORT_SAFE` holds the platform overlay margins (top 150, bottom 200, right 180 at 1080×1920); the two cards stay inside it.

## NOT done yet
1. Caption timing of spoken figures comes from `voice.words.json`: "$93,000" highlights about 0.5 s after the voice starts "ninety", and "Most" in the Atlanta line about 0.4 s early. Fix by regenerating the anchors with number-aware alignment (`scripts/redesign_voice_words.py`).
2. Map short: confirm by ear that the 2.5 s silent hook card before the intro feels right.
3. Optional: the film's own small labels are ~half size in the band; if that reads too small on a phone, widen the band (`STACK.band`) toward 1080.
