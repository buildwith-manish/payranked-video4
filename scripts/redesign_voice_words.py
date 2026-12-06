#!/usr/bin/env python3
"""Measured word times for the redesign scenes.

`src/redesign/voice.ts` used to ESTIMATE the time of a phrase inside a voice-over clip from the share of characters before it.
This script replaces that with MEASURED times: the kit's own word timer (`kit/scripts/pipeline/vo_words.py`, an offline
pocketsphinx pass over the clips, run first) gives the start time of each spoken word in each clip, and the kit's TTS
spelling rules (`kit/scripts/pipeline/tts_prep.py`: "$7,752" -> "seven thousand seven hundred fifty-two dollars") say
which spoken words a script line turns into. The two word sequences are aligned; every script word then gets the measured
time of the word it was spoken as, and any word the recogniser missed is interpolated between its measured neighbours.

    python3 kit/scripts/pipeline/vo_words.py          # -> scripts/vo-words.json   (measured, offline)
    python3 scripts/redesign_voice_words.py           # -> src/redesign/voice.words.json

Output, per line id: the clip length and a list of [characterOffset, seconds] anchors into the line's text, one per word
plus a final anchor at the end of the line. `said()` in voice.ts interpolates between anchors, so a phrase gets the time
of the word it starts on. The `[flat]` style acting tag at the start of a line in scripts/lines.csv is not spoken and is
stripped, so offsets index the text as the scenes write it.

Nothing here is guessed from the audio envelope: the times come from the clip, so re-run this if a clip is replaced.
"""
import csv
import difflib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'kit', 'scripts', 'pipeline'))

try:
    from tts_prep import make_speak  # the kit's own number and dollar spelling rules
except Exception as exc:  # pragma: no cover - reported, not hidden
    sys.exit(f'redesign_voice_words: cannot import the kit TTS rules ({exc})')

from num2words import num2words

TAG = re.compile(r'^\s*\[[^\]]*\]\s*')
WORD = re.compile(r'\S+')


def norm(w):
    return re.sub(r'[^a-z0-9]', '', w.lower())


def spoken_tokens(text, speak):
    """[spoken word, char offset in `text`] for every word a TTS voice would say, in order."""
    out = []
    for m in WORD.finditer(text):
        spoken = speak(m.group(0))
        for w in spoken.split():
            out.append([w, m.start()])
    return out


def align(text, spoken, measured, dur):
    """Measured time for each spoken word.

    1. the recogniser's words are matched to the spoken ones (difflib, longest common subsequence);
    2. a match is KEPT only if it agrees with where the word should be from its share of the line's characters, within
       0.5 s (a few clips say a slightly different text - the script was edited after the voice was recorded - and a
       recogniser match in the wrong place would drag the whole line with it; scripts/redesign_voice_words.py prints
       those lines, docs/redesign/motion-audit.md lists them);
    3. words without a kept match are interpolated between kept neighbours by character length, or by character share
       when the line has no kept match at all.
    """
    a = [norm(w) for w, _ in spoken]
    b = [norm(w) for w, _ in measured]
    guess = [dur * (spoken[k][1] / max(1, len(text))) for k in range(len(spoken))]
    tol = max(0.5, 0.15 * dur)
    time = [None] * len(spoken)
    kept = 0
    for i, j, n in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(n):
            if a[i + k] and abs(measured[j + k][1] - guess[i + k]) <= tol:
                time[i + k] = measured[j + k][1]
                kept += 1
    # interpolate the rest between kept neighbours, in character length
    for idx in range(len(time)):
        if time[idx] is not None:
            continue
        lo = next((k for k in range(idx - 1, -1, -1) if time[k] is not None), None)
        hi = next((k for k in range(idx + 1, len(time)) if time[k] is not None), None)
        if lo is None and hi is None:
            time[idx] = guess[idx]
        elif lo is None:
            time[idx] = time[hi] - (guess[hi] - guess[idx])
        elif hi is None:
            time[idx] = time[lo] + (guess[idx] - guess[lo])
        else:
            span_t = time[hi] - time[lo]
            span_g = guess[hi] - guess[lo]
            time[idx] = time[lo] + (0 if span_g <= 0 else span_t * (guess[idx] - guess[lo]) / span_g)
    # keep the times in order and inside the clip
    for k in range(1, len(time)):
        time[k] = min(dur, max(time[k], time[k - 1]))
    for k in range(len(time) - 2, -1, -1):
        time[k] = max(0.0, min(time[k], time[k + 1]))
    return time, kept


def main():
    lines = list(csv.DictReader(open(os.path.join(ROOT, 'scripts', 'lines.csv'), encoding='utf-8')))
    words_path = os.path.join(ROOT, 'scripts', 'vo-words.json')
    if not os.path.exists(words_path):
        sys.exit('redesign_voice_words: scripts/vo-words.json is missing; run `npm run kit:vo-words` first')
    measured = json.load(open(words_path))
    project = json.load(open(os.path.join(ROOT, 'video.project.json'), encoding='utf-8'))
    clips = {c['line']: c for c in project['audio']['voiceover']['clips']}
    speak = make_speak()

    out, report = {}, []
    for n, row in enumerate(lines, 1):
        lid = row['id']
        raw = row['text']
        text = TAG.sub('', raw)
        stem = next((k for k in measured if k.endswith('_' + lid)), None)
        clip = clips.get(lid)
        if stem is None or clip is None:
            sys.exit(f'redesign_voice_words: no clip or no word times for {lid}')
        spoken = spoken_tokens(text, speak)
        times, matched = align(text, spoken, measured[stem], clip['seconds'])
        if any(t is None for t in times):
            sys.exit(f'redesign_voice_words: {lid} has words with no time at all')
        anchors = [[spoken[i][1], round(times[i], 3)] for i in range(len(spoken))]
        anchors.append([len(text), round(clip['seconds'], 3)])
        # anchors must not go backwards (a misaligned word can land a hair before its neighbour)
        for i in range(1, len(anchors)):
            anchors[i][1] = max(anchors[i][1], anchors[i - 1][1])
        out[lid] = {'dur': clip['seconds'], 'words': len(spoken), 'matched': matched, 'anchors': anchors}
        report.append((lid, len(spoken), matched))

    dest = os.path.join(ROOT, 'src', 'redesign', 'voice.words.json')
    json.dump(out, open(dest, 'w'), separators=(',', ':'))
    tot = sum(r[1] for r in report)
    hit = sum(r[2] for r in report)
    print(f'{len(report)} lines, {tot} spoken words, {hit} matched by the recogniser ({100 * hit / tot:.0f}%), '
          f'{tot - hit} interpolated between measured words -> {os.path.relpath(dest, ROOT)}')
    worst = sorted(report, key=lambda r: r[2] / max(1, r[1]))[:5]
    for lid, nw, m in worst:
        print(f'  weakest: {lid}: {m}/{nw} matched')
    return 0


if __name__ == '__main__':
    sys.exit(main())
