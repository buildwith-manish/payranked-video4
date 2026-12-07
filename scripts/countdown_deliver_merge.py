#!/usr/bin/env python3
"""Merge-step verifier for countdown-deliver.yml.

  pre : python3 scripts/countdown_deliver_merge.py pre  --root out
  post: python3 scripts/countdown_deliver_merge.py post --root out

`pre` requires every planned chunk id 1..N (numeric order, never lexicographic 1,10,2) with matching metadata, writes
concat.txt + group-summary.md + render-report.json. `post` checks final ffprobe JSON (exact dimensions, 60/1 fps, exact
decoded video frames, duration within one frame for video / 80 ms for AAC-padded container, AAC 48 kHz).
"""
import argparse
import json
import os
import statistics
import sys
from fractions import Fraction


def fps_value(text: str) -> float | None:
    try:
        if not text or text in ("0/0", "N/A"):
            return None
        return float(Fraction(text)) if "/" in text else float(text)
    except (ValueError, ZeroDivisionError):
        return None


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def pre(root: str) -> int:
    plan = load(os.path.join(root, "plan", "plan.json"))
    chunks = plan["chunks"]
    ids = [c["id"] for c in chunks]
    if ids != list(range(1, len(chunks) + 1)):
        raise SystemExit(f"plan chunk ids not contiguous 1..N: {ids}")
    missing, metas = [], []
    for c in chunks:
        i = c["id"]
        mp = os.path.join(root, "clips", f"chunk-{i}.mp4")
        js = os.path.join(root, "clips", f"chunk-{i}.json")
        if not (os.path.exists(mp) and os.path.getsize(mp) > 20000 and os.path.exists(js)):
            missing.append(i)
            continue
        m = load(js)
        if (m["start"], m["end"], m["width"], m["height"], m["sha"], m["props"]) != (
            c["start"], c["end"], plan["width"], plan["height"], plan["sha"], plan["props"]
        ):
            raise SystemExit(f"chunk {i} metadata mismatch vs plan")
        if m.get("frames") != c["end"] - c["start"] + 1:
            raise SystemExit(f"chunk {i} frame count mismatch in metadata")
        metas.append(m)
    if missing:
        raise SystemExit(f"missing chunks: {missing} (re-dispatch with resume_from_run={plan['runId']})")
    with open(os.path.join(root, "concat.txt"), "w", encoding="utf-8") as f:
        for c in chunks:  # plan order = numeric id order (1, 2, ..., 10 — never 1, 10, 2)
            p = os.path.abspath(os.path.join(root, "clips", f"chunk-{c['id']}.mp4"))
            f.write(f"file '{p}'\n")
    groups = {}
    for m in metas:
        groups.setdefault(m["group"], []).append(m)
    lines = ["| group | chunks | median render s | max render s |", "|---|---:|---:|---:|"]
    for g in sorted(groups):
        ts = [x.get("renderSeconds", 0) for x in groups[g]]
        lines.append(f"| g{g}/{plan['groups']} | {len(ts)} | {statistics.median(ts):.0f} | {max(ts)} |")
    with open(os.path.join(root, "group-summary.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines))
    audio_p = os.path.join(root, "audio", "audio-report.json")
    rep = {"plan": plan, "chunks": metas, "audio": load(audio_p) if os.path.exists(audio_p) else None}
    with open(os.path.join(root, "render-report.json"), "w", encoding="utf-8") as f:
        json.dump(rep, f, indent=2)
    return 0


def post(root: str) -> int:
    plan = load(os.path.join(root, "plan", "plan.json"))
    pr = load(os.path.join(root, "final-probe.json"))
    streams = pr["streams"]
    v = next(s for s in streams if s["codec_type"] == "video")
    a = next((s for s in streams if s["codec_type"] == "audio"), None)
    got = int(v["nb_read_frames"])
    vd = float(v.get("duration") or pr["format"]["duration"])
    fd = float(pr["format"]["duration"])
    exp = plan["total"] / plan["fps"]
    probs = []
    if (v["width"], v["height"]) != (plan["width"], plan["height"]):
        probs.append(f"size {v['width']}x{v['height']} != {plan['width']}x{plan['height']}")
    # r_frame_rate is the coded stream rate (60/1). avg_frame_rate = frames / MP4 track duration can round by ~8e-8
    # when -shortest muxing rounds track ticks (run 47881990652: 2145949513/35765826 = 60.00000008 at exact 30,439 frames).
    # Keep BOTH strict: coded rate within 1e-6 fps, container average within 1e-3 fps (rejects 59.94/30), exact decoded frames below.
    r_fr = fps_value(v.get("r_frame_rate", ""))
    a_fr = fps_value(v.get("avg_frame_rate", ""))
    want_fps = float(plan["fps"])
    if r_fr is None or abs(r_fr - want_fps) > 1e-6:
        probs.append(f"r_frame_rate {v.get('r_frame_rate')} != {plan['fps']}")
    if a_fr is None or abs(a_fr - want_fps) > 1e-3:
        probs.append(f"avg_frame_rate {v['avg_frame_rate']} != {plan['fps']}")
    if got != plan["total"]:
        probs.append(f"video frames {got} != {plan['total']}")
    if abs(vd - exp) > (1.0 / plan["fps"] + 0.005):
        probs.append(f"video duration {vd:.3f}s vs {exp:.3f}s")
    if abs(fd - exp) > 0.08:
        probs.append(f"container duration {fd:.3f}s vs {exp:.3f}s")
    if not a or a["codec_name"] != "aac" or int(a["sample_rate"]) != 48000:
        probs.append(f"audio {(a or {}).get('codec_name')}@{(a or {}).get('sample_rate')}")
    rep = load(os.path.join(root, "render-report.json"))
    rep["final"] = {
        "file": plan["output"] + ".mp4",
        "width": v["width"],
        "height": v["height"],
        "fps": v.get("r_frame_rate") or v["avg_frame_rate"],
        "avgFrameRate": v["avg_frame_rate"],
        "videoFrames": got,
        "videoSeconds": round(vd, 3),
        "containerSeconds": round(fd, 3),
        "audioCodec": (a or {}).get("codec_name"),
        "sampleRate": int(a["sample_rate"]) if a else None,
        "audioBitrate": "320k",
        "loudnessTarget": "-14 LUFS / -1.5 dBTP",
        "bytes": int(pr["format"]["size"]),
        "problems": probs,
    }
    loud_p = os.path.join(root, "loudness-report.json")
    if os.path.exists(loud_p):
        rep["loudness"] = load(loud_p)
    with open(os.path.join(root, "render-report.json"), "w", encoding="utf-8") as f:
        json.dump(rep, f, indent=2)
    print("FINAL:", json.dumps(rep["final"]))
    return 1 if probs else 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["pre", "post"])
    ap.add_argument("--root", default="out")
    ns = ap.parse_args()
    return pre(ns.root) if ns.mode == "pre" else post(ns.root)


if __name__ == "__main__":
    sys.exit(main())
