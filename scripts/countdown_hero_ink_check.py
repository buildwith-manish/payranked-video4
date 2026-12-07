#!/usr/bin/env python3
"""Fail CI if a settled countdown hero money-left numeral is blank / unlit in a real rendered PNG.

Runs 47833073234 / 47835562625 rendered captions and pills while every green hero numeral was absent; run 47839422708's
DOM probe traced it to a unitless numeric `lineHeight` on the hero wrapper (glyph layers laid out at y=52,653 px, clipped
by Backdrop) while DOM boxes stayed non-zero. Safe-area sees no in-frame ink for off-canvas text; pixels + the on-canvas
box gate (`countdown_hero_dom_probe.mjs`) catch it.

    python3 scripts/countdown_hero_ink_check.py --plan=scripts/countdown_stills.phaseA.json \
        --png-root=out/countdown-stills/png --json=out/countdown/checks/hero_ink.json
"""
import argparse
import json
import pathlib
import sys

import numpy as np
from PIL import Image

# Design-px box (1920x1080) covering ONLY the hero numeral: 304px @4K glyphs sit ~y 540..700 dpx; bottom 704 stays above
# 'left a month, after tax' ascenders (caption box top ~708 dpx) and the delta pill (~787 dpx), right of the monolith
# (right ~404) and left of the ranking rail (left 1356).
HERO_BOX = (455, 520, 1300, 704)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--plan", default="scripts/countdown_stills.phaseA.json")
    ap.add_argument("--png-root", default="out/countdown-stills/png")
    ap.add_argument("--json", dest="json_out", default="")
    a = ap.parse_args()
    plan = json.loads(pathlib.Path(a.plan).read_text())
    root = pathlib.Path(a.png_root)
    hero_boxes = plan.get("heroBoxes") or {}
    rows, problems = [], []
    for variant in plan.get("variants", ["liquid", "opaque"]):
        for scene, locals_ in (plan.get("heroStills") or {}).items():
            box = tuple(hero_boxes.get(scene, HERO_BOX))
            if len(box) != 4:
                raise SystemExit(f"invalid heroBoxes[{scene!r}]: {box!r}")
            for local in locals_:
                stamp = f"{scene}_{str(local).replace('.', 'p')}s"
                png = root / variant / scene / f"{stamp}.png"
                if not png.exists():
                    problems.append(f"{variant}/{stamp}: missing PNG {png}")
                    continue
                im = Image.open(png).convert("RGB")
                w, h = im.size
                k = w / 1920.0
                x0, y0, x1, y1 = (round(v * k) for v in box)
                crop = np.asarray(im.crop((x0, y0, x1, y1)), dtype=np.int16)
                r, g, b = crop[..., 0], crop[..., 1], crop[..., 2]
                # Mint money-left (#3DF0A8 + key-light lift, shade, specular): green leads red & blue and is clearly lit.
                mint = (g >= 125) & (g - r >= 30) & (g - b >= 12)
                lit = (g >= 150) & (r >= 45)
                scale_area = (w * h) / (3840.0 * 2160.0)
                min_mint = max(1200, round(4000 * scale_area))
                min_lit = max(700, round(2200 * scale_area))
                n_mint = int(mint.sum())
                n_lit = int(lit.sum())
                gmax = int(g.max()) if g.size else 0
                ok = n_mint >= min_mint and n_lit >= min_lit and gmax >= 170
                rows.append({"variant": variant, "scene": scene, "local": local, "file": str(png), "size": [w, h],
                             "mintPx": n_mint, "litPx": n_lit, "minMintPx": min_mint, "minLitPx": min_lit, "maxG": gmax, "ok": ok})
                print(f"{variant:6s} {stamp:22s} mint={n_mint:7d} (>={min_mint}) lit={n_lit:7d} (>={min_lit}) maxG={gmax:3d} {'OK' if ok else 'FAIL'}")
                if not ok:
                    problems.append(f"{variant}/{stamp}: hero numeral ink missing/too dim (mint {n_mint}<{min_mint} or lit {n_lit}<{min_lit} or maxG {gmax}<170)")
    rep = {"ok": not problems, "heroBoxDesignPx": HERO_BOX, "stills": rows, "problems": problems}
    if a.json_out:
        out = pathlib.Path(a.json_out)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(rep, indent=2))
    for p in problems:
        print(f"FAIL {p}", file=sys.stderr)
    print(f"hero ink check: {sum(r['ok'] for r in rows)}/{len(rows)} pass, {len(problems)} problem(s)")
    return 1 if problems or not rows else 0


if __name__ == "__main__":
    sys.exit(main())
