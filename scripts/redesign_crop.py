"""1:1 crops of the redesign stills (central 64 %), so fine detail can be judged without a downscaled JPG.

    python3 scripts/redesign_crop.py out/redesign/png out/redesign/crop
"""
import pathlib
import sys

from PIL import Image

src, dst = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
n = 0
for p in sorted(src.glob('*/*.png')):
    im = Image.open(p)
    w, h = im.size
    out = dst / p.parent.name
    out.mkdir(parents=True, exist_ok=True)
    im.crop((int(w * 0.18), int(h * 0.18), int(w * 0.82), int(h * 0.82))).save(out / f'{p.stem}-crop.png')
    n += 1
print(f'crops: {n} PNG at 1:1 in {dst}')
