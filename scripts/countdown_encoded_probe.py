#!/usr/bin/env python3
"""Encoded-deliverable probe for PayRanked Video 4 (runs in CI where ffmpeg/ffprobe exist).

1) Stream + container check (width/height, r_frame_rate, duration, AAC sample rate/channels).
2) Measured soundtrack loudness on the ACTUAL merged MP4 via ffmpeg ebur128 (integrated I, LRA, true peak).
3) Dark-gradient banding `rowStats` (same definition as kit_banding_check.mjs: longest identical-luma run as % of width and
   distinct luma levels) on decoded Y planes across smooth-backdrop ROIs. Flat solid pixels (`span < 3` codes) are reported
   separately from smooth gradients (`span >= 3`) so a legitimately flat margin is never mistaken for encoder stair-stepping.

    python3 scripts/countdown_encoded_probe.py --self-test
    python3 scripts/countdown_encoded_probe.py --mp4 out/x.mp4 --out out/phasec/encoded-probe.json \
        --expect-width 960 --expect-height 540 --expect-frames 10472 --loudness-gate
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import subprocess
import sys

import numpy as np


def row_stats(row: np.ndarray) -> dict:
    a = np.asarray(row, dtype=np.uint8).reshape(-1)
    if a.size == 0:
        return {"longest": 0, "levels": 0, "longestRunPct": 0.0, "min": 0, "max": 0, "span": 0}
    change = np.concatenate(([True], a[1:] != a[:-1], [True]))
    idx = np.flatnonzero(change)
    longest = int(np.max(np.diff(idx))) if idx.size > 1 else int(a.size)
    lo, hi = int(a.min()), int(a.max())
    return {
        "longest": longest,
        "levels": int(np.unique(a).size),
        "longestRunPct": round(100.0 * longest / a.size, 2),
        "min": lo,
        "max": hi,
        "span": hi - lo,
    }


# ROIs as (x0%, y0%, x1%, y1%) chosen away from primary type: centre sky above hero, lower margin below rail/callout,
# and far-left margin outside title-safe. In table scenes bars cross centre sky, so per-ROI span distinguishes smooth ramps.
ROIS = {
    "centre-sky": (34.0, 17.0, 66.0, 24.0),
    "lower-backdrop": (52.0, 90.5, 94.0, 96.5),
    "left-margin": (0.5, 18.0, 4.5, 92.0),
}


def sh(cmd: list[str], text: bool = True):
    return subprocess.run(cmd, check=True, capture_output=True, text=text)


def measure_loudness(mp4: pathlib.Path) -> dict:
    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(mp4), "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    log = p.stderr or ""
    tail = log.rsplit("Summary:", 1)[-1]
    i_m = re.search(r"I:\s+(-?[\d.]+|-inf)\s+LUFS", tail)
    lra_m = re.search(r"LRA:\s+(-?[\d.]+)\s+LU", tail)
    pk_m = re.search(r"Peak:\s+(-?[\d.]+|-inf)\s+dBFS", tail)
    if not i_m:
        return {"ok": False, "error": "no ebur128 summary (missing audio stream?)", "tail": tail[-300:]}
    return {
        "ok": p.returncode == 0,
        "integratedLufs": float(i_m.group(1)),
        "lraLu": float(lra_m.group(1)) if lra_m else None,
        "truePeakDbfs": float(pk_m.group(1)) if pk_m else None,
    }


def sample_times(duration: float, count: int = 12) -> list[float]:
    # World entry, early/mid/late ranks, flag, DC climax + twist / home-care-dc / houston-rank when inside this file's range.
    anchors = [4.0, 20.0, 55.0, 90.0, 125.0, 150.0, 158.0, 165.0, 175.0, 255.0, 260.0, 301.0]
    valid = [round(min(duration - 0.25, max(0.2, t)), 2) for t in anchors if t < duration - 0.3]
    if not valid:
        valid = [round(duration * (i + 0.5) / count, 2) for i in range(count)]
    return sorted(set(valid))[:count]


def probe_frame(mp4: pathlib.Path, t: float, w: int, h: int) -> dict:
    raw = sh([
        "ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", str(mp4), "-frames:v", "1",
        "-vf", "extractplanes=y", "-f", "rawvideo", "-pix_fmt", "gray", "-",
    ], text=False).stdout
    if len(raw) < w * h:
        raise RuntimeError(f"t={t}: expected {w*h} luma bytes, got {len(raw)}")
    y = np.frombuffer(raw[: w * h], dtype=np.uint8).reshape(h, w)
    rois = {}
    for name, (x0p, y0p, x1p, y1p) in ROIS.items():
        x0, x1 = round(w * x0p / 100), round(w * x1p / 100)
        y0, y1 = round(h * y0p / 100), round(h * y1p / 100)
        crop = y[y0:y1, x0:x1]
        stats = [row_stats(crop[r]) for r in range(0, crop.shape[0], max(1, crop.shape[0] // 6))]
        smooth = [s for s in stats if s["span"] >= 3]
        rois[name] = {
            "boxPx": [x0, y0, x1, y1],
            "maxRunPctAll": max((s["longestRunPct"] for s in stats), default=0.0),
            "minLevelsAll": min((s["levels"] for s in stats), default=0),
            "maxSpan": max((s["span"] for s in stats), default=0),
            "smoothRows": len(smooth),
            "maxRunPctSmooth": max((s["longestRunPct"] for s in smooth), default=None),
            "minLevelsSmooth": min((s["levels"] for s in smooth), default=None),
        }
    return {"t": t, "rois": rois}


def self_test() -> int:
    ramp = np.repeat(np.arange(64, dtype=np.uint8), 6)  # 6 identical codes per step
    st = row_stats(ramp)
    assert st["longest"] == 6 and st["levels"] == 64 and st["span"] == 63, st
    flat = np.full(200, 18, dtype=np.uint8)
    sf = row_stats(flat)
    assert sf["longest"] == 200 and sf["levels"] == 1 and sf["span"] == 0 and sf["longestRunPct"] == 100.0, sf
    step = np.concatenate([np.full(150, 16, dtype=np.uint8), np.full(150, 17, dtype=np.uint8)])
    ss = row_stats(step)
    assert ss["longest"] == 150 and ss["levels"] == 2 and ss["longestRunPct"] == 50.0, ss
    print("self-test OK:", st, sf, ss)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--mp4", default="")
    ap.add_argument("--out", default="out/phasec/encoded-probe.json")
    ap.add_argument("--expect-width", type=int, default=0)
    ap.add_argument("--expect-height", type=int, default=0)
    ap.add_argument("--expect-frames", type=int, default=0)
    ap.add_argument("--loudness-gate", action="store_true", help="Require integrated -14 LUFS +/-0.8 and true peak <= -1.0 dBFS")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not a.mp4:
        ap.error("--mp4 is required unless --self-test")
    mp4 = pathlib.Path(a.mp4)
    pr = json.loads(sh(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(mp4)]).stdout)
    v = next((s for s in pr.get("streams", []) if s.get("codec_type") == "video"), None)
    au = next((s for s in pr.get("streams", []) if s.get("codec_type") == "audio"), None)
    if not v:
        raise SystemExit("no video stream")
    w, h = int(v["width"]), int(v["height"])
    dur = float(pr.get("format", {}).get("duration") or v.get("duration") or 0)
    problems = []
    if a.expect_width and w != a.expect_width:
        problems.append(f"width {w} != {a.expect_width}")
    if a.expect_height and h != a.expect_height:
        problems.append(f"height {h} != {a.expect_height}")
    if v.get("r_frame_rate") != "60/1":
        problems.append(f"r_frame_rate {v.get('r_frame_rate')} != 60/1")
    if a.expect_frames and v.get("nb_frames") and int(v["nb_frames"]) != a.expect_frames:
        problems.append(f"nb_frames {v.get('nb_frames')} != {a.expect_frames}")
    if not au:
        problems.append("no audio stream")
    elif int(au.get("sample_rate") or 0) != 48000:
        problems.append(f"audio sample_rate {au.get('sample_rate')} != 48000")

    loud = measure_loudness(mp4) if au else {"ok": False, "error": "no audio stream"}
    if not loud.get("ok"):
        problems.append(f"loudness probe failed: {loud.get('error')}")
    elif a.loudness_gate:
        if abs(loud["integratedLufs"] - (-14.0)) > 0.8:
            problems.append(f"integrated {loud['integratedLufs']} LUFS outside -14 +/-0.8")
        if loud["truePeakDbfs"] is not None and loud["truePeakDbfs"] > -1.0:
            problems.append(f"true peak {loud['truePeakDbfs']} dBFS > -1.0")

    frames = []
    for t in sample_times(dur):
        try:
            fr = probe_frame(mp4, t, w, h)
            frames.append(fr)
            smooth_runs = [r["maxRunPctSmooth"] for r in fr["rois"].values() if r["maxRunPctSmooth"] is not None]
            smooth_lvls = [r["minLevelsSmooth"] for r in fr["rois"].values() if r["minLevelsSmooth"] is not None]
            print(f"t={t:7.2f}s smoothROIs={len(smooth_runs)} maxRun={max(smooth_runs) if smooth_runs else '-'}% minLevels={min(smooth_lvls) if smooth_lvls else '-'}")
        except Exception as e:  # decode hiccup is a real probe problem, recorded explicitly
            problems.append(f"frame t={t}: {e}")

    rep = {
        "ok": not problems,
        "file": str(mp4),
        "video": {"width": w, "height": h, "fps": v.get("r_frame_rate"), "codec": v.get("codec_name"), "pixFmt": v.get("pix_fmt"), "nbFrames": v.get("nb_frames")},
        "audio": {"codec": (au or {}).get("codec_name"), "sampleRate": int((au or {}).get("sample_rate") or 0), "channels": (au or {}).get("channels"), **loud},
        "containerSeconds": round(dur, 3),
        "bandingNote": "Smooth-ROI rowStats are informational on real frames (kit_banding_check.mjs --enforce is the calibrated hard gate); flat spans (<3 codes) are separated.",
        "frames": frames,
        "problems": problems,
    }
    out = pathlib.Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(rep, indent=2) + "\n")
    print("audio:", json.dumps(rep["audio"]))
    for p in problems:
        print(f"FAIL {p}", file=sys.stderr)
    print(f"encoded probe: {'PASS' if not problems else 'FAIL'} -> {out}")
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())
