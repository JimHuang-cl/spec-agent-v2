#!/bin/bash
# Copied from R7 (2026-12-18-r7-full/tools) for R8-n.
# itv-pull-check.sh: pull the newest Image to Video save off the phone and check it (AIGC Watermark C2PA rows
# TC-091/093/094/096/097, R7-c): ffprobe, frames at 0.0/1.9/2.1 s, tools/label-box.py, bright px in the top-left
# 150x150, tools/c2pa-summary.py. Presses nothing on the phone (adb ls/pull only).
# Usage: tools/itv-pull-check.sh <case ID> <tag>     e.g. tools/itv-pull-check.sh TC-093 klingO3
set -e
RUN="$(cd "$(dirname "$0")/.." && pwd)"
SERIAL="$(cat "$RUN/.serial" 2>/dev/null || echo R5CXA1FBTFJ)"
DIR="/sdcard/Movies/cyberlink/PowerDirector/Image to Video"
NAME="$(adb -s "$SERIAL" shell "ls -t '$DIR'" | head -1 | tr -d '\r')"
OUT="$RUN/files/$1-itv-$2-off.mp4"
adb -s "$SERIAL" pull "$DIR/$NAME" "$OUT" >/dev/null
echo "file: $NAME  $(stat -f %z "$OUT") B  md5 $(md5 -q "$OUT" | cut -c1-8)"
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:stream_side_data=rotation -show_entries format=duration -of compact "$OUT" | tr '\n' ' '; echo
for t in 0.0 1.9 2.1; do
  F="$RUN/screenshots/$1-itv-$2-off-f$t.png"
  ffmpeg -v error -y -ss $t -i "$OUT" -frames:v 1 "$F"
  B=$(ffmpeg -v error -i "$F" -vf crop=150:150:0:0 -f rawvideo -pix_fmt gray - | python3 -I -c "import sys;print(sum(1 for v in sys.stdin.buffer.read() if v>150))")
  echo "f$t bright-topleft=$B $(python3 -I "$RUN/tools/label-box.py" "$F" | sed 's/.*: //')"
done
python3 -I "$RUN/tools/c2pa-summary.py" "$OUT" | sed 's/.*: //'
