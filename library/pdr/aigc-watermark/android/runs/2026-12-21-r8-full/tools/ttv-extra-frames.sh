#!/bin/bash
# ttv-extra-frames.sh: grab the middle and last frames of a saved video already in files/<name>.mp4 (displayed
# orientation), measure the top-left AI label on them with tools/label-box.py and write top-left crops (20% of the
# short side) into files/crops/ — the 「middle, last」 frames of the Text to Video label rows.
# AIGC Watermark R8-e: TC-012, TC-013, TC-036, TC-037.
# Usage: tools/ttv-extra-frames.sh <name>
set -e
here="$(cd "$(dirname "$0")/.." && pwd)"
name="$1"; f="$here/files/$name.mp4"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
mid=$(python3 -c "print(round($dur/2,2))"); last=$(python3 -c "print(round($dur-0.1,2))")
for t in $mid $last; do ffmpeg -v error -y -ss "$t" -i "$f" -frames:v 1 "$here/files/frames/$name-x$t.png"; done
python3 -I "$here/tools/label-box.py" "$here/files/frames/$name-x$mid.png" "$here/files/frames/$name-x$last.png"
python3 -I - "$here" "$name" "$mid" "$last" <<'PY'
import sys
from PIL import Image
here, name = sys.argv[1], sys.argv[2]
for t in sys.argv[3:]:
    im = Image.open(f"{here}/files/frames/{name}-x{t}.png"); s = int(min(im.size) * 0.2)
    im.crop((0, 0, s, s)).save(f"{here}/files/crops/{name}-x{t}-tl.png")
print("crops written")
PY
