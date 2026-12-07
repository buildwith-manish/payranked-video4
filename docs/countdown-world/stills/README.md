# Countdown world — Phase A look-dev stills

**Source**: green run [`47852158976`](https://github.com/buildwith-manish/payranked-video4/actions/runs/47852158976) @ `1e6125d`
(plan `scripts/countdown_stills.phaseA.json`), downscaled from full `3840×2160` renders to **28 × `960×540` JPGs**
(14 `liquid/` + 14 `opaque/`). Full 4K PNGs are not retained; 1:1 4K crops stay in CI artifact `countdown-4k-crops`
(run `47852158976`: `16075667975`; run `47845794025`: `16073692353`).

Timestamps are **scene-local seconds** (scene starts: `#10` `80.50 s`, `#5` `146.40 s`, `#1` `214.20 s`).

| Scene | File (local s) | Beat shown |
|---|---|---|
| `countdown-10` (#10 Atlanta) | `1p6s` | Full 4-part month monolith + title/rail intro (rent `$1,813`) |
| | `2p2s` | Rent peel in flight (directional motion blur + loss roll; care peels at `4.84 s`) |
| | `10p4s` | Settled green remainder **`$1,965`** + delta tag + rest monolith (hero-ink + perf frame) |
| | `13p25s` | Remainder landed in rail row `#10 Atlanta $1,965` after `sharedElement` handoff |
| `countdown-5` (#5 Houston) | `1p8s` | Full month monolith (cheapest care `$1,784`, rent `$1,550`) |
| | `2p25s` | Coral daycare peel crossing pale-coral loss digits (transient contrast case, QA frame) |
| | `7p4s` | **Take-home notch** (`lowest take-home: $4,571`) before tax peel (`$209`) |
| | `10p2s` | Settled **`$1,237`** + `−$156 vs LA · cheapest care` + take-home line above core (hero-ink + perf frame) |
| | `14p8s` | **`70%` vs `50%` ruler** (`take-home line` clears `70%` by `11.50 dpx`) + landed `#5 Houston $1,237` |
| `countdown-1` (#1 Washington) | `1p6s` | Full month monolith (`$4,474` care vs `$2,168` rent) |
| | `2p72s` | Coral daycare peel + loss roll (transient contrast case, QA frame) |
| | `7p4s` | Settled **`$316`** sliver (`21.2 dpx` core, radius clamped `≤45%` height) + `−$559 vs New York` (hero-ink + perf frame) |
| | `10p8s` | Mid **`86%` vs `50%`** shortfall ruler (`71% more than median`) |
| | `12p8s` | Sliver landed in rail row `#1 Washington $316` on the shared `$` scale |

## A/B read

- **`liquid/`**: `liquidStyle` strength `0.55` over key-lit `mintWash` — subtle rim + backdrop refraction, no warm-yellow fringe;
  over the `1.5× card` budget on net cost (`3.03×` net, `1.21×` gross in run `47845794025`).
- **`opaque/`**: key-lit opaque mint (`opaqueLitSurface` + specular ring) — brighter saturated green, closest match to the
  landed rail bar, zero core `backdrop-filter`. Rail (`card`) and delta tag (`pill`) are unchanged between variants.
- **`card` core** (`countdownPerf: 'card'`) was **timed** (`3521.8 ms`) but not rendered here; see `../progress.md` material call.
