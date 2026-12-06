# Text and number migration (to kit text components)

Status key: todo / migrated / checked. Timing never changes: each text keeps its existing start time (`start` prop = the old spring time).

## Shared code

| File | Current approach | Planned replacement | Status |
|---|---|---|---|
| src/redesign/pieces.tsx `HeroNumber`, `rollingText` | gradient-clipped numeral with blurred copies, hand light sweep; counter text from `rollValueAt` rendered as plain text (no odometer, no blur) | `NumberText` (motionBlur on) via adapter `KNumber`; the lit body is a kit gap (`docs/kit-gaps.md` #1/#2) | todo (17 call sites) |
| src/redesign/rows.tsx `Say` | opacity + translateY + 30 px rise from `spring()` | `RevealText` per word, kit default blur, `at` is the same start time; `out` keeps the old fade-out (kit gap #3) | **migrated** (16 scenes) |
| src/redesign/rows.tsx `Chrome` title | opacity + translateY from `spring()` | `RevealText` per word, same `at` | **migrated** (19 scenes) |
| src/redesign/rows.tsx `RankRows` labels | opacity + translateY from `spring()` | `RevealText` / `NumberText` per call site | todo |
| src/redesign/text.tsx `KLine`, `KNumber` | new: adapters, seconds -> frames, world tokens -> kit props | — | **added** |
| src/redesign/clock.tsx `ClockProvider` | new: absolute time + scene start for the kit components | — | **added**, provided per scene in RedesignSequence |
| src/redesign/act3.tsx | camera and world only; the countdown text sits in CountdownCity/Beats | none here | n/a |

## Scenes

| Scene file | Current approach | Planned replacement | Status |
|---|---|---|---|
| scenes/Budget.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; 6 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines for labels; NumberText for value labels | todo |
| scenes/Calculator.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/CitiesDots.tsx | 8 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/CopayCap.tsx | HeroNumber (static lit numeral); Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText from=to (no roll) or RevealText; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/CountdownBeats.tsx | 12 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/CountdownCity.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; 6 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines for labels; NumberText for value labels | todo |
| scenes/CountdownIntro.tsx | 2 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/CountdownTease.tsx | 2 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/DoThis.tsx | Chrome title (opacity + translate); 1 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/End.tsx | 1 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/FsaIntro.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 3 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/FsaVsCredit.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 5 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/HomeCare.tsx | Say (opacity + translate); Chrome title (opacity + translate); 3 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/HomeCareDc.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 3 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Hook.tsx | HeroNumber (static lit numeral); 7 labels with hand-written spring opacity/translate | NumberText from=to (no roll) or RevealText; RevealText lines for labels; NumberText for value labels | todo |
| scenes/HoustonRank.tsx | Say (opacity + translate); Chrome title (opacity + translate) | RevealText lines (blur default) | todo |
| scenes/IncomeMeasure.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 4 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/IncomeNeeded.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; 5 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines for labels; NumberText for value labels | todo |
| scenes/Method.tsx | 4 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/Next.tsx | Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/NotAdvice.tsx | 2 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/RealityCheck.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/RealityWaterfall.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 5 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Sources.tsx | Chrome title (opacity + translate); 1 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Subsidy.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Takehome.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; 5 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines for labels; NumberText for value labels | todo |
| scenes/Toddler.tsx | HeroNumber (static lit numeral); Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText from=to (no roll) or RevealText; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/ToddlerSavings.tsx | Say (opacity + translate); Chrome title (opacity + translate) | RevealText lines (blur default) | todo |
| scenes/Twist.tsx | Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Verdict.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 3 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |

## Exceptions and notes

- Hook, CountdownIntro/Tease/Beats and Method/Sources/DoThis (utility) use labels on 3D or glass surfaces; they keep their layout, only the text animation changes.
- The old kit scene types (kit templates) are no longer rendered: every scene id is in `OWNED` (`src/redesign/registry.ts`), so there is nothing old to delete from the kit side.
- Deletions are logged below as they happen.

## Deletions

(none yet — `Say` and the `Chrome` title path were rewritten in place, not deleted. `rollingText` stays until the last
`HeroNumber` call site is gone.)

## Progress log

| Step | Commit | What changed |
|---|---|---|
| Adapters | `text:` 2a3bf75 | `src/redesign/text.tsx` (`KLine` -> RevealText, `KNumber` -> NumberText with motionBlur), `src/redesign/clock.tsx` (`ClockProvider`), World carries `fps`. |
| Say + titles | `text:` 2a3bf75 | `Say` takes `at` (scene-local start seconds) instead of a spring value, and renders through `KLine`; `Chrome`'s title renders through `KLine`. All 16 `<Say>` and 19 `Chrome title` call sites updated. Scene geometry, ids, starts and durations untouched. |
| Theme | `text:` 6ba6dda | The scenes are always inside `ThemeProvider` now: with `finish` off the provider had gone away with the grade, and the kit text components silently rendered nothing (found in the CI stills, not in a sandbox). |
| Gaps | `text:` 38d06b1 | `docs/kit-gaps.md` written. |

## Next step (start here)

1. Re-render the stills plan and confirm the Say/title lines appear with blur at the mid-animation time and are sharp at the
   settle time (`docs/text-migration/stills/<scene>/`).
2. Migrate the hero figures, scene by scene, starting with `Hook` and `IncomeNeeded` (the two biggest counters): replace
   `rollingText(...)` + `<HeroNumber text={rt.text} .../>` with `KNumber` (`to`, `at`, `duration`, `prefix`, `size={w.ts.hero(1)}`).
   One commit per scene, and check `docs/kit-gaps.md` #1 first: `NumberText` has no lit body, so the numeral will read flat
   unless the kit grows a `lit` variant. Decide flat-vs-old before touching 17 scenes.
3. Then the per-scene labels (the `N labels with hand-written spring opacity/translate` rows below): `KLine` for text,
   `KNumber` for value labels, one commit per scene.
4. After all scenes: delete `rollingText`, the `sweep`/`settle` plumbing and the remaining `spring()` text wrappers, and log
   the deletions above.

## Verification (CI stills, run 47654352084 and the run after it, sha 6ba6dda / stills commit)

Rendered in Actions by `redesign.yml` (never in a sandbox), fetched back from `redesign-out`, and committed at 960x540:
`docs/text-migration/stills/<scene-id>/`.

| Scene | Mid-animation | Settled | Final | Result |
|---|---|---|---|---|
| do-this | `0p22s`, `0p28s`, `0p34s`, `0p42s` | `0p6s`, `1p4s` | `11s` | The title reveals word by word: nothing at 0.22, "What" blurred and faint at 0.28, "What to" while "do" is blurred at 0.42, **completely sharp at 0.6** — blur reaches 0 at rest. |
| toddler-savings | `6p4s` (rows defocused) | `20p6s` | — | Title and the `Say` line both render, sharp, inside the safe area. |
| countdown-6 | `1p25s` | `12p6s` | — | Only its own title (CountdownCity draws it, not `Chrome`); unaffected by this step. |
| hook | `2p55s` | `9p35s` | — | Its own title and the old gradient hero are untouched here. |

Found by these stills and fixed (`6ba6dda`): with `finish` off the `ThemeProvider` had gone away with the grade, and every kit
text component rendered nothing — the whole title and `Say` layer was missing. Sandbox typecheck could not have caught it.

## QA observed on the same runs

- **Safe area**: one finding, `countdown-6`: the 3D slab label `Daycare` overshoots the title-safe bottom by 54 px at 2:21.40.
  It is a slab label in the 3D scene, not text from this migration, and it predates this branch — listed, not fixed.
- **Contrast**: all findings on the sampled frames are classed *transient* (words mid-reveal, opacity below 1) plus the row
  labels that are intentionally defocused. No settled line is below its threshold.
- **Motion audit** and **layout lint** run in the kit's reusable QA gate on every push; their logs are not published to a
  branch, so this session could only read the two checks above (they are published by `redesign.yml`).
- **Split preview**: `preview-split.yml` is `workflow_dispatch` only, and this session cannot dispatch a run. It needs one
  click ("Run workflow", defaults are fine) before the merged preview length and its audio can be confirmed.
