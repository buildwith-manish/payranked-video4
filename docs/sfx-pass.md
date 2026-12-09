# Studio SFX pass — progress

Goal (your ask): every scene's talking — text landing, numbers counting, bars/slabs moving — gets sound, not just scene
changes and the countdown ranks. Mechanism: `src/audio/textSfx.ts` has the sound builders (hero tap, label tick, a number
roll sampled from the kit's `numberRollEvents`, a slide, a land/impact). `src/audio/sceneSfx.ts` is the per-scene wiring:
each scene exports its own spoken-word beat times next to its component (e.g. `toddlerSavingsBeats()` in
`ToddlerSavings.tsx`) so the sound can never drift from the picture — it reads the exact same numbers the component
renders from. `sfxPlan.ts` merges all of it in; the kit's own `resolveCues` (polyphony <= 3, no identical sound within
120 ms, SFX ducked under the voice) still applies on top, so the per-scene builders can be generous without worrying
about ending up busy.

Scene-change whooshes, the hook's two hits, the countdown rank pops and the end chimes (`sfxPlan.ts` steps 1-4) were
already in place and are untouched.

## Done
- `toddler-savings` — 10 rank-row ticks, 3 Hero phrases, 2 Hero number rolls ($65, $296 is implicit alongside $304's beat — see note), each Label.
- `fsa-intro` — slabs sliding in, 2 Hero phrases, 1 Hero number roll ($7,500), the FSA "bite" landing on "it eats into".
- `hook` — "a year" landing, each "After rent / daycare / tax" line as it appears (the $93,000 / $316 hits themselves stay on `sfxPlan.ts` step 2, untouched).
- `subsidy` — 2 Hero phrases, 1 Hero number roll (16%), the dot-cascade starting, the closing Hero phrase.
- `copay-cap` — the slab rising at scene start, the ceiling-rule drop landing, 2 Hero phrases, 1 Hero number roll (7%).
- `reality-check` — the left figure's two rolls (counts up, then counts down on "Taxes alone take"); "Before tax" / "Taxes alone take" / "After tax" share the same two beats, so each beat gets one tick rather than firing the identical tick twice.
- `reality-waterfall` — the 4 family-fact phrases, the gross/fed/pay/take-home figures (fed, pay and take-home are genuine rolls), the rent/daycare slide-away as one move, the $316 hero roll landing on the floor, the 3 "before X" chips underneath. (`tMedian` is read but never rendered by the scene itself — left as-is, not wired to anything.)
- `income-measure` — both Hero figures land as a tap (both are near-instant, no visible count), the two slab names + the unit caption, the second slab's baseline crossing (one bar land), the closing phrase.

## Queued (quick scan: Hero number count / Label text hits / bar-or-chart hits per scene file)
Each needs the same treatment as above: export a `*Beats()` function next to the component (pure refactor, no value
changes), then a builder in `sceneSfx.ts`. Rough shape from a grep pass — exact beats still need reading each file:

| scene | Hero numbers | Labels | bars/charts |
|---|---|---|---|
| takehome | 0 | 2 | 1 |
| budget | 0 | 3 | 2 |
| cities-dots | 0 | 1 | 2 |
| method | 0 | 2 | 14 |
| countdown-intro / countdown-N (x10) / countdown-tease / -flag / -guess / -halfway | shared `CountdownBeats`/`BridgeStage`/`CountdownWorld` components — rank pop already covered; the bridges (tease/flag/guess/halfway) are plain text beats, not yet wired | | |
| twist | 0 | 0 | 0 |
| home-care | 1 | 0 | 0 |
| home-care-dc | 1 | 0 | 7 |
| toddler | 0 | 5 | 2 |
| houston-rank | 0 | 0 | 1 |
| subsidy | 1 | 0 | 1 |
| copay-cap | 1 | 0 | 1 |
| fsa-vs-credit | 1 | 2 | 3 |
| do-this | 0 | 2 | 1 |
| not-advice | 0 | 1 | 1 |
| verdict | 1 | 2 | 1 |
| income-needed | 1 | 0 | 6 |
| calculator | 1 | 3 | 1 |
| next | 0 | 2 | 0 |
| sources | 0 | 1 | 1 |
| end | 0 | 0 | 0 (brand-chime already covers it) |

## Deliberately silent
- `Detail` lines (the small caption under a Hero/number) — adding a hit there as well as to the Hero it follows 0.2 s
  later would double up on almost every beat in the film; left quiet by design.
- Subtitles — per your instruction.

## Next steps
Work through the queued table top to bottom, same pattern each time; push in a few batches (not one 30-file commit) so
CI (guardrails, voice check, motion, mix-check) catches anything early. Will report back after each CI-green batch, and
flag anything the audit above turns up that is missing for a reason other than SFX (e.g. a beat with no sound family
that fits).
