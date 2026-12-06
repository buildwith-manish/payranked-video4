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

## cities-dots (18.8 s) - ten cities as slab pairs, the one that breaks the rule gets the camera

| t (s) | spoken | what moves |
|---|---|---|
| 0.7 | (open) | Whole row already in frame: the camera opens wide on all ten pairs, then creeps 4 % closer over 9 s |
| 2.0 | "10 US cities" | The ten pairs rise 0.11 s apart, left to right |
| 3.35 | "In 9 of them" | Caption "9 of 10" rises; each rent slab turns blue in turn |
| 4.41 | "daycare costs more than rent" | The daycare slab of every city crosses its rent slab (heights already show it; the caption lands) |
| 6.67 | "Only one city" | Camera springs onto Miami (1.3 s); far-away city names step aside |
| 8.78 | "Two more flip" | Caption hands over to "Two more flip once you look at what's left" |
| 12.38 | "Stick around" | Camera pulls back off Miami (1.6 s) |
| 15.54 | "I built a free calculator" | Closing caption rises at the foot |

Names are set on three staggered rows so none collide at any camera distance.

## income-measure (15.1 s) - the same family measured against all renters instead

| t (s) | spoken | what moves |
|---|---|---|
| 0.3 | (open) | The green slab grows out of the baseline; the number rolls up to $316 |
| 1.11 | "swap the income measure" | The label "Families with young kids" slides left out, "All renters in the area" slides in from the right |
| 2.76 | "use the area" | First measure struck: the slab falls back to the baseline and the number rolls $316 -> $0 |
| 5.68 | (before "goes negative") | Second measure: the slab descends below the baseline and the number rolls through zero |
| 7.58 | "goes negative" | The negative slab colours; the arrow and "a month, after tax" land |
| 9.08 | "about -$129" | A dashed ghost of the family-measure bar slides in beside it, labelled "$316 on the family measure": the loss is legible |
| 11.36 | "Treat every number" | Closing caption rises |

## do-this (11.3 s) - three cases as plates, each answer slides out from under its plate

| t (s) | spoken | what moves |
|---|---|---|
| 0.01 | "No FSA" | Case plate 1 slides in from the left |
| 1.34 | "Take the credit" | The answer slides out under plate 1; its green rule grows beside it |
| 2.39 | "FSA available" | Case plate 2 slides in |
| 5.86 | "still saves you payroll tax" | Answer 2 slides out; rule 1 hands over |
| 7.84 | "Otherwise" | Case plate 3 slides in |
| 9.69 | "ask a tax pro" | Answer 3 slides out |

## home-care (18.6 s) - center vs home care per city, Los Angeles the one that costs more

| t (s) | spoken | what moves |
|---|---|---|
| 0.5 | "home care" | The ten rows arrive 0.16 s apart, bars growing with them |
| 1.5 | "a center" | The second bar of each pair (center) grows in |
| 13.5 | "Los Angeles" | The last row lights; its pair is the only one that turns coral (home care costs more) |
| 14.3 | "home care costs $122 more" | Closing line rises; the legend has moved under the title so nothing collides |
| 15.5 | (after the callout) | The rest of the board steps back: every other pair shortens 16 % (spring, 1.3 s) |
| 17.4 | | A second, smaller step back (10 %) so the last seconds still move |

## next (13.1 s) - the series: four slabs merge into one combined ranking

| t (s) | spoken | what moves |
|---|---|---|
| 0.03 | "This is part" | Title; the mark |
| 1.73 | "Next: what your salary really buys" | Four dashed slots slide in one at a time (0.7 s apart), outlining the combined bar before it exists |
| 5.78 | "rent," | The rent slab slides into slot 1 |
| 6.30 | "daycare," | Daycare slab into slot 2 |
| 6.92 | "state tax" | State tax slab into slot 3 |
| 7.96 | "everything this video left out" | The neutral slab into slot 4 |
| 9.58 | "one combined" | The gaps close (spring, 0.9 s) and the four slabs read as one bar; "One combined ranking" |
| 11.12 | "Subscribe" | Closing line |

## countdown-intro (13.3 s) - the ten rows as a stack, the questions over them

| t (s) | spoken | what moves |
|---|---|---|
| 0.34 | "Which city leaves the least" | Question 1 lands (slide + fade) |
| 3.17 | "Which leaves the most" | Question 2 hands over |
| 4.57 | "Miami is the one city" | Miami caption; the camera looks down the stack |
| 5.90 | (same sentence) | The real figure rolls in under the caption: 0 -> 84 %, "of Miami rent, on daycare" (data/final_table.json) |
| 7.20 | | A rule draws under that number; the Miami row lifts (countdown stage lift) |
| 8.52 | "Two cities on this list" | Caption hands over |
| 11.97 | "Keep watching" | Closing caption |

## countdown city family (countdown-10 ... countdown-1) - one city per scene, five callouts

Every city scene keeps its beat list from the Act 3 build (hero roll, leader line, slab labels). Added in this pass, so no sentence leaves the frame still:

- Each callout also lifts that city's daycare slab (spring up 1.2 s, back down) and sends a band of light across the big number, then the number re-settles 3.5 %.
- Two tail beats after the last callout (+2.3 s and +4.8 s) repeat the lift and the light pass, so a long closing sentence is never a still frame.
- Callout times (measured): countdown-5 1.93 / 6.48 / 10.54; countdown-4 4.35; countdown-3 1.76 / 3.64 / 8.58; countdown-2 1.61; countdown-1 2.37 / 7.82.

