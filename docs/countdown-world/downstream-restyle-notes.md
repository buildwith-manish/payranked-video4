# Downstream restyle & continuity notes — `twist`, `home-care-dc`, `houston-rank`

**Status: PROPOSAL ONLY — awaiting separate user approval.** All three remain on `OWNED` in `src/redesign/registry.ts`; none
of their files (`src/redesign/scenes/{Twist,HomeCareDc,HoustonRank}.tsx`, `src/redesign/rows.tsx`) is changed in Phase B.
`COUNTDOWN_WORLD` still defaults to `false`. Numbers below are read directly from `data/final_table.json`,
`data/twist_ranks.json`, `data/toddler_ranks.json`, `data/toddler_money_left.json` and measured `src/redesign/voice.words.json`
via the same `said()` anchor interpolation used at runtime (`audio.voiceover.onset = 0.10 s`).

Shared grammar once approved (same rules as `src/redesign/countdown/`):
- One `Backdrop` + `PayRanked` brand; direct-on-navy captions (no black label cards); coral = daycare price, blue = rent,
  violet-grey = net tax, **green = money left after tax** (single accent); neutral hairline = take-home reference.
- At most one glass panel (`card` or matte) if a rail panel is used; **no `backdrop-filter` under an `opacity < 1` or filtered
  ancestor**; replace `Twist`'s gradient `chipPad` pills with direct bold tabular tags (or at most one matte `DeltaTag`).
- Explicit **px `lineHeight`** on every rolling/large numeral (`LitRollNumber` / kit roll primitives with `data-qa-ignore` on
  stacked drum layers); `≤ +3.5%` landing pulse + one sweep; `data-safe` zones + `data-qa-role` within `hero 1 / secondary 3 /
  rail 1 / footer 1 / textBlocks 6 / effects 2`.
- One camera family per scene (calm `sampleCamera` push `≤ 1.03`, `rotate = 0`; no `scale(...)` wrapper fighting `driftStyle`).
- Build-time assertions against the JSON tables (never hardcode rounded ratios that can drift), plus plan-driven stills,
  `heroink` / `herodom` where a hero numeral is used, safe-area / contrast / layout-lint in CI.

---

## 1. `twist` — `227.60 → 255.50 s` (27.9 s; `prev = countdown-1`, `next = reality-waterfall`)

### Measured VO anchors (scene-local s)
| Cue | Local s | Spoken phrase |
|---|---:|---|
| `tWash` | `0.14` | `"Washington is worst on both lists — no surprise there."` |
| `tHou` | `3.44` | `"But Houston:"` |
| `tCheap` | `4.65` | `"cheapest daycare of all 10,"` |
| `tSort` | `6.50` | `"yet 5th worst on money left."` |
| `tWhy` | `8.84` | `"Why?"` |
| `tInc` | `9.64` | `"Incomes for young families"` |
| `tLow` | `11.64` | `"are also the lowest here."` |
| `tLA` | `12.71` | `"And Los Angeles:"` |
| `t3` | `13.89` | `"3rd most expensive daycare,"` |
| `t6` | `15.73` | `"but only 6th worst"` |
| `tHigh` | `17.04` | `"— because incomes run higher."` |
| `tPri` | `18.73` | `"The priciest daycare isn't always where it hurts most."` |
| `tChe` | `22.01` | `"The cheapest isn't automatically the easiest."` |
| `tCheck` | `24.89` | `"Check what's left"` |
| `tPriceTag` | `26.26` | `"— not the price tag."` |

### What breaks continuity today
- `#1 Washington` finishes its handoff at `224.42 → 225.47 s`; by `227.60 s` all ten green remainder bars sit landed in the
  right-hand rail on **`left / $1,965`**, `#10 Atlanta ($1,965)` at top → `#1 Washington ($316)` at bottom.
- `Twist.tsx` dissolves in over `countdown-1` (`227.60–228.10 s`) with a **different** centred table (`barX = W·0.31`,
  `barMax = W·0.43`, `pt = H·0.065`) already sorted by **daycare price** (`daycare / $4,474`), so every row jumps position,
  colour and scale on the cut. Its closing `scale(1 + 0.04 * push)` also sits outside `driftStyle` (two transform layers).

