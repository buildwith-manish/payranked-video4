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
