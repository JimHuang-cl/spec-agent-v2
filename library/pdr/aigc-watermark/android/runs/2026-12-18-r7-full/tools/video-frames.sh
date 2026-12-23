#!/bin/bash
# video-frames.sh: pull one saved video off the phone, print its size / rotation / duration, grab frames at 0.0, 1.9,
# 2.1 and 3.5 s (ffmpeg, display orientation) and measure the top-left AI label on each with tools/label-box.py; also
# writes a top-left crop (20% of the short side) per frame into files/crops/ for looking at.
# Copied from R6 (2026-12-18-r6-full/tools) for R7-d. AIGC Watermark video save rows (TC-018/019, TC-024/025, TC-027/028, TC-030/031, TC-033/034, TC-039/040,
# TC-042/043 and the C2PA rows TC-107 – TC-116).
# Usage: tools/video-frames.sh "<path on the phone>" <name>   → files/<name>.mp4, files/frames/<name>-<t>.png
set -e
here="$(cd "$(dirname "$0")/.." && pwd)"
serial="$(cat "$here/.serial")"
src="$1"; name="$2"
mkdir -p "$here/files/frames" "$here/files/crops"
adb -s "$serial" pull "$src" "$here/files/$name.mp4" >/dev/null
f="$here/files/$name.mp4"
ls -l "$f" | awk '{print "bytes", $5}'
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate:stream_side_data=rotation:format=duration -of compact "$f"
for t in 0.0 1.9 2.1 3.5; do
  ffmpeg -v error -y -ss "$t" -i "$f" -frames:v 1 "$here/files/frames/$name-$t.png"
done
python3 -I "$here/tools/label-box.py" "$here"/files/frames/"$name"-*.png
python3 -I - "$here" "$name" <<'PY'
import sys
from PIL import Image
here, name = sys.argv[1], sys.argv[2]
import os
for t in ("0.0", "1.9", "2.1", "3.5"):
    if not os.path.exists(f"{here}/files/frames/{name}-{t}.png"):
        continue  # clip shorter than t (fixed R6-i: a 3.07 s result)
    im = Image.open(f"{here}/files/frames/{name}-{t}.png")
    s = int(min(im.size) * 0.2)
    im.crop((0, 0, s, s)).save(f"{here}/files/crops/{name}-{t}-tl.png")
print("crops written")
PY
