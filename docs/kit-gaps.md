# Kit gaps found while migrating the text

Things the kit does not do yet, so the migration could not follow the mapping table without a workaround. Nothing here was
worked around with hand-rolled animation: the scene kept its old code or the feature was dropped, and it is listed below.

| # | Where | What is missing | What we did instead | Suggested kit change |
|---|---|---|---|---|
| 1 | `pieces.tsx` `HeroNumber` (17 scenes) | `NumberText` renders a flat-coloured numeral. It has no lit body: no key-light gradient across the glyphs, no specular, no soft thrown shadow — the three-layer treatment our hero figures use, and the reason they read as objects on the navy. | Hero figures are still the old gradient component until a decision is made; the counters inside them are hand-rolled `rollingText`, which is exactly what the mapping wants replaced. | A `variant="lit"` (or `numberStyle: {lit: true}`) on `NumberText` that clips the theme's key-light gradient to the digits and adds the same specular + shadow layers. It must compose with the odometer blur. |
| 2 | same | `NumberText` has no light-sweep prop. Our numerals used to land with a specular band travelling across them (`sweep`); that landing is part of the look. | Landing sweep is dropped wherever a number is migrated. `settle` still drives the wrapper's scale, nothing else. | `settleSweep?: boolean` on `NumberText`, or a `Highlight` overlay that clips to the text. |
| 3 | `RevealText` | No fade-out. Half our narrative lines fade out again when the next one arrives (the old `Say` folded an `out` factor into one opacity value). | `KLine` keeps a wrapper `opacity` for the out-fade and hands the entrance to `RevealText`. The out-fade is still a raw opacity animation — the one piece of hand-written text motion left. | `out?: {at: number; duration?: number}` (or `hold`) that springs opacity and blur back up, with the same caps. |
| 4 | `RevealText` line breaking | Lines are broken by the width table, not by what fits the space we actually have. Several scenes place text on a slab top edge or inside a plate of known width, and used to hand-break with `\n`. | `maxWidth` is passed per call site; where a forced break is needed the text keeps an explicit `\n`. | Accept a `lines: string[]` prop beside `text` (forced breaks, no re-flow). |
| 5 | `RevealText` | No per-word callback for a *static* emphasis (bold one word, not an animated one). `renderWord` exists but is documented for `Emphasis`. | Not used yet; the emphasis scenes are still on the old code. | Document `renderWord` as stable for static styling too. |
| 6 | `Caption` | Our bottom line is a narration line tied to scene time (not a burned-in caption with word timings) and it sits above other elements, so `position: 'bottom'` inside the title safe area is not where it goes. | `Say` uses `RevealText` with an explicit `top`, not `Caption`. | A `position: {top}` override, or a `Caption` variant that is a plain line at a given y. |
| 7 | `NumberText` | No way to centre a rolling number whose width changes (`layout="collapse"` moves the centre as digits land; `"reserve"` fixes the final width but overshoots while rolling). | Centred numerals keep `layout="reserve"` and accept the overshoot, or stay on the old component. | `layout="centre"`: reserve the widest state and keep the box centred. |

## Notes

- Deletions are not blocked by these: `Say`, `Chrome`'s title path and `rollingText` are replaced per scene and removed once
  nothing imports them (see the deletions table in `docs/text-migration.md`).
- `KLine`/`KNumber` (`src/redesign/text.tsx`) are ~60 lines and only convert seconds to frames, read tokens and position a box.
  If the kit grows a `start`-in-scene-local-seconds adapter, they can shrink to nothing.
