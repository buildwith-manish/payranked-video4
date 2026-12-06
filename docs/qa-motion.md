# The QA "Motion" step: what it actually reports

Measured in Actions (`finish-checks.yml`, branch `finish`, run 47661143871), same command the reusable QA gate runs:

```
node kit/scripts/kit_motion_audit.mjs --comp PayRanked-Video4 --entry src/index.ts --fps 5 --scale 0.15 --min-static 2
```

## It is not a runtime failure

The audit completed on 2 537 samples in about seven minutes. It exits 1 because it found stretches where nothing on screen
changes. The QA job's steps use `if: !cancelled()`, so a failing Motion step does not stop the job — Layout lint and the
Loudness gate still run afterwards. That is why the loudness hang was the visible symptom on `6cbb5b7` while Motion had
already failed earlier in the same job.

## It is not a threshold problem either

The gate calls a frame pair static when the mean difference is `<= 0.15/255` **and** fewer than 0.1 % of pixels changed.
That is a fair definition of "nothing moved". Our own `scripts/redesign_motion_diff.py` reported 0 of 41 scenes flagged
because it samples every 0.5 s and only counts a pixel when it changes by more than 24/255 — it catches *big* changes and
is blind to a slow drift, so it under-measured. The kit's number stands.

## The seven stretches (> 2 s), mapped to scenes

| # | absolute | length | scene | scene-local | peak mean diff | peak changed |
|---|---|---|---|---|---|---|
| 1 | 2:14.00-2:16.20 | 2.20 s | `countdown-6` | 5.20-7.40 | 0.002 | 0.000 % |
| 2 | 3:25.40-3:27.80 | 2.40 s | `countdown-flag` | 4.00-6.40 | 0.016 | 0.062 % |
| 3 | 4:27.80-4:30.00 | 2.20 s | `reality-waterfall` | 12.80-15.00 | 0.029 | 0.058 % |
| 4 | 4:57.80-5:00.00 | 2.20 s | `income-measure` | 12.30-14.50 | 0.016 | 0.088 % |
| 5 | 7:41.20-7:43.40 | 2.20 s | `income-needed` | 27.50-29.70 | 0.091 | 0.077 % |
| 6 | 7:50.60-7:53.20 | 2.60 s | `income-needed` | 36.90-39.50 | 0.084 | 0.047 % |
| 7 | 8:24.60-8:27.20 | 2.60 s | `end` | 2.30-4.90 | 0.037 | 0.000 % |

Six scenes. The first is a fully static board (`0.000 %` of pixels changed at all); the end card is static by construction.

## What will fix it (Phase 2, item 10)

Add real motion inside each window — the thing it is already saying, not decoration:

- `countdown-6`, `countdown-flag`: the slab the line is about keeps a slow breathe (light sweep or a 0.4 % scale push) and
  the other slabs settle back; one moving element at a time, 40-80 ms stagger.
- `reality-waterfall`, `income-measure`: the waterline / ranking keeps a slow push while the caption is spoken.
- `income-needed` (two windows): the target line breathes and the gap marker travels; that scene is 40 s long and carries
  two of the three longest stretches.
- `end`: the wordmark's light travels once per line, or a very slow 0.5 % push on the whole card.

Nothing here loosens `--min-static`. After the fixes the same command must report `0 static stretch(es)`.
