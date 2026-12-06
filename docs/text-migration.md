# Text and number migration (to kit text components)

Status key: todo / migrated / checked. Timing never changes: each text keeps its existing start time (`start` prop = the old spring time).

## Shared code

| File | Current approach | Planned replacement | Status |
|---|---|---|---|
| src/redesign/pieces.tsx `HeroNumber`, `rollingText` | gradient-clipped numeral with blurred copies, hand light sweep; counter text from `rollValueAt` rendered as plain text (no odometer, no blur) | `NumberText` (motionBlur on) via adapter `KNumber`; glow as text-shadow; sweep and settle-scale dropped (kit-gaps) | todo |
| src/redesign/rows.tsx `Say`, `Chrome`, `RankRows` labels | opacity + translateY from `spring()` | `RevealText` lines via adapter `KText` | todo |
| src/redesign/act3.tsx | camera and world only; the countdown text sits in CountdownCity/Beats | none here | n/a |

## Scenes

| Scene file | Current approach | Planned replacement | Status |
|---|---|---|---|
| scenes/Budget.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; 6 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines for labels; NumberText for value labels | todo |
| scenes/Calculator.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/CitiesDots.tsx | 8 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/CopayCap.tsx | HeroNumber (static lit numeral); Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText from=to (no roll) or RevealText; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/CountdownBeats.tsx | 12 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/CountdownCity.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; 6 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines for labels; NumberText for value labels | todo |
| scenes/CountdownIntro.tsx | 2 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/CountdownTease.tsx | 2 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/DoThis.tsx | Chrome title (opacity + translate); 1 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/End.tsx | 1 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/FsaIntro.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 3 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/FsaVsCredit.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 5 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/HomeCare.tsx | Say (opacity + translate); Chrome title (opacity + translate); 3 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/HomeCareDc.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 3 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Hook.tsx | HeroNumber (static lit numeral); 7 labels with hand-written spring opacity/translate | NumberText from=to (no roll) or RevealText; RevealText lines for labels; NumberText for value labels | todo |
| scenes/HoustonRank.tsx | Say (opacity + translate); Chrome title (opacity + translate) | RevealText lines (blur default) | todo |
| scenes/IncomeMeasure.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 4 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/IncomeNeeded.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; 5 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines for labels; NumberText for value labels | todo |
| scenes/Method.tsx | 4 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/Next.tsx | Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/NotAdvice.tsx | 2 labels with hand-written spring opacity/translate | RevealText lines for labels; NumberText for value labels | todo |
| scenes/RealityCheck.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/RealityWaterfall.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 5 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Sources.tsx | Chrome title (opacity + translate); 1 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Subsidy.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Takehome.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; 5 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines for labels; NumberText for value labels | todo |
| scenes/Toddler.tsx | HeroNumber (static lit numeral); Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | NumberText from=to (no roll) or RevealText; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/ToddlerSavings.tsx | Say (opacity + translate); Chrome title (opacity + translate) | RevealText lines (blur default) | todo |
| scenes/Twist.tsx | Say (opacity + translate); Chrome title (opacity + translate); 2 labels with hand-written spring opacity/translate | RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |
| scenes/Verdict.tsx | hand-rolled counter (rollingText/rollValueAt) + HeroNumber; Say (opacity + translate); Chrome title (opacity + translate); 3 labels with hand-written spring opacity/translate | NumberText (motionBlur on), tabular; RevealText lines (blur default); RevealText lines for labels; NumberText for value labels | todo |

## Exceptions and notes

- Hook, CountdownIntro/Tease/Beats and Method/Sources/DoThis (utility) use labels on 3D or glass surfaces; they keep their layout, only the text animation changes.
- The old kit scene types (kit templates) are no longer rendered: every scene id is in `OWNED` (`src/redesign/registry.ts`), so there is nothing old to delete from the kit side.
- Deletions are logged below as they happen.

## Deletions

(none yet)
