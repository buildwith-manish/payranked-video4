#!/usr/bin/env python3
"""Redesign only: convert out/redesign/png/<scene>/*.png to <=960 px wide JPGs in out/redesign/jpg/<scene>/ (each under 1 MB)."""
import sys, pathlib
from PIL import Image
src, dst = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
for png in sorted(src.glob('*/*.png')):
    out = dst / png.parent.name / (png.stem + '.jpg')
    out.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(png).convert('RGB')
    im = im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS)
    q = 88
    while True:
        im.save(out, 'JPEG', quality=q, optimize=True)
        if out.stat().st_size < 900_000 or q <= 60: break
        q -= 8
    print(out, out.stat().st_size)
