#!/bin/bash
# Copied from R7 (2026-12-18-r7-full/tools) for R8-n.
# song-start.sh: how a song file opens: mean / max loudness of 0–0.25 s, 0.25–1.25 s and 1.25–3.25 s, and a 0–5 s
# spectrogram (files/music/<name>-spec5s.png) to look for a spoken clip before the music. Also c2patool's first line.
# AIGC Watermark R6-n and R7-n (copied) music rows TC-343 / TC-351 / TC-359 (song starts straight with the music; C2PA, KF-008).
# Usage: tools/song-start.sh files/music/<name>.m4a
here="$(cd "$(dirname "$0")/.." && pwd)"
f="$1"; n="$(basename "$f" .m4a)"
for a in "0 0.25" "0.25 1" "1.25 2"; do set -- $a
  ffmpeg -hide_banner -nostats -ss "$1" -i "$f" -t "$2" -af volumedetect -f null /dev/null 2>&1 \
    | awk -v s="$1" -v t="$2" '/mean_volume/{m=$5} /max_volume/{x=$5} END{printf "%s+%s s: mean %s dB, max %s dB\n", s, t, m, x}'
done
ffmpeg -v error -y -i "$f" -t 5 -lavfi showspectrumpic=s=800x300:legend=1 "$(dirname "$f")/$n-spec5s.png"
echo "spectrogram $(dirname "$f")/$n-spec5s.png"
c2patool "$f" 2>&1 | head -1
