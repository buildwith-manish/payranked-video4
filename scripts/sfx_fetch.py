#!/usr/bin/env python3
"""Pick SFX candidates out of a downloaded sound bundle (e.g. the Sonniss GDC bundle) and convert them to the kit's format.

  python3 scripts/sfx_fetch.py --urls "<zip or .torrent url> ..." --out dist/sfx-candidates [--per-group 8]
  python3 scripts/sfx_fetch.py --src /path/to/extracted/wavs --out dist/sfx-candidates      (skip the download)

Steps: download (zip: list names first and extract ONLY matching .wav; .torrent: aria2c --select-file on matching names) -> measure each
candidate (length, attack, where the loudest point sits, rising energy, centroid, low-frequency share) -> rank per group (impact, riser,
whoosh, sub) -> trim silence, 48 kHz / 24-bit, peak -3 dBFS, 6 ms in / 10 ms out (the kit's format) -> candidates.csv + index.html to listen.
The raw bundle is never committed or republished (licence: no redistribution unchanged). Pick by ear: a score is a hint, not approval.
"""
import argparse, csv, html, os, re, shutil, subprocess, sys, zipfile
import numpy as np

SR = 48000
GROUPS = {
    'impact': ['impact', 'hit', 'boom', 'thud', 'punch', 'slam', 'thump', 'cinematic hit', 'braam'],
    'riser': ['riser', 'rise', 'build', 'swell', 'uplift', 'tension', 'sweep up', 'whoosh up'],
    'whoosh': ['whoosh', 'swoosh', 'swish', 'transition', 'pass', 'flyby', 'fly by', 'sweep'],
    'sub': ['sub', 'drop', 'bass', 'low', 'rumble', 'deep'],
}
EXCLUDE = ['voice', 'vocal', 'speech', 'walla', 'crowd', 'dog', 'animal', 'footstep', 'ambience', 'ambient', 'engine', 'motorcycle',
           'music', 'loop', 'fight', 'scream', 'laugh', 'gun', 'shot', 'explosion', 'siren']
MAX_FILE_MB, MAX_SECONDS = 60, 14.0


def wanted(name):
    n = name.lower()
    if not n.endswith(('.wav', '.flac', '.aif', '.aiff')) or any(x in n for x in EXCLUDE):
        return False
    return any(k in n for ks in GROUPS.values() for k in ks)


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def fetch(urls, work):
    os.makedirs(work, exist_ok=True)
    for i, url in enumerate(urls):
        f = os.path.join(work, f'dl{i}' + ('.torrent' if url.split('?')[0].endswith('.torrent') else '.zip'))
        if f.endswith('.torrent'):
            run(['aria2c', '-q', '-o', os.path.basename(f), '-d', work, url])
            out = subprocess.run(['aria2c', '--show-files', f], capture_output=True, text=True).stdout
            idx = [m.group(1) for m in re.finditer(r'^\s*(\d+)\|(.+)$', out, re.M) if wanted(m.group(2))]
            print(f'torrent: {len(idx)} matching files selected', flush=True)
            if idx:
                run(['aria2c', '-q', '--seed-time=0', '--file-allocation=none', f'--select-file={",".join(idx)}', '-d', os.path.join(work, 'files'), f])
        else:
            print('downloading', url.split('?')[0][-60:], flush=True)
            run(['curl', '-L', '--fail', '--retry', '5', '-sS', '-o', f, url])
            with zipfile.ZipFile(f) as z:
                names = [n for n in z.namelist() if wanted(n)]
                print(f'zip: {len(names)} matching of {len(z.namelist())} files', flush=True)
                for n in names:
                    if z.getinfo(n).file_size <= MAX_FILE_MB * 1e6:
                        z.extract(n, os.path.join(work, 'files'))
            os.remove(f)  # free the big zip at once
    return os.path.join(work, 'files')


def load(path, seconds=MAX_SECONDS + 1):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-t', str(seconds), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)


