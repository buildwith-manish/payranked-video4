# Beat lists (motion pass)

Rule: something visibly NEW (a phrase lighting, a number rolling, an object moving or re-sorting, a camera move) at least every 3 s in every scene. Opacity-only changes and the constant drift (`driftStyle`, 2% over 14 s) do not count.
Times are scene-local seconds from `src/redesign/voice.ts`. Clip starts are exact; times inside a clip are the file's character-share estimate (about +/-0.3 s). **They are not measured word times** (no cues.json exists in this repo; see the final report).
Accent: each scene has ONE accent, the element the eye is sent to (lit, glowing or rolling), and it is the video's green money-left colour wherever the scene has one. Slabs keep the video's fixed meaning fills (rent blue, daycare coral, tax violet-grey, income neutral); those are not accents.

## method (21.5 s) - Washington, DC as the worked family; every number from data/final_table.json (Washington) and the same row's gross = take-home + federal/12 + payroll/12

| t (s) | spoken | what moves |
|---|---|---|
| 0.1 | "Income:" | Income slab rises from the floor (spring), $ roll runs 0 -> $7,752 a month beside it |
| 2.0 | "a kid under 6" | Family mark (2 large + 2 small dots) pops in on top of the slab, riding its top edge |
| 2.9 | "Census data" | Income slab takes a light sweep (glow bump); label lights |
| 3.6 | "scaled to this year" | Ruler: four scale ticks ($2,000 to $8,000) slide in from the floor up, 0.4 s apart |
| 5.0 | "Rent:" | Rent slab slides on from the right to its column; $2,168 rolls |
| 6.1 | "metro median" | (nothing new needed: 1.9 s gap) |
| 7.0 | "Daycare:" | Daycare slab slides on from the right and stacks on the rent slab; $4,474 rolls |
| 9.3 | "center care" | A dashed gap grows between the stack top and the income top (what is left before tax); $1,110 rolls |
| 10.1 | "Labor Department" | Daycare slab and label light |
| 11.6 | "adjusted for inflation" | Camera push-in on the stack (spring, scale 1 -> 1.07) |
| 13.0 | "Every money-left" | Top layer of the income slab turns violet-grey (tax) |
| 14.7 | "federal income" | Federal layer peels off the top and flies left (spring), clear of the title |
| 15.4 | "and payroll" | Payroll layer peels off the same way; income slab is now take-home; "Tax $793" tag |
| 15.6 | (the gap closes) | Gap shrinks to the green sliver; the hero $316 rolls in (the accent), settle |
| 18.0 | "No state tax" | Chip "State tax: none" slides up |
| 18.7 | "no health insurance" | Chip "Health insurance: none" slides up |
| 19.6 | "This is an order" | Stage slides left; ten money-left bars slide in, in table order |
| 20.1 | "not a budget" | The ten bars re-sort into rank order, least left first (Washington $316 on top); closing caption |

Longest planned gap between beats: 2.3 s (9.3 -> 11.6 has beats at 10.1 in between).

## income-needed (40.1 s) - ten columns, worst to best; numbers from data/income_needed.json (checked against final_table.json)

The first city is spoken at 14.2 s, so the first 14 s are the idea itself, built on Washington's column (rent + daycare x 12 x 2 = the income needed, checked in code to within $200).

| t (s) | spoken | what moves |
|---|---|---|
| 0.1 | "Here's what" | Title rises |
| 1.8 | "you'd need to earn" | Ten ghost stubs rise on the baseline, 0.45 s apart (to 5.9 s) |
| 4.8 | "rent plus daycare" | Rent slab slides on at Washington's column, daycare slab slides on and stacks (0.9 s later); $2,168 and $4,474 labels |
| 7.7 | "half your paycheck" | The upper half of the column rises (the other half), a divider line and "Rent plus daycare is half"; caption "Half is our assumption" slides in from the left |
| 10.5 | "every city" | A wave runs across the ten stubs, each lifts and settles, 0.18 s apart |
| 12.2 | "worst to best" | Demo labels slide out; a pointer arrives under Washington |
| 14.2 | "Washington $159,400" | Slabs merge into the neutral column (lit), number rolls |
| each city, 2.1 to 3.1 s apart | "<city> $<value>" | Pointer slides to the city (0.15 s early), its column rises, number rolls and settles, column lit while it is the active city |
| city + 0.9 s and + 1.3 s | | A step line draws from the previous column's top across, then drops to the new top |
| 37.3 | "Houston $80,000" | Same, then everything else dims and Houston stays lit |

Longest planned gap: 2.9 s, between Atlanta and Dallas cues, with the step line drawing inside it.

## twist (27.9 s) - rows re-sort daycare order -> money-left order -> back -> forward

| t (s) | spoken | what moves |
|---|---|---|
| 0.3 | (rows appear) | Ten rows rise 0.08 s apart; values roll up with the bars |
| 0.1 | "Washington is worst" | Washington lit; caption |
| 3.8 | "But Houston" | Houston lit; rank chip "10th" appears beside slot 10 |
| 4.7 | "cheapest daycare" | (hold; 1.9 s) |
| 6.6 | "yet 5th worst" | Rows re-sort with springs, bars morph coral -> green; the chip slides from slot 10 to slot 5 and reads "5th" |
| 8.9 | "Incomes for young families" | A thin take-home rail grows under every row, 0.12 s apart |
| 11.6 | "lowest here" | Houston's rail lights; "take-home $4,571" rolls (the lowest of the ten, checked in code) |
| 12.4 | "And Los Angeles" | Los Angeles lit |
| 13.6 | "3rd most expensive" | Chip "3rd" appears at slot 3 |
| 15.7 | "only 6th worst" | Chip slides from slot 3 to slot 6 and reads "6th" |
| 16.9 | "because incomes run higher" | Los Angeles' rail lights; "take-home $6,007" rolls |
| 18.7 | "The priciest" | Rows re-sort back to daycare order (green -> coral), Washington lit |
| 20.5 | "isn't always where it hurts most" | Camera push-in (spring, 4 %) |
| 22.1 | "The cheapest" | Houston lit at the bottom |
| 23.5 | | Camera eases back out |
| 25.0 | "Check what's left" | Rows re-sort forward to money-left order again; Houston lit |

Longest planned gap: 2.6 s (22.1 -> 25.0 has the 23.5 camera beat inside).
