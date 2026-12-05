# Wiring progress

Updated 2026-12-05.

**Kit tag:** `app-screen-v1` still does not exist. The session's proxy refused the tag push (HTTP 403), so the
submodule is pinned directly to commit `093488f` (kit main), the commit the tag was to point at.
A human can add the tag with: `git tag app-screen-v1 093488f && git push origin app-screen-v1` (in ios-motion-kit).

**KIT_TOKEN missing: human must add it.** The secret list is not readable from the session (HTTP 403), but CI
reports "Secret KIT_TOKEN is required, but not provided". No workflow can run until it exists.

## Checklist
- [x] Step 1: kit bumped to 093488f (by SHA, see above)
- [x] Step 2: secret check (KIT_TOKEN missing)
- [x] Step 3: data
- [x] Step 4: scenes wired
- [ ] Step 5: pushed; CI green is blocked by KIT_TOKEN

## Step 1: features found in the pinned kit
budgetBar, dotGrid, appScreen, impactAt, flyToCity pitch and dimOthers, numberToBar morph kind, and `stack` on
stat and countdown ranking scenes are all declared in sceneTypes.ts / scenes/types.ts. The bump needed no JSON fixes.

## Validators
kit:project-check (also with --strict) OK; kit:config-check OK; kit:style-check is not in package.json (skipped).
No renders were run, so nothing has been checked visually.

## Look
Kept `graphite`. No style pack has a mint accent (the nearest are systemDarkTeal and systemDarkGreen). Also,
src/Root.tsx builds the theme with `createTheme` only, so a pack's accent would not be applied. `money` is a calm
pack, which would switch `impactAt` off.

## Numbers and their sources
| Number | Source |
|---|---|
| Take-home, rent, daycare, money left per city | data/final_table.json: takehome_monthly, rent_monthly, daycare_monthly_2025, money_left_after_tax |
| Annual income $93,019 (shown as "about $93,000") | calculator workbook, Cities!E11; script p1-01 |
| DC left $316; before tax $1,110; taxes $794 | final_table.json; dc_reality.json; script p2-11 |
| Other income measure -$129 | script p2-12 only |
| 9 of 10 cities with daycare above rent (not Miami) | derived from final_table.json |
| Center vs home care cost per city | calculator workbook, Cities!C and D |
| DC money left with home care $895 | calculator workbook, Cities!P11; script p2-15 |
| Infant vs toddler money left, all 10 cities | data/toddler_money_left.json, built from ndcp_center_prices.json + final_table.json; p2-17 ($316 to $516, $875 to $990) is asserted |
| Toddler savings (10 cities), toddler ranks, toddler daycare | data/toddler_savings.json, toddler_ranks.json, toddler_daycare.json; p3-01 ($65 / $296 / $304, Houston 5th to 3rd, smallest saving) is asserted |
| Income needed per city | final_table.json: income_needed_50pct |
| Subsidy 16% | script p3-03; fiscal 2022 from docs/script-v3.md |
| Copay cap 7% | script p3-04 |
| FSA $7,500 limit; $1,474 vs $2,100; $626 | script p3-05, p3-07 |
| Calculator inputs and result | calculator workbook, Calculator!B9:B26 (defaults) |
| Changes drawn by the kit (e.g. -$445, +$200, +$115) | differences of the figures above |

## Mismatches (data/ trusted)
- docs/video4-data-source-notes.md still describes before-tax figures and all-renter income in places. The method
  scene uses only its current statements and leaves the income basis off screen (narration p1-07 states it).
- "$93,000" is the rounded form of $93,019.
- "Income needed to break even" is really the income at which rent plus daycare is 50% of gross; titled that way.
- Home-care money left: RESOLVED. The video is after tax throughout. final_table.json now has
  `money_left_home_care_before_tax` (DC $1,689, the old `money_left_home_care`) and `money_left_home_care_after_tax`
  (DC $895 = money_left_after_tax + home_saving_monthly), which equals the workbook's Cities!P for all 10 cities.
  Nothing in the video reads the before-tax column.

## Choices made
- Countdown: explicit `stat` scenes (the countdown-short preset cannot pass `stack`; the single countdown
  `ranking` scene has no `impactAt` and could not follow the per-city narration).
- Scene durations are the lengths of their voiceover clips plus 0.6 s (clips read, not changed).
- `autoSources` is off; one short Sources scene sits before the end card.

## KIT GAPS
1. Countdown rank cards: no way to put a mini budgetBar in the card. Rent, daycare and take-home are shown as text.
2. Countdown `stat` + `stack`: the card badge always reads "NOW" and `title` is ignored; the rank is in the label.
3. Washington #1 map (flyToCity): baked city data is a kit release asset; this repo's public/ has none and the
   reusable workflows set KIT_NO_DOWNLOAD without fetching it. Scene skipped.
4. Reality check: no toggle scene (Toggle / ToggleSwap). Used `comparison` plus `valueChange` for $316 to -$129.
5. Hook dotGrid: question marks are allowed only on unlit dots, so Houston and Los Angeles are not marked; dots
   have no labels, so Miami is named in the title.
6. Hook budgetBar: no "drain" animation; segments enter.
7. Method: no settings-style sheet with chips; used `method` bullets.
8. waterfall: `startValue` and `end` cannot be bound (treated as numeric fields), so both are literals in the project.
9. Paired bars: used `chartHeadline` dumbbell (dots joined by a line) for center vs home and infant vs toddler.
10. longRanking shows 6 rows in 16:9, not 8.
11. **Audio:** done outside the kit. `video.project.json` has an `audio.voiceover` field (one clip per script line, exact
    lengths; `npm run audio:manifest` writes it, `npm run audio:check` verifies it) and `src/Root.tsx` plays the clips
    through `src/audio/VoiceOver.tsx`. Start times come from the same `layoutSceneSequence` call as the visuals, so the
    0.5 s transition overlaps are accounted for. The `twist` scene was 10 s for 27.25 s of voiceover and is now 27.9 s.
    Not yet run in CI: QA loudness gate and a listen-through of the render. No music or SFX yet.

## MISSING NUMBERS
None for the toddler scenes (resolved Dec 5, 2026). `data/ndcp_center_prices.json` holds the DOL weekly center prices (extracted from NDCP2022.xlsx by
`data/extract_ndcp_center_prices.py`) and the BLS index values; `data/build_wiring_datasets.py` recomputes all 10 infant daycare figures from them
and stops if one differs from final_table.json, then builds the toddler datasets. The `toddler`, `toddler-savings` and `houston-rank` scenes show all 10 cities.
