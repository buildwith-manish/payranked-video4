# Shorts plan (native 1080x1920)

Problem: the current shorts are the 1920x1080 film squeezed into vertical. `.github/workflows/shorts.yml` only lists placeholder comps (`My-Short-1`, `My-Short-2`) and `src/Root.tsx` registers no short at all.

Model: PayRanked-video3, branch `video-3-shorts` (`src/video3shorts/`, `docs/video3-shorts-rules.md`). Same rules apply here.

## Rules (carried over, adapted)
- Every short is a NATIVE 1080x1920 build. Never scale, crop or import a landscape scene. Reuse only data, tokens (`src/redesign/tokens.ts`) and small primitives (`HeroNumeral`, `KLine`, `SourceCard`, `FamilyMark`).
- New code only in `src/shorts/`. Allowed edits elsewhere: additive `<Composition>` lines in `src/Root.tsx`, and `shorts.yml` comps list.
- Safe zone: x 60..1020, y 220..1500. Labels >= 40 px, hero numbers >= 140 px.
- 30 to 45 s, hard max 55 s. First 1.5 s: strongest visual plus hook line. A new move every 2 to 3 s. One idea per short, ending on an open loop the long video closes.
- Last 2.5 s: "Full video" end card with the long video's chapter timestamp. Last frame loops into the first (`loop.config.json` already checks this).
- Source line on screen for every derived number.
- No new recording: cut the existing clips (`public/voiceover/clips_wav`) at word boundaries with a 0.1 s fade per join, using `src/redesign/voice.words.json`. Captions word-synced in the bottom third above y 1500.
- No `<Freeze>` (use the hold helper). Run `npm run typecheck`; renders and stills only in CI.

## Five shorts (line ids from scripts/lines.csv)
1. Hook: $93,000 earned, $316 left, rent vs daycare. p1-01 to p1-05 (+ p1-06 after re-record). Open loop: "which city leaves the most?"
2. Daycare costs twice the rent in DC, but Miami breaks the rule. p1-04, p1-10, p1-13.
3. Houston twist: cheapest daycare, 5th worst left. p1-16, p1-17, p1-19, p2-06 (first half).
4. DC from paycheck to $316: tax, rent, daycare, left. p2-05, p2-08 to p2-11.
5. FSA vs credit, the $626. p3-05 to p3-08.
Layout notes per scene are in `docs/redesign/vertical-notes.md`.

## Build order
1. Re-record p1-06 first (it feeds short 1 and the long video).
2. Shell: voice cut, captions, end card, audio (copy the video3shorts helpers, retime for this project's clock).
3. Short 1, push, check frames in CI; then 2 to 5, one at a time.
4. Replace the placeholder comps in `shorts.yml` with `Video4-Short1` to `Video4-Short5`.

Not verified: anything visual. The `kit/` submodule is private, so nothing here was typechecked.
