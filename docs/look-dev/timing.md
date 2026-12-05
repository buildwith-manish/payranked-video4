# Hook scene word timing (look-dev)

Scene `hook`: 9.7 s, 60 fps (582 frames). Lines p1-01 (5.84 s) and p1-02 (3.26 s). `audio.voiceover.onset` 0.1 s, `gap` 0, so
p1-01 starts at 0.100 s and p1-02 starts at 0.1 + 5.84 = **5.940 s** (matches the brief's "about 5.94 s").

## How it was found
- No `cues.json`, no `words` file and no Whisper output exist in the repo, so there were no existing cues.
- **Measured:** `ffmpeg silencedetect` (-30 dB and -35 dB, min 0.06 s) plus a 20 ms RMS envelope of each WAV (python `wave`).
  Pauses and phrase edges are measured to about +/-0.03 s.
- **Estimated:** word positions inside a sentence (the "$93,000" and "$316" hits, and the key words rent / daycare / tax).
  The TTS clips have no gaps between those words, so they are placed by syllable count between the measured pauses and checked
  against small energy dips (a closure or word boundary). Treat every estimated time as +/-0.25 s.
- Whisper was not run. It needs a CI job with a model download; say if you want it and the stills will be re-timed.

## Table (scene seconds; clip time + clip start)

| Moment | Scene time | Frame @60 | Status | Basis |
|---|---|---|---|---|
| First voiced sound, p1-01 | 0.14 s | 8 | measured | clip 0.04 s + 0.1 |
| Still "0.1 s" (onset) | 0.10 s | 6 | n/a | scene onset |
| "$93,000" starts ("ninety") | ~1.40 s | 84 | estimated | syllables, dip at clip 1.70 s |
| **"$93,000" hit** (number complete) | **~2.40 s** | 144 | **estimated** | between "about" and the sentence pause |
| End of sentence 1 ("a year") | 2.92 s | 175 | measured | silence starts clip 2.82 s |
| "They have" starts | 3.38 s | 203 | measured | silence ends clip 3.28 s |
| "$316" starts | ~3.70 s | 222 | estimated | syllables |
| **"$316" hit** (number complete) | **~4.95 s** | 297 | **estimated** | dip at clip 4.38 s then 5.14 s |
| End of p1-01 voice | ~5.55 s | 333 | measured | silence from clip 5.43-5.62 s |
| "After rent." phrase | 5.98 - 6.81 s | 359 - 409 | measured | p1-02 clip 0.04 - 0.875 s |
| "rent" onset | ~6.55 s | 393 | estimated | energy dip at clip 0.60 s |
| "After daycare." phrase | 7.01 - 7.97 s | 421 - 478 | measured | clip 1.07 - 2.03 s |
| "daycare" onset | ~7.35 s | 441 | estimated | dip at clip 1.30-1.40 s |
| "After tax." phrase | 8.22 - 9.03 s | 493 - 542 | measured | clip 2.277 - 3.10 s |
| "tax" onset | ~8.52 s | 511 | estimated | dip at clip 2.51-2.58 s |
| **End of "After tax"** | **9.03 s** | 542 | **measured** | voiced to clip 3.10 s |
| Final frame | 9.683 s | 581 | n/a | frame 581 of 582 |

Stills use: 0.1 s (frame 6), "$93,000" hit (144), "$316" hit (297), end of "After tax" (542), final (581).
