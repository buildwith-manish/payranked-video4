# Design decisions (Phase 1)

One decision per row, where it is enforced, and what it means for a scene that wants to do something else.

## 4. Hook direction: the shipped hybrid

**Decision: keep the hybrid — the lit slabs world (C's material and depth), one lit numeral as the hero (B's typographic
focus), and the green sliver as A's honest remainder. Fix the label sizes. Keep `$316` landing on the spoken word.**

Reason, from `docs/look-dev/README.md` and the look-dev contact sheets:

- A (column world) and C (miniature world) both show `$316` from the first frame, before the voice says it (~4.95 s in the
  look-dev timing). That is the one thing the hook cannot do: the number is the payoff of "after rent, after daycare, after tax".
- B (typographic film) has the right reveal order and the cleanest reading but shows no bands at all, so "where the month
  went" is missing — the second half of the hook has nothing to point at.
- The hybrid keeps B's order (the `$93,000` first, the bands next, `$316` last, on `T.hit316 = 4.95 s`) and C's material for
  the bands. Its known weakness is small labels, which is a type-size fix, not a reason to change direction.
- All three fail a 9:16 centre crop, so the vertical cut builds its own layout (Phase 4) — the direction does not change that.

## 6. Grade: `finish: 'light'`, one value, every scene

**Decision: `FINISH = 'light'` in `src/Root.tsx`, passed to the sequence.** The project's look is `graphite`, whose preset maps
to `finish: 'off'`; that is a kit default for paper-like looks, not a decision about this film. The navy gradient bands
without the grade's dither, so the grade is now stated where the film is assembled instead of inherited by accident. `off`
still means off — the sequence no longer falls back to `'light'` behind a caller's back.

## 7. One transition family, one camera move, one light, one type system

| Axis | Decision | Where it is enforced | State |
|---|---|---|---|
| Transitions | one family: the 0.5 s dissolve the sequence lays out between every scene (`SEQUENCE_OPTIONS.transitionDuration`), spring-driven (`iosSpring` on `duration * 0.6`) | `src/Root.tsx`, `RedesignSequence.tsx` | holds — every scene uses the layout's own dissolve |
| Camera | at most one camera move per scene | per scene: `driftStyle` (a 2 % push) or an explicit 3D camera spring, never both | **not yet audited** — Phase 2 item 10 checks this scene by scene |
| Light | one key light: `lookOf(theme).lightDir` → `w.lit` (gradient angle) and `w.cast` (shadow/extrusion direction). No scene may set its own direction | `tokens.ts` `makeWorld` | holds — no scene reads a raw angle |
| Type | one type system: `w.ts` (kit `scaleStyle` + `iosTracking`) and now `HeroNumeral` for every hero figure | `lookdev/shared.tsx`, `HeroNumeral.tsx` | holds; migration to the kit text components is in progress (`docs/text-migration.md`) |
| Colour | fixed meanings: rent blue, daycare coral, tax violet-grey, money left green; a loss needs a sign or an arrow | `lookdev/palette.ts` | holds — measured by the kit contrast check on sampled frames |
| Accent | one accent per scene | per scene, documented in `docs/redesign/beats.md` | holds by construction; not mechanically checked |

## 5. Hero numerals: one component, `flat` as the fallback

`src/redesign/HeroNumeral.tsx` — the kit's `NumberText` (odometer, tabular figures, motion blur) wrapped in the video's
material: a body lit by `w.lit`, an extrusion thrown twice along `w.cast`, one soft specular clipped to the glyphs, and the
landing sweep while `settle` runs. `flat` renders the same numeral with no body, so a scene that must ship early can be
swapped later by removing one prop.

Proven on `hook` (both numerals) and `takehome` (the one roll in the film that is over in 1.1 s) — stills below.

## Guardrails added in Phase 0

- `scripts/redesign_check.mjs`: registry ↔ project ↔ lines ↔ voice fit.
- Merged timeline **507.300 s is authoritative** (what plays, and what the soundtrack is built to). 527.300 s is the **scene
  sum**, before the 40 × 0.5 s overlaps — labelled that way everywhere.