### Exact restyle & continuity plan (do not implement until approved)
1. **Entry (`0.00–3.40 s`, `tWash`) — start from the landed world rail.** Reuse `stageLayout(w, COUNTDOWN_CITIES)` row order
   and track geometry (or hold `CountdownWorld`'s landed rail beneath the `0.5 s` dissolve and match `lay.rail` boxes 1:1).
   Spotlight `#1 Washington` (`$316`, care price `#1`, left rank `#1`); callout: *"Washington: priciest care · least left"*.
   No re-sort before the VO introduces a second list.
2. **`tHou 3.44 → tCheap 4.65 s` — introduce the price list as a re-key of the SAME ten rows.** Spring rows to care-price
   order (`rankA`: DC 1, NY 2, LA 3, PHX 4, CHI 5, PHI 6, ATL 7, DAL 8, MIA 9, HOU 10; stagger `≤ 0.05 s`, `response 0.9 s`)
   while each row's filled bar cross-morphs **green remainder → coral daycare** on an explicitly labelled scale change
   (`cap-a`: *"Daycare a month · priciest first · max $4,474"*). Keep a faint green footprint at `left / $1,965` length during
   the transition so the scale change is visible rather than a silent bar-length swap. Highlight `#10 care · Houston $1,784`.
3. **`tSort 6.50 s` — `"yet 5th worst on money left"`.** Re-sort back to money-left order (`rankB`) and return fill to green
   on `left / $1,965`; Houston's direct rank tag walks `10th care → 5th left` along its row path (no gradient pill).
4. **`tWhy 8.84 / tInc 9.64 / tLow 11.64 s` — take-home explains Houston.** Draw one thin neutral take-home hairline under
   each row (`takehome_monthly / $6,958`), then roll **`take-home $4,571`** on Houston (lowest of all 10) — the same fact as
   `#5`'s take-home notch and `countdown-halfway`. Do **not** claim LA has the highest take-home: exact take-home order is
   **DC `$6,958` > LA `$6,007` > PHX `$5,743` > ATL `$5,725` > NY `$5,640` > DAL `$5,497` > MIA `$5,472` > PHI `$5,140` >
   CHI `$5,138` > HOU `$4,571`**.
5. **`tLA 12.71 / t3 13.89 / t6 15.73 / tHigh 17.04 s` — LA higher pay rescues its rank.** Lift LA's coral price footprint on
   `t3` (`3rd priciest · $2,444`), walk its direct tag `3rd care → 6th left` down a dashed vertical guide on `t6`, and roll
   **`take-home $6,007`** (2nd highest, behind DC) on `tHigh` — matching `#6`'s higher-pay caption.
6. **Closing (`tPri 18.73`, `tChe 22.01`, `tCheck 24.89 → tPriceTag 26.26 s`) — end on ONE dollar system.** Keep rows in
   money-left order; fade coral bars down to compact **care-price rank ticks** beside each city label (`care #10` on HOU,
   `care #3` on LA, `care #1` on DC) instead of re-sorting the whole table away from green and back a second time. One calm
   `≤ 1.03` push on `"Check what's left — not the price tag"`; callout reads *"Check what's left — not the price tag"*;
   hand off to `reality-waterfall` (`255.00 s` overlap start) at exact rest.
7. **Assertions**: `twist.items[i].ranks === [c.priceRank, c.rank]` for all 10; `Houston takehome_monthly === min` (`$4,571`);
   `LA takehome_monthly === 6007`; `max(left) === 1965`; `max(daycare) === 4474`.

---

## 2. `home-care-dc` — `318.20 → 327.70 s` (9.5 s; `prev = home-care`, `next = toddler`)

### Measured VO anchors (`p2-15`, scene-local s)
`"And it doesn't fix Washington."` → `tStill = 2.19` (`"Still only"`), `t895 = 3.00` (`"$895"`),
`tBetter = 5.45` (`"better than $316"`), `tLast = 7.56` (`"but still dead last."`).

### Verified data (`money_left_home_care_after_tax`, ascending)
| Home-care order | City | Infant centre left | Home care left | Δ |
|---:|---|---:|---:|---:|
| 1 (worst) | **Washington** | $316 | **$895** | **+$579** |
| 2 | Los Angeles | $1,393 | $1,271 | **−$122** |
| 3 | Houston | $1,237 | $1,414 | +$177 |
| 4 | New York | $875 | $1,427 | +$552 |
| 5 | Chicago | $1,148 | $1,572 | +$424 |
| 6 | Philadelphia | $1,194 | $1,650 | +$456 |
| 7 | Miami | $1,522 | $1,851 | +$329 |
| 8 | Dallas | $1,882 | $2,070 | +$188 |
| 9 | Phoenix | $1,474 | $2,125 | +$651 |
| 10 (most) | Atlanta | $1,965 | $2,305 | +$340 |

**Trap:** home care is **not** a uniform increase — **Los Angeles falls `$1,393 → $1,271` (−$122)**. Any infant→home-care bar
morph must let LA **shrink**, never clamp growth to `≥ 0`.

### Exact restyle & continuity plan (do not implement until approved)
1. **Keep the countdown's grammar and one honest scale.** Preferred: carry the ten-row rail grammar (`lay.rail` pitch or a
   10-column chart on the same floor line) with a single home-care scale **`homeCare / $2,305`** (`MAX = max(homeCare)`), and
   show each city's infant-centre remainder on that **same** `$2,305` scale as a dashed/hairline reference tick
   (`infant / $2,305`: DC `$316` = `13.7%` of max height). Never compare `$316` drawn on one normalisation against `$895` on
   another.
