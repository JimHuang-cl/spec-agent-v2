#!/bin/bash
# Copied from R6 (2026-12-18-r6-full/tools) for R8-g.
# corners.sh: put the top-left corners (400 × 400 px) of a saved file's frames side by side in one image for looking at
# the AI label (AIGC Watermark R6-g export rows TC-065/066/068/069/071/072/074/075/077/078/081/082/083/158).
# Usage: tools/corners.sh <name> <t> [<t> ...]   (frames from files/<name>.mp4) → screenshots/<name>-corners.png
set -e
here="$(cd "$(dirname "$0")/.." && pwd)"
name="$1"; shift
ins=(); fl=""; i=0
for t in "$@"; do
  ffmpeg -v error -y -ss "$t" -i "$here/files/$name.mp4" -frames:v 1 "$here/files/frames/$name-$t.png"
  ins+=(-i "$here/files/frames/$name-$t.png"); fl="$fl[$i:v]crop=400:400:0:0[c$i];"; i=$((i+1))
done
cat=""; for j in $(seq 0 $((i-1))); do cat="$cat[c$j]"; done
ffmpeg -v error -y "${ins[@]}" -filter_complex "${fl}${cat}hstack=inputs=$i" "$here/screenshots/$name-corners.png"
echo "$here/screenshots/$name-corners.png ($*)"