def analyse(x):
    if len(x) < SR * 0.1:
        return None
    hop = int(SR * 0.01)
    env = np.sqrt(np.convolve(x * x, np.ones(hop) / hop, 'same'))[::hop] + 1e-9
    pk = env.max()
    live = np.where(env > pk * 10 ** (-45 / 20))[0]
    if len(live) < 3:
        return None
    a, b = live[0], live[-1] + 1
    e = env[a:b]; dur = len(e) * 0.01
    pt = int(np.argmax(e)); ratio = pt / max(1, len(e) - 1)
    pre = e[:pt + 1]
    lo, hi = np.argmax(pre >= 0.1 * e[pt]), np.argmax(pre >= 0.9 * e[pt])
    attack = max(0.0, (hi - lo) * 0.01)
    t = np.arange(len(e)); db = 20 * np.log10(e / e.max())
    slope = float(np.corrcoef(t, db)[0, 1]) if len(e) > 5 else 0.0
    seg = x[a * hop:b * hop]
    sp = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))); fr = np.fft.rfftfreq(len(seg), 1 / SR)
    cen = float((fr * sp).sum() / (sp.sum() + 1e-12)); low = float((sp[fr < 120] ** 2).sum() / ((sp ** 2).sum() + 1e-12))
    return dict(dur=dur, ratio=ratio, attack=attack, slope=slope, cen=cen, low=low, peak_db=20 * np.log10(np.abs(x).max() + 1e-12), start=a * hop, end=b * hop)


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def scores(f, name):
    n = name.lower(); kw = lambda g: 0.25 if any(k in n for k in GROUPS[g]) else 0.0
    s = {}
    s['impact'] = kw('impact') + (0.75 * clamp(1 - f['ratio'] / 0.15) * clamp(1 - f['attack'] / 0.06) * (1 if 0.25 <= f['dur'] <= 3.5 else 0) * clamp(1 - f['cen'] / 4000))
    s['riser'] = kw('riser') + (0.75 * clamp((f['ratio'] - 0.6) / 0.35) * clamp(f['slope']) * (1 if 1.5 <= f['dur'] <= 9 else 0))
    s['whoosh'] = kw('whoosh') + (0.75 * (1 if 0.25 <= f['ratio'] <= 0.75 else 0) * (1 if 0.4 <= f['dur'] <= 3 else 0) * clamp(f['cen'] / 3000) * clamp(1 - f['low'] / 0.3))
    s['sub'] = kw('sub') + (0.75 * clamp(f['low'] / 0.5) * clamp(1 - f['cen'] / 600) * clamp(1 - f['ratio'] / 0.35) * (1 if 0.5 <= f['dur'] <= 5 else 0))
    return s


def convert(x, f, dst):
    import soundfile as sf
    y = x[f['start']:f['end']].copy()
    y = np.trim_zeros(y, 'b') if len(y) else y
    y *= 10 ** (-3 / 20) / (np.abs(y).max() + 1e-12)  # peak -3 dBFS
    fi, fo = int(SR * 0.006), int(SR * 0.010)
    y[:fi] *= np.linspace(0, 1, fi); y[-fo:] *= np.linspace(1, 0, fo)
    y *= 10 ** (-3 / 20) / (np.abs(y).max() + 1e-12)  # re-set the peak after the fades
    sf.write(dst, y, SR, subtype='PCM_24')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--urls', default=''); ap.add_argument('--src'); ap.add_argument('--out', default='dist/sfx-candidates')
    ap.add_argument('--work', default='/tmp/sfx-work'); ap.add_argument('--per-group', type=int, default=8)
    a = ap.parse_args()
    src = a.src or fetch(a.urls.split(), a.work)
    files = [os.path.join(r, n) for r, _, ns in os.walk(src) for n in ns if wanted(os.path.join(r, n)) and os.path.getsize(os.path.join(r, n)) <= MAX_FILE_MB * 1e6]
    print(len(files), 'candidate files to measure', flush=True)
    rows = []
    for p in files:
        x = load(p); f = analyse(x)
        if not f or f['dur'] > MAX_SECONDS or f['peak_db'] < -40:
            continue
        rows.append((p, x, f, scores(f, os.path.relpath(p, src))))
    shutil.rmtree(a.out, ignore_errors=True); os.makedirs(a.out)
    out_rows, used = [], set()
    for g in GROUPS:
        os.makedirs(os.path.join(a.out, g), exist_ok=True)
        top = sorted([r for r in rows if max(r[3], key=r[3].get) == g], key=lambda r: -r[3][g])  # each file goes to the group it fits best
        k = 0
        for p, x, f, s in top:
            if k >= a.per_group or s[g] < 0.3:
                break
            if p in used:
                continue
            used.add(p); k += 1
            name = f'{g}-{k:02d}.wav'
            convert(x, f, os.path.join(a.out, g, name))
            out_rows.append(dict(file=f'{g}/{name}', group=g, score=round(s[g], 2), dur=round(f['dur'], 2), attack_ms=round(f['attack'] * 1000), peak_at=round(f['ratio'], 2), centroid_hz=round(f['cen']), source=os.path.relpath(p, src)))
    with open(os.path.join(a.out, 'candidates.csv'), 'w', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=list(out_rows[0].keys()) if out_rows else ['file']); w.writeheader(); w.writerows(out_rows)
    h = ['<meta charset=utf-8><title>SFX candidates</title><style>body{font:14px system-ui;background:#0b1020;color:#e8ecf5;padding:24px}td,th{padding:6px 10px;border-bottom:1px solid #223;text-align:left}audio{height:28px}h2{margin-top:28px}</style><h1>SFX candidates (listen, keep what you like)</h1>']
    for g in GROUPS:
        h.append(f'<h2>{g}</h2><table><tr><th>file<th>play<th>score<th>sec<th>attack ms<th>from</tr>')
        for r in [r for r in out_rows if r['group'] == g]:
            h.append(f"<tr><td>{r['file']}<td><audio controls preload=none src=\"{r['file']}\"></audio><td>{r['score']}<td>{r['dur']}<td>{r['attack_ms']}<td>{html.escape(r['source'])}</tr>")
        h.append('</table>')
    open(os.path.join(a.out, 'index.html'), 'w').write('\n'.join(h))
    print({g: sum(1 for r in out_rows if r['group'] == g) for g in GROUPS}, 'written to', a.out)
    if not out_rows:
        sys.exit('no candidates found: widen keywords or check the bundle')


if __name__ == '__main__':
    main()