2. **Entry (`0.0–2.19 s`, following `home-care`).** Columns/rows enter in home-care order (`stagger 0.06 s`, `response 0.6 s`);
   DC starts at its `$316` reference height before growing, so `"And it doesn't fix Washington"` reads directly off the
   shortest column from the countdown.
3. **`tStill 2.19 → t895 + 0.90 s` — DC grows `$316 → $895`.** DC column springs from `$316 / $2,305` to `$895 / $2,305`
   (`response 0.9 s`); hero uses `LitRollNumber` (`from=316, to=895`, px `lineHeight`, `reserve="$895"`, `≤ +3.5%` pulse + one
   sweep). Other nine cities sit at their home-care heights (LA visibly below its infant tick by `$122`).
4. **`tBetter 5.45 s` — `"better than $316"`.** Reveal DC's dashed `was $316` tick at the **exact `$316 / $2,305`** height plus
   direct label `was $316 · +$579`; keep it clear of DC's column top (`$895 / $2,305`) by `≥ 12 dpx`.
5. **`tLast 7.56 s` — `"still dead last"`.** Single callout `Washington: still #1 worst of 10 · $895 vs LA $1,271`; subtle
   sibling defocus on non-DC columns only (never on glass), settled hold through `9.5 s` before `toddler` (`327.20 s`).
6. **Labels & QA**: city labels directly on navy, clamped inside `w.safe`; replace alternating label stagger if it collides
   with the callout; add `data-qa-role="hero"` to the hero numeral and include a settled frame (`local ≈ 4.3 s`) + `was $316`
   frame (`local ≈ 6.2 s`) + closing frame (`local ≈ 8.4 s`) in the still plan.
7. **Assertions**: ascending home-care order matches the table above; `round(DC.homeCare) === 895`; `DC.homeCare − DC.left === 579`;
   `LA.homeCare − LA.left === -122`; `MAX === 2305`.

---

## 3. `houston-rank` — `364.50 → 371.40 s` (6.9 s; `prev = toddler-savings`, `next = subsidy`)

### Measured VO anchors (`p3-02`, scene-local s)
`tMove = 0.71` (`"doesn't fix the ranking"`), `tGap = 3.57` (`"The gap between cities"`),
`tStory = 5.49` (`"is still the real story."`).

