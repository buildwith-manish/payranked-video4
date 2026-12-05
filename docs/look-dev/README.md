# Look dev: hook directions A, B, C

Compositions `LookDev-A/B/C` (src/lookdev/, registered in Root.tsx, not part of the final video). Hook scene: 9.7 s, 60 fps.
Stills: `docs/look-dev/stills/` (960x540 JPG, rendered 3840x2160 in Actions run 47559171138). Contact sheet:
`stills/contact-sheet.jpg` (rows A, B, C; columns 0.1 s, "$93,000" hit, "$316" hit, end of "After tax", final frame).
9:16 centre-crop check: `stills/contact-sheet-9x16-check.jpg`. Word times: `timing.md` (several are estimated, about +/-0.25 s).

Numbers: rent $2,168, daycare $4,474, left $316 from data/budget_bar.json; tax $794 from data/dc_waterfall.json (not in
budget_bar.json). The render fails if the bands do not sum to annual income / 12.

## A. Column world
One vertical stacked column: rent (blue), daycare (coral), tax (violet-grey), thin green sliver, "$93,000 a year" above, "$316" at the base.
- Works: clearest picture of where the month goes; colours and numbers read well; the green sliver at the bottom is honest.
- Does not: reads as a glossy stacked bar chart, not "a column of light"; "$316" is shown twice (headline and base); the headline
  already shows "$316" at 0.1 s, before the voice says it (~4.95 s, estimated); "$93,000 a year" sits above monthly figures, which can confuse.

## B. Typographic film
Giant green "$316" as the hero; "$93,000" appears first, then "$316"; three "After..." lines in colour along the bottom.
- Works: one idea, most readable, cheapest to build, best fit for the spoken beat; nothing shown before it is said.
- Does not: shows no bands, so the "where did it go" picture is missing; the extruded "$316" looks heavy and a vertical seam shows through the "$";
  the three "After..." lines are small and far from the number.

## C. Miniature world
The month as lit slabs on a surface, low camera, depth of field, green sliver at the right end.
- Works: most depth and mood; the rent-to-daycare proportion is easy to see.
- Does not: the blur on the rent slab is heavy; the green slab is not very tiny; labels are small; the headline spoils "$316" at 0.1 s like A;
  slabs read like a 3D bar chart.

## Risks
- Cost: B lowest, A middle, C highest (3D, blur). Render time was not measured.
- Readability: A and C carry a lot at once at the end; B is the cleanest.
- Vertical cut: all three FAIL a plain centre crop. A and C lose the headline and half the column or slabs; B cuts the digits ("$31", "93,00").
  Any of them needs its own 9:16 layout.
- Spoilers: A and C show "$316" from the first frame.

## Built and checked
- LookDev-A/B/C compositions; stills at the five times for each; both contact sheets; typecheck passed in the CI stills job.
- Viewed rendered stills: both contact sheets, and A, B and C at "end of After tax" full size. The other stills were seen only as contact-sheet thumbnails.

## Not verified
- Motion: no video was rendered, so spring timing, how each "After..." line arrives on its word, and sync to the voice are unchecked.
- Word times are estimated, not measured with Whisper.
- Safe area and contrast: the lookdev job did not run those gates; the QA gate on main only covers PayRanked-Video4.
- 4K PNG artifact upload: not checked. Render time and cost were not measured.
- Light, type and palette are the same across A, B and C by construction; not compared pixel for pixel.
