# Native vertical Shorts (branch shorts-native)

Five Shorts redesigned for 9:16 from scratch (src/shorts/native), the same method as PayRanked-video3 `video-3-shorts`: no 16:9 scene is
scaled or cropped; the voice is cut from the existing clips at pauses (cut.ts, word times in scripts/vo-words.json); word-synced
captions; the film's palette, fonts and lit numerals; pad music ducked under the voice plus kit SFX; closing open-loop line; kit end card.

| Short | Composition stem | Voice |
|---|---|---|
| 1 $316 | PayRanked-Short1-316 | p1-01..p1-05 |
| 2 Houston | PayRanked-Short2-Houston | p1-16, p1-17, p2-06, p3-01 |
| 3 9 of 10 | PayRanked-Short3-9of10 | p1-06, p1-13, p1-10 |
| 4 Earn | PayRanked-Short4-Earn | p3-11 |
| 5 FSA | PayRanked-Short5-FSA | p3-05..p3-09 |

Each has -youtube, -facebook, -instagram (end card per platform). Check timings: `node scripts/shorts_native_check.mjs --tokens`.
Render: Actions > "Shorts (native vertical) render" (input `comps`), output on branch `shorts-native-out`.
Zones: content y 230..1270, captions 1290..1440, source line 1456; x 60..1020.
