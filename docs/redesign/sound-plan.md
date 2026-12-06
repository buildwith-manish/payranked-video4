# Sound plan (cue sheet only; not wired)

**Status.** The cue sheet is delivered as `sound-cues.csv` (absolute seconds on the composition timeline). **Nothing is wired into the render and the voiceover is untouched.**

**Why not wired.** The kit's cue tooling (`kit/docs/cues.md`: `cues.json` from the Whisper notebook, `eventCues`, `CueTrack`) needs word-accurate cues, and this repo has no `cues.json`. All phrase times here are ESTIMATED from character share inside each locked clip, as in `src/redesign/voice.ts` (about +/-0.3 s). Hitting a landing sound 0.3 s off the spoken number would sound wrong, so wiring should wait for measured cues. I could not render or listen in this environment, so no mix has been heard.

## Cue vocabulary (kit generated SFX; names as in `kit/docs/kit-audio-cues.txt`)
- **Pull-through** (scene boundary, 0.25 s before the next scene starts): `whoosh-soft`, gain about -14 dB. Airy, short.
- **Number roll** (from the spoken figure, about 0.9 s): `number-tick` variants, about -22 dB, one tick per value change, the kit drops duplicates within 120 ms.
- **Landing** (end of the roll, the "settle"): `impact-soft`, about -10 dB, a low hit; one per landing, never stacked (`minSpacing` 0.12 s).
- No sound on dim, ghost or re-sort moves, so the cue count stays low: `sound-cues.csv` is generated from every dollar, percent and "million" figure in the locked lines.

## Mix
- Voice is the reference. Music loop (kit fetch script, `kit/scripts/kit_assets_fetch.mjs`) ducks 6 to 8 dB under the voice with a slow release; no music under the 3 s `not-advice` plate.
- Targets: -14 LUFS integrated, -1 dBTP, checked by `kit/scripts/kit_loudness.mjs` (the loudness gate).
- Pan centre for everything; SFX stay below the voice.

## Next step to wire it
1. Produce `scripts/cues.json` from the Whisper notebook; `npm run kit:cues-check`, then `kit:cues-import`.
2. Replace the estimated `said()` times with measured ones, then regenerate `sound-cues.csv`.
3. Build `eventCues` from the CSV rows (kinds map: pull-through to `scene`, landing to `land`), add `CueTrack`, add the music loop, run the loudness gate.
