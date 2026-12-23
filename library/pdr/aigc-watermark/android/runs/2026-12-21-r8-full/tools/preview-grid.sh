#!/bin/bash
# Copied from R6 (2026-12-18-r6-full/tools) for R8-g.
# preview-grid.sh: turn a screen recording of the editor preview into one contact sheet (2 frames a second, the preview
# area cropped, the play bar's time kept in each frame) for judging the AI label at the preview's top-left.
# AIGC Watermark R6-g editor preview rows (TC-064/066/067/069/070/072/073/075/076/078/158).
# Usage: tools/preview-grid.sh <recording name without .mp4> [fps, default 2]  → screenshots/<name>-grid.png
set -e
here="$(cd "$(dirname "$0")/.." && pwd)"
name="$1"; fps="${2:-2}"
ffmpeg -v error -y -i "$here/recordings/$name.mp4" -vf "fps=$fps,crop=1080:1330:0:150,scale=270:-1,tile=6x3" -frames:v 1 "$here/screenshots/$name-grid.png"
echo "$here/screenshots/$name-grid.png"
