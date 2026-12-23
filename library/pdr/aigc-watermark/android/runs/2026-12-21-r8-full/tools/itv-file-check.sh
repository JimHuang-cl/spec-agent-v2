#!/bin/bash
# itv-file-check.sh: judge one saved Image to Video file on the computer (AIGC Watermark R8-c: TC-021, TC-022,
# TC-090 – TC-097, TC-122). Prints size, md5, stream info (ffprobe, display matrix), grabs the displayed (auto-rotated)
# frames at 0.0 / 1.9 / 2.1 / 3.5 s into files/<name>-f<t>.png, measures the top-left AI label on each with
# tools/label-box.py, and reads the Content Credentials with tools/c2pa-summary.py.
# Usage: tools/itv-file-check.sh files/<name>.mp4   (ffmpeg / ffprobe / c2patool from PATH, /opt/homebrew/bin)
set -u
here="$(cd "$(dirname "$0")" && pwd)"
f="$1"; base="${f%.*}"
echo "== $f"; ls -l "$f" | awk '{print "size", $5}'; md5 -q "$f" | sed 's/^/md5 /'
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate:stream_side_data=rotation:format=duration -of compact "$f"
for t in 0.0 1.9 2.1 3.5; do
  ffmpeg -v error -y -ss "$t" -i "$f" -frames:v 1 "$base-f$t.png"
done
python3 -I "$here/label-box.py" "$base"-f*.png
python3 -I "$here/c2pa-summary.py" "$f"
