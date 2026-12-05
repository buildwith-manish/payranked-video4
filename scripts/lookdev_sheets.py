#!/usr/bin/env python3
"""Look-dev only: small JPG stills (<=960 px wide), contact sheets (16:9 and 9:16 centre-crop check) from the 4K PNGs."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

SRC, DST = sys.argv[1], sys.argv[2]
os.makedirs(DST, exist_ok=True)
NAMES = ['t0.1s', 'hit-93000', 'hit-316', 'end-after-tax', 'final']
LABELS = ['0.1 s', '$93,000 hit', '$316 hit', 'end "After tax"', 'final frame']
ROWS = ['A', 'B', 'C']
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception:
    font = ImageFont.load_default()

def load(r, n):
    p = os.path.join(SRC, f'{r}_{n}.png')
    return Image.open(p).convert('RGB') if os.path.exists(p) else None

# 1. individual stills at 960 px wide
for r in ROWS:
    for n in NAMES:
        im = load(r, n)
        if im is None:
            continue
        im.resize((960, 540), Image.LANCZOS).save(os.path.join(DST, f'{r}_{n}.jpg'), quality=84, optimize=True)

def sheet(crop_916, cell_w, out):
    pad, head, side = 10, 34, 44
    cells = []
    for r in ROWS:
        row = []
        for n in NAMES:
            im = load(r, n)
            if im is None:
                row.append(None)
                continue
            if crop_916:
                w = round(im.height * 9 / 16)
                x0 = (im.width - w) // 2
                im = im.crop((x0, 0, x0 + w, im.height))
            h = round(cell_w * im.height / im.width)
            row.append(im.resize((cell_w, h), Image.LANCZOS))
        cells.append(row)
    cell_h = max(c.height for row in cells for c in row if c is not None)
    W = side + len(NAMES) * (cell_w + pad) + pad
    H = head + len(ROWS) * (cell_h + pad) + pad
    sh = Image.new('RGB', (W, H), (24, 24, 28))
    d = ImageDraw.Draw(sh)
    for j, lab in enumerate(LABELS):
        d.text((side + pad + j * (cell_w + pad), 6), lab, fill=(235, 235, 240), font=font)
    for i, r in enumerate(ROWS):
        y = head + pad + i * (cell_h + pad)
        d.text((12, y + cell_h // 2 - 12), r, fill=(235, 235, 240), font=font)
        for j, c in enumerate(cells[i]):
            if c is not None:
                sh.paste(c, (side + pad + j * (cell_w + pad), y))
    sh.save(out, quality=86, optimize=True)

sheet(False, 372, os.path.join(DST, 'contact-sheet.jpg'))          # 16:9, 1920 px wide
sheet(True, 186, os.path.join(DST, 'contact-sheet-9x16-check.jpg')) # 9:16 centre crop, a check only
print(sorted(os.listdir(DST)))
