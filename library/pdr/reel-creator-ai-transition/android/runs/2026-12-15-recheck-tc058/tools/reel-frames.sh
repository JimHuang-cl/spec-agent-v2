#!/bin/sh
# Cuts a reel recording into one frame a second and tiles them into contact sheets, so every pick of a ten-photo
# reel can be matched to where it appears (TC-058). Drives no phone: it only reads a recording on the computer.
# Usage: tools/reel-frames.sh <recording name without .mp4> [fps, default 1]
#   reads  <run dir>/recordings/<name>.mp4
#   writes <run dir>/recordings/<name>-frames/f-NNN.jpg (frame NNN = second NNN-1 at 1 fps; sheets read left to right, top to bottom)
#          <run dir>/recordings/<name>-sheet-N.jpg (20 frames each, 5 x 4)
set -e
RUN="$(cd "$(dirname "$0")/.." && pwd)"
NAME="$1"; FPS="${2:-1}"
[ -f "$RUN/recordings/$NAME.mp4" ] || { echo "no recording $RUN/recordings/$NAME.mp4"; exit 1; }
OUT="$RUN/recordings/$NAME-frames"; mkdir -p "$OUT"
ffmpeg -v error -y -i "$RUN/recordings/$NAME.mp4" \
  -vf "fps=$FPS,scale=360:-2" \
  -q:v 4 "$OUT/f-%03d.jpg"
ffmpeg -v error -y -pattern_type glob -i "$OUT/f-*.jpg" -vf "tile=5x4" -q:v 4 "$RUN/recordings/$NAME-sheet-%d.jpg"
ls "$OUT" | wc -l | tr -d ' '
ls "$RUN/recordings/" | grep "^$NAME-sheet"
