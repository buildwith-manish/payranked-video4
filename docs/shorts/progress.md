# Shorts, native vertical: progress

## Part 1: native vertical render path (done; stills reviewed, defects listed, not fixed)

What was added (nothing in `kit/`; scenes untouched; landscape path unchanged):
- `src/shorts/ShortFilmVertical.tsx`: renders `RedesignSequence` at 1080x1920 with `layout="vertical"` straight into the frame (no `FilmBand`, no scaling, no landscape render). Same wiring as `ShortFilm`: film clock from `startAt`, picture held at `freezeAt`, word-synced captions, headline zone, closing line, the long film's own sound via `ShortSound`, the kit's 4 s end card crossfading in over the last 0.5 s. Audio and timing are not touched.
- `src/shorts/verticalComps.ts` + `src/Root.tsx`: one new composition, `PayRanked-Short-316-v-youtube` (2082 frames at 60 fps, the same length as the stacked 316 short). The nine stacked compositions are unchanged.
- `src/shorts/config.ts`: `ZoneGeo` and `VSTACK` (headline zone y 230..480, caption and closing zone y 1250..1500, widths 960 and 900). `src/shorts/stack.tsx`: `HeadlineZone`, `CaptionZone`, `ClosingLine` take an optional `geo` that defaults to `STACK`, so the stacked shorts get the same values as before.
- `src/redesign/tokens.ts`: `makeWorld(theme, 'vertical')` on a 9:16 canvas now returns the safe zone x 60..1020, y 220..1500 (`VERTICAL_SAFE`; `right` and `bottom` are insets of 60 and 420, like the kit's `safeRect`). Landscape returns the kit's `safeRect` as before. This is the one edit outside `src/shorts/` (it is the only place scenes can get their safe rect from, since they call `makeWorld` themselves).
- `.github/workflows/shorts-v-stills.yml`: renders stills of a composition at given seconds (default 1, 5, 10), typechecks first, publishes png and jpg to the branch `shorts-v-out`.

CI: stills run 48770652915 on dff460e: typecheck clean, 3 stills rendered at 1080x1920. Two fix rounds were used on the plumbing (a YAML error in the new workflow's step name; a type cast in `tokens.ts` that the typecheck rejected). The stills workflow's artifact download is blocked from the agent's network, so the stills were read from `shorts-v-out`. A manual run of the old `Shorts preview` workflow (48771131575) checks that the nine stacked shorts still typecheck and render.

Safe zone evidence: in the stills, the in-scene `PayRanked` label sits at x 60 and y about 225, and the family mark ends at x 1020, so scenes do receive the new rect. The kit safe-area check (informational, it measures the kit's own title rect 64.8..1015.2 x 192..1500, not ours) flagged 7 items: the hero numeral "9" at 52 px left of the kit rect, plus the label and the source line by 3 to 4 px.

Frames checked (composition frames, 60 fps): f60 (1 s), f300 (5 s), f600 (10 s), each as a 1080x1920 image. Defects found:
1. 1 s, hero numeral: "93,000" spans x 10..970 and its "$" is cut off at the left edge; outside the safe zone and clipped. The hook scene sizes its numeral for landscape; it needs a vertical share (hero numbers must stay 140 px or more, they are about 300 px here).
2. 1 s and 5 s, headline against the scene's own title line: the scene draws its own line at y about 300 to 350 ("This family earns about", "They have"), and the headline zone draws on top of it, so the text prints twice and overlaps. Either the headline zone is dropped for these scenes or the scene's own line is hidden in the vertical layout.
3. 10 s, family mark at y 175..255 starts above y 220 (top of the safe zone) and sits directly on the headline "Meet Jess and Dan". The scene also prints "Jess and Dan" again at y about 550, repeating the headline.
4. 1 s, 5 s: the 3D slabs at the bottom (y 1680..1920) are outside the safe zone and cut off at the right and bottom edges.
5. 1 s, 5 s: the source line ("Source: Census data...") is about 22 px high, under the 40 px minimum, and at 1 s it is nearly invisible. The in-scene "PayRanked" label is about 32 px, also under 40.
6. 5 s: the headline, the hero ("$316 left a month.") and the caption all say the same sentence at once.
Looked fine: captions (inside 60..1020, y 1280..1470, 60 px, the spoken word highlighted), the 5 s hero "$316" (about 230 px, x 195..885), the 10 s hero "$6,958" (about 230 px, x 140..950), no box and no scaling anywhere.

Not done in Part 1 (waits for your next part): scene layouts for vertical (hook numeral share, the slab stage, the budget scene), the duplicate lines, a decision on headline zone vs the scenes' own titles. One fix round of three is left.

Not verified: anything visual

## Part 3: takehome and budget vertical
- 3a takehome: `src/shorts/TakehomeVertical.tsx` (numeral at 0.8 of width, family mark and lines stacked, note on two lines).
- 3b budget: `src/shorts/BudgetVertical.tsx` (flat lit vertical stack rent / daycare / left, heights proportional; 2x beat and $316 above, "Before ..." lines below). No 3D orbit or leader line in vertical.
- `src/shorts/VLine.tsx`: lines sized for 1080 wide. Scene files only delegate when `layout="vertical"`. Headline zone is off for hook, takehome, budget (judged on the picture clock).
- 3c CI: stills run 48778786526 (sha 1b14822), passed; PayRanked-Video4 takehome/budget frames identical to 41473d4 (0 of 9 differ). One visual fix round used.

Frames checked: 576, 612, 684, 780, 972, 1188, 1344, 1452, 1554, 1614, 1674, 1692, 1770 (first run); after the fix 612, 780, 972, 1188, 1344, 1452, 1554, 1614, 1674, 1692, 1770.
Fixed: headline printed over the budget title at f1770; hero crowding the subtitle; "Before food." crowding "Left $316"; stack leaning left.
Open: "Before ..." lines repeat the captions; y 1500..1920 is plain backdrop (outside the safe zone); kit safe-area check flags the PayRanked label 3 px left of the kit rect (it is at x 60, inside ours).

Not verified: anything visual

## Part 4: $316 short end to end, three platforms switched
- 4a: captions and closing line at y 1280..1500; the last 12 frames fade back to an exact copy of frame 0; `.github/workflows/shorts-v-full.yml` (full render, frames every 3 s + last, loop check, output branch `shorts-v-full-out`).
- 4b (one fix round): end card headline pinned outside the camera push in vertical (`pinHeadline`; stacked shorts unchanged); hook bars no longer cut off at the bottom edge (vertical only). Landscape: 15 of 15 hook/takehome/budget frames identical (run 48781929276).
- 4c: `PayRanked-Short-316-{youtube,facebook,instagram}` render natively; the `-v-youtube` id is removed. Map and 9of10 stay stacked.
- Final run 48782745889 (sha bd5e81a): 3 renders, 34.7 s, audio present, loop check passed (0% difference).

Frames checked: youtube f0, 180, 360, 540, 720, 900, 1080, 1260, 1440, 1620, 1800, 1980, 2081; facebook and instagram f0, 1800, 1980, 2081.
Open: headline zone never shows in this short (hook, takehome, budget carry their own titles); frame 0 shows twice at the loop point (loop check note); end card mock-UI text is under 40 px; audio not listened to.

Not verified: anything visual

## Part 5: "9 of 10 cities" short, native vertical (three platforms)
- `src/shorts/CitiesDotsVertical.tsx`: ten full-width rows (city name, rent bar over daycare bar on one zero-based scale, "daycare vs rent" % from `data/final_table.json`, shown from "In 9 of them"), hero phrase and sub above, Miami row highlighted on "Only one city". `CitiesDots.tsx` only delegates when `layout="vertical"`.
- The Miami highlight is released at "Two more flip" in vertical, so Miami does not read as one of the two.
- `verticalComps.ts`: `nine-of-ten` is native. Headline zone off for cities-dots (the scene has its own titles). Text hook card, captions, closing line, sound and end card unchanged.
- `ShortFilmVertical.tsx`: the loop back to frame 0 now draws the hook card too (the loop check had failed on all three platforms).
- Workflows: `shorts-v-stills.yml` and `shorts-v-full.yml` now target the 9of10 short.
- CI (sha 804ab3d): stills run 48786203087, full render run 48786203077 (3 renders, 26.6 s, audio present, loop check passed). PayRanked-Video4 cities-dots frames identical to f98b96a (0 of 11 differ). Two fix rounds used.

Frames checked: first run youtube f30, 90, 174, 192, 240, 300, 360, 420, 480, 540, 600, 660, 720, 780, 840, 900, 960, 1020, 1080, 1140, 1200, 1260, 1320, 1350, 1410, 1500, 1584; after the fixes youtube f420, 660, 720, 780, 840, 900; full renders youtube every 180 frames (0..1440) and f1597, facebook and instagram f0, 1260, 1440, 1597.
Open: frame 0 is a blank backdrop (the hook card's lines spring in, so the loop point and a default thumbnail are blank); hook card sits 60 px left of centre; Atlanta and Dallas (+7%) bar pairs look nearly equal, the figure carries the difference; kit safe-area check flags 3 to 5 px against the kit rect (all inside x 60..1020); end card mock-UI text is under 40 px; audio not listened to.

Not verified: anything visual

## Part 6: Map countdown short, native vertical (6a of 6e: audit and camera spec; no code changes)

Plan: 6a audit and camera spec (this section) / 6b vertical camera + Map short switched to native / 6c callouts countdown-intro..countdown-10 / 6d callouts countdown-9 + film-clock check / 6e CI stills at every landing, review, fix (max 3 rounds). One push after each.

### What the Map short is today
- `PayRanked-Short-Map-*` (`map-countdown`, `src/shorts/config.ts`): window 67.70 s to 103.95 s voice, picture frozen from 103.1 s (`at('countdown-8') - 0.9`), 2.5 s silent hook card first, closing "Next up: #8… / then #1". Still stacked (`FilmBand`); `NATIVE_VERTICAL` in `verticalComps.ts` lists only `left-316` and `nine-of-ten`.
- `countdown-intro`, `countdown-10`, `countdown-9` all render `MapCountdownScene` -> `MapWorld` (flag `MAP_COUNTDOWN` defaults true). The scene already receives `layout` but `MapWorld` ignores it, so today a vertical render would use the landscape tuning on a 1080x1920 canvas.
- Scene starts (film clock, from `video.project.json`): intro 67.70, #10 80.50, #9 93.80, #8 104.00.

### Camera path (`src/redesign/map/path.ts`) inside the window. None of these times change.
| Move | Kind | Start | End (landing) | Target (zoom / pitch / bearing) |
|---|---|---|---|---|
| intro:miami-flyby | glide | 70.60 | 73.60 | Miami +0.6,-0.4 (1.55 / 24 / 8) |
| intro:miami-rent-rule | glide | 75.20 | 77.40 | Miami +1.2,-1.0 (1.85 / 32 / 2) |
| intro:to-atlanta | fly (SFX) | 77.80 | 81.30 | Atlanta (2.55 / 32 / -14) |
| c10:rent-to-daycare | glide | 83.50 | 85.30 | Atlanta (2.64 / 34 / -10) |
| c10:breathing-room | glide | 87.60 | 92.40 | Atlanta (2.78 / 36 / -6) |
| c9:atlanta-to-dallas | fly (SFX) | 92.90 | 95.20 | Dallas +0.35,+0.15 (2.62 / 24 / 16) |
| c9:cost-pan | glide | 97.20 | 99.00 | Dallas (2.68 / 26 / 14) |
| c9:left-settle | glide | 101.50 | 103.30 | Dallas (2.74 / 28 / 12); picture frozen from 103.1 |
The window starts at the national establish (zoom -0.40, pitch 14, bearing -4). `FLIGHTS` in `path.ts` (SFX table) is checked against the `fly()` moves at build time and must stay equal; the two flights in the window are `intro:to-atlanta` (77.80, 3.50 s) and `c9:atlanta-to-dallas` (92.90, 2.30 s). `c8:dallas-to-miami` (103.40) is outside the frozen picture.

### Why landscape framing does not carry over
- `getMapPath(projection, canvas)` already builds from `canvas.width/height`, but `anchorAt` puts the look-at point at x = 0.612 W (landscape: right of the ranking ladder) and y = 0.56 to 0.70 H. In portrait that pushes the city off-centre and low, into the caption zone (y 1250..1500). The ladder is not on screen inside this window (`ladderAt` is only halfway and the closing pull-back), so no left reservation is needed.
- `MAP_ZONE_LEFT` (192) and `CALLOUT_ZONE_LEFT` (300) are plain 4K pixels used unscaled; at 1080 wide they leave a 718 px callout column and an intro headline that starts at x 192.
- Callout sizes are `w.px(n)` design sizes (labels 36 design px, money figure 70, band figure 56). At 1920 high these come out near 32 px labels and 62 px figures: under the 40 px label floor and far under 140 px for the hero number. `placeBoxes` bounds are x 300..W-60, y 200..950 design px, built for landscape.
- `RankBadge` ("#10 / Most money left / Atlanta") sits at `safe.top + px(62)` and would collide with the headline zone (y 230..480), so the Map short needs the headline zone off for these scenes, as for hook / takehome / budget / cities-dots (`SELF_TITLED` in `ShortFilmVertical.tsx`).

### Camera spec for portrait (to be built in 6b; tuned by stills in 6e)
- Same flights, same keyframe times, same legs (`FLIGHTS` unchanged). Only the framing changes, gated on a portrait canvas, so the landscape path stays identical: `getMapPath(projection, canvas, layout)` with `layout` defaulting to landscape; vertical framing lives in a new `src/shorts/mapVertical.ts`.
- Anchor: ax = 0.50 W (centred in x 60..1020), ay about 0.56 H at city zoom (ground contact near y 1075) so columns rise into y 320..1075 and callouts sit between y 220 and 1230, above the captions. National beats centre the US inside x 60..1020.
- Per-landing offsets (zoom delta, look-at nudge) keyed by move label, starting at 0 and adjusted from stills so each city's pins, columns and callout targets sit inside x 60..1020, y 220..1230.

### Callout spec for portrait (6c and 6d)
- Intro headline "Which city leaves the least / - and the most?": centred, two lines, 90 px or more.
- Rank badge: tile plus name at x 60.., y 230.., name 96 px or more, "meaning" label 40 px or more.
- Money-left callout ("$1,965", "$1,882"): hero figure 140 px or more, label 40 px or more. Rent and daycare cards: figure 80 px or more, label 40 px or more. Cards stack in one column inside x 60..1020, y 220..1230, leader lines to the column bands; `placeBoxes` gets portrait bounds. Cue times (`cue.rent`, `cue.daycare`, `cue.left`, `cue.amount`) come from `said()` and are untouched. Landscape components only delegate when `layout="vertical"`.

### Stills plan (6e)
Camera landings 73.6, 77.4, 81.3, 85.3, 92.4, 95.2, 99.0, 103.3 s, plus the callout beats: Atlanta rent 82.44, daycare 85.34, left 88.48, $1,965 89.60; Dallas name 94.83, rent 95.83, daycare 98.78, left 101.89, and the frozen frame 103.1. Landscape check: PayRanked-Video4 countdown frames identical before and after.

### Limits of this part
`kit/` is not checked out here (private submodule), so the kit's `fitScale` and `px` were not read; the scaling statements above are from the call sites and are confirmed or corrected by the first CI stills. No code changed, nothing rendered.

Not verified: anything visual

## Part 6b: vertical camera, Map short native
- `src/shorts/mapVertical.ts`: portrait anchor (x centre, y 0.50 to 0.545 H) and per-move zoom (national +0.38, Atlanta and Dallas moves +0.45). Move times, durations and `FLIGHTS` unchanged. `map-countdown` is native 1080x1920.
- The first stills run (48794293892, 9f10846) passed but every map frame was blank: `shorts-v-stills.yml` did not fetch the map regions. Its "identical" map landscape result is void. Fixed in 0d075a8: fetch step added, run fails on a `RegionLayer:` error, default stills are the Map short.
- Final run 48797507208 (sha e1f553c): passed, no missing-data errors, PayRanked-Video4 map frames identical to 997bd9d (0 of 9 differ). Two fix rounds used.

Frames checked (Map youtube): f174, 324, 504, 732, 966, 1206, 1632, 1800, 2028, 2286.
Open for 6c/6d: intro headline wraps badly ("least" alone) and sits off-centre; callout figures, card labels, badge label and the PayRanked label look under the size floors; Dallas daycare card (f2028) is dim and crowded against the rent card; no Atlanta pin visible at its landing (f966), not yet compared with landscape.
Open: `shorts-v-full.yml` still targets the 9of10 short; the Map short has had no full render, so audio, end card and loop are unchecked.

Not verified: anything visual

## Part 6c: vertical callouts, countdown-intro through countdown-9
- `src/shorts/MapCalloutsVertical.tsx`: portrait cards for Atlanta and Dallas (rent right, daycare left, then "left after tax" as the hero at 170 px; labels 46 to 48 px). Cue times and exit springs copied from the landscape callouts. Covers rent, daycare and money cards only.
- `MapWorld.tsx`, portrait only: three-line centred intro headline (100 px), larger rank badge, 40 px PayRanked label, taller top scrim. countdown-9 is included here, so the 6d callout work from the 6a split is done.
- Stills run 48799244821 (62a3b5c): passed, no fix rounds. PayRanked-Video4 compare: 0 of 9 map frames and 0 of 11 cities-dots frames differ.
- Frames looked at (Map youtube): f204, 504, 732, 966, 1092, 1296, 1392, 1572, 1632, 1812, 1932, 2094, 2208, 2286 (f1572 and f2094 at full size). No overlap or clipping seen in these.
- Open: no pin or column at the Atlanta landing (f966) until the rent cue, not compared with landscape; kit safe-area check flags 3 to 5 px against the kit rect; card entry and exit frames not looked at; no full render of the Map short, so motion, audio, end card and loop are unchecked.

Not verified: anything visual

## Part 6d: Map short wired natively, full render
- Wiring check (code read only): `map-countdown` is in `NATIVE_VERTICAL`, so it renders through `ShortFilmVertical` with `layout="vertical"`: no `FilmBand`, no stacked box, no landscape render underneath. Voiceover and SFX come from `ShortSound` on the film clock, captions and headlines from `spec`, the 4 s end card crossfades in over the last 0.5 s, and the loop returns to frame 0 including the hook card. No time or cue changed in this part.
- `shorts-v-full.yml` now renders `PayRanked-Short-Map-{youtube,facebook,instagram}` (it targeted 9of10 before), with frames every 3 s, volume levels and the loop check. This is the first full render of the Map short.
- Full-render results are not read yet: the run has to finish on CI before audio, end card and loop can be judged.

Not verified: anything visual

## Part 6e: full-render review and report
- Full render run 48803725897 (sha ddc36c9, 3 variants) passed. Each: 1080x1920, 44.05 s, 2643 frames at 60 fps, audio track present (mean -25.9 dB, max -4.6 dB), loop check PASS (last frame differs from first in 0% of pixels). No fix rounds were used: no defect found that needs a code change.
- Landscape unchanged: `git diff 62a3b5c HEAD` touches only `shorts-v-full.yml` and `progress.md`; no file in `src/` or `kit/` changed since the stills run 48799244821, where PayRanked-Video4 map frames were identical (0 of 9) and cities-dots (0 of 11). No new landscape still diff was run for this reason.
- Frames looked at (Map youtube, sheets of the every-3-s frames): 0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42 s and the last frame; plus 0.3, 0.8, 1.5, 2.4, 40.2, 41.0, 43.9 s pulled from the mp4. Seen: hook card builds line by line; map headline, rank badges, rent/daycare/left cards and bottom captions inside the frame with no clipping or overlap; "Next up: #8… then #1" at 40.2 s; end card at 41.0 s (video thumbnail still black mid-animation) and 42 s.
- Defects / open:
  - Frame 0 and the last frame are an empty gradient: the hook card text fades in from nothing, and the loop blends into that. By design, loop check passes.
  - Intro headline stays on screen from 2.5 s to about 15 s, across the Miami lines, because the spec headlines are hidden for the three Map scenes. Not changed.
  - No Atlanta pin at the 15 s landing; the pin and donut appear with the rent card.
  - Text sizes (40 px labels, 140 px hero) were judged by eye, not measured. Sound was checked only by volume levels; nothing was listened to. SFX placement and word-sync of captions against the audio were not checked.
  - Facebook and instagram frames were not opened (same code, different end card only).

Not verified: anything visual

## Part 7: fixes from the full-render review, all nine renders
- End card: the film picture (scene, captions, closing line) now fades out over the first half of the 0.5 s lead and the card fades in over the second half, so the chart and the card text never show through each other (9of10 at about 23 s). Applies to all three shorts (`ShortFilmVertical.tsx`).
- Map short: the scene's own big question headline is hidden from the Miami line on (`headlines[1].at`), so the spec headlines (Miami, "Two cities will flip everything") run instead of the question staying up to about 15 s.
- Map short: in portrait the city pin drops when the camera lands (scene start + 0.4 s at the latest), not only on the spoken name (`MapPins.tsx`; landscape unchanged).
- Hook card: the first line is on screen at frame 0 (thumbnail and loop seam); the other lines build in as before (`cards.tsx`).
- `shorts-v-full.yml` renders all nine: 316, 9of10 and Map, each for youtube, facebook and instagram.
- Typecheck passes locally. Not run yet: renders, stills, loop check. Not listened to: audio.

Not verified: anything visual