## countdown-flag (11.2 s) - five cities show negative federal tax

| t (s) | spoken | what moves |
|---|---|---|
| 0.04 | "One honest flag" | Panel rises |
| 1.50 | "in five of these cities" | The five cities arrive 0.12 s apart |
| 3.05 | (same sentence) | A magnitude bar fills under each city, 0.14 s apart (length = the size of the hole, from data/final_table.json) |
| 5.22 | "That's not an error" | "Not an error:" arrives |
| 6.32 | "the child tax credit" | The credit ripples back along the bars: each bar pulls back 62 % and the row shifts 14 px, then returns, 0.55 s apart |

## Part 11 reworks - the four scenes still flagged

These four were reworked earlier in the session but the source was reverted by the workspace rollback, so they are re-derived here from their measured phrase times and rebuilt with a visible object move on every beat.

### reality-waterfall (23.0 s) - the family facts land while the gross column stands

| t (s) | spoken | what moves |
|---|---|---|
| 0.03 | "Same family" | The gross column rises out of the baseline (spring, 1.0 s) |
| 1.19 | "DC." | Fact plate 1 "Washington, DC" slides in from the left, top row |
| 2.10 | "Married" | Fact plate 2 "married" slides in beside it |
| 2.72 | "two kids" | Fact plate 3 "two kids" slides in |
| 3.50 | "standard 2026 rules" | Fact plate 4 "2026 tax rules"; the row hands over and slides up away as the taxes start |
| 5.37 | "Federal tax" | Federal slab peels out to the right; its amount label follows |
| 7.60 | "Payroll tax" | Payroll slab peels out to the right (slightly less far) |
| 9.90 | "Take-home" | Take-home bracket appears on the left, number rolls 0 -> $6,9xx |
| 15.10 | "After rent and daycare" | Rent slides left, daycare slides right, taxes fade; the hero $316 rolls and its sliver is all that is left lit |
| 17.50 | "Before health insurance" | Overlay line 1 |
| 19.20 | "Before food" | Overlay line 2 |
| 20.90 | "Before transport" | Overlay line 3 |

### toddler (17.3 s) - infant tags, then the swap, then ten cities

| t (s) | spoken | what moves |
|---|---|---|
| 0.3 | (open) | Both columns rise |
| 0.95 | "assumes an infant" | An "infant" tag slides onto each daycare slab |
| 2.17 | "four-year-old" | A second tag "and a four-year-old" slides under each city name |
| 2.91 | "What if it's a toddler" | Fast hand-over: "infant" out (up), "toddler" in (from below) on both slabs |
| 4.17 | "instead of an infant" | The swap starts here rather than on the next sentence: daycare slab shrinks, green sliver grows, column top stays put |
| 5.21 | "Washington jumps" | Washington's hero rolls $316 -> $516 and settles |
| 7.00 | (same sentence) | A "+$200 a month" bracket draws over Washington's green sliver |
| 8.70 | | Both heroes re-land: 3 % scale pop plus a light pass, so the long sentence still moves |
| 10.11 | "New York:" | New York swaps the same way; hero rolls $875 -> $990 |
| 12.30 | | Ten city markers pop in a row under the columns, 0.06 s apart (data/toddler_change.json) |
| 13.60 | | A "+$115 a month" bracket draws over New York's sliver |
| 14.37 | "Every single city" | Closing line |

### toddler-savings (21.0 s) - rows that dip when named, then the compare rail

| t (s) | spoken | what moves |
|---|---|---|
| 0.5 | "But here's the part" | Ten rows appear 0.12 s apart, bars morph 0 -> value |
| 2.0 | "Houston actually" | Houston lit; caption "the smallest saving of the 10" |
| 10.42 | "while Chicago" | Chicago's bar dips 25 % and grows back (spring out, spring back) while its number follows |
| 13.16 | "and Phoenix" | Phoenix's bar does the same |
| 17.20 | "Houston drops from 5th-worst" | A compare rail draws across the rows from Houston's bar end to Phoenix's bar end, labelled "$65 to $304 a month" |
| 18.99 | "its own number went up" | Caption hands over to "5th worst to 3rd worst"; the rail leaves |

### twist (27.9 s) - the two rank chips, made into objects

| t (s) | spoken | what moves |
|---|---|---|
| 0.04 | "Washington is worst" | Rows appear, bars grow 0.08 s apart; Washington lit |
| 3.34 | "But Houston" | Houston lit; a rank pill "10th" lands on its row |
| 6.79 | "yet 5th worst" | All rows re-sort to money-left order (springs); Houston's pill travels 10 -> 5 |
| 9.54 | "Incomes for young families" | A take-home rail grows under every row, 0.12 s apart |
| 11.60 | "lowest here" | Houston's rail lights; "take-home $4,571" rolls |
| 12.61 | "And Los Angeles" | Los Angeles lit |
| 13.79 | "3rd most expensive" | A second rank pill "3rd" lands on Los Angeles' row, and that row's bar lifts 45 % (an emphasis, spring up and back) |
| 15.63 | "only 6th worst" | The pill travels 3 -> 6 along a dotted track that draws behind it |
| 16.94 | "because incomes run higher" | Los Angeles' rail lights; "take-home $6,007" rolls |
| 18.62 | "The priciest" | Rows re-sort back to daycare order; camera push-in 4 % |
| 21.91 | "The cheapest" | Houston lit at the bottom; camera eases out |
| 24.78 | "Check what's left" | Rows re-sort forward to money-left order again |
