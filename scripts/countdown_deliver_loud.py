#!/usr/bin/env python3
"""Loudness normaliser for countdown-deliver merge (runs where ffmpeg/ffprobe exist; pure helpers unit-testable anywhere).

Two-pass EBU R128 loudnorm to -14 LUFS / -1.5 dBTP in lossless PCM, then MEASURE the result with ebur128=peak=true:
when high-crest-factor VO forces loudnorm's linear stage into dynamic fallback, integrated loudness can land ~1 LU shy
(run 47888810562 measured -15.0 LUFS / -1.3 dBTP on cw-world-540p). If headroom allows, a pure PCM dB trim restores
-14.0 LUFS exactly; otherwise a transparent sample limiter (-1.55 dBFS ceiling, no auto-makeup) caps peaks before the
single AAC 320k encode (AAC adds ~0.1-0.2 dB inter-sample peak, keeping the encoded file <= ~-1.3 dBTP).

  python3 scripts/countdown_deliver_loud.py --self-test
  python3 scripts/countdown_deliver_loud.py --in out/audio/audio.wav --out out/audio-final.wav --report out/loudness-report.json
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import subprocess
import sys

TARGET_I = -14.0
TARGET_TP = -1.5
TARGET_LRA = 11.0
# Linear gain is used only if predicted true peak stays <= TRIM_TP_HEADROOM; otherwise cap samples at LIMIT_LINEAR.
TRIM_TP_HEADROOM = -1.45
LIMIT_LINEAR = 0.836  # ~ -1.56 dBFS sample ceiling, leaving AAC overshoot margin below -1.2 dBTP


def plan_trim(measured_i: float, measured_tp: float) -> dict:
    """Pure decision: how much PCM gain to add after two-pass loudnorm, and whether a sample limiter is needed."""
    if measured_i == float("-inf"):
        return {"mode": "anull", "gainDb": 0.0, "limiter": False}
    delta = TARGET_I - measured_i
    if abs(delta) <= 0.25:
        return {"mode": "copy", "gainDb": 0.0, "limiter": False}
    gain = max(-2.5, min(2.5, delta))
    if measured_tp + gain <= TRIM_TP_HEADROOM:
        return {"mode": "volume", "gainDb": round(gain, 3), "limiter": False}
    return {"mode": "volume+limit", "gainDb": round(gain, 3), "limiter": True}


def filter_for(plan: dict) -> str | None:
    if plan["mode"] == "copy":
        return None
    if plan["mode"] == "anull":
        return "anull"
    if plan["limiter"]:
        return f"volume={plan['gainDb']:.3f}dB,alimiter=limit={LIMIT_LINEAR}:level=false:attack=5:release=50"
    return f"volume={plan['gainDb']:.3f}dB"


def run(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True)


def loudnorm_pass1(src: pathlib.Path) -> dict:
    p = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af", f"loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA={TARGET_LRA}:print_format=json", "-f", "null", "-"])
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr or "", re.S)
    if not m:
        raise SystemExit(f"loudnorm pass1 produced no JSON: {(p.stderr or '')[-400:]}")
    return json.loads(m.group(0))


def ebur128(src: pathlib.Path) -> dict:
    p = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af", "ebur128=peak=true", "-f", "null", "-"])
    tail = (p.stderr or "").rsplit("Summary:", 1)[-1]
    im = re.search(r"I:\s+(-?[\d.]+|-inf)\s+LUFS", tail)
    lm = re.search(r"LRA:\s+(-?[\d.]+)\s+LU", tail)
    pm = re.search(r"Peak:\s+(-?[\d.]+|-inf)\s+dBFS", tail)
    if not im:
        raise SystemExit(f"ebur128 summary missing on {src}: {tail[-300:]}")
    return {
        "integratedLufs": float(im.group(1)),
        "lraLu": float(lm.group(1)) if lm else None,
        "truePeakDbfs": float(pm.group(1)) if pm else None,
    }


def encode(src: pathlib.Path, dst: pathlib.Path, af: str) -> None:
    p = run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", af, "-ar", "48000", "-c:a", "pcm_s16le", str(dst)])
    if p.returncode != 0:
        raise SystemExit(f"ffmpeg audio stage failed ({af}): {(p.stderr or '')[-400:]}")


def self_test() -> int:
    assert plan_trim(-14.1, -2.0)["mode"] == "copy"
    v = plan_trim(-15.0, -3.2)
    assert v == {"mode": "volume", "gainDb": 1.0, "limiter": False} and filter_for(v) == "volume=1.000dB"
    lim = plan_trim(-15.0, -1.8)
    assert lim["mode"] == "volume+limit" and lim["gainDb"] == 1.0 and "alimiter" in (filter_for(lim) or "")
    hot = plan_trim(-11.0, -0.5)
    assert hot == {"mode": "volume", "gainDb": -2.5, "limiter": False}, hot  # -0.5 - 2.5 = -3.0 dBTP: attenuation alone is enough
    edge = plan_trim(-15.5, -0.2)
    assert edge["mode"] == "volume+limit" and edge["gainDb"] == 1.5, edge  # +1.5 dB would overshoot -1.45 dBTP
    assert plan_trim(float("-inf"), float("-inf"))["mode"] == "anull"
    print("loud trim self-test OK:", v, lim, hot)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--in", dest="src", default="out/audio/audio.wav")
    ap.add_argument("--out", dest="dst", default="out/audio-final.wav")
    ap.add_argument("--report", default="out/loudness-report.json")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    src, dst = pathlib.Path(a.src), pathlib.Path(a.dst)
    p1 = loudnorm_pass1(src)
    if "-inf" in str(p1.get("input_i", "")):
        encode(src, dst, "anull")
        rep = {"silent": True, "pass1": p1, "trim": {"mode": "anull"}, "final": ebur128(dst)}
    else:
        af = (
            f"loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA={TARGET_LRA}"
            f":measured_I={p1['input_i']}:measured_TP={p1['input_tp']}:measured_LRA={p1['input_lra']}"
            f":measured_thresh={p1['input_thresh']}:offset={p1['target_offset']}:linear=true"
        )
        tmp = dst.with_name("audio-loudnorm-pass2.wav")
        encode(src, tmp, af)
        m2 = ebur128(tmp)
        tp2 = m2["truePeakDbfs"] if m2["truePeakDbfs"] is not None else -99.0
        trim = plan_trim(m2["integratedLufs"], tp2)
        f2 = filter_for(trim)
        if f2 is None:
            tmp.replace(dst)
        else:
            encode(tmp, dst, f2)
            tmp.unlink(missing_ok=True)
        fin = ebur128(dst)
        rep = {"silent": False, "target": {"I": TARGET_I, "TP": TARGET_TP, "LRA": TARGET_LRA}, "pass1": p1, "afterPass2": m2, "trim": trim, "final": fin}
    pathlib.Path(a.report).write_text(json.dumps(rep, indent=2) + "\n")
    print("LOUDNESS:", json.dumps({"afterPass2": rep.get("afterPass2"), "trim": rep["trim"], "final": rep["final"]}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