### Verified data (`toddler_money_left.json` + `toddler_ranks.json`; rank 1 = least left, same as countdown `#1`)
| Infant rank | City | Infant left (= countdown `left`) | Toddler left | Δ | Toddler rank | Moves? |
|---:|---|---:|---:|---:|---:|---|
| #10 | Atlanta | $1,965 | $2,053 | +$88 | #10 | stays |
| #9 | Dallas | $1,882 | $1,954 | +$72 | #9 | stays |
| #8 | Miami | $1,522 | $1,674 | +$152 | **#7** | **up 1** |
| #7 | Phoenix | $1,474 | $1,778 | +$304 | **#8** | **down 1** |
| #6 | Los Angeles | $1,393 | $1,577 | +$184 | #6 | stays |
| #5 | **Houston** | **$1,237** | **$1,302** | **+$65** | **#3** | **up 2** |
| #4 | Philadelphia | $1,194 | $1,355 | +$161 | #4 | stays |
| #3 | **Chicago** | **$1,148** | **$1,444** | **+$296** | **#5** | **down 2** |
| #2 | New York | $875 | $990 | +$115 | #2 | stays |
| #1 | Washington | $316 | $516 | +$200 | #1 | stays |

Exact spread: infant **ATL `$1,965` ÷ DC `$316` = `6.22×`**; toddler **ATL `$2,053` ÷ DC `$516` = `3.98×`**.

### What breaks continuity today
- `HoustonRank.tsx` sets `MAX = max(infant, toddler) = $2,053`, so its infant bars start `4.5%` shorter than the countdown's
  `left / $1,965` bars even though `m.infant === c.left` for all ten. Every row also re-appears with a generic `RankRows`
  entrance rather than reading as the infant list ageing into toddler care.

### Exact restyle & continuity plan (do not implement until approved)
1. **Start on the countdown's infant rail (`0.00–0.71 s`).** Infant bars use `infant / $1,965` on the same `lay.rail` track
   width, with a small `infant max $1,965` reference hairline at `100%`. When toddler values grow, Atlanta's `$2,053` extends
   **`+4.48%` past that tick** into reserved right headroom (widen panel padding or reserve `1.05 ×` track box while marking
   `$1,965` at the infant reference), so the dollar unit never silently shrinks. Header: *"Infant → toddler · money left after tax"*.
2. **`tMove 0.71 s` — roll values and re-sort only the four movers.** Per-row tabular roll `infant → toddler` (`duration 0.7 s`,
   `stagger 0.04 s`); rows spring with `response 0.9 s`:
   - **Houston `#5 → #3`** (`+$65`, spotlighted; direct tag `#5 → #3 worst · +$65`), passing Philadelphia (`#4` stays) and
     Chicago;
   - **Chicago `#3 → #5`** (`+$296`);
   - **Phoenix `#7 → #8`** (`+$304`) and **Miami `#8 → #7`** (`+$152`) swap;
   - DC `#1`, NY `#2`, PHI `#4`, LA `#6`, DAL `#9`, ATL `#10` hold rank (no gratuitous motion).
3. **`tGap 3.57 → tStory 5.49 s` — make "the gap" visual, not invented copy.** Keep toddler ranks settled; add subtle endpoint
   brackets on ATL `$2,053` and DC `$516` and one direct caption: *"Still #1 to #10: $516 in Washington vs $2,053 in Atlanta
   (3.98×; was 6.22× for infants)"* — computed from the JSON values, rounded only for display.
4. **Hold (`5.5–6.9 s`)**: one bounded edge/endpoint light pass if needed before `6.2 s`, then exact rest into `subsidy`
   (`370.90 s`). Stills at `local 0.5 s` (infant baseline), `1.9 s` (post-re-sort Houston `#3`) and `4.6 s` (endpoint gap).
5. **Assertions**: for all 10, `toddler_money_left.infant === COUNTDOWN_CITIES.left` and `toddler_ranks.ranks[0] === c.rank`;
   `Houston ranks === [5, 3]`; movers are exactly `{houston, chicago, phoenix, miami}`; `max(toddler) === 2053`,
   `DC toddler === 516`.

---

### Approval gate
No code in `Twist.tsx`, `HomeCareDc.tsx`, `HoustonRank.tsx` or `rows.tsx` changes until the user approves swapping each scene
off its current `OWNED` implementation. On approval, implement one scene per small commit with its own still-plan rows and CI
evidence under `docs/countdown-world/`.
