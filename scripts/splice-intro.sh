#!/usr/bin/env bash
# Insert an intro clip into an already-rendered film WITHOUT re-rendering it.
#   MAIN=film.mp4 INTRO=intro.mp4 OUT=out.mp4 [CUT=9.2] [FADE=0.4] [CRF=14] [PRESET=medium] bash scripts/splice-intro.sh
# Only the seam is re-encoded (the first seconds of the film, the intro, and the stretch from CUT to the next keyframe). The rest of the film
# is stream-copied (no quality loss, minutes instead of an hour). Video: dip to black into the intro and out of it. Audio: crossfaded.
# CUT = film second where the intro goes. 9.2 = the hook has just ended (its last voice line ends at 9.2 s, the next line starts at 9.3 s).
set -euo pipefail
: "${MAIN:?}" "${INTRO:?}" "${OUT:?}"
CUT=${CUT:-9.2}; FADE=${FADE:-0.25}; CRF=${CRF:-14}; PRESET=${PRESET:-medium}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
pr() { ffprobe -v error "$@"; }
# per-stream durations and first/last packet times: finds which stream carries a wrong timestamp
diag() { echo "--- $1"; pr -show_entries format=duration:stream=codec_type,start_time,duration,time_base -of compact "$1"; pr -select_streams v:0 -show_entries packet=pts_time,dts_time -read_intervals "%+#3" -of csv=p=0 "$1" | tr "\n" " "; echo; }

W=$(pr -select_streams v:0 -show_entries stream=width -of csv=p=0 "$MAIN")
H=$(pr -select_streams v:0 -show_entries stream=height -of csv=p=0 "$MAIN")
FR=$(pr -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$MAIN")
DM=$(pr -show_entries format=duration -of csv=p=0 "$MAIN")
DI=$(pr -show_entries format=duration -of csv=p=0 "$INTRO")
HAS_A=$(pr -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$INTRO" || true)
echo "main ${W}x${H} @ ${FR}, ${DM}s; intro ${DI}s (audio: ${HAS_A:-none}); cut ${CUT}s, fade ${FADE}s"

# first keyframe of the film at least FADE+0.1 s after the cut: everything before it is re-encoded, everything from it on is copied
K=$(pr -select_streams v:0 -skip_frame nokey -show_entries frame=pts_time -of csv=p=0 "$MAIN" | python3 -c "
import sys; c=float('$CUT')+float('$FADE')+0.1
ks=[float(l.split(',')[0]) for l in sys.stdin if l.strip()]; print(next(x for x in ks if x>=c))")
echo "next keyframe after the cut: ${K}s"

ENC=(-c:v libx264 -preset "$PRESET" -crf "$CRF" -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -r "$FR")
NORM="scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=${FR},format=yuv420p"
OFF1=$(python3 -c "print(round($CUT-$FADE,3))")
OFF2=$(python3 -c "print(round($CUT+$DI-$FADE-$FADE,3))")

# 1) head: film 0..CUT, intro, film CUT..K, joined with dip-to-black
ffmpeg -y -v error -i "$MAIN" -i "$INTRO" -filter_complex "
 [0:v]trim=0:${CUT},setpts=PTS-STARTPTS,fps=${FR},format=yuv420p[a];
 [1:v]${NORM},setpts=PTS-STARTPTS[i];
 [0:v]trim=${CUT}:${K},setpts=PTS-STARTPTS,fps=${FR},format=yuv420p[b];
 [a][i]xfade=transition=fadeblack:duration=${FADE}:offset=${OFF1}[ai];
 [ai][b]xfade=transition=fadeblack:duration=${FADE}:offset=${OFF2}[v]" -map "[v]" "${ENC[@]}" -an "$T/head.mp4"

# 2) tail: film K..end, copied. Its time base must equal the head's (1/15360), or the concat copy below scales every timestamp wrongly (49-minute file)
ffmpeg -y -v error -ss "$K" -i "$MAIN" -map 0:v:0 -c:v copy -an -avoid_negative_ts make_zero -video_track_timescale 15360 "$T/tail.mp4"
printf "file '%s'\nfile '%s'\n" "$T/head.mp4" "$T/tail.mp4" > "$T/list.txt"
ffmpeg -y -v error -f concat -safe 0 -i "$T/list.txt" -c copy "$T/video.mp4"
diag "$T/head.mp4"; diag "$T/tail.mp4"; diag "$T/video.mp4"

# 3) audio: film 0..CUT, intro, film CUT..end, crossfaded (same overlaps as the video)
if [ -n "${HAS_A:-}" ]; then IA="[1:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS[ia]"; else IA="anullsrc=r=48000:cl=stereo,atrim=0:${DI},asetpts=PTS-STARTPTS[ia]"; fi
ffmpeg -y -v error -i "$MAIN" -i "$INTRO" -filter_complex "
 [0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${CUT},asetpts=PTS-STARTPTS[a0];
 ${IA};
 [0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=${CUT},asetpts=PTS-STARTPTS[a2];
 [a0][ia]acrossfade=d=${FADE}:c1=tri:c2=tri[x];
 [x][a2]acrossfade=d=${FADE}:c1=tri:c2=tri[a]" -map "[a]" -c:a aac -b:a 320k -ar 48000 "$T/audio.m4a"

diag "$T/audio.m4a"
ffmpeg -y -v error -i "$T/video.mp4" -i "$T/audio.m4a" -map 0:v -map 1:a -c:v copy -c:a copy -movflags +faststart "$OUT"
V=$(pr -show_entries format=duration -of csv=p=0 "$OUT"); NV=$(pr -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$OUT")
EXP=$(python3 -c "print(round($DM+$DI-2*$FADE,2))")
echo "result ${V}s (expected about ${EXP}s), ${NV} video frames"
python3 -c "import sys; sys.exit(0 if abs(float('$V')-float('$EXP'))<0.6 else 1)" || { echo "ERROR: length is off"; exit 1; }
