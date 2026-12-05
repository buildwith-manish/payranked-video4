#!/usr/bin/env python3
"""Look-dev only: LookDev-Hook small JPG stills (960 px wide) and one contact sheet from the 4K PNGs."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

SRC, DST = sys.argv[1], sys.argv[2]
os.makedirs(DST, exist_ok=True)
NAMES = ['t0.1s', 'hit-93000', 'hit-316', 'tilt-start', 'tilt-mid', 'tilt-end', 'end-after-tax', 'final']
LABELS = ['0.1 s', '$93,000 hit', '$316 hit', 'tilt start 5.85 s', 'tilt middle 6.2 s', 'tilt end 7.3 s', 'end "After tax" 9.03 s', 'final 9.68 s']
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception:
    font = ImageFont.load_default()
ims = []
for n in NAMES:
    p = os.path.join(SRC, f'hook_{n}.png')
    if not os.path.exists(p):
        ims.append(None)
        continue
    im = Image.open(p).convert('RGB')
    im.resize((960, 540), Image.LANCZOS).save(os.path.join(DST, f'hook_{n}.jpg'), quality=86, optimize=True)
    ims.append(im)
cw, pad, head = 480, 10, 30
ch = 270
cols, rows = 4, 2
sh = Image.new('RGB', (cols * (cw + pad) + pad, rows * (ch + head + pad) + pad), (24, 24, 28))
d = ImageDraw.Draw(sh)
for i, im in enumerate(ims):
    x = pad + (i % cols) * (cw + pad)
    y = pad + (i // cols) * (ch + head + pad)
    d.text((x, y + 4), LABELS[i], fill=(235, 235, 240), font=font)
    if im is not None:
        sh.paste(im.resize((cw, ch), Image.LANCZOS), (x, y + head))
sh.save(os.path.join(DST, 'contact-sheet-hook.jpg'), quality=88, optimize=True)
print(sorted(os.listdir(DST)))
