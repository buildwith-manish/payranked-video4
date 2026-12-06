#!/usr/bin/env python3
"""Redesign motion audit, step 2. Diffs neighbouring frames of each scene (out/motion/frames/<scene>/NNN.jpg, from redesign_motion_render.mjs) and reports
quiet stretches: runs of neighbouring samples where almost nothing changes. Reuses the kit's motion-audit measures (kit/src/kit/qa/motion.ts diffFrames:
mean absolute difference and the fraction of changed pixels) at a coarser step. The kit's own audit (kit_motion_audit.mjs) works per composition at 10 fps and
flags stretches over 1.0 s of any pixel change, so a constant drift or a fade counts as motion there; this one has a higher per-pixel tolerance and a 3 s window.

Usage: python3 scripts/redesign_motion_diff.py [--dir out/motion] [--window 3.0] [--tol 24] [--changed 0.003] [--md out/motion/motion-audit.md] [--json out/motion/audit.json]
A step is QUIET when the fraction of pixels that changed by more than --tol (0-255, max over channels) is below --changed. A stretch is quiet steps back to back; it is
reported when its span (first sample to last sample) is at least --window seconds.
LIMIT: a pixel diff cannot tell a move from a fade-in. Opacity-only changes can pass as 'motion' here; beats.md and the stills at beat times are the check for that.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--dir', default='out/motion')
ap.add_argument('--window', type=float, default=3.0)
ap.add_argument('--tol', type=int, default=24)
ap.add_argument('--changed', type=float, default=0.003)
ap.add_argument('--md', default=None)
ap.add_argument('--json', default=None)
a = ap.parse_args()

meta = json.load(open(os.path.join(a.dir, 'meta.json')))
step = meta['step']
res = {}
for sid, info in meta['scenes'].items():
    d = os.path.join(a.dir, 'frames', sid)
    files = sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
    imgs = [np.asarray(Image.open(os.path.join(d, f)).convert('RGB'), dtype=np.int16) for f in files]
    times = info['localTimes'][:len(imgs)]
    scores = []
    for i in range(1, len(imgs)):
        diff = np.abs(imgs[i] - imgs[i - 1]).max(axis=2)
        scores.append({'from': times[i - 1], 'to': times[i], 'mean': float(np.abs(imgs[i] - imgs[i - 1]).mean()), 'changed': float((diff > a.tol).mean())})
    quiet = [s['changed'] < a.changed for s in scores]
    stretches = []
    i = 0
    while i < len(scores):
        if quiet[i]:
            j = i
            while j + 1 < len(scores) and quiet[j + 1]:
                j += 1
            span = scores[j]['to'] - scores[i]['from']
            stretches.append({'from': scores[i]['from'], 'to': scores[j]['to'], 'span': round(span, 2), 'peak_changed': max(s['changed'] for s in scores[i:j + 1])})
            i = j + 1
        else:
            i += 1
    flagged = [s for s in stretches if s['span'] >= a.window - 1e-6]
    # a scene shorter than the window cannot have a window
    longest = max([s['span'] for s in stretches], default=0.0)
    res[sid] = {'duration': info['duration'], 'samples': len(imgs), 'longest_quiet': round(longest, 2), 'flagged': flagged,
                'quiet_seconds': round(sum(s['span'] for s in stretches), 2), 'steps': [{'t': s['to'], 'changed': round(s['changed'], 5)} for s in scores]}

settings = {'step': step, 'window': a.window, 'tol': a.tol, 'changed': a.changed}
if a.json:
    json.dump({'settings': settings, 'scenes': res}, open(a.json, 'w'), indent=1)
lines = [f"Settings: step {step:.1f} s, quiet = fewer than {a.changed*100:.2f}% of pixels change by more than {a.tol}/255, flagged window >= {a.window:.1f} s.", '',
         '| scene | length | longest quiet (s) | flagged windows (local s) |', '|---|---|---|---|']
for sid, r in res.items():
    fl = '; '.join(f"{s['from']:.1f}-{s['to']:.1f} ({s['span']:.1f} s)" for s in r['flagged']) or 'none'
    lines.append(f"| {sid} | {r['duration']:.1f} | {r['longest_quiet']:.1f} | {fl} |")
n = sum(1 for r in res.values() if r['flagged'])
lines += ['', f"{n} of {len(res)} scenes flagged."]
out = '\n'.join(lines)
print(out)
if a.md:
    open(a.md, 'w').write(out + '\n')
